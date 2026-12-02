const $=id=>document.getElementById(id);
const open=$('fcOpen'),workspace=$('fcWorkspace');
let pending=false,active=false;
open.addEventListener('click',async()=>{if(active||pending)return;pending=true;open.disabled=true;workspace.hidden=false;$('fcStatus').textContent='Loading original model…';try{await start();active=true;open.hidden=true}catch(e){$('fcStatus').textContent='Concept unavailable: '+e.message;open.disabled=false}finally{pending=false}});
async function start(){
 const T=await import('./three-forge.js');
 const response=await fetch(new URL('../assets/forge/concepts/wedge.glb',import.meta.url));if(!response.ok)throw Error('model download');
 const bytes=await response.arrayBuffer(),digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(digest!=='317b97bf981a1abb9ffde86e2847bf969cc41945dd6822c4d0872ce498d3e793')throw Error('model integrity');
 const model=(await new T.GLTFLoader().parseAsync(bytes,'')).scene,slots=[];
 model.traverse(o=>{if(!o.isMesh)return;const list=Array.isArray(o.material)?o.material:[o.material];const copies=list.map(m=>{const material=m.clone(),role=m.name==='Wedge_Paint'?'paint':/^Wedge_Wheel_(FL|FR|RL|RR)_(Cover|Lip)$/.test(o.name)&&m.name==='Metal_Brushed'?'wheel':m.name==='Light_White'?'light':'fixed';slots.push({name:o.name,role,material,baseColor:material.color?.clone(),baseEmission:material.emissive?.clone()});return material});o.material=Array.isArray(o.material)?copies:copies[0]});
 if(!['paint','wheel','light'].every(role=>slots.some(s=>s.role===role)))throw Error('material mapping');
 const scene=new T.Scene();scene.background=new T.Color('#21132f');scene.add(model);
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
 const pm=new T.PMREMGenerator(renderer),room=new T.RoomEnvironment(),env=pm.fromScene(room,.04);scene.environment=env.texture;room.dispose();pm.dispose();
 const box=new T.Box3().setFromObject(model),center=box.getCenter(new T.Vector3()),radius=box.getSize(new T.Vector3()).length()/2;
 const floor=new T.Mesh(new T.CircleGeometry(radius*1.8,64),new T.MeshStandardMaterial({color:'#30203e',metalness:.25,roughness:.35}));floor.rotation.x=-Math.PI/2;floor.position.set(center.x,box.min.y-.02,center.z);scene.add(floor);
 const camera=new T.PerspectiveCamera(42,1,.01,100),controls=new T.OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.target.copy(center);controls.minDistance=radius*.7;controls.maxDistance=radius*8;
 const stage=$('fcStage');renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';renderer.domElement.setAttribute('aria-label','Interactive 80s Wedge concept');stage.replaceChildren(renderer.domElement);const draw=()=>renderer.render(scene,camera);controls.addEventListener('change',draw);
 function resize(){if(!stage.clientWidth||!stage.clientHeight)return;camera.aspect=stage.clientWidth/stage.clientHeight;camera.updateProjectionMatrix();renderer.setSize(stage.clientWidth,stage.clientHeight,false);draw()}
 function view(which){const dir=which==='side'?new T.Vector3(1,.12,0):new T.Vector3(1,.55,which==='rear'?-1:1);dir.normalize();camera.position.copy(center).addScaledVector(dir,radius*(camera.aspect<1?4:3));controls.target.copy(center);controls.update();draw()}
 const inputs={paint:$('fcPaint'),wheel:$('fcWheel'),light:$('fcLight')};let edited={};
 function set(role,value){if(!/^#[0-9a-f]{6}$/i.test(value))return;for(const s of slots.filter(s=>s.role===role)){if(role==='light')s.material.emissive?.set(value);else s.material.color?.set(value)}edited[role]=value;draw()}
 function reset(){for(const s of slots){if(s.baseColor)s.material.color.copy(s.baseColor);if(s.baseEmission)s.material.emissive.copy(s.baseEmission)}edited={};draw()}
 for(const [k,input] of Object.entries(inputs))input.addEventListener('input',()=>set(k,input.value));for(const button of workspace.querySelectorAll('[data-fc-view]'))button.addEventListener('click',()=>view(button.dataset.fcView));
 $('fcReset').addEventListener('click',reset);
 const key='elario:forge:concepts:studio:collect-cars:wedge:v1';
 $('fcSave').addEventListener('click',()=>{try{localStorage.setItem(key,JSON.stringify(edited));$('fcStatus').textContent='Concept design saved locally.'}catch{$('fcStatus').textContent='Unable to save on this browser.'}});
 $('fcRestore').addEventListener('click',()=>{try{const raw=localStorage.getItem(key);if(!raw){$('fcStatus').textContent='No saved concept design.';return}const saved=JSON.parse(raw);if(!saved||typeof saved!=='object'||Array.isArray(saved))throw Error();reset();for(const k of Object.keys(inputs))if(/^#[0-9a-f]{6}$/i.test(saved[k]||'')){inputs[k].value=saved[k];set(k,saved[k])}$('fcStatus').textContent='Saved concept design restored.'}catch{$('fcStatus').textContent='Unable to restore saved design.'}});
 new ResizeObserver(resize).observe(stage);resize();view('front');stage.dataset.ready='true';$('fcStatus').textContent='80s Wedge · interactive FORGE Concept';}
if(location.hash==='#forge-concepts')open.click();
