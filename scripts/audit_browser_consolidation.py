#!/usr/bin/env python3
"""Prove the six duplicate removals and the exact additive player release gate."""
import re
import subprocess
from pathlib import Path
from collections import Counter

BASE = "6872bf4b0fa0ab91cb2dbc588a9b4451fc69d0d2"
PATH = ".github/workflows/team-jura-release.yml"
SCRIPTS = {
    "python scripts/test_atlas171_browser.py",
    "python scripts/test_atlas186_route_browser.py",
    "python scripts/test_atlas220_vi_mobile_browser.py",
}
BROAD = {"chromium-and-static", "microsoft-edge"}
FOCUS = {"atlas22-focus-chromium", "atlas22-focus-edge"}
OLD = "Verify Cayo mission board and capture phone/desktop screenshots"
NEW = "Verify classic worlds, offline recovery, navigation and VI feature journeys"

def process(source, remove=False):
    job = ""
    counts = Counter()
    output = []
    for line in source.splitlines(keepends=True):
        match = re.fullmatch(r"  ([\w-]+):\s*", line)
        if match:
            job = match[1]
        command = line.strip().removeprefix("run: ")
        if command in SCRIPTS:
            counts[job, command] += 1
            if remove and job in BROAD:
                continue
        if remove and job in BROAD and "name: "+OLD in line:
            line = line.replace(OLD, NEW)
        output.append(line)
    return "".join(output), counts

# Reviewed additive gate. Keep its exact contents under proof; do not permit
# unrelated workflow edits, missing test calls, or relaxed packaging dependencies.
PLAYER_GATE = "  # Validate recent player journeys on the combined release tree, not only\n  # the earlier feature PRs. This is a required dependency of packaging.\n  player-workspaces:\n    if: github.event_name == 'workflow_dispatch' || startsWith(github.head_ref, 'release/')\n    strategy:\n      fail-fast: false\n      matrix:\n        include:\n          - os: ubuntu-24.04\n            browser: chromium\n          - os: windows-latest\n            browser: msedge\n    runs-on: ${{ matrix.os }}\n    timeout-minutes: 18\n    env:\n      ATLAS_BROWSER: ${{ matrix.browser }}\n    steps:\n      - uses: actions/checkout@v4\n        with:\n          ref: ${{ github.event.pull_request.head.sha || github.sha }}\n          persist-credentials: false\n      - uses: actions/setup-node@v4\n        with:\n          node-version: '22'\n      - uses: actions/setup-python@v5\n        with:\n          python-version: '3.12'\n      - name: Verify player and crew logic, and build exact release\n        shell: bash\n        run: |\n          node scripts/test_atlas4730_gameplay_legend.cjs\n          node scripts/test_atlas140_crew_profiles.cjs\n          node scripts/build-cloudflare.cjs\n          python scripts/audit_published.py\n      - run: python -m pip install playwright==1.58.0\n      - if: matrix.browser == 'chromium'\n        run: python -m playwright install --with-deps chromium\n      - if: matrix.browser == 'msedge'\n        run: python -m playwright install msedge\n      - name: Verify canonical navigation and current activity links\n        run: python scripts/test_atlas4724_navigation_journeys.py\n      - name: Verify filters, layer search and directions\n        run: python scripts/test_atlas4732_player_map_browser.py\n      - name: Verify local profiles and guest backup recovery\n        run: python scripts/test_atlas140_crew_profiles_browser.py\n"
OLD_NEEDS = "needs: [chromium-and-static, microsoft-edge, atlas22-focus-chromium, atlas22-focus-edge]"
NEW_NEEDS = "needs: [chromium-and-static, microsoft-edge, atlas22-focus-chromium, atlas22-focus-edge, player-workspaces]"

def main():
    before = subprocess.check_output(["git", "show", BASE+":"+PATH]).decode()
    after = Path(PATH).read_bytes().decode()
    expected, old_counts = process(before, True)
    _, new_counts = process(after)
    assert expected.count("  validated-zip:\n") == 1
    assert expected.count(OLD_NEEDS) == 1
    expected = expected.replace("  validated-zip:\n", PLAYER_GATE + "  validated-zip:\n").replace(OLD_NEEDS, NEW_NEEDS)
    # Owner-directed additive portrait readiness gate and fail-closed package ordering.
    # Derive the exact reviewed delta from the historical workflow; any other
    # edit still fails this proof, including removed tests or weakened dependencies.
    for engine in ("chromium", "msedge"):
        anchor = (
            "      - name: Test character portraits, world navigation and private routes\n"
            "        env:\n"
            f"          ATLAS_BROWSER: {engine}\n"
            "        run: python scripts/test_atlas_character_portraits.py"
        )
        extra = (
            "\n      - name: Verify decoded character profiles at four viewport sizes\n"
            "        env:\n"
            f"          ATLAS_BROWSER: {engine}\n"
            "        run: python scripts/test_atlas304_character_archive_browser.py"
        )
        assert expected.count(anchor) == 1
        expected = expected.replace(anchor, anchor + extra)
    # Exact additive consolidated Leonida gate in both player-workspace engines.
    anchor = "      - name: Verify local profiles and guest backup recovery\n        run: python scripts/test_atlas140_crew_profiles_browser.py\n"
    extra = "      - name: Verify Leonida hunt, scoped progress and journal draft recovery\n        run: |\n          python scripts/test_leonida_discovery_browser.py\n          python scripts/test_leonida_journey_draft_browser.py\n"
    assert expected.count(anchor) == 1
    expected = expected.replace(anchor, anchor + extra)
    # Exact additive Story and Garage gate in both release matrix engines.
    story_garage = "      - name: Verify VI chapter discovery and modern crew navigation\n        run: python scripts/test_vi_story_crew_browser.py\n      - name: Verify Garage ownership, Workshop designs and Showroom navigation\n        run: python scripts/test_forge_garage_entry_browser.py\n"
    assert expected.count("  validated-zip:\n") == 1
    expected = expected.replace("  validated-zip:\n", story_garage + "  validated-zip:\n")
    upload = (
        "      - uses: actions/upload-artifact@v4\n"
        "        with:\n"
        "          name: team-jura-atlas-cloudflare-validated-after-chromium-and-edge\n"
        "          path: public/\n"
        "          include-hidden-files: true\n"
        "          if-no-files-found: error\n"
        "          retention-days: 21\n"
    )
    art_gate = (
        "      - name: Owner visual signoff — prevent artwork regression release\n"
        "        run: python scripts/test_atlas151_visual_release.py\n"
    )
    assert expected.count(upload + art_gate) == 1
    expected = expected.replace(upload + art_gate, art_gate + upload)
    # Reviewed trigger correction: every main promotion runs all six jobs.
    old_gate = "if: github.event_name == 'workflow_dispatch' || startsWith(github.head_ref, 'release/')"
    new_gate = "if: github.event_name == 'workflow_dispatch' || github.base_ref == 'main'"
    assert expected.count(old_gate) == 6
    expected = expected.replace(old_gate, new_gate)
    assert after.count(new_gate) == 6
    assert after == expected, "Unexpected workflow changes; review required"
    assert old_counts == Counter({(j, s): 1 for j in BROAD | FOCUS for s in SCRIPTS}), old_counts
    assert new_counts == Counter({(j, s): 1 for j in FOCUS for s in SCRIPTS}), new_counts
    assert after.count(NEW_NEEDS) == 1
    print("PASS: both decoded portrait browser checks mandatory; artwork gate precedes validated artifact upload")
    print("PASS: exactly six duplicate invocations removed; all six distinct browser/feature checks preserved")
    print("PASS: exact additive Chromium/Edge player gate and mandatory packaging dependency; all other commands, gates and permissions identical except the exact portrait, Leonida, Story, Garage and artwork-before-upload additions")

if __name__ == "__main__":
    main()
