// The buildings. Concrete, timber, stone and glass boxes, merged by material.
import { BoxGeometry, CylinderGeometry, SphereGeometry, PlaneGeometry, TorusGeometry, ExtrudeGeometry, Shape, Path, Mesh, MeshStandardMaterial, ShaderMaterial, Group, Color, Matrix4, Euler, Quaternion, Vector3, DoubleSide, PointLight, Points, BufferGeometry, BufferAttribute, AdditiveBlending, InstancedMesh, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { concrete, timber, stone, tiles, glow, random } from './textures.js';
import { SKY, sky } from './light.js';
import { pool } from './water.js';
import { COTTAGES, SPA, height, walk } from './land.js';
import { wind } from './plants.js';

export const lamps = { value: 0 };
const parts = {};
const add = (m, g) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); (parts[m] ??= []).push(g); return g; };
// a box whose texture is measured in metres
function box(m, w, h, d, x, y, z, ry = 0, scale = 2.4) {
  const g = new BoxGeometry(w, h, d), u = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < 24; i++) { const s = S[i / 4 | 0]; u.setXY(i, u.getX(i) * s[0] / scale + x * .13, u.getY(i) * s[1] / scale + z * .17); }
  if (ry) g.rotateY(ry); g.translate(x, y, z); return add(m, g);
}
const cyl = (m, r1, r2, h, x, y, z, n = 16) => { const g = new CylinderGeometry(r1, r2, h, n); g.translate(x, y, z); return add(m, g); };

function lounger(x, y, z, r = 0) {
  const t = new Matrix4().makeRotationY(r).setPosition(x, y, z), a = n => (parts[n]?.length ?? 0), b = { timber: a('timber'), cloth: a('cloth') };
  box('timber', .74, .07, 2, 0, .28, 0); for (const i of [-1, 1]) for (const k of [-.85, .85]) box('timber', .06, .28, .06, i * .32, .14, k);
  box('cloth', .68, .1, 1.35, 0, .37, .28); const bk = box('cloth', .68, .1, .8, 0, 0, 0); bk.translate(0, 0, -.4); bk.rotateX(.62); bk.translate(0, .38, -.38);
  for (const n of ['timber', 'cloth']) parts[n].slice(b[n]).forEach(g => g.applyMatrix4(t));
}

function villa() {
  const F = 12.5; // floor level
  // podium, terrace, pool shell
  box('stone', 24, 5.6, 21, 0, F - 3, 51.6, 0, 3);
  box('deck', 24, .16, 3.4, 0, F + .0, 60.8);
  for (const s of [-1, 1]) box('deck', 5, .16, 12.6, s * 9.5, F, 68.8);
  for (const s of [-1, 1]) box('stone', 5, 5.6, 12.7, s * 9.5, F - 2.92, 68.8, 0, 3);
  box('stone', 14, 3.8, 13.2, 0, F - 3.6, 69.2, 0, 3);
  box('tile', 14.1, 1.5, .28, 0, F - .85, 75.24, 0, 1.2); for (const s of [-1, 1]) box('concrete', .3, .3, 12.8, s * 7.1, F - .07, 68.8);
  // room
  box('floor', 15, .12, 13.4, 0, F + .04, 52.8, 0, 3.2);
  box('concrete', 19.5, .42, 19, 0, F + 3.75, 53.6); box('soffit', 19.1, .05, 18.6, 0, F + 3.52, 53.6);
  box('stone', .5, 3.5, 13, -7.6, F + 1.75, 52.8); box('stone', .5, 3.5, 13, 7.6, F + 1.75, 52.8);
  for (const x of [-7.2, -2.4, 2.4, 7.2]) for (const z of [59.4, 46.4]) box('metal', .1, 3.45, .16, x, F + 1.75, z);
  for (const z of [59.4, 46.4]) { box('metal', 14.6, .1, .18, 0, F + 3.46, z); for (const s of [-1, 1]) box('glass', 4.7, 3.4, .03, s * 4.8, F + 1.75, z); }
  for (const x of [-9, 9]) for (const z of [62.2, 45]) box('timber', .24, 3.5, .24, x, F + 1.75, z);
  // bed on the left, bath and desk on the right: the middle stays clear for the camera
  box('linen', 5.4, .03, 4.6, -4.6, F + .115, 53.4); box('timber', 3, .3, 2.6, -5, F + .3, 53.4); box('cloth', 2.3, .34, 2.1, -4.9, F + .6, 53.4); box('linen', 2.34, .12, 1.3, -4.86, F + .82, 53.9);
  for (const z of [52.75, 53.95]) box('cloth', .5, .22, .85, -5.7, F + .9, z); box('timber', .12, 1.7, 5, -7.25, F + .95, 53.4);
  for (const z of [51.6, 55.2]) { box('timber', .5, .45, .5, -6.6, F + .32, z); const s = new SphereGeometry(.17, 16, 12); s.translate(-6.6, F + .8, z); add('lamp', s); }
  box('concrete', 1.1, .62, 2, 5.4, F + .4, 50.6); box('timber', .8, .08, 2.4, 6.5, F + .82, 54.8); cyl('timber', .22, .18, .48, 5.6, F + .32, 54.8);
  box('timber', 1, .36, 1, 3.9, F + .3, 57.2); box('cloth', 1, .2, 1, 3.9, F + .58, 57.2); box('cloth', .16, .55, 1, 4.36, F + .8, 57.2);
  for (const x of [-5.5, 0, 5.5]) for (const z of [49, 53, 57]) { const s = new CylinderGeometry(.07, .07, .03, 12); s.translate(x, F + 3.49, z); add('lamp', s); }
  lounger(-9.4, F + .08, 65.6, Math.PI); lounger(-9.4, F + .08, 68, Math.PI + .06); lounger(9.2, F + .08, 66.4, Math.PI - .05);
  cyl('timber', .035, .035, 2.6, -9.4, F + 1.35, 66.8); const um = new CylinderGeometry(.06, 1.7, .5, 8); um.translate(-9.4, F + 2.75, 66.8); add('cloth', um);
  // court and steps into the forest
  for (let i = 0; i < 7; i++) box('stone', 3.2, .3, .9, walk(43 - i) * .6, F - .02 + i * .03, 44.6 - i * 1.15, 0, 3);
}

function forest() { // lanterns and stepping stones
  const r = random(4); for (let z = 38; z > -46; z -= 1.15) { const x = walk(z), y = height(x, z); box('stone', 1.9 + r() * .5, .14, .72, x + (r() - .5) * .3, y + .08, z, Math.atan2(walk(z - 1) - x, 1) + (r() - .5) * .12, 3); }
  for (let z = 36, i = 0; z > -46; z -= 6.2, i++) { const x = walk(z) + (i % 2 ? 1.7 : -1.7), y = height(x, z); box('metal', .1, .8, .1, x, y + .4, z); const s = new SphereGeometry(.12, 12, 8); s.translate(x, y + .9, z); add('lamp', s); halos.push([x, y + .9, z, 1.6]); }
}

function roof() {
  const F = 33;
  // the round gate
  const s = new Shape(); s.moveTo(-13, -1.6); s.lineTo(13, -1.6); s.lineTo(13, 5.6); s.lineTo(-13, 5.6); s.closePath(); const o = new Path(); o.absarc(0, 2.2, 2.05, 0, Math.PI * 2, true); s.holes.push(o);
  const w = new ExtrudeGeometry(s, { depth: .8, bevelEnabled: false, curveSegments: 64 }), u = w.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 3, u.getY(i) / 3); w.translate(0, F, -50.4); add('stone', w);
  const ring = new TorusGeometry(2.05, .12, 14, 80); ring.scale(1, 1, 3.6); ring.translate(0, F + 2.2, -50); add('brass', ring);
  box('concrete', 26.6, .3, 1.3, 0, F + 5.7, -50);
  // deck, pool and platform
  box('stone', 27, 6, 34, 0, F - 3.5, -66.5, 0, 3);
  box('deck', 26, .16, 8.6, 0, F, -54.8); for (const k of [-1, 1]) box('deck', 5, .16, 25, k * 10.5, F, -71.6);
  box('stone', 26, 6, 1, 0, F - 3.35, -84.5, 0, 3); box('tile', 16.1, 1.4, .26, 0, F - .84, -84.18, 0, 1.2);
  box('concrete', 2.6, .95, 3, 9.2, F + .5, -70); box('deck', 3.6, .1, 1.5, 8.4, F + 1.02, -70); // the jump
  for (const z of [-60, -63.2]) { lounger(-10, F + .08, z, 1.5); } lounger(-10.2, F + .08, -76, 1.62);
  // bar pavilion
  box('concrete', 5.2, .32, 9, -10.6, F + 3.25, -70); box('soffit', 5, .05, 8.8, -10.6, F + 3.06, -70); for (const x of [-12.8, -8.3]) for (const z of [-66, -74]) box('timber', .2, 3.1, .2, x, F + 1.55, z);
  box('timber', .7, 1.05, 5.4, -11.6, F + .6, -70); box('concrete', .95, .09, 5.7, -11.6, F + 1.16, -70); for (let i = 0; i < 4; i++) { cyl('timber', .2, .16, .06, -10.4, F + .8, -68 - i * 1.3); cyl('metal', .025, .025, .8, -10.4, F + .4, -68 - i * 1.3, 8); }
  for (let i = 0; i < 4; i++) { const b = new SphereGeometry(.13, 12, 10); b.translate(-11.4, F + 2.35, -68 - i * 1.3); add('lamp', b); cyl('metal', .008, .008, .6, -11.4, F + 2.75, -68 - i * 1.3, 5); halos.push([-11.4, F + 2.35, -68 - i * 1.3, 1.5]); }
  for (const z of [-56, -66, -76, -83]) for (const x of [-12.7, 12.7]) { box('metal', .12, .5, .12, x, F + .3, z); const b = new SphereGeometry(.1, 10, 8); b.translate(x, F + .62, z); add('lamp', b); halos.push([x, F + .62, z, 1.3]); }
}

function spa() { // two treatment beds under a deep roof
  const { x, z, y } = SPA;
  box('stone', 8.6, 3, 7.6, x, y - 1.55, z, 0, 3); box('deck', 8.4, .14, 7.4, x, y, z);
  box('concrete', 9.2, .28, 8.2, x, y + 3.3, z); box('soffit', 9, .05, 8, x, y + 3.13, z); box('stone', .4, 3.1, 7.2, x - 3.9, y + 1.55, z);
  for (const s of [-1, 1]) for (const k of [-1, 1]) box('timber', .2, 3.1, .2, x + (s > 0 ? 3.9 : -1), y + 1.55, z + k * 3.4);
  for (const k of [-1.5, 1.5]) { box('timber', 2.1, .55, .8, x + .3, y + .34, z + k); box('cloth', 2.05, .16, .78, x + .3, y + .7, z + k); box('linen', .6, .05, .8, x + 1, y + .8, z + k); box('cloth', .42, .13, .5, x - .5, y + .82, z + k); }
  for (const k of [-3.4, 0, 3.4]) box('cloth', .04, 2.9, .7, x + (k ? 1.4 : -3.62), y + 1.5, z + k);
  cyl('stone', .5, .36, .55, x + 2.9, y + .3, z, 20); for (const k of [-2.9, 2.9]) { const s = new SphereGeometry(.13, 12, 10); s.translate(x + 3.3, y + .3, z + k); add('lamp', s); halos.push([x + 3.3, y + .35, z + k, 1.8]); }
}

function table(x, y, z) { // dinner for two
  cyl('timber', .46, .46, .05, x, y + .76, z, 24); cyl('metal', .04, .16, .74, x, y + .38, z, 10); cyl('cloth', .13, .13, .02, x - .24, y + .8, z); cyl('cloth', .13, .13, .02, x + .24, y + .8, z);
  const s = new SphereGeometry(.055, 10, 8); s.translate(x, y + .86, z); add('lamp', s); halos.push([x, y + .88, z, .9]);
  for (const k of [-1, 1]) { box('timber', .5, .06, .5, x + k * .82, y + .45, z); box('cloth', .46, .07, .46, x + k * .82, y + .51, z); box('timber', .06, .55, .5, x + k * 1.07, y + .72, z); for (const a of [-.2, .2]) for (const b of [-.2, .2]) box('metal', .035, .44, .035, x + k * .82 + a, y + .22, z + b); }
}

function cottages(g) {
  for (const [x, z, y, turn] of COTTAGES) {
    const r = Math.atan2(-x, -(z + 20)) + turn * .3; // every pool faces its nearest shore
    const t = new Matrix4().makeRotationY(r).setPosition(x, y, z), before = Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, v.length]));
    box('stone', 11.4, 5, 9.4, 0, -2.6, 0, 0, 3); box('concrete', 9.4, .3, 7.4, 0, 3.1, 0); box('soffit', 9.2, .05, 7.2, 0, 2.92, 0); box('stone', 2.6, 2.9, .3, 0, 1.45, 2.25); box('window', 7.2, 2.7, .05, 0, 1.4, 2.2);
    box('window', 7.2, 2.7, .05, 0, 1.4, -2.2); for (const s of [-1, 1]) { box('window', .05, 2.7, 4.2, s * 3.6, 1.4, 0); for (const k of [-3.6, -1.2, 1.2, 3.6]) box('metal', .08, 2.8, .1, k, 1.4, s * 2.24); box('linen', 1.1, 2.6, .04, s * 2.7, 1.4, -2.25); box('timber', .16, 3, .16, s * 4.4, 1.5, -3.4); } box('deck', 10.6, .12, 3.2, 0, 0, -3.2);
    for (const [k, v] of Object.entries(parts)) v.slice(before[k] ?? 0).forEach(e => e.applyMatrix4(t));
    const p = pool(5.4, 2.6, 0, .08, 0, lamps); p.rotation.y = r; p.position.set(x + Math.sin(r) * -3.6, y + .1, z + Math.cos(r) * -3.6); p.material.uniforms.uC.value.copy(p.position); g.add(p);
    for (const s of [-1, 1]) halos.push([x + s * Math.sin(r) * 2.8, y + 1.6, z + s * Math.cos(r) * 2.8, 5.5]);
  }
}

const halos = [];
export function resort() {
  const g = new Group(); villa(); forest(); spa(); roof(); for (const [x, z] of [[-10, -54.4], [-6.6, -53.4], [6.4, -53.2], [9.8, -54.6], [10.6, -58.6], [10.6, -62.2]]) table(x, 33.08, z); cottages(g);
  const C = concrete(), W = timber(), St = stone(), Ti = tiles(), std = o => new MeshStandardMaterial({ roughness: .85, ...o });
  const lampM = std({ color: '#fff1d8', emissive: '#ffb765', emissiveIntensity: 0 }), soffit = std({ map: W, color: '#d9a878', emissive: '#ff9b45', emissiveMap: W, emissiveIntensity: 0 });
  const win = std({ color: '#26313a', emissive: '#ffab58', emissiveIntensity: 0, roughness: .15 });
  const glass = new ShaderMaterial({ uniforms: sky, transparent: true, depthWrite: false, side: DoubleSide, vertexShader: 'varying vec3 w,n;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normal;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: SKY + 'varying vec3 w,n;void main(){vec3 v=normalize(w-cameraPosition),m=normalize(n);m*=-sign(dot(m,v));float f=.05+.95*pow(1.-abs(dot(m,v)),5.);vec3 r=reflect(v,m);r.y=abs(r.y);gl_FragColor=vec4(skyBase(normalize(r)),clamp(f*.62,0.,.8));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const mats = { concrete: std({ map: C, color: '#efe8dc' }), timber: std({ map: W, color: '#c99a6c' }), deck: std({ map: W, color: '#d8b48c' }), soffit, stone: std({ map: St, color: '#cfc4b4' }), tile: std({ map: Ti, roughness: .35 }), floor: std({ map: C, color: '#d8c9b4', roughness: .5 }), cloth: std({ color: '#efe9dd' }), linen: std({ color: '#b98c62' }), metal: std({ color: '#2b2724', roughness: .5 }), brass: std({ color: '#b98a4c', roughness: .35, metalness: .55 }), lamp: lampM, window: win, glass };
  for (const [k, list] of Object.entries(parts)) { const m = new Mesh(mergeGeometries(list), mats[k]); m.name = k; m.castShadow = !['glass', 'lamp'].includes(k); m.receiveShadow = true; if (k === 'glass') m.renderOrder = 5; g.add(m); }
  g.add(pool(14, 12.9, 0, 12.44, 68.85, lamps), pool(16, 24.9, 0, 32.94, -71.65, lamps));

  // curtains that breathe with the wind
  const cg = new PlaneGeometry(1.5, 3.3, 40, 12), cu = std({ color: '#f6f0e4', side: DoubleSide, transparent: true, opacity: .86, emissive: '#fff0d8', emissiveIntensity: .05 });
  cu.onBeforeCompile = s => { s.uniforms.uWind = wind; s.vertexShader = 'uniform float uWind;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(-cos(position.x*26.)*1.3,0.,1.));').replace('#include <begin_vertex>', 'vec3 transformed=position; float low=1.-uv.y; transformed.z+=sin(position.x*26.)*.055+low*low*(.35+.28*sin(uWind*1.2+position.x*1.5+modelMatrix[3][0]));'); };
  for (const [x, z] of [[-3, 59.1], [3, 59.1], [-3, 46.9], [3, 46.9]]) { const m = new Mesh(cg, cu); m.position.set(x, 14.25, z); m.castShadow = true; g.add(m); }

  // light spill
  const L = [[-4.6, 14.6, 54, 26, 14], [2.4, 14.3, 53.5, 22, 15, 13], [-10, 35.2, -70, 24, 13], [0, 36.2, -53, 14, 12]].map(([x, y, z, i, d, day = 0]) => { const l = new PointLight('#ffab5e', 0, d, 1.6); l.position.set(x, y, z); l.userData = { i, day }; g.add(l); return l; });
  const hb = new BufferGeometry(); hb.setAttribute('position', new BufferAttribute(new Float32Array(halos.flatMap(h => h.slice(0, 3))), 3)); hb.setAttribute('s', new BufferAttribute(new Float32Array(halos.map(h => h[3])), 1));
  const hm = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { t: { value: glow() }, a: lamps, px: { value: 800 } }, vertexShader: 'attribute float s;uniform float px;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(420.,s*px*projectionMatrix[1][1]/-p.z);}', fragmentShader: 'uniform sampler2D t;uniform float a;void main(){gl_FragColor=vec4(vec3(1.,.55,.22)*a*.42*texture2D(t,gl_PointCoord).a,1.);\n#include <colorspace_fragment>\n}' });
  const hp = new Points(hb, hm); hp.frustumCulled = false; hp.renderOrder = 8; g.add(hp);
  g.userData = { px: hm.uniforms.px, set(v) { lamps.value = v; lampM.emissiveIntensity = v * 5; soffit.emissiveIntensity = v * .34; win.emissiveIntensity = v * 1.1; cu.emissiveIntensity = .05 + v * .16; for (const l of L) l.intensity = Math.max(v * l.userData.i, (1 - v) * l.userData.day); } };
  return g;
}
