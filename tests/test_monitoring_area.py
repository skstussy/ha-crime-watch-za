"""Offline selection, province matching and screenshot privacy checks."""

from pathlib import Path

import pytest

from custom_components.crime_watch_za.briefing import news
from custom_components.crime_watch_za.config_flow import public_place
from tests.test_briefing import T, rss


@pytest.mark.parametrize(
    "label",
    [
        "East London, Eastern Cape",
        "Bloemfontein, Free State",
        "Pretoria, Gauteng",
        "Durban, KwaZulu-Natal",
        "Polokwane, Limpopo",
        "Mbombela, Mpumalanga",
        "Kimberley, Northern Cape",
        "Rustenburg, North West",
        "Stellenbosch, Western Cape",
    ],
)
def test_national_selection(label):
    point = public_place(label)
    assert point and point["place"] == label
    name, province = label.rsplit(", ", 1)
    meta, hits = {}, []
    story = rss("Housebreaking in " + name, T)
    news(story, T, "Cape Times", meta, hits, monitored=name)
    assert meta["area_items"] == 1 and hits[0]["place"] == name and hits[0]["area"] == province
    other = {}
    news(story, T, "Cape Times", other, monitored="Unrelated place")
    assert "area_items" not in other


def test_screenshot_metadata():
    # Playwright outputs raw PNG pixels. Reject additional chunks, including EXIF and text.
    files = list(Path("docs").glob("*.png"))
    assert files
    for path in files:
        data = path.read_bytes()
        assert data.startswith(b"\x89PNG\r\n\x1a\n")
        pos = 8
        while pos < len(data):
            size = int.from_bytes(data[pos : pos + 4], "big")
            kind = data[pos + 4 : pos + 8]
            assert kind in (b"IHDR", b"IDAT", b"IEND"), path
            pos += size + 12
            if kind == b"IEND":
                break
        assert kind == b"IEND" and pos == len(data)
