#!/usr/bin/env node
'use strict';
// No network calls, real passwords, real email addresses, or production keys.
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'..','atlas355-account-auth.js'),'utf8');
for(const registration of [false,true])for(const challenge of [false,true])for(const welcomeEntry of [false,true])test('password recovery and sign-in navigation; challenge='+challenge+' welcome='+welcomeEntry+' registration='+registration,async()=>{
  const elements=new Map();
  function element(id){
    if(elements.has(id))return elements.get(id);
    const e={id,hidden:false,value:'',textContent:'',disabled:false,handlers:{},
      addEventListener(name,fn){this.handlers[name]=fn;},
      querySelector(){return {disabled:false};},closest(){return null;},
      replaceChildren(){},focus(){},append(){},
      async click(){return this.handlers.click?.({preventDefault(){}});},
      async submit(){return this.handlers.submit?.({preventDefault(){}});}};
    elements.set(id,e);return e;
  }
  for(const id of ['j355AuthPanel','j355RecoveryRequestForm','j355RecoveryCodeForm','j355NewPasswordForm','j355SignedIn','j355CloudPanel','j355RegisterForm','j355RegisterToggle'])element(id).hidden=true;
  const recorded={signup:0,reset:0,verify:0,update:0,signout:0,login:0,redirects:[]};
  let member=null,challengeFails=false,serverRejectsCaptcha=false;
  const auth={
    signUp:async(info)=>{assert.equal(info.options.captchaToken,'mock-turnstile-token');assert.match(info.options.emailRedirectTo,/entry=welcome$/);recorded.signup++;return {data:{session:null},error:null};},
    getUser:async()=>({data:{user:member},error:null}),
    resetPasswordForEmail:async(email,options)=>{assert.equal(options.captchaToken,challenge?'mock-turnstile-token':undefined);recorded.reset++;return {error:null};},
    verifyOtp:async(info)=>{assert.equal(info.type,'recovery');assert.equal(info.options.captchaToken,challenge?'mock-turnstile-token':undefined);recorded.verify++;member={id:'test',email:'test@example.invalid'};return {error:null};},
    updateUser:async()=>{recorded.update++;return {error:null};},
    signOut:async()=>{recorded.signout++;member=null;return {error:null};},
    signInWithPassword:async(info)=>{assert.equal(info.options.captchaToken,challenge?'mock-turnstile-token':undefined);recorded.login++;if(serverRejectsCaptcha)return {error:{code:'captcha_failed'}};member={id:'test',email:'test@example.invalid'};return {error:null};},
    onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})
  };
  const win={
    location:{protocol:'https:',search:welcomeEntry?'?entry=welcome':'',hash:'',pathname:'/atlas-account.html',href:'https://example.invalid/atlas-account.html',assign(value){recorded.redirects.push(value);}},
    history:{replaceState(){}},
    TeamJuraAuthConfig:{enabled:true,url:'https://dwqrmgeldssozgdtidla.supabase.co',publishableKey:'sb_publishable_'+'x'.repeat(32),registrationEnabled:registration,turnstileSiteKey:challenge?'0x4'+'t'.repeat(22):null},
    turnstile:challenge?{render(mount,opts){queueMicrotask(()=>challengeFails?opts['error-callback']():opts.callback('mock-turnstile-token'));return 'mock-widget';},remove(){}}:undefined,
    TeamJuraAuthTransport:{isSecure:()=>true},
    AtlasCloudSaves:{createRepository:()=>({})},
    AtlasCloudTransfer:{createTransfer:()=>({namespaces:()=>[]})},
    localStorage:{},
    supabase:{createClient:()=>({auth})}
  };
  const context={window:win,document:{getElementById:element,querySelector:()=>null,createElement:()=>({setAttribute(){},remove(){}})},URL,URLSearchParams,queueMicrotask,setTimeout,clearTimeout};
  vm.runInNewContext(code,context,{timeout:2000});
  await new Promise(r=>setImmediate(r));
  assert.equal(element('j355AuthPanel').hidden,false);
  assert.equal(element('j355NewPasswordForm').hidden,true);
  assert.equal(element('j355RegisterToggle').hidden,!(registration&&challenge));
  await element('j355RegisterToggle').click();
  element('j355RegisterEmail').value='new@example.invalid';
  element('j355RegisterPassword').value='TestPassword123!';
  element('j355RegisterConfirm').value='TestPassword123!';
  if(registration&&challenge){
    challengeFails=true;await element('j355RegisterForm').submit();assert.equal(recorded.signup,0);
    challengeFails=false;element('j355RegisterPassword').value='TestPassword123!';element('j355RegisterConfirm').value='TestPassword123!';
  }
  await element('j355RegisterForm').submit();
  assert.equal(recorded.signup,registration&&challenge?1:0);
  assert.deepEqual(recorded.redirects,[]);
  await element('j355ForgotToggle').click();
  element('j355RecoveryEmail').value='test@example.invalid';
  await element('j355RecoveryRequestForm').submit();
  assert.equal(recorded.reset,1);
  assert.equal(element('j355RecoveryCodeForm').hidden,false);
  element('j355RecoveryCodeEmail').value='test@example.invalid';
  element('j355RecoveryCode').value='123456';
  await element('j355RecoveryCodeForm').submit();
  assert.equal(recorded.verify,1);
  assert.equal(element('j355NewPasswordForm').hidden,false);
  element('j355NewPassword').value=['Test','Password','123','!'].join('');
  element('j355NewPasswordConfirm').value=element('j355NewPassword').value;
  await element('j355NewPasswordForm').submit();
  assert.equal(recorded.update,1);
  assert.equal(recorded.signout,1);
  assert.equal(element('j355LoginForm').hidden,false);
  assert.deepEqual(recorded.redirects,[],'recovery must stay on account page');
  element('j355Email').value='test@example.invalid';
  element('j355Password').value='TestPassword123!';
  if(challenge){
    challengeFails=true;
    await element('j355LoginForm').submit();
    assert.equal(recorded.login,0,'failed challenge must not reach Supabase');
    assert.deepEqual(recorded.redirects,[]);
    challengeFails=false;
    serverRejectsCaptcha=true;
    element('j355Password').value='TestPassword123!';
    await element('j355LoginForm').submit();
    assert.equal(recorded.login,1);
    assert.match(element('j355AuthStatus').textContent,/Security verification was rejected/);
    assert.deepEqual(recorded.redirects,[]);
    serverRejectsCaptcha=false;
    element('j355Password').value='TestPassword123!';
  }
  await element('j355LoginForm').submit();
  assert.equal(recorded.login,challenge?2:1);
  assert.deepEqual(recorded.redirects,welcomeEntry?['./atlas-dashboard.html']:[]);
  if(!welcomeEntry)assert.equal(element('j355CloudPanel').hidden,false);
});
