// ---------- character (built in Blender, exported as character.glb) ----------
// Joint groups so the glTF model can be swapped in and still animated.
const G = () => new THREE.Group();
const meshPart = (w,h,d,col,pivotY) => {
  const g = G();
  const m = box(w,h,d,col,0,pivotY,0);
  g.add(m); return g;
};

const skel = {
  torso: G(),
  head:  meshPart(1.2,1.2,1.2,0xf2cd4a,0.6),
  armL:  meshPart(1,2,1,0xf2cd4a,-0.9),
  armR:  meshPart(1,2,1,0xf2cd4a,-0.9),
  legL:  meshPart(1,2,1,0x2e7d32,-1),
  legR:  meshPart(1,2,1,0x2e7d32,-1)
};
skel.torso.add(box(2,2,1,0x1e88e5,0,0,0));
skel.torso.add(skel.head, skel.armL, skel.armR, skel.legL, skel.legR);
skel.head.position.set(0,1,0);
skel.armL.position.set(-1.5,0.9,0);
skel.armR.position.set( 1.5,0.9,0);
skel.legL.position.set(-0.5,-1,0);
skel.legR.position.set( 0.5,-1,0);
for (const x of [-0.25,0.25]) {
  const e = new THREE.Mesh(new THREE.BoxGeometry(0.16,0.22,0.06), new THREE.MeshBasicMaterial({color:0}));
  e.position.set(x,0.75,0.61); skel.head.add(e);
}

const root = new THREE.Group(); scene.add(root);
root.add(skel.torso);

// Scale the body up so it reads at street scale (about 2.4 m tall).
const CHAR_SCALE = 1.6;
root.scale.setScalar(CHAR_SCALE);
const GROUND_Y = 3;

function useModel(scene3){
  const n = k => scene3.getObjectByName(k);
  if (!n('Torso')) return false;
  scene3.traverse(o => { if (o.isMesh){ o.castShadow = true; o.receiveShadow = true; } });
  // The exported model has no armature: each part is its own object. Wrap every
  // named part in a joint group so rotation moves it the same way as the blocks.
  const attach = (name, parent, pos) => {
    const src = n(name); if (!src) return null;
    const g = G(); parent.add(g); g.position.copy(pos);
    g.add(src);
    const p = src.position.clone();
    src.position.set(-pos.x, -pos.y, -pos.z).add(p);
    return g;
  };
  const torso = G();
  const t = n('Torso'); t.position.set(0, -0.85, 0); torso.add(t);
  root.clear(); root.add(torso);
  skel.torso = torso;
  skel.head  = attach('Head', torso, new THREE.Vector3(0,1,0))    || skel.head;
  skel.armL  = attach('ArmL', torso, new THREE.Vector3(-1.5,0.9,0)) || skel.armL;
  skel.armR  = attach('ArmR', torso, new THREE.Vector3( 1.5,0.9,0)) || skel.armR;
  skel.legL  = attach('LegL', torso, new THREE.Vector3(-0.5,-1,0)) || skel.legL;
  skel.legR  = attach('LegR', torso, new THREE.Vector3( 0.5,-1,0)) || skel.legR;
  return true;
}
let usingModel = false;
new GLTFLoader().load('character.glb', g => { usingModel = useModel(g.scene); }, undefined,
  () => console.log('character.glb missing - using fallback blocks'));
