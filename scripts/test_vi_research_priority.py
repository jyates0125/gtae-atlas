#!/usr/bin/env python3
"""Reviewed snapshot only; no stale raw fallback in the research consumer."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
source=(root/"atlas-research.js").read_text(encoding="utf-8")
manifest=json.loads((root/"data/gtadb-6-manifest.json").read_text())
revision=manifest["upstreamRevision"]
assert "for(const url of ['./data/gtadb-6.json?review="+revision+"'])" in source
assert "if(!reviewedResearchSnapshot(val))continue" in source
assert "if(list.length>0){data=val;origin=url;break}" in source
assert "No GTA VI research landmarks loaded" in source
assert "./gtadb-v6.json" not in source
print("PASS research consumer loads only exact reviewed VI snapshot")
