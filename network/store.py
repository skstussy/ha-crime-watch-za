"""Private review queue and public snapshots. Never persist raw submissions."""

import hashlib
import json
import sqlite3
from contextlib import closing, contextmanager
from uuid import uuid4

from custom_components.crime_watch_za.model import DAY, check, incident
from custom_components.crime_watch_za.online import NETWORK, NETWORK_TTL

BUCKET = 900


def clean(raw, now, province, origin):
    r = incident(raw, now, NETWORK)
    stamp = r["time"] // BUCKET * BUCKET
    check(stamp >= now - NETWORK_TTL)
    return dict(
        time=stamp,
        province=province,
        category=r["category"],
        severity=r["severity"],
        lat=r["lat"],
        lon=r["lon"],
        origin=origin,
        uncertainty_m=2000 if origin == "Resident" else 1000,
    )


class Store:
    def __init__(self, path):
        self.path = path
        with self.connect() as db:
            db.execute("""CREATE TABLE IF NOT EXISTS reports (
              id TEXT PRIMARY KEY, source TEXT NOT NULL, external TEXT NOT NULL,
              body TEXT NOT NULL, status TEXT NOT NULL, created INTEGER NOT NULL,
              occurred INTEGER NOT NULL, UNIQUE(source,external))""")
            db.execute("CREATE INDEX IF NOT EXISTS expiry ON reports(occurred)")
            db.execute("CREATE TABLE IF NOT EXISTS checks(source TEXT PRIMARY KEY, stamp INTEGER)")

    @contextmanager
    def connect(self):
        with closing(sqlite3.connect(self.path, timeout=5)) as db, db:
            db.execute("BEGIN IMMEDIATE")
            yield db

    def expire(self, db, now):
        db.execute("DELETE FROM reports WHERE occurred < ?", (now - NETWORK_TTL,))
        db.execute(
            "UPDATE reports SET status='hidden' WHERE status='pending' AND created < ?",
            (now - 7 * DAY,),
        )

    def configure(self, sources):
        with self.connect() as db:
            for (source,) in db.execute("SELECT source FROM checks").fetchall():
                if source not in sources:
                    db.execute("DELETE FROM reports WHERE source=?", (source,))
                    db.execute("DELETE FROM checks WHERE source=?", (source,))

    def submit(self, record, member, now):
        with self.connect() as db:
            self.expire(db, now)
            count = db.execute(
                "SELECT count(*) FROM reports WHERE source='local' AND external LIKE ? AND created>?",
                (member + "-%", now - 3600),
            ).fetchone()[0]
            if (
                count >= 10
                or db.execute("SELECT count(*) FROM reports WHERE status='pending'").fetchone()[0]
                >= 1000
            ):
                return False
            body = json.dumps(record, sort_keys=True)
            if not db.execute(
                "SELECT 1 FROM reports WHERE source='local' AND body=?", (body,)
            ).fetchone():
                db.execute(
                    "INSERT INTO reports VALUES(?,?,?,?,?,?,?)",
                    (
                        uuid4().hex,
                        "local",
                        member + "-" + uuid4().hex,
                        body,
                        "pending",
                        now,
                        record["time"],
                    ),
                )
            return True

    def decide(self, uid, decision, now):
        with self.connect() as db:
            self.expire(db, now)
            old, new = {
                "approve": ("pending", "published"),
                "reject": ("pending", "hidden"),
                "withdraw": ("published", "hidden"),
            }[decision]
            return (
                db.execute(
                    "UPDATE reports SET status=? WHERE id=? AND status=?", (new, uid, old)
                ).rowcount
                == 1
            )

    def replace(self, source, rows, now, province, reviewed):
        """Atomically mirror one authorised export. Withdrawals survive identical refreshes."""
        fresh = {}
        for r in rows:
            if r["time"] // BUCKET * BUCKET < now - NETWORK_TTL:
                continue
            check(r["id"] not in fresh)
            fresh[r["id"]] = clean(r, now, province, "Partner")
        with self.connect() as db:
            self.expire(db, now)
            db.execute("INSERT OR REPLACE INTO checks VALUES(?,?)", (source, now))
            old = {
                key: (uid, body, status, created)
                for uid, key, body, status, created in db.execute(
                    "SELECT id,external,body,status,created FROM reports WHERE source=?", (source,)
                )
            }
            db.execute("DELETE FROM reports WHERE source=?", (source,))
            for key, item in fresh.items():
                body = json.dumps(item, sort_keys=True)
                uid, prior, status, created = old.get(key, (uuid4().hex, None, None, now))
                if prior != body:
                    # A correction must never inherit an approval for a different record.
                    uid = uuid4().hex
                    status = "published" if reviewed and prior is None else "pending"
                    created = now
                db.execute(
                    "INSERT INTO reports VALUES(?,?,?,?,?,?,?)",
                    (uid, source, key, body, status, created, item["time"]),
                )

    def reports(self, now, review=False):
        with self.connect() as db:
            self.expire(db, now)
            rows = db.execute(
                """SELECT id,body,status FROM reports
                 WHERE (status='published' OR (? AND status='pending')) AND (source='local' OR source IN (SELECT source FROM checks WHERE stamp>=?))
                 ORDER BY status, occurred DESC, created, id""",
                (review, now - DAY),
            ).fetchall()
        result = []
        seen = set()
        for uid, body, status in rows:
            item = json.loads(body)
            key = tuple(item[field] for field in ("time", "lat", "lon", "category"))
            if review:
                item["status"] = status
            elif key in seen:
                continue
            seen.add(key)
            result.append(dict(id=uid, **item))
            if not review and len(result) == 5000:
                break
        return result


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()
