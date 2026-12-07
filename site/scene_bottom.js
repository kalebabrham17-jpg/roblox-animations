// ---------- character (built in Blender, exported as character.glb) ----------
const skel = {
  torso: box(2,2,1,0x1e88e5,0,3,0),
  head:  box(1.2,1.2,1.2,0xf2cd4a,0,1,0),
  armL:  box(1,2,1,0xf2cd4a,-1.5,0.9,0),
  armR:  box(1,2,1,0xf2cd4a, 1.5,0.9,0),
  legL:  box(1,2,1,0x2e7d32,-0.5,-1,0),
  legR:  box(1,2,1,0x2e7d32, 0.5,-1,0)
};
skel.armL.geometry = skel.armR.geometry = skel.legL.geometry = skel.legR.geometry =
  new THREE.BoxGeometry(1,2,1).translate(0,-0.9,0);
skel.head.geometry = new THREE.BoxGeometry(1.2,1.2,1.2).translate(0,0.6,0);

const root = new THREE.Group(); scene.add(root);
root.add(skel.torso);
skel.torso.add(skel.head, skel.armL, skel.armR, skel.legL, skel.legR);
for (const x of [-0.25,0.25]) {
  const e = new THREE.Mesh(new THREE.BoxGeometry(0.16,0.22,0.06), new THREE.MeshBasicMaterial({color:0}));
  e.position.set(x,0.75,0.61); skel.head.add(e);
}

function useModel(scene3){
  const n = k => scene3.getObjectByName(k);
  if (!n('Torso')) return false;
  skel.torso = n('Torso'); skel.head = n('Head'); skel.armL = n('ArmL');
  skel.armR = n('ArmR'); skel.legL = n('LegL'); skel.legR = n('LegR');
  scene3.traverse(o => { if (o.isMesh){ o.castShadow = true; o.receiveShadow = true; } });
  root.clear(); root.add(scene3);
  return true;
}
let usingModel = false;
new GLTFLoader().load('character.glb', g => { usingModel = useModel(g.scene); }, undefined,
  () => console.log('character.glb missing - using fallback blocks'));

// ---------- the 4-second sample ----------
const LOOP = 4;
const cam0 = new THREE.Vector3(10,4.4,15.5), cam1 = new THREE.Vector3(7.5,3.6,12);
const look0 = new THREE.Vector3(0,3.2,0), look1 = new THREE.Vector3(2.2,3.6,0);

function poseBack(){
  root.position.set(0,0,0); root.rotation.set(0,0,0); skel.torso.position.y = 3;
  skel.torso.rotation.set(0,0,0); skel.head.rotation.set(0,0,0);
  skel.armL.rotation.set(0,0,0); skel.armR.rotation.set(0,0,0);
  skel.legL.rotation.set(0,0,0); skel.legR.rotation.set(0,0,0);
}

const capEl = document.getElementById('cap');
capEl.style.opacity = '0';
function cap(s){ capEl.textContent = s; capEl.style.opacity = s ? '1' : '0'; }

function sample(t){
  if (t < 1.5) {
    skel.armR.rotation.z = Math.PI*0.82 + Math.sin(t*14)*0.32;
    skel.head.rotation.z = Math.sin(t*7)*0.06;
    skel.torso.position.y = 3 + Math.sin(t*3)*0.03;
    cap('');
  } else if (t < 2.9) {
    const u = (t-1.5)/1.4, s = Math.sin(t*11)*0.75;
    root.rotation.y = u*0.5;
    root.position.x = u*4.2;
    skel.armL.rotation.x =  s; skel.armR.rotation.x = -s;
    skel.legL.rotation.x = -s; skel.legR.rotation.x =  s;
    skel.torso.position.y = 3 + Math.abs(Math.cos(t*11))*0.09;
    cap('');
  } else if (t < 3.35) {
    const u = (t-2.9)/0.45;
    root.rotation.y = 0.5; root.position.x = 4.2;
    skel.torso.position.y = 3 - u*0.45;
    skel.armL.rotation.x = -u*1.3; skel.armR.rotation.x = -u*1.3;
    skel.legL.rotation.x = u*0.7; skel.legR.rotation.x = u*0.7;
    cap('');
  } else {
    const k = (t-3.35)/0.65, h = Math.sin(k*Math.PI)*2.6;
    root.rotation.y = 0.5; root.position.x = 4.2;
    skel.torso.position.y = 3 - 0.45 + h;
    skel.armL.rotation.z =  Math.PI*0.85*Math.sin(k*Math.PI);
    skel.armR.rotation.z = -Math.PI*0.85*Math.sin(k*Math.PI);
    skel.armL.rotation.x = skel.armR.rotation.x = -0.3;
    skel.legL.rotation.x = -0.5*Math.sin(k*Math.PI);
    skel.legR.rotation.x =  0.5*Math.sin(k*Math.PI);
    cap('IN THIS TOWN!');
  }
}

// ---------- modes ----------
function loopAnim(name, t){
  if (name==='idle'){ skel.torso.position.y=3+Math.sin(t*2)*0.04; skel.armL.rotation.z=0.06+Math.sin(t*2)*0.03; skel.armR.rotation.z=-skel.armL.rotation.z; }
  if (name==='walk'){ const s=Math.sin(t*6)*0.8; skel.armL.rotation.x=s; skel.armR.rotation.x=-s; skel.legL.rotation.x=-s; skel.legR.rotation.x=s; skel.torso.position.y=3+Math.abs(Math.cos(t*6))*0.1; root.position.x=(t*1.1)%8-4; }
  if (name==='run'){ const s=Math.sin(t*11)*1.2; skel.armL.rotation.x=s; skel.armR.rotation.x=-s; skel.legL.rotation.x=-s; skel.legR.rotation.x=s; skel.torso.rotation.x=0.2; skel.torso.position.y=3+Math.abs(Math.cos(t*11))*0.2; root.position.x=(t*2.6)%8-4; }
  if (name==='jump'){ const k=(t%1.3)/1.3,h=Math.sin(k*Math.PI)*2.4; skel.torso.position.y=3+h; skel.armL.rotation.z=Math.PI*0.8*Math.sin(k*Math.PI); skel.armR.rotation.z=-skel.armL.rotation.z; }
  if (name==='wave'){ skel.armR.rotation.z=-Math.PI*0.85+Math.sin(t*9)*0.3; skel.head.rotation.z=Math.sin(t*2)*0.12; }
  if (name==='dance'){ skel.torso.rotation.y=Math.sin(t*5)*0.5; skel.armL.rotation.z=Math.PI*0.7+Math.sin(t*10)*0.3; skel.armR.rotation.z=-Math.PI*0.7-Math.sin(t*10)*0.3; skel.torso.position.y=3+Math.abs(Math.sin(t*5))*0.3; }
}
let mode = 'sample', t0 = 0;
const ui = document.getElementById('ui');
function button(label, fn){ const b=document.createElement('button'); b.textContent=label; b.onclick=fn; ui.appendChild(b); }
function start(){ poseBack(); cap(''); t0 = performance.now()/1000; controls.enabled = (mode !== 'sample'); }
button('sample (4s)', ()=>{ mode='sample'; start(); });
for (const n of ['idle','walk','run','jump','wave','dance']) button(n, ()=>{ mode=n; start(); });
start();

renderer.setAnimationLoop(()=>{
  const t = performance.now()/1000 - t0;
  poseBack();
  if (mode === 'sample') {
    const u = Math.min(t/LOOP, 1);
    sample(Math.min(t, LOOP*0.9999));
    cam.position.lerpVectors(cam0, cam1, u);
    controls.target.lerpVectors(look0, look1, u);
    cam.lookAt(controls.target);
    if (t > LOOP) { mode = 'idle'; t0 = performance.now()/1000; }
  } else {
    loopAnim(mode, t);
  }
  if (mode !== 'sample') controls.update();
  renderer.render(scene, cam);
});
addEventListener('resize',()=>{ cam.aspect=innerWidth/innerHeight; cam.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); });
</script></body></html>
