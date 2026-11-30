#!/usr/bin/env python3
"""Read-only public browser verification: no fixture, interception, or account."""
import argparse
import json
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright

ORIGIN = "https://gtae-online.pages.dev"
FEED = "https://raw.githubusercontent.com/jyates0125/gtae-atlas/refs/heads/data/online-rotations/online-rotation-current.json"
ISLAND = {"cayo-chests", "cayo-stashes"}

def current_groups(data):
    now = datetime.now(timezone.utc)
    return {k: v["activeIds"] for k, v in data["rotations"].items()
            if datetime.fromisoformat(v["checkedAtUtc"].replace("Z", "+00:00")) <= now
            < datetime.fromisoformat(v["validUntilUtc"].replace("Z", "+00:00"))}

parser = argparse.ArgumentParser()
parser.add_argument('--candidate', action='store_true', help='Use filtered local build; fetch actual remote rotation feed')
args = parser.parse_args()
if args.candidate:
    ORIGIN = 'http://127.0.0.1:8765'

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width, height in [(390, 844), (1440, 900)]:
        for path in ["/atlas-online.html", "/heist-cayo-perico.html"]:
            context = browser.new_context(viewport={"width": width, "height": height}, reduced_motion="reduce")
            page = context.new_page()
            with page.expect_response(lambda r: r.url.split("?")[0] == FEED, timeout=60000) as received:
                navigation = page.goto(ORIGIN + path, wait_until="domcontentloaded", timeout=60000)
            response = received.value
            assert navigation and navigation.ok, (path, "page HTTP", navigation.status if navigation else None)
            assert response.ok, (path, "public feed HTTP", response.status)
            payload = response.json()
            assert payload["schema"] == 1
            groups = current_groups(payload)
            assert groups, "No current groups in the actual browser response"
            if path.startswith("/atlas-online"):
                wanted = {k: len(v) for k, v in groups.items() if k not in ISLAND}
                assert wanted, "No current mainland groups"
                try:
                    page.wait_for_function("""wanted => Object.entries(wanted).every(([id, count]) =>
                        window.JuraAtlasEventLocations?.availableCount(window.JuraConditions.BY_ID[id]) === count)""",
                        arg=wanted, timeout=40000)
                except Exception:
                    actual = page.evaluate("""wanted => Object.fromEntries(Object.keys(wanted).map(id =>
                        [id, window.JuraAtlasEventLocations?.availableCount(window.JuraConditions?.BY_ID[id]) ?? null]))""", wanted)
                    print(json.dumps({'origin': ORIGIN, 'path': path, 'width': width, 'feedStatus': response.status, 'expected': wanted, 'actual': actual}), flush=True)
                    raise
                actual = page.evaluate("""wanted => Object.fromEntries(Object.keys(wanted).map(id =>
                    [id, window.JuraAtlasEventLocations.availableCount(window.JuraConditions.BY_ID[id])]))""", wanted)
                assert actual == wanted, (actual, wanted)
            else:
                wanted = {k: sorted(v) for k, v in groups.items() if k in ISLAND}
                assert wanted, "No current island groups"
                if "cayo-chests" in wanted:
                    page.wait_for_function("""ids => JSON.stringify([...document.querySelectorAll('.j180-chest-active')]
                        .map(n => 'cayo-chest-' + n.dataset.chest).sort()) === JSON.stringify(ids)""",
                        arg=wanted["cayo-chests"], timeout=40000)
                if "cayo-stashes" in wanted:
                    page.wait_for_function("""count => document.querySelectorAll('.j4740-stash-pin.is-current').length === count""",
                        arg=len(wanted["cayo-stashes"]), timeout=40000)
                actual = {"chests": page.locator(".j180-chest-active").count(),
                          "stashes": page.locator(".j4740-stash-pin.is-current").count()}
            print(json.dumps({"origin": ORIGIN, "path": path, "width": width, "feedStatus": response.status,
                              "expected": wanted, "actual": actual}), flush=True)
            context.close()
    browser.close()
