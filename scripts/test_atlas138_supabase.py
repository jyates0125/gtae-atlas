#!/usr/bin/env python3
"""Atlas 13.8: check proposed SQL and prevent premature auth activation."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
schema = (root / "docs/ATLAS138-SUPABASE-SCHEMA.sql").read_text()
verify = (root / "docs/ATLAS138-SUPABASE-VERIFY.sql").read_text()
account = (root / "atlas-account.html").read_text()
security = (root / "docs/ATLAS138-SUPABASE-SECURITY.md").read_text()
assert "create table if not exists public.atlas_saves" in schema
assert "references auth.users(id) on delete cascade" in schema
assert "enable row level security" in schema
assert "force row level security" in schema
assert "revoke all on table public.atlas_saves from public, anon, authenticated" in schema
for command in ("select", "insert", "update", "delete"):
    assert f"for {command} to authenticated" in schema, command
assert schema.count("with check ((select auth.uid()) = user_id)") == 2
assert schema.count("using ((select auth.uid()) = user_id)") == 3
assert "has_table_privilege('anon'" in verify
assert "authenticated_can_truncate" in verify and "authenticated_can_trigger" in verify
assert "20261121043647_harden_atlas_save_table_privileges.sql" in security
assert "relforcerowsecurity" in verify
assert "pg_policies" in verify
assert "does NOT test two-user isolation" in verify
assert "Sign in · Deferred" in account
assert re.search(r'<button\b[^>]*\bdisabled\b[^>]*>Sign in · Deferred</button>',account)
# Account fields are permitted only inside the opt-in hidden panel.
from html.parser import HTMLParser
class AuthGate(HTMLParser):
    def __init__(self):
        super().__init__()
        self.sections = []
        self.inputs = 0
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag == "section":
            self.sections.append(d.get("id") == "j355AuthPanel" and "hidden" in d)
        if tag == "input" and d.get("type", "").lower() in ("password", "email"):
            assert any(self.sections), "credential input outside the hidden account panel"
            self.inputs += 1
    def handle_endtag(self, tag):
        if tag == "section" and self.sections:
            self.sections.pop()
gate = AuthGate()
gate.feed(account)
assert gate.inputs >= 2
config = (root / "atlas355-auth-config.js").read_text()
assert "enabled:false" in config and "publishableKey:null" in config
auth = (root / "atlas355-account-auth.js").read_text()
assert "config.enabled!==true)return" in auth
assert "TeamJuraAuthTransport" in auth
assert "sb_secret_" not in auth
assert "Account sign-ins and cloud synchronization are deferred." in account
assert "https://dwqrmgeldssozgdtidla.supabase.co" in security
# Do not accidentally embed supplied public key or service-role credentials in the new docs.
for filename in ("ATLAS138-SUPABASE-SCHEMA.sql","ATLAS138-SUPABASE-VERIFY.sql","ATLAS138-SUPABASE-SECURITY.md"):
    text=(root / "docs" / filename).read_text()
    assert not re.search(r"sb_(?:publishable|secret)_[A-Za-z0-9_-]{12,}",text),filename
print("PASS Atlas 13.8 security foundation static checks (not a live auth/RLS test)")
