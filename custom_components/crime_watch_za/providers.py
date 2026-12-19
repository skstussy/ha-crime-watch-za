"""Local providers return only validated, minimised records."""

import json
from pathlib import Path
from typing import Protocol

from .model import check, incident


class Provider(Protocol):
    def read(self, now: int, cache: dict) -> tuple[list[dict], dict]: ...


class WatchFile:
    def __init__(self, path):
        self.path = Path(path)

    def read(self, now, cache):
        if self.path.is_symlink() or not self.path.is_file():
            raise ValueError("Missing file")
        stat = self.path.stat()
        token = f"{stat.st_mtime_ns}:{stat.st_size}"
        if token == cache.get("token"):
            return [], {
                **cache,
                "checked": now,
                "status": "Delayed" if now - cache["modified"] > 86400 else "Available",
            }
        with self.path.open("rb") as file:
            body = file.read(1_048_577)
        check(len(body) <= 1_048_576)
        raw = json.loads(body)
        check(isinstance(raw, list) and len(raw) <= 1000)
        rows = [incident(row, now, "Watch feed") for row in raw]
        check(stat.st_mtime <= now + 60)
        return rows, dict(
            token=token,
            modified=int(stat.st_mtime),
            checked=now,
            status="Delayed" if now - stat.st_mtime > 86400 else "Available",
            rejected=0,
        )


class Household:
    def __init__(self, payload):
        self.payload = payload

    def read(self, now, cache):
        check(set(self.payload) == {"category", "time", "severity", "lat", "lon"})
        return [incident(self.payload, now, "Local")], {}
