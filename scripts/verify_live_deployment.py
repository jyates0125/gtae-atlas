#!/usr/bin/env python3
"""Read-only anonymous production or explicitly selected Pages preview probe."""
import argparse
import datetime as dt
import json
import re
import time
import urllib.error
import urllib.request
from urllib.parse import urlsplit

ORIGIN = "https://gtae-online.pages.dev"
SHA = re.compile(r"[0-9a-f]{40}", re.I)

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def validated_origin(origin):
    """Only this project's HTTPS production or single-label preview origins."""
    if not isinstance(origin, str) or not re.fullmatch(r"https://(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)?gtae-online\.pages\.dev/?", origin):
        raise ValueError("Expected a GTAE Pages HTTPS origin")
    return origin.rstrip("/")

def probe(revision, opener=None, origin=ORIGIN):
    origin = validated_origin(origin)
    if not isinstance(revision, str) or not SHA.fullmatch(revision):
        raise ValueError("Expected a full commit SHA")

    opener = opener or urllib.request.build_opener(NoRedirect())
    headers = {"User-Agent": "GTAE-release-verifier/1", "Cache-Control": "no-cache"}
    outcome = {}
    for key, path, limit in (("home", "/", 262144), ("identity", "/atlas-build-identity.json", 8192)):
        req = urllib.request.Request(origin + path + "?release_probe=" + revision, headers=headers)
        try:
            with opener.open(req, timeout=15) as response:
                raw = response.read(limit + 1)
                outcome[key] = {"status": response.status, "contentType": response.headers.get("Content-Type", "")}
                if key == "home":
                    outcome[key]["html"] = response.status == 200 and b"<html" in raw.lower()
                elif len(raw) <= limit:
                    try:
                        identity = json.loads(raw)
                        if not isinstance(identity, dict) or identity.get("schema") != 1:
                            raise ValueError("invalid identity schema")
                        deployed = identity.get("revision")
                        if not isinstance(deployed, str) or not SHA.fullmatch(deployed):
                            raise ValueError("missing deployment SHA")
                        generated = dt.datetime.fromisoformat(identity["generatedAt"].replace("Z", "+00:00"))
                        if generated.tzinfo is None:
                            raise ValueError("missing timestamp offset")
                        outcome[key].update(revision=deployed.lower(), generatedAt=generated.isoformat())
                    except (ValueError, KeyError, TypeError, AttributeError):
                        outcome[key]["error"] = "Invalid build identity payload"
                else:
                    outcome[key]["error"] = "Identity response exceeds size limit"
        except urllib.error.HTTPError as exc:
            # Never print redirect locations (may contain authentication state).
            location = exc.headers.get("Location", "") if exc.headers else ""
            target = urlsplit(location)
            host = (target.hostname or "").lower()
            access = (host == "cloudflareaccess.com" or host.endswith(".cloudflareaccess.com")
                      or target.path.startswith("/cdn-cgi/access/"))
            outcome[key] = {"status": exc.code, "error": "HTTP response refused or redirected",
                            "accessLoginHint": bool(access),
                            "challengeHint": bool(exc.headers and exc.headers.get("cf-mitigated", "").lower() == "challenge")}
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            outcome[key] = {"error": type(exc).__name__, "detail": str(exc)[:200]}
    home, identity = outcome["home"], outcome["identity"]
    outcome["verified"] = bool(home.get("html") and identity.get("status") == 200 and identity.get("revision") == revision.lower())
    outcome["expectedRevision"] = revision.lower()
    outcome["origin"] = origin
    outcome["delivery"] = ("verified" if outcome["verified"] else "access-login-required" if any(v.get("accessLoginHint") for v in (home, identity)) else "challenge" if any(v.get("challengeHint") for v in (home, identity)) else "revision-mismatch" if identity.get("revision") and identity.get("revision") != revision.lower() else "unverified")
    return outcome

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("revision")
    parser.add_argument("--attempts", type=int, default=6)
    parser.add_argument("--origin", default=ORIGIN, help="Explicit GTAE preview origin; production remains the default")
    args = parser.parse_args()
    if not SHA.fullmatch(args.revision) or not 1 <= args.attempts <= 12:
        parser.error("Expected a full commit SHA and 1–12 attempts")
    try:
        origin = validated_origin(args.origin)
    except ValueError as error:
        parser.error(str(error))
    for attempt in range(args.attempts):
        result = probe(args.revision, origin=origin)
        print(json.dumps({"attempt": attempt + 1, **result}), flush=True)
        if result["verified"]:
            return 0
        if origin != ORIGIN and result["delivery"] == "access-login-required":
            return 2  # Interactive access is not a transient build failure.
        if attempt + 1 < args.attempts:
            time.sleep(15)
    return 1

if __name__ == "__main__":
    raise SystemExit(main())
