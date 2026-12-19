"""Run the optional Crime Watch ZA community hub on loopback."""

import argparse
import asyncio
import json
import logging
import re
import secrets
import tempfile
import time
from contextlib import suppress
from pathlib import Path

import aiohttp
from aiohttp import web

from custom_components.crime_watch_za.model import CATEGORIES, LEVELS, check
from custom_components.crime_watch_za.online import (
    INVALID,
    LOCAL_NAME,
    PROVINCES,
    WATCH,
    decode,
    download,
    endpoint,
)

from .store import Store, clean, digest

HERE = Path(__file__).resolve().parent
PLACES = HERE.parent / "custom_components/crime_watch_za/www/places.json"
LOG = logging.getLogger("cwza.network")


def init(path):
    path.mkdir(mode=0o700, parents=True, exist_ok=True)
    settings = {
        "moderator": secrets.token_urlsafe(32),
        "contributors": [secrets.token_urlsafe(32)],
        "partners": [],
    }
    with open(path / "config.json", "x", encoding="utf8", opener=private) as f:
        json.dump(settings, f, indent=2)
    print("Created private config.json. Keep this directory outside the code tree and web root.")


def private(path, flags):
    import os

    return os.open(path, flags, 0o600)


def validate(config):
    keys = [config["moderator"], *config["contributors"]]
    check(isinstance(config["contributors"], list) and 1 <= len(keys) <= 1001)
    check(all(isinstance(k, str) and re.fullmatch(r"[A-Za-z0-9_-]{32,120}", k) for k in keys))
    check(len(keys) == len(set(keys)))
    partners = config["partners"]
    check(isinstance(partners, list) and len(partners) <= 18)
    check(len({p["url"] for p in partners}) == len(partners))
    for p in partners:
        endpoint(p["url"])
        check(p["province"] in PROVINCES and p["permission"] is True)
        check(type(p["pre_moderated"]) is bool)
    return keys


def source(p):
    return digest(json.dumps(p, sort_keys=True))


async def poll(db, p, health):
    failures = 0
    while True:
        try:
            body, _ = await download(p["url"], None)
            now = int(time.time())
            rows, _ = await asyncio.to_thread(decode, body, WATCH, now)
            await asyncio.to_thread(
                db.replace, source(p), rows, now, p["province"], p["pre_moderated"]
            )
            health[source(p)] = True
            failures = 0
        except (*INVALID, aiohttp.ClientError, OSError, TimeoutError):
            health[source(p)] = False
            failures = min(failures + 1, 6)
            LOG.warning("Partner %s unavailable", source(p)[:10])
        await asyncio.sleep(min(21600, 900 * 2 ** max(failures - 1, 0)))


@web.middleware
async def guard(request, handler):
    try:
        if request.query or request.headers.get("Content-Encoding"):
            raise web.HTTPBadRequest()
        response = await handler(request)
    except web.HTTPException as exc:
        response = web.Response(status=exc.status, text=exc.reason)
    except INVALID:
        response = web.Response(status=400, text="Check the place, time, category and consent.")
    response.headers.update(
        {
            "Cache-Control": "no-store",
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY",
            "Content-Security-Policy": "default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
        }
    )
    return response


def mirror(directory, body):
    with tempfile.NamedTemporaryFile(dir=directory, delete=False) as stream:
        tmp = Path(stream.name)
        stream.write(body)
    try:
        tmp.replace(directory / LOCAL_NAME)
    finally:
        tmp.unlink(missing_ok=True)


def create(path, export_directory=None):
    config = json.loads((path / "config.json").read_text(encoding="utf8"))
    keys = validate(config)
    moderator, *members = [digest(k) for k in keys]
    partners = config["partners"]
    db = Store(path / "reports.sqlite3")
    health = {source(p): False for p in partners}
    db.configure(set(health))
    places = [p for p in json.loads(PLACES.read_text(encoding="utf8")) if not p[4]]
    places = {digest(json.dumps(p))[:16]: p for p in places}
    catalog = json.dumps(dict(places=places, categories=CATEGORIES, levels=LEVELS))
    files = {name: (HERE / name).read_bytes() for name in ("index.html", "app.js", "style.css")}
    app = web.Application(client_max_size=2048, middlewares=[guard])

    modified = asyncio.Event()

    async def exporter():
        while True:
            modified.clear()
            try:
                await asyncio.to_thread(mirror, export_directory, await snapshot())
            except OSError:
                LOG.error("Local export failed. Check directory access.")
            with suppress(TimeoutError):
                await asyncio.wait_for(modified.wait(), timeout=60)

    async def lifecycle(app):
        tasks = [asyncio.create_task(poll(db, p, health)) for p in partners]

        async def janitor():
            while True:
                await asyncio.sleep(3600)
                await asyncio.to_thread(db.reports, int(time.time()))

        tasks.append(asyncio.create_task(janitor()))
        if export_directory:
            tasks.append(asyncio.create_task(exporter()))
        yield
        for task in tasks:
            task.cancel()
        for task in tasks:
            with suppress(asyncio.CancelledError):
                await task

    app.cleanup_ctx.append(lifecycle)

    async def asset(request):
        name = request.path[1:] or "index.html"
        return web.Response(
            body=files[name],
            content_type={
                "index.html": "text/html",
                "app.js": "text/javascript",
                "style.css": "text/css",
            }[name],
        )

    async def options(request):
        return web.Response(text=catalog, content_type="application/json")

    cached = None
    lock = asyncio.Lock()

    async def snapshot():
        nonlocal cached
        async with lock:
            now = int(time.time())
            if not cached or now - cached[0] >= 30:
                rows = await asyncio.to_thread(db.reports, now)
                body = json.dumps(
                    dict(
                        schema="cwza.community.v1",
                        generated=now,
                        reports=rows,
                        providers=len(health),
                        unavailable=len(health) - sum(health.values()),
                    )
                ).encode()
                cached = now, body
            return cached[1]

    async def public(request):
        return web.Response(body=await snapshot(), content_type="application/json")

    async def api(request):
        nonlocal cached
        auth = request.headers.get("Authorization", "")
        if not auth.startswith("Bearer "):
            raise web.HTTPUnauthorized()
        key = digest(auth[7:])
        if request.path == "/v1/submit":
            if key not in members:
                raise web.HTTPForbidden()
        elif not secrets.compare_digest(key, moderator):
            raise web.HTTPForbidden()
        now = int(time.time())
        if request.method in ("GET", "HEAD"):
            rows = await asyncio.to_thread(db.reports, now, True)
            return web.json_response(rows)
        if request.content_type != "application/json":
            raise web.HTTPUnsupportedMediaType()
        obj = await request.json()
        if request.path == "/v1/submit":
            check(
                set(obj) == {"place", "category", "severity", "time", "consent"}
                and obj["consent"] is True
            )
            index = obj["place"]
            check(isinstance(index, str) and index in places)
            _, province, lat, lon, _ = places[index]
            row = clean({**obj, "lat": lat, "lon": lon}, now, province, "Resident")
            if not await asyncio.to_thread(db.submit, row, key, now):
                raise web.HTTPTooManyRequests()
            return web.json_response({"status": "pending"}, status=202)
        check(
            set(obj) == {"id", "decision"}
            and isinstance(obj["id"], str)
            and isinstance(obj["decision"], str)
        )
        if not await asyncio.to_thread(db.decide, obj["id"], obj["decision"], now):
            raise web.HTTPConflict()
        async with lock:
            cached = None
            modified.set()
        return web.json_response({"status": "saved"})

    for name in ("/", "/app.js", "/style.css"):
        app.router.add_get(name, asset)
    app.router.add_get("/v1/options", options)
    app.router.add_get("/v1/reports.json", public)
    app.router.add_post("/v1/submit", api)
    app.router.add_get("/v1/review", api)
    app.router.add_post("/v1/decision", api)
    return app


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["init", "serve"])
    parser.add_argument("directory", type=Path)
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--export-directory", type=Path)
    args = parser.parse_args()
    if args.command == "init":
        init(args.directory)
    else:
        web.run_app(
            create(args.directory, args.export_directory),
            host="127.0.0.1",
            port=args.port,
            access_log=None,
        )


if __name__ == "__main__":
    main()
