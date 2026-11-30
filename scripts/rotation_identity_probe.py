"""Exact build identity gate shared by the public rotation browser probe."""
import json
import re
import time
import urllib.request
from verify_live_deployment import probe, ORIGIN

LOCAL = "http://127.0.0.1:8765"

def observe(origin, revision, opener=None):
    if origin not in (ORIGIN, LOCAL) or not re.fullmatch(r"[0-9a-f]{40}", revision):
        raise ValueError("Unexpected rotation identity target")
    if origin == ORIGIN:
        return probe(revision, opener=opener, origin=origin)
    # The local built candidate has no external network/access requirement.
    try:
        op = opener or urllib.request.build_opener()
        req = urllib.request.Request(origin + "/atlas-build-identity.json?release_probe=" + revision,
                                     headers={"Cache-Control": "no-cache"})
        with op.open(req, timeout=10) as response:
            identity = json.loads(response.read(8193))
        return {"verified": identity.get("schema") == 1 and identity.get("revision") == revision,
                "identity": {"revision": identity.get("revision")}, "origin": origin}
    except (OSError, ValueError, AttributeError) as exc:
        return {"verified": False, "error": type(exc).__name__, "origin": origin}

def verify_identity(origin, revision, *, attempts=None, observer=observe, sleep=time.sleep):
    attempts = attempts if attempts is not None else (12 if origin == ORIGIN else 60)
    for attempt in range(attempts):
        result = observer(origin, revision)
        print(json.dumps({"phase": "identity-observation", "attempt": attempt+1, **result}), flush=True)
        if result.get("verified") is True:
            print(json.dumps({"phase": "exact-build", "origin": origin, "revision": revision}), flush=True)
            return
        if attempt+1 < attempts:
            sleep(5)
    raise AssertionError(f"Expected deployment revision not observed: {revision}")
