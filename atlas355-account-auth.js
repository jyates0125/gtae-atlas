/* Atlas 35.5 · existing confirmed-email accounts only.
 * Email recovery requires eligible SMTP delivery and successful verification.
 * A public publishable key is injected by Cloudflare at build time only after
 * explicit enablement. Database RLS, not browser checks, enforces ownership.
 */
(()=>{'use strict';
 const $=id=>document.getElementById(id);
 const root=$('j355AuthPanel'), config=window.TeamJuraAuthConfig;
 if(!root||!config||config.enabled!==true)return;
 const safeUrl='https://dwqrmgeldssozgdtidla.supabase.co';
 const keyPattern=/^sb_publishable_[A-Za-z0-9_-]{12,}$/;
 const status=text=>{if($('j355AuthStatus'))$('j355AuthStatus').textContent=String(text)};
 const niceError=e=>{
   const codes={CONFLICT:'The saved version changed. Review this category again before transferring.',
    NO_LOCAL_PROGRESS:'No local progress was found in this category.',
    INVALID_LOCAL_PROGRESS:'This saved progress is not valid JSON. Export a manual backup before making repairs.',
    TOO_LARGE:'This category is too large for a cloud save. Use a manual backup instead.',
    STORAGE_ERROR:'This browser could not store that record. Your previous progress was preserved where possible.',
    REMOTE_FORMAT:'The cloud version uses an unexpected format. No changes were made.',
    LOCAL_CONFLICT:'Review the existing device progress before overwriting it.',
    REMOTE_ERROR:'The cloud request did not complete. Try again.',
    NOT_AUTHENTICATED:'This session expired. Please sign in again.'};
   return codes[e?.code]||'That operation did not complete. No automatic overwrite was attempted.';
 };
 if(config.url!==safeUrl||typeof config.publishableKey!=='string'||!keyPattern.test(config.publishableKey)){
   status('Account configuration is invalid. Guest access and local backups remain available.');
   return;
 }
 root.hidden=false;
 const legacy=$('cloudTitle')?.closest('.j131-account-panel');
 if(legacy){
   const eyebrow=legacy.querySelector('.eyebrow');
   if(eyebrow)eyebrow.textContent=config.registrationEnabled===true?'OPTIONAL ATLAS ACCOUNTS':'VERIFIED MEMBERS · CONTROLLED EARLY ACCESS';
   const oldButton=legacy.querySelector('button[disabled]');
   if(oldButton)oldButton.hidden=true;
 }
 if($('cloudTitle'))$('cloudTitle').textContent='Sign in and manage cloud saves';
 if($('accountNotice'))$('accountNotice').textContent=config.registrationEnabled===true?'Sign-in is optional. Create an account and confirm your email, or sign in.':'Sign-in is optional. We support existing confirmed email accounts during testing; new public registrations are not available yet.';
 const footer=document.querySelector('.footer>small');
 if(footer)footer.textContent='Optional member accounts. Guest play and device backups remain available.';
 if(!window.TeamJuraAuthTransport?.isSecure?.()){
   $('j355LoginForm').hidden=true;
   status('Account sign-in requires a top-level HTTPS page. Continue as guest on this device.');
   return;
 }
 let client=null,repository=null,transfer=null,memberId=null;
 let loading=false;
 // A URL flag alone is NOT proof of recovery. A real verified recovery session
 // or a verified one-time code is required before permitting a password update.
 const params=new URLSearchParams(window.location.search);
 const welcomeEntry=params.get('entry')==='welcome';
 let returningHome=false;
 const recoveryHash=window.location.hash||'';
 const recoveryTokenHash=params.get('token_hash');
 let recoveryPending=/(?:^|[&#])type=recovery(?:[&#]|$)/.test(recoveryHash)
   || params.get('type')==='recovery';
 let recoveryVerified=false;
 let recoveryRedirectError=params.get('error_code')||params.get('error')||
   (recoveryHash.includes('error=')?'expired_or_invalid':'');
 const registrationEnabled=config.registrationEnabled===true&&typeof config.turnstileSiteKey==='string'&&/^0x4[A-Za-z0-9_-]{15,60}$/.test(config.turnstileSiteKey);
 const registerToggle=$('j355RegisterToggle'),registerForm=$('j355RegisterForm');
 let registering=false,registrationSubmitting=false;
 function setRegistering(value){
   registering=registrationEnabled&&value;
   registerForm.hidden=!registering;
   registerToggle.hidden=!registrationEnabled||registering;
   $('j355LoginForm').hidden=registering;
   $('j355ForgotToggle').hidden=registering;
   if(!registering){$('j355RegisterPassword').value='';$('j355RegisterConfirm').value='';}
 }
 const recoveryToggle=$('j355ForgotToggle');
 const recoveryRequest=$('j355RecoveryRequestForm');
 const recoveryCodeForm=$('j355RecoveryCodeForm');
 const recoveryPassword=$('j355NewPasswordForm');
 // Strip sensitive token-hashes from the address bar immediately. Hash-based
 // implicit-flow tokens are left for the official SDK to consume.
 if(recoveryTokenHash||recoveryRedirectError){
   try{window.history.replaceState(null,'',window.location.pathname);}catch(_){}
 }
 const slots=new Map();
 const labels={
  story_progress:'GTA V story progress',passport:'Atlas Passport',
  collection_hq:'Collection headquarters',collectible_checklist:'Collectible checklist',
  owned_vehicles:'Owned vehicles',parking_ledger:'Parking ledger',
  garage_details:'Garage details',forge_named_builds:'FORGE named vehicle builds',map_routes:'Saved routes',map_favorites:'Map favorites'
 };
 const msg=(item,text)=>{item.querySelector('.j355-slot-status').textContent=text};
 const btn=(text)=>{const b=document.createElement('button');b.type='button';b.textContent=text;return b};
 function renderSlots(){
   if(!$('j355CloudSlots')||!transfer)return;
   $('j355CloudSlots').replaceChildren();
   slots.clear();
   for(const name of transfer.namespaces()){
     const article=document.createElement('article');
     article.className='j355-slot';
     const heading=document.createElement('strong');
     heading.textContent=labels[name]||name;
     const note=document.createElement('p');
     note.className='j355-slot-status';note.setAttribute('role','status');
     note.textContent='Select Review to compare this device and your cloud version.';
     const controls=document.createElement('div');controls.className='j355-slot-actions';
     const review=btn('Review'),upload=btn('Upload'),download=btn('Restore');
     upload.disabled=true;download.disabled=true;
     controls.append(review,upload,download);
     article.append(heading,controls,note);
     $('j355CloudSlots').append(article);
     const state={name,article,review,upload,download,inspection:null,busy:false};
     slots.set(name,state);
     review.addEventListener('click',()=>inspect(state));
     upload.addEventListener('click',()=>transferAction(state,'upload'));
     download.addEventListener('click',()=>transferAction(state,'download'));
   }
 }
 async function inspect(s){
   if(s.busy||!transfer)return;
   s.busy=true;s.review.disabled=true;s.upload.disabled=true;s.download.disabled=true;
   msg(s.article,'Checking this device and your account...');
   try{
     const info=await transfer.inspect(s.name);
     s.inspection=info;
     const local=info.localExists?'On this device':'No device progress';
     const remote=info.cloudExists?'In your cloud (revision '+info.cloudRevision+')':'No cloud copy';
     msg(s.article,local+' · '+remote+(info.same?' · Already identical':''));
     s.upload.disabled=!info.localExists||info.same;
     s.download.disabled=!info.cloudExists||info.same;
   }catch(error){s.inspection=null;msg(s.article,niceError(error));}
   finally{s.busy=false;s.review.disabled=false;}
 }
 async function transferAction(s,direction){
   if(s.busy||!transfer||!s.inspection)return;
   const info=s.inspection;
   if(direction==='upload'&&(!info.localExists||info.same))return;
   if(direction==='download'&&(!info.cloudExists||info.same))return;
   const message=direction==='upload'
     ?(info.cloudExists?'Replace this cloud category with your current DEVICE data? The earlier cloud revision will be overwritten.':'Make a new private CLOUD copy of this device category?')
     :(info.localExists?'Restore this CLOUD category onto this DEVICE? Its existing local data will be replaced. Export a manual backup first.':'Restore this cloud category onto this device?');
   if(!window.confirm(message))return;
   s.busy=true;s.review.disabled=true;s.upload.disabled=true;s.download.disabled=true;
   msg(s.article,direction==='upload'?'Uploading selected progress...':'Restoring selected progress...');
   try{
     const result=direction==='upload'
      ?await transfer.upload(s.name,{consent:true,mode:info.cloudExists?'replace':'create',expectedRevision:info.cloudRevision})
      :await transfer.download(s.name,{consent:true,overwriteLocal:info.localExists});
     s.inspection=null;
     msg(s.article,'Completed: '+result.status+'. Review this category again to see its latest state.');
   }catch(error){s.inspection=null;msg(s.article,niceError(error));}
   finally{s.busy=false;s.review.disabled=false;}
 }
 async function renderAuth(){
   if(!client||registrationSubmitting)return;
   let user=null;
   try{
     const response=await client.auth.getUser();
     user=response?.error?null:response?.data?.user||null;
   }catch{user=null}
   const id=user?.id||null;
   if(user||recoveryVerified||recoveryPending||recoveryRedirectError){registering=false;registerForm.hidden=true;registerToggle.hidden=true;}
   else registerToggle.hidden=!registrationEnabled||registering||!recoveryRequest.hidden||!recoveryCodeForm.hidden;
   if(id!==memberId){memberId=id;slots.clear();if($('j355CloudSlots'))$('j355CloudSlots').replaceChildren();}
   if(recoveryVerified){
     $('j355LoginForm').hidden=true;
     $('j355SignedIn').hidden=true;
     $('j355CloudPanel').hidden=true;
     recoveryToggle.hidden=true;recoveryRequest.hidden=true;recoveryCodeForm.hidden=true;
     recoveryPassword.hidden=!user;
     status(user?'Recovery verified. Enter and confirm your new password below.':
       'The recovery session is no longer active. Request another link or use an unused code.');
     return;
   }
   recoveryPassword.hidden=true;
   if(recoveryPending||recoveryRedirectError){
     $('j355LoginForm').hidden=true;$('j355SignedIn').hidden=true;$('j355CloudPanel').hidden=true;
     recoveryToggle.hidden=true;
     if(recoveryCodeForm.hidden)recoveryRequest.hidden=false;
     status(recoveryRedirectError?
       'The recovery link could not be verified. If your email contains a six-digit code, verify that code instead. Do not keep opening the same expired link.':
       'Checking recovery link. If it does not verify, use a six-digit code from your Supabase recovery email or request another link.');
     return;
   }
   if(user){recoveryToggle.hidden=true;recoveryRequest.hidden=true;recoveryCodeForm.hidden=true;}
   else if(recoveryRequest.hidden&&recoveryCodeForm.hidden)recoveryToggle.hidden=false;
   $('j355LoginForm').hidden=!!user||registering||!recoveryRequest.hidden||!recoveryCodeForm.hidden;
   if(registering)recoveryToggle.hidden=true;
   $('j355SignedIn').hidden=!user;
   $('j355CloudPanel').hidden=!user;
   if(!user){if(!registering)status(registrationEnabled?'Sign in or create a free Atlas account.':'Sign in using an existing confirmed Atlas email account.');return;}
   // Only welcome-entry sessions go to the dashboard. Direct account visits
   // and password recovery remain on the account page; never use a URL supplied redirect.
   if(welcomeEntry){
     if(!returningHome){returningHome=true;window.location.assign('./atlas-dashboard.html');}
     return;
   }
   $('j355MemberEmail').textContent=user.email||'Verified member';
   if(slots.size===0)renderSlots();
   status('Signed in. All progress transfers require your separate approval; nothing was automatically uploaded.');
 }
 // Optional preview widget, only during an explicit authentication action.
 let turnstileLoader=null;
 function loadTurnstile(){
   if(window.turnstile?.render)return Promise.resolve(window.turnstile);
   if(!turnstileLoader){
     turnstileLoader=new Promise((resolve,reject)=>{
       const script=document.createElement('script');
       script.async=false;
       script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
       const timer=setTimeout(()=>{script.remove();reject(Error('Challenge unavailable'));},15000);
       script.onload=()=>{clearTimeout(timer);if(window.turnstile?.render)resolve(window.turnstile);else{script.remove();reject(Error('Challenge unavailable'));}};
       script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error('Challenge unavailable'));};
       document.head.append(script);
     }).catch(error=>{turnstileLoader=null;throw error;});
   }
   return turnstileLoader;
 }
 async function withCaptcha(form,action){
   if(!config.turnstileSiteKey)return action(undefined);
   if(!/^0x4[A-Za-z0-9_-]{15,60}$/.test(config.turnstileSiteKey))throw Error('Challenge configuration invalid');
   status('Complete the security check to continue.');
   const api=await loadTurnstile();
   const mount=document.createElement('div');
   mount.setAttribute('aria-label','Security verification');
   form.append(mount);
   let id,timer;
   try{
     const token=await new Promise((resolve,reject)=>{
       const fail=()=>reject(Error('Security check did not complete'));
       timer=setTimeout(fail,120000);
       id=api.render(mount,{sitekey:config.turnstileSiteKey,theme:'auto',size:'flexible',appearance:'interaction-only',
         callback:value=>typeof value==='string'&&value.length?resolve(value):fail(),
         'error-callback':fail,'expired-callback':fail,'timeout-callback':fail});
     });
     clearTimeout(timer);
     return await action(token);
   }finally{
     clearTimeout(timer);
     if(id!==undefined)try{api.remove(id);}catch(_){}
     mount.remove();
   }
 }
 function loadSdk(){
   return new Promise((resolve,reject)=>{
     if(window.supabase?.createClient){resolve(window.supabase);return;}
     const script=document.createElement('script');
     script.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2';
     script.crossOrigin='anonymous';
     script.onload=()=>window.supabase?.createClient?resolve(window.supabase):reject(Error('SDK API unavailable'));
     script.onerror=()=>reject(Error('SDK download unavailable'));
     document.head.append(script);
   });
 }
 $('j355LoginForm').addEventListener('submit',async event=>{
   event.preventDefault();if(!client||loading)return;
   const email=$('j355Email').value.trim(),password=$('j355Password').value;
   if(!email||!password)return;
   loading=true;
   const submit=$('j355LoginForm').querySelector('button[type=submit]');
   submit.disabled=true;status('Signing in...');
   try{
     const {error}=await withCaptcha($('j355LoginForm'),captchaToken=>client.auth.signInWithPassword({email,password,options:{captchaToken}}));
     if(error){status(error.code==='captcha_failed'?'Security verification was rejected. Try again later or continue as guest.':'Sign-in failed. Check your email and password, then try again.');return;}
     $('j355Password').value='';
     await renderAuth();
   }catch{status('Sign-in or the security check could not complete. Please try again.');}
   finally{loading=false;submit.disabled=false;$('j355Password').value='';}
 });
 $('j355SignOut').addEventListener('click',async()=>{
   if(!client||loading)return;loading=true;$('j355SignOut').disabled=true;status('Signing out...');
   try{
     const {error}=await client.auth.signOut();
     if(error)throw error;
     memberId=null;
     await renderAuth();
   }catch{status('Sign-out did not complete; try again.');}
   finally{loading=false;$('j355SignOut').disabled=false;}
 });
 registerToggle.addEventListener('click',()=>{
   if(!registrationEnabled||!client||loading||memberId)return;
   $('j355RegisterEmail').value=$('j355Email').value.trim();
   setRegistering(true);status('Use an email address you can access.');$('j355RegisterEmail').focus();
 });
 $('j355RegisterCancel').addEventListener('click',()=>{if(loading)return;setRegistering(false);status('Sign in with your Atlas account.');});
 registerForm.addEventListener('submit',async event=>{
   event.preventDefault();if(!registrationEnabled||!registering||!client||loading||memberId)return;
   const email=$('j355RegisterEmail').value.trim(),password=$('j355RegisterPassword').value;
   if(!email||password.length<8||password!==$('j355RegisterConfirm').value){status('Enter your email and matching passwords of at least eight characters.');return;}
   loading=true;registrationSubmitting=true;const submit=registerForm.querySelector('button[type=submit]');submit.disabled=true;
   status('Creating your Atlas account...');
   try{
     const destination=new URL('atlas-account.html?entry=welcome',window.location.href);
     const {data,error}=await withCaptcha(registerForm,captchaToken=>client.auth.signUp({email,password,options:{emailRedirectTo:destination.href,captchaToken}}));
     if(error){status(error.status===429?'Too many requests. Try again later.':'Account registration could not complete. Check your details or try signing in.');return;}
     if(data?.session){await client.auth.signOut({scope:'local'});setRegistering(false);status('Email confirmation is not configured correctly. Registration is unavailable.');return;}
     $('j355Email').value=email;setRegistering(false);
     status('If registration is available for this email, check your inbox for the confirmation link. Already registered? Sign in or recover your password.');
   }catch{status('Registration or security verification could not complete.');}
   finally{registrationSubmitting=false;loading=false;submit.disabled=false;$('j355RegisterPassword').value='';$('j355RegisterConfirm').value='';}
 });
 recoveryToggle.addEventListener('click',()=>{
   registerToggle.hidden=true;
   $('j355RecoveryEmail').value=$('j355Email').value.trim();
   recoveryRequest.hidden=false;recoveryCodeForm.hidden=true;recoveryToggle.hidden=true;
   $('j355LoginForm').hidden=true;
   status('Enter the email of your existing Atlas account.');
   $('j355RecoveryEmail').focus();
 });
 $('j355RecoveryCancel').addEventListener('click',()=>{
   recoveryPending=false;recoveryRedirectError='';
   recoveryRequest.hidden=true;recoveryCodeForm.hidden=true;recoveryToggle.hidden=false;
   $('j355LoginForm').hidden=false;
   registerToggle.hidden=!registrationEnabled;
   status('Sign in to an existing Atlas account, or use recovery if needed.');
 });
 $('j355CodeCancel').addEventListener('click',()=>{
   recoveryPending=false;recoveryRedirectError='';
   recoveryRequest.hidden=true;recoveryCodeForm.hidden=true;recoveryToggle.hidden=false;
   $('j355LoginForm').hidden=false;
   $('j355RecoveryCode').value='';
   status('You can sign in or request a new password recovery email.');
 });
 recoveryRequest.addEventListener('submit',async event=>{
   event.preventDefault();if(!client||loading)return;
   const email=$('j355RecoveryEmail').value.trim();if(!email)return;
   loading=true;const submit=recoveryRequest.querySelector('button[type=submit]');
   submit.disabled=true;status('Requesting a secure reset email...');
   try{
     const destination=new URL('atlas-account.html',window.location.href);
     destination.search='';destination.hash='';
     const {error}=await withCaptcha(recoveryRequest,captchaToken=>client.auth.resetPasswordForEmail(email,{redirectTo:destination.href,captchaToken}));
     if(error){
       status(error.status===429||error.code==='over_email_send_rate_limit'?
         'Supabase is temporarily rate-limiting recovery emails. Do not request another one right now.':
         'The recovery email could not be requested. Verify this account can receive Supabase email.');
       return;
     }
     $('j355RecoveryCodeEmail').value=email;
     recoveryRequest.hidden=true;
     recoveryCodeForm.hidden=false;
     recoveryPending=true;
     status('Recovery email requested. If it includes a six-digit Supabase code, enter it below. Otherwise open the email link once. Do not use the Cloudflare Access PIN here.');
   }catch{status('The recovery request or security check could not complete. Nothing was changed.');}
   finally{loading=false;submit.disabled=false;}
 });
 recoveryCodeForm.addEventListener('submit',async event=>{
   event.preventDefault();if(!client||loading)return;
   const email=$('j355RecoveryCodeEmail').value.trim();
   const token=$('j355RecoveryCode').value.trim();
   if(!email||!/^[0-9]{6}$/.test(token)){
     status('Enter the six-digit code from the Supabase password recovery email, not your Cloudflare PIN.');
     return;
   }
   loading=true;
   const submit=recoveryCodeForm.querySelector('button[type=submit]');
   submit.disabled=true;status('Verifying the Supabase recovery code...');
   try{
     const {error}=await withCaptcha(recoveryCodeForm,captchaToken=>client.auth.verifyOtp({email,token,type:'recovery',options:{captchaToken}}));
     if(error){
       status('That recovery code was not accepted or is no longer valid. Do not reuse an email link that has already been opened.');
       return;
     }
     recoveryVerified=true;recoveryPending=false;
     $('j355RecoveryCode').value='';
     await renderAuth();
   }catch{status('The recovery verification or security check could not complete. Nothing was changed.');}
   finally{loading=false;submit.disabled=false;$('j355RecoveryCode').value='';}
 });
 recoveryPassword.addEventListener('submit',async event=>{
   event.preventDefault();if(!client||loading||!recoveryVerified)return;
   const password=$('j355NewPassword').value;
   if(password!==$('j355NewPasswordConfirm').value){status('The passwords do not match.');return;}
   if(password.length<8){status('Choose at least eight characters and meet the configured password rules.');return;}
   loading=true;const submit=recoveryPassword.querySelector('button[type=submit]');
   submit.disabled=true;status('Saving your new Atlas password...');
   try{
     const {data,error:sessionError}=await client.auth.getUser();
     if(sessionError||!data?.user){status('The recovery link expired. Request a new email.');return;}
     const {error}=await client.auth.updateUser({password});
     if(error){status('The new password was rejected. Check the current password requirements and try again.');return;}
     recoveryVerified=false;recoveryPending=false;
     recoveryPassword.hidden=true;recoveryRequest.hidden=true;recoveryCodeForm.hidden=true;
     $('j355NewPassword').value='';$('j355NewPasswordConfirm').value='';
     await client.auth.signOut();
     await renderAuth();
     status('Password updated. Sign in with the new password to confirm it works.');
   }catch{status('The password change could not be completed. Nothing else was changed.');}
   finally{
     loading=false;submit.disabled=false;
     $('j355NewPassword').value='';$('j355NewPasswordConfirm').value='';
   }
 });
 async function init(){
   if(!window.AtlasCloudSaves?.createRepository||!window.AtlasCloudTransfer?.createTransfer){
     status('Cloud-save components are unavailable. Guest backups remain available.');return;
   }
   try{
     const sdk=await loadSdk();
     client=sdk.createClient(config.url,config.publishableKey,{
       auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'gtae-atlas-member-session'}
     });
     repository=window.AtlasCloudSaves.createRepository(client);
     transfer=window.AtlasCloudTransfer.createTransfer({repository,storage:window.localStorage});
     client.auth.onAuthStateChange((event)=>{
       if(event==='PASSWORD_RECOVERY'){recoveryVerified=true;recoveryPending=false;}
       if(event==='PASSWORD_RECOVERY'||event==='INITIAL_SESSION'||event==='SIGNED_IN'||event==='SIGNED_OUT'||event==='TOKEN_REFRESHED'||event==='USER_UPDATED'){
         setTimeout(()=>{renderAuth().catch(()=>status('Unable to refresh the account state.'));});
       }
     });
     // Optional custom recovery template: URL contains token_hash and type.
     // Verify on the client via POST, avoiding mail-security scanners consuming
     // the token in a GET /auth/v1/verify link.
     if(recoveryTokenHash&&params.get('type')==='recovery'){
       const {error}=await client.auth.verifyOtp({token_hash:recoveryTokenHash,type:'recovery'});
       if(error){
         recoveryPending=true;
         status('Recovery token is invalid or expired. Use a six-digit code from the latest unused Supabase recovery email.');
       }else{
         recoveryVerified=true;recoveryPending=false;
       }
     }
     await renderAuth();
   }catch{status('Secure account setup is temporarily unavailable. Continue as guest or use a device backup.');}
 }
 init();
})();