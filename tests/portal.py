"""Exercise the standalone release ZIP in a real browser without public intake."""

import json
import os
import socket
import subprocess
import sys
import tempfile
import time
import zipfile
from pathlib import Path
from urllib.request import urlopen

from playwright.sync_api import sync_playwright

python = os.getenv("HUB_PYTHON", sys.executable)
with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    state = root / "private"
    manifest = Path("custom_components/crime_watch_za/manifest.json")
    version = json.loads(manifest.read_text(encoding="utf-8"))["version"]
    with zipfile.ZipFile(f"dist/cwza-network-v{version}.zip") as z:
        assert not any(
            x.endswith((".sqlite3", "config.json", "manifest.json")) for x in z.namelist()
        )
        z.extractall(root)
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    server = f"http://127.0.0.1:{port}"
    subprocess.run([python, "-m", "network", "init", str(state)], check=True, cwd=root)
    config = json.loads((state / "config.json").read_text())
    service = subprocess.Popen(
        [
            python,
            "-m",
            "network",
            "serve",
            str(state),
            "--port",
            str(port),
            "--export-directory",
            str(root),
        ],
        cwd=root,
    )
    try:
        for _ in range(80):
            try:
                with urlopen(server + "/v1/reports.json", timeout=1) as r:
                    assert not json.load(r)["reports"]
                break
            except OSError:
                if service.poll() is not None:
                    raise
                time.sleep(0.1)
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel="msedge" if sys.platform == "win32" else None)
            page = browser.new_page(viewport={"width": 390, "height": 844})
            page.set_default_timeout(5000)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("dialog", lambda dialog: dialog.accept())
            page.goto(server)
            page.locator("#province option").first.wait_for(state="attached")
            assert page.locator("#province option").count() == 10
            assert page.evaluate("document.body.scrollWidth<=innerWidth")
            assert page.locator("#search").input_value() == ""
            assert page.locator("#province").input_value() == ""
            assert page.locator("#place option").count() == 1
            page.locator("#province").select_option("Gauteng")
            page.locator("#search").fill("Sandton")
            assert "Sandton" in page.locator("#place").inner_text()
            page.locator("#place").select_option(index=1)
            page.locator("#category").select_option("housebreaking")
            page.locator("#severity").select_option("Moderate")
            page.locator("#time").fill(page.locator("#time").get_attribute("max"))
            page.locator("#consent").check()
            if os.getenv("HUB_SCREENSHOT"):
                assert not page.locator("#code").input_value()
                page.locator("#intro").evaluate(
                    "el=>el.textContent='DEMO · SIMULATED LOCATION AND REPORT'"
                )
                page.screenshot(path=os.environ["HUB_SCREENSHOT"], full_page=True)
            page.locator("#code").fill(config["contributors"][0])
            page.locator("#send").click()
            page.get_by_text("Submitted for moderation.", exact=False).wait_for()

            def feed():
                return page.request.get(server + "/v1/reports.json").json()["reports"]

            assert feed() == []
            page.set_viewport_size({"width": 1200, "height": 950})
            page.locator("#review").click()
            page.locator("#code").fill(config["moderator"])
            page.locator("#load").click()
            page.get_by_text("Approve", exact=True).click()
            page.get_by_text("Withdraw", exact=True).wait_for()
            assert len(feed()) == 1 and feed()[0]["origin"] == "Resident"

            def check_mirror(expected):
                for _ in range(50):
                    if (
                        len(
                            json.loads((root / "crime_watch_za_community.json").read_text())[
                                "reports"
                            ]
                        )
                        == expected
                    ):
                        return
                    time.sleep(0.05)
                raise AssertionError("Local mirror did not update")

            check_mirror(1)
            page.get_by_text("Withdraw", exact=True).click()
            page.get_by_text("0 pending · 0 total", exact=True).wait_for()
            assert not feed() and not errors
            check_mirror(0)
            browser.close()
    finally:
        service.terminate()
        service.wait(timeout=8)
print("Packaged portal passed on mobile and desktop")
