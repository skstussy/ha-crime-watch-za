"""Build reproducible install and source ZIPs and verify the archive boundaries."""

import json
import zipfile
from hashlib import sha256
from pathlib import Path

root = Path("custom_components/crime_watch_za")
version = json.loads((root / "manifest.json").read_text())["version"]
dist = Path("dist")
dist.mkdir(exist_ok=True)
assert f"?v={version}" in (root / "__init__.py").read_text()
assert (root / "strings.json").read_bytes() == (root / "translations/en.json").read_bytes()
assert (root / "www/crime-watch-za.js").stat().st_size > 100000


def files(path):
    return [
        p
        for p in path.rglob("*")
        if p.is_file() and "__pycache__" not in p.parts and p.suffix not in {".pyc", ".pyo"}
    ]


def build(name, entries):
    path = dist / f"{name}-v{version}.zip"
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for p in sorted(entries, key=lambda path: path.as_posix()):
            info = zipfile.ZipInfo(p.as_posix(), (2026, 1, 1, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            archive.writestr(info, p.read_bytes(), compress_type=zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(path) as archive:
        assert archive.testzip() is None
        if name == "cwza-network":
            assert "network/__main__.py" in archive.namelist()
        else:
            assert str(root.as_posix()) + "/manifest.json" in archive.namelist()
        if name == "crime-watch-za":
            assert all(
                n.startswith("custom_components/crime_watch_za/") for n in archive.namelist()
            )
    digest = sha256(path.read_bytes()).hexdigest()
    print(path, digest)
    return f"{digest}  {path.name}\n"


for asset in ["districts.json", "history.json"]:
    assert (root / "www" / asset).stat().st_size > 500000
release = files(root)
source = release + [
    p for d in ["docs", "tests", "tools", "frontend", ".github"] for p in files(Path(d))
]
source.extend(
    Path(p)
    for p in [
        "LICENSE",
        "README.md",
        "hacs.json",
        "package.json",
        "package-lock.json",
        "pyproject.toml",
        "requirements-test.txt",
        ".gitignore",
    ]
)
# Explicit allowlist so operator settings and the private queue cannot enter either ZIP.
hub = [
    Path("network") / n
    for n in (
        "__init__.py",
        "__main__.py",
        "store.py",
        "requirements.txt",
        "index.html",
        "style.css",
        "app.js",
    )
]
source.extend(hub)
hub.extend(
    [
        Path("LICENSE"),
        Path("docs/network.md"),
        root / "model.py",
        root / "online.py",
        root / "connections.py",
        root / "www/places.json",
    ]
)
(dist / "SHA256SUMS").write_text(
    build("crime-watch-za", release)
    + build("ha-crime-watch-za-source", source)
    + build("cwza-network", hub),
    encoding="ascii",
)
