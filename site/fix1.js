// ---------- character (built in Blender, exported as character.glb) ----------
// Joint groups so the glTF model can be swapped in and still animated.
const G = () => new THREE.Group();
const meshPart = (w,h,d,col,pivotY) => {
  const g = G();
  g.add(box(w,h,d,col,0,pivotY,0));
  return g;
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

document.body.dataset.part2 = 'ok';
