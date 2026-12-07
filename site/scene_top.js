<!doctype html>
<html><head><meta charset="utf-8"><title>In This Town</title>
<style>
 body{margin:0;overflow:hidden;background:#7ec8e3;font-family:Arial,Helvetica,sans-serif}
 #ui{position:fixed;left:10px;top:10px;z-index:5}
 button{margin:2px;padding:6px 12px;font-size:13px;border:0;border-radius:4px;background:#fff;cursor:pointer}
 #cap{position:fixed;left:50%;bottom:16%;transform:translateX(-50%);color:#fff;font-weight:bold;font-size:44px;
      -webkit-text-stroke:8px #000;paint-order:stroke fill;letter-spacing:1px;text-align:center;pointer-events:none}
</style></head><body>
<div id="ui"></div><div id="cap"></div>
<script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.160.0/build/three.module.js","three/addons/":"https://unpkg.com/three@0.160.0/examples/jsm/"}}</script>
<script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x86c5e8);
scene.fog = new THREE.Fog(0x9fd4ef, 34, 78);

const cam = new THREE.PerspectiveCamera(42, innerWidth/innerHeight, 0.1, 200);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(cam, renderer.domElement);
controls.target.set(0,3.4,0); controls.enableDamping = true;
cam.position.set(11,5.2,17);

scene.add(new THREE.HemisphereLight(0xffffff, 0x6b8f3a, 0.9));
const sun = new THREE.DirectionalLight(0xfff3e0, 1.35);
sun.position.set(16,24,10); sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);
const d = 34; Object.assign(sun.shadow.camera,{left:-d,right:d,top:d,bottom:-d,near:1,far:90});
scene.add(sun);

const box = (w,h,dp,col,x=0,y=0,z=0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,dp),
    new THREE.MeshLambertMaterial({color:col}));
  m.position.set(x,y,z); m.castShadow = true; m.receiveShadow = true; return m;
};

// ---------- ground ----------
const grass = new THREE.Mesh(new THREE.PlaneGeometry(140,140), new THREE.MeshLambertMaterial({color:0x6ab04c}));
grass.rotation.x = -Math.PI/2; grass.receiveShadow = true; scene.add(grass);
const road = box(60,0.2,9,0x53535c,0,0.1,7); scene.add(road);
const kerb = box(60,0.3,0.5,0xbdbdbd,0,0.15,2.3); scene.add(kerb);
for (let i=-28;i<=28;i+=7) scene.add(box(3.4,0.04,0.5,0xf0f0f0,i,0.22,7));

// ---------- houses ----------
function house(x,z,ry,body,roof,trim){
  const g = new THREE.Group();
  g.add(box(9,8,7,body,0,4,0));
  g.add(box(9.2,0.5,7.2,trim,0,0.25,0));
  const r = new THREE.Mesh(new THREE.ConeGeometry(7.4,3.4,4), new THREE.MeshLambertMaterial({color:roof}));
  r.position.y = 9.7; r.rotation.y = Math.PI/4; r.castShadow = true; g.add(r);
  g.add(box(1.6,3,0.25,trim,-2.6,1.5,3.55));
  g.add(box(0.16,0.16,0.3,0xf0d060,-2.6,1.6,3.7));
  for (const wx of [0.7,2.6]) {
    g.add(box(1.5,1.4,0.18,trim,wx,4.6,3.53));
    g.add(box(1.2,1.1,0.2,0xbde3f5,wx,4.6,3.57));
  }
  g.add(box(1.5,1.4,0.18,trim,-2.6,4.6,3.53));
  g.add(box(1.2,1.1,0.2,0xbde3f5,-2.6,4.6,3.57));
  g.position.set(x,0,z); g.rotation.y = ry; scene.add(g); return g;
}
house(-13,-9,0.2,0x9fd0e8,0xb5473f,0x6d4c41);
house(0,-13,-0.15,0xf2c9d1,0x7a4a3a,0x5d4037);
house(14,-9,0.35,0xf5e6b0,0x4a6b8a,0x6d4c41);
house(-26,-11,0.1,0xcfe3c8,0x8a5a3c,0x6d4c41);
house(27,-12,-0.2,0xe8d7c3,0x7a4a3a,0x5d4037);

// ---------- street furniture ----------
function tree(x,z,s){
  const g = new THREE.Group();
  g.add(box(0.9,4.2,0.9,0x6d4c41,0,2.1,0));
  const c = new THREE.Mesh(new THREE.SphereGeometry(2.8,16,16), new THREE.MeshLambertMaterial({color:0x3f8f3a}));
  c.position.y = 5.8; c.scale.set(1,0.9,1); c.castShadow = true; g.add(c);
  g.position.set(x,0,z); g.scale.setScalar(s); scene.add(g);
}
tree(-7,-5,1); tree(9,-4,0.9); tree(-20,-3,1.15); tree(22,-6,1); tree(-34,-4,0.95);

const fence = new THREE.Group();
for (let i=0;i<15;i++) fence.add(box(0.35,1.9,0.35,0x8d6e63,-21+i*3,0.95,-2.2));
fence.add(box(44,0.3,0.3,0x8d6e63,0,1.5,-2.2));
fence.add(box(44,0.3,0.3,0x8d6e63,0,0.8,-2.2));
scene.add(fence);

const lamp = new THREE.Group();
lamp.add(box(0.3,6,0.3,0x2f3640,0,3,0));
lamp.add(box(1.4,0.4,0.7,0x2f3640,0.7,6.2,0));
lamp.position.set(6,0,4); scene.add(lamp);

const mail = new THREE.Group();
mail.add(box(0.3,1.4,0.3,0x795548,0,0.7,0));
mail.add(box(1.0,0.8,0.7,0xd32f2f,0,1.8,0));
mail.position.set(-5,0,4.5); scene.add(mail);
