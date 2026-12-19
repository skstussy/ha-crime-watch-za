"""Rasterise the original shield artwork using Chromium."""

import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

out = Path("custom_components/crime_watch_za/brand")
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge" if sys.platform == "win32" else None)
    for scale in (1, 2):
        page = browser.new_page(viewport={"width": 256, "height": 256}, device_scale_factor=scale)
        page.set_content(
            "<style>body{margin:0;display:grid;place-items:center;height:100vh}svg{width:92%}</style>"
            + Path("frontend/shield.svg").read_text()
        )
        page.screenshot(
            path=out / ("icon" + ("@2x" if scale == 2 else "") + ".png"), omit_background=True
        )
    browser.close()
