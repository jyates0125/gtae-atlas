#!/usr/bin/env node
/* Atlas 35.5 — focused, offline auth release guard.
 * No credentials, network requests, test accounts, or database writes.
 */
'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const cp=require('node:child_process');
const assert=require('node:assert/strict');
const {join}=require('node:path');
const root=join(__dirname,'..');
const read=path=>fs.readFileSync(join(root,path),'utf8');
const html=read('atlas-account.html');
const source=read('atlas355-account-auth.js');
const buildSource=read('scripts/build-cloudflare.cjs');
const headers=read('_headers');
for(const path of ['atlas355-account-auth.js','atlas355-auth-config.js','atlas140-cloud-saves.js','atlas144-cloud-transfer.js','scripts/build-cloudflare.cjs']){
  cp.execFileSync(process.execPath,['--check',join(root,path)],{timeout:15000});
}
for(const needle of ['id="j355LoginForm"','data-atlas-auth-form','id="j355CloudSlots"','id="j355SignOut"',
    'id="j131Export"','id="j131Import"','Sign in · Deferred',
    'id="j355ForgotToggle"','id="j355RecoveryRequestForm"','id="j355RecoveryCodeForm"',
    'id="j355RecoveryCode"','id="j355NewPasswordForm"']){
  assert(html.includes(needle),'missing account/guest guard '+needle);
}
assert(html.indexOf('class="j131-account-hero"')<html.indexOf('id="j355AuthPanel"'),'approved artwork precedes account controls');
assert(html.includes('class="j355-entry-grid"')&&html.includes('j355-visitor-card'),'responsive two-card entry');
assert(source.includes('auth.signInWithPassword'));
assert(source.includes('auth.signOut'));
assert(source.includes('auth.resetPasswordForEmail'));
assert(source.includes('auth.updateUser({password})'));
assert(source.includes("event==='PASSWORD_RECOVERY'"));
assert(source.includes("client.auth.verifyOtp({email,token,type:'recovery',options:{captchaToken}})"));
assert(source.includes("client.auth.verifyOtp({token_hash:recoveryTokenHash,type:'recovery'})"));
assert(source.includes("error.code==='over_email_send_rate_limit'"));
assert(source.includes("window.history.replaceState"));
assert(source.includes("if(!client||loading||!recoveryVerified)return"));
assert(source.includes('AtlasCloudTransfer.createTransfer'));
assert(source.includes('consent:true'));
assert(source.includes('window.confirm'));
assert(source.includes('TeamJuraAuthTransport'));
assert(!source.includes('sb_secret_'));
assert(headers.includes("script-src 'self' https://cdn.jsdelivr.net"));
assert(headers.includes("connect-src 'self' https://dwqrmgeldssozgdtidla.supabase.co"));
assert(headers.includes('/atlas355-auth-config.js\n  Cache-Control: no-store'));
assert(buildSource.includes("GTAE_ATLAS_AUTH_ENABLED"));
assert(buildSource.includes("GTAE_SUPABASE_PUBLISHABLE_KEY"));
assert(!/sb_publishable_[A-Za-z0-9_-]{24,}/.test(source));
assert(!/sb_publishable_[A-Za-z0-9_-]{24,}/.test(buildSource));
function build(extra){
  const env={...process.env,GTAE_ATLAS_AUTH_ENABLED:'false',GTAE_SUPABASE_PUBLISHABLE_KEY:'',CF_PAGES_BRANCH:'',CF_PAGES:'',CF_PAGES_URL:'',GTAE_AUTH_OFFLINE_QA:'true',GTAE_TURNSTILE_SITE_KEY:'',GTAE_TURNSTILE_ENABLED:'false',GTAE_ATLAS_REGISTRATION_ENABLED:'',...extra};
  return cp.spawnSync(process.execPath,['scripts/build-cloudflare.cjs'],{cwd:root,env,encoding:'utf8',timeout:60000});
}
function config(){
  const sandbox={window:{}};
  vm.runInNewContext(read('public/atlas355-auth-config.js'),sandbox,{timeout:1000});
  return sandbox.window.TeamJuraAuthConfig;
}
let r=build({});
assert.equal(r.status,0,'default build: '+r.stderr);
assert.equal(config().enabled,false,'no sign-in without explicit opt-in');
assert.equal(config().publishableKey,null);
assert.equal(config().registrationEnabled,false);
assert.equal(config().turnstileSiteKey,null);
assert(source.includes('withCaptcha(recoveryRequest'));
assert(source.includes('withCaptcha(recoveryCodeForm'));
assert(headers.includes('frame-src https://challenges.cloudflare.com'));
assert.equal(fs.existsSync(join(root,'public/atlas355-account-auth.js')),true);
const invalid=build({GTAE_ATLAS_AUTH_ENABLED:'true',GTAE_SUPABASE_PUBLISHABLE_KEY:'sb_secret_not_allowed'});
assert.notEqual(invalid.status,0,'must reject secret key at build time');
const fakeKey='sb_publishable_'+'t'.repeat(30);
const prod=build({CF_PAGES_BRANCH:'main',GTAE_ATLAS_AUTH_ENABLED:'true',GTAE_SUPABASE_PUBLISHABLE_KEY:fakeKey});
assert.notEqual(prod.status,0,'unidentified main deployment must reject account activation');
const fakeSiteKey='0x4'+'t'.repeat(22);
r=build({GTAE_ATLAS_AUTH_ENABLED:'true',GTAE_SUPABASE_PUBLISHABLE_KEY:fakeKey,GTAE_TURNSTILE_SITE_KEY:fakeSiteKey});
assert.equal(r.status,0,'enabled test build: '+r.stderr);
assert.equal(config().enabled,true);
assert.equal(config().url,'https://dwqrmgeldssozgdtidla.supabase.co');
assert.equal(config().publishableKey,fakeKey);
assert.equal(config().turnstileSiteKey,fakeSiteKey);
assert.equal(config().registrationEnabled,false);
assert(!read('public/atlas-account.html').includes('Sign in · Deferred'),'no disabled CTA on enabled member page');
assert(!read('public/atlas-account.html').includes('Cloud synchronization is a future optional feature'));
assert(read('public/atlas-account.html').includes('id="j355LoginForm"'));
assert(read('public/atlas-account.html').includes('id="j131Export"'));
assert(read('public/atlas-policies.html').includes('Automatic cloud syncing and public account registration are not available.'));
assert.match(read('public/index.html'),/class="action outline j4728-signin" href="\.\/atlas-account\.html\?entry=welcome"/);
const prodEnv={CF_PAGES:'1',CF_PAGES_BRANCH:'main',CF_PAGES_URL:'https://test-deploy.gtae-online.pages.dev',GTAE_ATLAS_AUTH_ENABLED:'true',GTAE_SUPABASE_PUBLISHABLE_KEY:fakeKey};
r=build(prodEnv);
assert.equal(r.status,0,'canonical production member release: '+r.stderr);
assert.equal(config().enabled,true);
assert.equal(config().turnstileSiteKey,null,'CAPTCHA off by default, no new site key required');
assert.match(read('public/index.html'),/class="action outline j4728-signin" href="\.\/atlas-account\.html\?entry=welcome"/);
assert.match(read('public/index.html'),/Continue as Guest/);
const manifest=JSON.parse(read('public/release-manifest.json'));
assert.equal(manifest.files.find(x=>x.path==='index.html').sha256,require('node:crypto').createHash('sha256').update(read('public/index.html')).digest('hex'));
r=build({...prodEnv,GTAE_ATLAS_AUTH_ENABLED:'',GTAE_SUPABASE_PUBLISHABLE_KEY:''});
assert.equal(r.status,0,'production defaults to existing-member access without dashboard configuration: '+r.stderr);
assert.equal(config().enabled,true);
assert.equal(config().publishableKey,require('./atlas355-public-project.cjs').publishableKey);
assert.equal(config().turnstileSiteKey,null);
r=build({...prodEnv,GTAE_TURNSTILE_ENABLED:'true'});
assert.notEqual(r.status,0,'explicit CAPTCHA activation without a public key must fail the build');
r=build({...prodEnv,GTAE_TURNSTILE_ENABLED:'true',GTAE_TURNSTILE_SITE_KEY:fakeSiteKey});
assert.equal(r.status,0,'opt-in production CAPTCHA config: '+r.stderr);
assert.equal(config().turnstileSiteKey,fakeSiteKey);
assert.equal(config().registrationEnabled,true,'canonical production with CAPTCHA defaults to open registration');
r=build({...prodEnv,GTAE_TURNSTILE_ENABLED:'true',GTAE_TURNSTILE_SITE_KEY:fakeSiteKey,GTAE_ATLAS_REGISTRATION_ENABLED:'false'});
assert.equal(r.status,0);assert.equal(config().registrationEnabled,false,'explicit emergency registration disable remains available');
r=build({...prodEnv,GTAE_TURNSTILE_ENABLED:'true',GTAE_TURNSTILE_SITE_KEY:fakeSiteKey,GTAE_ATLAS_REGISTRATION_ENABLED:'true'});
assert.equal(r.status,0,'registration opt-in build: '+r.stderr);
assert.equal(config().registrationEnabled,true);
assert(read('public/atlas-policies.html').includes('account confirmation and recovery email'));
r=build({...prodEnv,GTAE_TURNSTILE_ENABLED:'false',GTAE_TURNSTILE_SITE_KEY:fakeSiteKey,GTAE_ATLAS_REGISTRATION_ENABLED:'true'});
assert.equal(r.status,0);
assert.equal(config().turnstileSiteKey,null,'production switch off ignores stale widget key');
assert.equal(config().registrationEnabled,false,'registration requires CAPTCHA');
r=build({...prodEnv,GTAE_ATLAS_AUTH_ENABLED:'false'});
assert.equal(r.status,0,'production disable switch must remain effective: '+r.stderr);
assert.equal(config().enabled,false);
assert.match(read('public/index.html'),/class="action outline j4728-signin" disabled/);
r=build({...prodEnv,CF_PAGES_URL:'https://test-deploy.team-jura-atlas-preview.pages.dev'});
assert.equal(r.status,0,'legacy backup deployment must remain available: '+r.stderr);
assert.equal(config().enabled,false);
assert.match(read('public/index.html'),/class="action outline j4728-signin" disabled/);
cp.execFileSync(process.execPath,['--check',join(root,'public/atlas355-auth-config.js')],{timeout:15000});
r=build({});
assert.equal(r.status,0,'cleanup build: '+r.stderr);
assert.equal(config().enabled,false,'test key should not remain in the build');
assert(read('public/atlas-account.html').includes('Sign in · Deferred'),'disabled guest-only build retains honest fallback');
assert(!read('public/atlas355-auth-config.js').includes(fakeKey));
console.log('PASS Atlas 35.5: existing verified-account UI, guest backup preservation, pinned SDK, HTTPS/CSP, disabled/default and enabled/test builds, no secret keys.');
