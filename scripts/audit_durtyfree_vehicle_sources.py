#!/usr/bin/env python3
"""Inspect a pinned upstream source in private QA; never copy raw records into public."""
import hashlib
import json
import sys
import subprocess
from pathlib import Path
PINS = {
    'vehicleModKits.json': '2c83148f677e4410758e4309c199456b8eb33414',
    'vehicles.json': '954baff7a7d6511d013518aeadfdc7e88ef3a56a',
    'vehicleColors.json': 'c7a45ad86d140fbf767b62da3834176e0b99d5c7',
}
REVISION = 'b65684e00f689fdec405c5f1055322c802d3c895'
# Manually checked 2026-11-24: these two exact IDs are absent from the
# pinned snapshot, but separately corroborated by model-specific sources.
# Never count them as matches in the pinned upstream file.
ALTERNATE_EVIDENCE = {
    'horus': ['https://gtadb.net/gta-online/vehicles/horus/',
              'https://www.gtabase.com/vehicles/grand-theft-auto-v/horus'],
    'velenogt': ['https://gta.wiki/w/Veleno_GT',
                 'https://www.gtabase.com/vehicles/grand-theft-auto-v/veleno-gt'],
}
def classify_specialist_ids(expected, ids):
    missing = sorted(set(expected) - ids)
    alternate = {model: ALTERNATE_EVIDENCE[model] for model in missing if model in ALTERNATE_EVIDENCE}
    unresolved = sorted(set(missing) - set(alternate))
    return {'expected': len(set(expected)), 'matched': len(set(expected))-len(missing),
            'missingFromPin': missing, 'separatelyCorroborated': alternate,
            'unresolved': unresolved}

def audit_customization(root):
    from collections import Counter
    vehicles = json.loads((root / 'vehicles.json').read_bytes())
    kits = json.loads((root / 'vehicleModKits.json').read_bytes())
    colors = json.loads((root / 'vehicleColors.json').read_bytes())
    kit_by_name = {k['Name']: k for k in kits}
    if len(kit_by_name) != len(kits):
        raise ValueError('Duplicate mod kit names')
    by_model = {v['Name'].lower(): v for v in vehicles}
    if len(by_model) != len(vehicles):
        raise ValueError('Duplicate vehicle model IDs')
    targets = ['banshee', 'banshee2', 'banshee3']
    family = {}
    for model in targets:
        vehicle = by_model[model]
        names = vehicle['ModKits']
        if not names or any(name not in kit_by_name for name in names):
            raise ValueError(f'{model}: missing kit')
        selected = [kit_by_name[name] for name in names]
        family[model] = {
            'kits': len(selected),
            'visualRecords': sum(len(k['Mods']) for k in selected),
            'statRecords': sum(len(k['StatMods']) for k in selected),
            'visualTypeCounts': dict(sorted(Counter(str(m['Type']) for k in selected for m in k['Mods']).items())),
            'statTypeCounts': dict(sorted(Counter(str(m['Type']) for k in selected for m in k['StatMods']).items())),
            'status': 'source metadata only; visual fit, game availability and reuse rights not established',
        }
    expected = {'PrimarySecondaryColors', 'XenonColors', 'WindowColors', 'NumberPlateTypes'}
    if not expected.issubset(colors):
        raise ValueError('Color schema changed')
    for key in expected:
        rows = colors[key]
        if not isinstance(rows, list) or not rows or len({r['Index'] for r in rows}) != len(rows):
            raise ValueError(f'{key}: invalid or duplicate color IDs')
    paint = colors['PrimarySecondaryColors']
    for row in paint:
        if not isinstance(row.get('ColorHex'), str) or len(row['ColorHex']) not in (6, 8):
            raise ValueError('Unexpected paint color encoding')
        if any(c not in '0123456789abcdefABCDEF' for c in row['ColorHex']):
            raise ValueError('Non-hex paint color encoding')
    referenced = {name for v in vehicles for name in v.get('ModKits', [])}
    return {
        'vehicleCount': len(vehicles), 'kitCount': len(kits),
        'visualRecordCount': sum(len(k['Mods']) for k in kits),
        'vehiclesWithKitReferences': sum(bool(v.get('ModKits')) for v in vehicles),
        'unresolvedKitReferenceCount': len(referenced - set(kit_by_name)),
        'bansheeFamily': family,
        'colorCounts': {key: len(colors[key]) for key in sorted(expected)},
        'paintEncodingLengths': dict(sorted(Counter(str(len(r['ColorHex'])) for r in paint).items())),
        'paintMaterialTypeCounts': dict(sorted(Counter(r['MetallicId'] for r in paint).items())),
        'limits': 'aggregate audit only; no raw color table, meshes, textures, or source code published; mod types and stock/upgrade availability require independent confirmation',
    }

def audit(root):
    reports = {}
    for name, pin in PINS.items():
        raw = (root / name).read_bytes()
        if not 0 < len(raw) <= 100_000_000:
            raise ValueError(f'{name}: unexpected size')
        git_blob = hashlib.sha1(f'blob {len(raw)}\0'.encode() + raw).hexdigest()
        if git_blob != pin:
            raise ValueError(f'{name}: Git blob mismatch')
        data = json.loads(raw)
        if not isinstance(data, (list, dict)):
            raise ValueError(f'{name}: unexpected JSON root')
        rows = data if isinstance(data, list) else list(data.values())
        keys = sorted({key for row in rows if isinstance(row, dict) for key in row})
        reports[name] = {'bytes': len(raw), 'gitBlob': git_blob, 'sha256': hashlib.sha256(raw).hexdigest(),
                         'rootType': type(data).__name__, 'rootEntries': len(rows), 'recordKeys': keys}
        print(f'{name}: verified Git blob; {len(rows)} root entries', flush=True)
        if name == 'vehicles.json':
            repo = Path(__file__).resolve().parents[1]
            expected = json.loads(subprocess.check_output(['node','-e',"const f=require('./atlas256-forge-geometry.js');console.log(JSON.stringify([...new Set([...f.specialtyModels('hsw'),...f.specialtyModels('bennys')])].sort()))"], cwd=repo, text=True))
            ids = set()
            for row in rows:
                if isinstance(row, dict):
                    for key, value in row.items():
                        if key.lower() in {'name', 'modelname', 'model', 'spawnname'} and isinstance(value, str):
                            ids.add(value.lower())
            coverage = classify_specialist_ids(expected, ids)
            reports[name]['specialistModelIDs'] = coverage
            print(f"Specialist IDs: {coverage['matched']}/{coverage['expected']} pinned matches; separately corroborated: {list(coverage['separatelyCorroborated'])}; unresolved: {coverage['unresolved']}", flush=True)
            if coverage['unresolved']:
                raise ValueError('Unresolved specialist model IDs; verify against the upstream version before release')

    return {'revision': REVISION, 'publication': 'private schema audit only; no import approval', 'files': reports, 'customization': audit_customization(root)}
if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit('usage: audit_durtyfree_vehicle_sources.py SOURCE_DIR REPORT_JSON')
    result = audit(Path(sys.argv[1]))
    Path(sys.argv[2]).write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
