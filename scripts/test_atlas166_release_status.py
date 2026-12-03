#!/usr/bin/env python3
"""Atlas 16.6: real release-header scope, premium status panel and local-only save truth."""
from pathlib import Path
import importlib.util, tempfile, shutil
r=Path(__file__).resolve().parents[1]
raw=(r/'scripts/audit_published.py').read_text(encoding='utf-8')
assert "blocks.get('/*'" in raw and "allowed_overrides={'/atlas-online.html','/atlas-cayo.html'}" in raw
assert "split('\\\\n\\\\n'" not in raw
headers=(r/'_headers').read_text(encoding='utf-8')
# Preserve the default DENY and exact route allowlist. Cloudflare serves the
# workshop at both its explicit index and directory URL; neither grants
# permission to unrelated pages or third-party frames.
allowed={'/atlas-online.html','/atlas-cayo.html'}
if (r/'assets/forge/banshee-dec02/index.html').is_file():
 allowed.update({'/assets/forge/banshee-dec02/index.html','/assets/forge/banshee-dec02/'})
blocks={}
current=None
for line in headers.splitlines():
 value=line.strip()
 if not value or value.startswith('#'): continue
 if not line.startswith((' ','\t')) and value.startswith('/'):
  current=value
  assert current not in blocks, current
  blocks[current]=[]
 elif current: blocks[current].append(value)
assert 'X-Frame-Options: DENY' in blocks['/*']
assert headers.count('X-Frame-Options: DENY')==1
assert {path for path, rules in blocks.items() if 'X-Frame-Options: SAMEORIGIN' in rules}==allowed
assert {path for path, rules in blocks.items() if '! X-Frame-Options' in rules}==allowed
assert {path for path, rules in blocks.items() if "Content-Security-Policy: frame-ancestors 'self'" in rules}==allowed
for path in allowed:
 assert [rule for rule in blocks[path] if rule.startswith('X-Frame-Options:')]==['X-Frame-Options: SAMEORIGIN']
 assert [rule for rule in blocks[path] if rule.startswith('Content-Security-Policy:')]==["Content-Security-Policy: frame-ancestors 'self'"]
dashboard=(r/'atlas-dashboard.html').read_text(encoding='utf-8')
assert dashboard.count('id="atlas-updates"')==1
assert 'atlas166-update-notice.css?v=166' in dashboard
for phrase in ('quieter hours','not yet synced to an account','Before clearing browser data','No login is required now','Backup &amp; progress options'):
 assert phrase in dashboard,phrase
assert 'id="j166-update-title"' in dashboard and 'href="#atlas-updates"' in dashboard
css=(r/'atlas166-update-notice.css').read_text(encoding='utf-8')
assert css.count('{')==css.count('}') and '@media(max-width:810px)' in css
assert 'legacy' not in css.lower() and '.svg' not in css
print('Atlas 16.6: scoped Cloudflare frame protection, honest update/saves card, mobile layout PASS')
