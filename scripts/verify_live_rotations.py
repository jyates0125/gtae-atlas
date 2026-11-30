#!/usr/bin/env python3
"""Read-only public browser verification: no fixture, interception, or account."""
import json
import os
import time
import urllib.request
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright

ORIGIN = os.environ.get("PROBE_ORIGIN", "https://gtae-online.pages.dev")
assert ORIGIN in {"https://gtae-online.pages.dev", "http://127.0.0.1:8765"}, "Unexpected probe target"
FEED = "https://raw.githubusercontent.com/jyates0125/gtae-atlas/refs/heads/data/online-rotations/online-rotation-current.json"
ISLAND = {"cayo-chests", "cayo-stashes"}

def current_groups(data):
    now = datetime.now(timezone.utc)
    return {k: v["activeIds"] for k, v in data["rotations"].items()
            if datetime.fromisoformat(v["checkedAtUtc"].replace("Z", "+00:00")) <= now
            < datetime.fromisoformat(v["validUntilUtc"].replace("Z", "+00:00"))}

from rotation_identity_probe import verify_identity

expected_revision = os.environ.get("PROBE_REVISION")
if expected_revision:
    verify_identity(ORIGIN, expected_revision)

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width, height in [(390, 844), (1440, 900)]:
        if os.environ.get('PROBE_WIDTH') and width != int(os.environ['PROBE_WIDTH']):
            continue
        for path in ["/atlas-online.html", "/heist-cayo-perico.html"]:
            if os.environ.get('PROBE_PATH') and path != os.environ['PROBE_PATH']:
                continue
            context = browser.new_context(viewport={"width": width, "height": height}, reduced_motion="reduce")
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("requestfailed", lambda req: errors.append(f"{req.url}: {req.failure}"))
            with page.expect_response(lambda r: r.url.split("?")[0] == FEED, timeout=60000) as received:
                navigation = page.goto(ORIGIN + path, wait_until="domcontentloaded", timeout=60000)
            response = received.value
            assert navigation and navigation.ok, (path, "page HTTP", navigation.status if navigation else None)
            assert response.ok, (path, "public feed HTTP", response.status)
            payload = response.json()
            assert payload["schema"] == 1
            groups = current_groups(payload)
            print(json.dumps({"phase":"feed-received","path":path,"width":width,"http":response.status,"checkedAtUtc":payload.get("checkedAtUtc"),"groups":{k:len(v) for k,v in groups.items()}}), flush=True)
            assert groups, "No current groups in the actual browser response"
            if path.startswith("/atlas-online"):
                wanted = {k: len(v) for k, v in groups.items() if k not in ISLAND}
                assert wanted, "No current mainland groups"
                try:
                    page.wait_for_function("""wanted => Object.entries(wanted).every(([id, count]) =>
                        window.JuraAtlasEventLocations?.availableCount(window.JuraConditions.BY_ID[id]) === count)""",
                        arg=wanted, timeout=40000)
                except Exception:
                    diagnostic = page.evaluate("""wanted => ({url:location.href, scope:window.JuraDualLegendAPI?.state(), engine:!!window.JuraConditions, bridge:!!window.JuraAtlasEventLocations, counts:Object.fromEntries(Object.keys(wanted).map(id=>[id,{available:window.JuraAtlasEventLocations?.availableCount(window.JuraConditions?.BY_ID[id]),known:window.JuraAtlasEventLocations?.count(window.JuraConditions?.BY_ID[id])}])), scripts:[...document.scripts].map(s=>s.src).filter(s=>s.includes("atlas-conditions")||s.includes("/atlas.js"))})""", wanted)
                    print(json.dumps({"phase":"consumer-mismatch","expected":wanted,"diagnostic":diagnostic,"errors":errors[-20:]}), flush=True)
                    raise
                actual = page.evaluate("""wanted => Object.fromEntries(Object.keys(wanted).map(id =>
                    [id, window.JuraAtlasEventLocations.availableCount(window.JuraConditions.BY_ID[id])]))""", wanted)
                assert actual == wanted, (actual, wanted)
                # Explicitly distinguish legacy production from the candidate.
                # Never treat a bridge count as evidence of guest-visible results.
                policy = os.environ.get("PROBE_APPROXIMATE_POLICY", "reference")
                assert policy in {"reference", "excluded"}
                refs = page.evaluate("""payload => {
                    const rows = window.JuraConditions.mainlandRotationReferences('online', payload.data);
                    const byId = new Map(rows.map(r => [r.rotationMarkerId, r]));
                    return payload.ids.map(id => {
                        const row = byId.get(id);
                        return row ? {name: row.name, approximate: !!row.uncertain} : null;
                    });
                }""", {"data": payload, "ids": [i for k, ids in groups.items() if k not in ISLAND for i in ids]})
                assert all(refs), ("unmapped current guest identities", refs)
                expected_names = sorted(r["name"] for r in refs if policy == "reference" or not r["approximate"])
                approximate_names = sorted(r["name"] for r in refs if r["approximate"])
                assert len(expected_names) <= 40, "Update probe for paginated current results"
                page.wait_for_function("""names => {
                    const rows = [...document.querySelectorAll('#results .atlas-list-title')];
                    return document.querySelector('#resultCount')?.textContent === names.length.toLocaleString('en-US') + ' locations'
                        && JSON.stringify(rows.map(n => n.textContent.trim()).sort()) === JSON.stringify(names)
                        && !document.querySelector('#results .j393-unavailable');
                }""", arg=expected_names, timeout=40000)
                if policy == "reference":
                    observed_approximate = page.evaluate("""() => [...document.querySelectorAll('#results article.result')]
                        .filter(r => r.querySelector('.j393-record-status')?.textContent === 'Approximate reference · calculated, not gameplay verified')
                        .map(r => r.querySelector('.atlas-list-title').textContent.trim()).sort()""")
                    assert observed_approximate == approximate_names, (observed_approximate, approximate_names)
                print(json.dumps({"phase": "guest-list", "policy": policy, "path": path, "width": width,
                    "expectedNames": expected_names, "approximateNames": approximate_names,
                    "withheldApproximate": len(approximate_names) if policy == "excluded" else 0,
                    "actualNames": sorted(page.locator("#results .atlas-list-title").all_text_contents())}), flush=True)
            else:
                wanted = {k: sorted(v) for k, v in groups.items() if k in ISLAND}
                assert wanted, "No current island groups"
                if "cayo-chests" in wanted:
                    page.wait_for_function("""ids => JSON.stringify([...document.querySelectorAll('.j180-chest-active')]
                        .map(n => 'cayo-chest-' + n.dataset.chest).sort()) === JSON.stringify(ids)""",
                        arg=wanted["cayo-chests"], timeout=40000)
                if "cayo-stashes" in wanted:
                    page.wait_for_function("""ids => JSON.stringify([...document.querySelectorAll('.j4740-stash-pin.is-current')]
                        .map(n => n.dataset.stashId).sort()) === JSON.stringify(ids)""",
                        arg=wanted["cayo-stashes"], timeout=40000)
                # Report exact identities, not merely equal marker counts.
                actual = {}
                if "cayo-chests" in wanted:
                    actual["cayo-chests"] = page.locator(".j180-chest-active").evaluate_all(
                        "nodes => nodes.map(n => 'cayo-chest-' + n.dataset.chest).sort()")
                if "cayo-stashes" in wanted:
                    actual["cayo-stashes"] = page.locator(".j4740-stash-pin.is-current").evaluate_all(
                        "nodes => nodes.map(n => n.dataset.stashId).sort()")
                assert actual == wanted, (actual, wanted)
            print(json.dumps({"path": path, "width": width, "feedStatus": response.status,
                              "expected": wanted, "actual": actual}), flush=True)
            context.close()
    browser.close()
