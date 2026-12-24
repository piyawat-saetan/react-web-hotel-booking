import { BufferGeometry, BufferAttribute, InstancedMesh, MeshStandardMaterial, MeshLambertMaterial, Object3D, DoubleSide, CylinderGeometry, Color, Vector3, Group, Matrix4, Euler, Quaternion } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { random, foliage, frond, blade } from './textures.js';
import { height, walk, noise, COTTAGES } from './land.js';
import { pathPoint } from './take.js';

export const wind = { value: 0 };
function sway(m, amount) {
  m.onBeforeCompile = s => { s.uniforms.uWind = wind; s.vertexShader = 'uniform float uWind;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
    float ph=instanceMatrix[3][0]*.7+instanceMatrix[3][2]*.5; transformed.xz+=vec2(sin(uWind*1.1+ph+position.y*.6),cos(uWind*.9+ph*1.3))*${amount.toFixed(3)}*smoothstep(0.,6.,position.y+length(position.xz));
    #endif`); };
  return m;
}
export const leafMaterials = [];
const leafMat = (map, sw, cut = .4) => { const m = sway(new MeshLambertMaterial({ map, alphaTest: cut, side: DoubleSide }), sw); m.emissiveMap = map; m.emissive.set('#c8e070'); leafMaterials.push(m); return m; };

// quads scattered on a lumpy crown, normals pointing outwards so the crown shades as one volume
function crown(seed, cards, R, H, flat, big = 1) {
  const r = random(seed), P = [], N = [], U = [], I = [], q = new Quaternion(), e = new Euler(), v = new Vector3(), c = new Vector3();
  const lobes = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283 + r(); return i ? [Math.cos(a) * R * .5, H + (r() - .4) * R * .55, Math.sin(a) * R * .5, R * (.42 + r() * .2)] : [0, H + R * .35, 0, R * .55]; });
  for (let i = 0; i < cards; i++) {
    const l = lobes[i % 6], th = r() * 6.283, ph = Math.acos(1 - 1.55 * r()); c.set(Math.sin(ph) * Math.cos(th), Math.cos(ph) * flat, Math.sin(ph) * Math.sin(th)); const n = c.clone().normalize(); c.multiplyScalar(l[3]).add(v.set(l[0], l[1], l[2]));
    q.setFromEuler(e.set(r() * 6, r() * 6, r() * 6)); const s = R * (.34 + r() * .2) * big, b = P.length / 3;
    const g = c.clone().sub(v.set(0, H - R * .4, 0)).normalize().lerp(n, .5).normalize();
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(x * s, y * s, 0).applyQuaternion(q).add(c); P.push(v.x, v.y, v.z); N.push(g.x, g.y, g.z); U.push((x + 1) / 2, (y + 1) / 2); }
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  return geo(P, N, U, I);
}
function geo(P, N, U, I) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); g.setIndex(I); if (N) g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); else g.computeVertexNormals(); return g; }

// an arching strip folded along its stem
function arch(len, wid, droop, lift, seg = 7, fold = .25) {
  const P = [], U = [], I = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg, a = lift - droop * t, x = len * t * (1 - .12 * t * droop), y = Math.sin(lift) * len * t - droop * len * .42 * t * t; for (const s of [-1, 0, 1]) { P.push(x, y - Math.abs(s) * wid * fold + Math.cos(a) * 0, s * wid * .5); U.push(t, (s + 1) / 2); } if (i < seg) { const b = i * 3; for (const k of [0, 1]) I.push(b + k, b + k + 1, b + k + 4, b + k, b + k + 4, b + k + 3); } }
  return geo(P, null, U, I);
}
function rosette(seed, n, make) { const r = random(seed), out = []; for (let i = 0; i < n; i++) { const g = make(r, i / n); g.applyMatrix4(new Matrix4().makeRotationY(i * 2.39996 + r() * .3)); out.push(g); } return mergeGeometries(out); }
function up(g) { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * .35, Math.abs(n.getY(i)) * .4 + .7, n.getZ(i) * .35); return g; }

const cellMeshes = [];
// near cells get the full plant, far cells a cheaper one, or nothing where it could not be seen anyway
export function detail(eye) { for (const c of cellMeshes) { const { x, z, geom, lo, reach } = c.userData, d = Math.hypot(x - eye.x, z - eye.z); c.geometry = lo && d > 52 ? lo : geom; c.visible = d < reach; } }

function place(geom, mat, spots, { lo = null, reach = 1e9 } = {}) {
  // 36 m cells, so whatever is behind the camera or outside the shadow map is skipped
  const cells = new Map(), all = new Group(); for (const s of spots) { const k = Math.floor(s.x / 36) + ',' + Math.floor(s.z / 36); cells.has(k) ? cells.get(k).push(s) : cells.set(k, [s]); }
  for (const [k, list] of cells) { const m = fill(geom, mat, list), [i, j] = k.split(','); m.userData = { x: (+i + .5) * 36, z: (+j + .5) * 36, geom, lo, reach }; cellMeshes.push(m); all.add(m); } return all;
}
function fill(geom, mat, spots) {
  const m = new InstancedMesh(geom, mat, spots.length), o = new Object3D(), c = new Color();
  spots.forEach((s, i) => { o.position.set(s.x, s.y, s.z); o.rotation.set(s.tx || 0, s.r, s.tz || 0); o.scale.set(s.s, s.s * (s.h || 1), s.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); c.setScalar(1).lerp(s.c, .5).multiplyScalar(1.6); m.setColorAt(i, c); });
  m.castShadow = true; m.receiveShadow = true; m.computeBoundingSphere(); return m;
}

export function plants(small) {
  const g = new Group(), r = random(42), way = Array.from({ length: 260 }, (_, i) => pathPoint(i / 259, new Vector3()));
  const near = (x, z) => { let d = 1e9; for (const w of way) d = Math.min(d, Math.hypot(w.x - x, w.z - z)); return d; };
  const tint = () => new Color().setHSL(.17 + r() * .16, .35 + r() * .3, .42 + r() * .4);
  const built = (x, z, m) => (Math.abs(x) < 14 + m && z > 42 - m && z < 78 + m) || (Math.abs(x) < 15 + m && z < -50 + m && z > -97 - m) || (x > -16 - m && x < -3.6 && z > -1 - m && z < 13 + m) || COTTAGES.some(c => Math.hypot(c[0] - x, c[1] - z) < 7 + m || (Math.abs(c[0] - x) < 6 + m && Math.abs(c[1] - z) < 13 + m) || (c[1] > 0 && Math.abs(c[0] - x) < 7 && z > c[1] && z < c[1] + 34));
  const scrub = [], treesA = [], treesB = [], trunks = [], palms = [], shrubs = [], leaves = [];
  const N = small ? 1300 : 2300;
  for (let i = 0; i < N * 3 && treesA.length + treesB.length < N; i++) {
    const x = (r() * 2 - 1) * 112, z = -132 + r() * 246, y = height(x, z); if (y < 5.5 + r() * 2 || built(x, z, 3.2)) continue;
    const d = near(x, z); if (d < 4.6) continue; if (z > 78 && Math.abs(x) < 40) continue; if (z < -50 && Math.abs(x) < 46 && y > 26 - Math.max(0, -z - 80) * .34) continue;
    const s = (d < 9 ? .8 : 1) * (.72 + r() * .75) * (y < 9 ? .65 : 1), h = z > 78 ? .62 : z < -48 && Math.abs(x) < 34 ? .6 : 1;
    const t = { x, y: y - .4, z, r: r() * 6.28, s, h, c: tint() }; (r() > .5 ? treesA : treesB).push(t); if (d < 24) trunks.push(t);
  }
  // low scrub on the open slopes facing the water
  for (let i = 0; i < 12000 && scrub.length < (small ? 900 : 2300); i++) { const x = (r() * 2 - 1) * 70, z = r() > .35 ? -134 + r() * 84 : 78 + r() * 34, y = height(x, z); if (y < 5.5 || y > (Math.abs(x) > 17 || z < -101 ? 37 : 30) || (z < -80 && Math.abs(x) < 46 && y > 28.5) || COTTAGES.some(c => Math.hypot(c[0] - x, c[1] - z) < 8.6 || (c[1] > 0 && Math.abs(c[0] - x) < 7.5 && z > c[1] && y > c[2] - 3.2)) || (Math.abs(x) < 15 && z > -99 && z < -48) || near(x, z) < 4.2) continue; scrub.push({ x, y: y - .3, z, r: r() * 6, s: 1.3 + r() * 1.7, h: .8, c: tint() }); }
  // palms: a few by hand where the camera passes, the rest along the shore and terraces
  for (const [x, z, s] of [[4.4, 99, .95], [-3.6, 97, .8], [-9, 92, 1.05], [10, 88, 1], [-13.4, 76, 1.15], [13.6, 72, 1.1], [15, 60, 1.25], [-15.5, 57, 1.2], [12.8, 44, 1.1], [-13, 43, 1.15], [-13.2, -56, 1], [13.6, -58, 1.1], [14.2, -90, .8], [-14.5, -86, .95]]) palms.push({ x, y: height(x, z) - .2, z, r: r() * 6, s, c: tint(), tx: (r() - .5) * .16, tz: (r() - .5) * .16 });
  for (let i = 0; i < 700 && palms.length < 90; i++) { const x = (r() * 2 - 1) * 105, z = -130 + r() * 246, y = height(x, z); if (y < 4 || y > 15 || built(x, z, 2) || near(x, z) < 7) continue; palms.push({ x, y: y - .2, z, r: r() * 6, s: .85 + r() * .5, c: tint(), tx: (r() - .5) * .22, tz: (r() - .5) * .22 }); }
  // undergrowth along the flight line
  for (let i = 0; i < 5200 && shrubs.length < 900; i++) { const w = way[r() * 210 | 0], x = w.x + (r() * 2 - 1) * 15, z = w.z + (r() * 2 - 1) * 5, y = height(x, z); if (y < 6 || z > 104 || built(x, z, .4) || (z < 46 && z > -50 && Math.abs(x - walk(z)) < 2.2) || near(x, z) < 1.4 && w.y - y < 3.4 || (z > 84 && near(x, z) < 3.6)) continue; shrubs.push({ x, y: y - .15, z, r: r() * 6, s: .5 + r() * .8, h: .8, c: tint() }); }
  for (let i = 0; i < 9000 && leaves.length < 620; i++) { const w = way[r() * 210 | 0], x = w.x + (r() * 2 - 1) * 10, z = w.z + (r() * 2 - 1) * 5, y = height(x, z), d = near(x, z); if (y < 6 || z > 101 || built(x, z, .2) || (z < 46 && z > -50 && Math.abs(x - walk(z)) < 1.9) || (d < 1.6 && w.y - y < 3)) continue; leaves.push({ x, y: y - .1, z, r: r() * 6, s: .65 + r() * .75, c: tint() }); }
  for (const [x, z, s] of [[2.9, 99.5, 1.5], [.1, 97.5, 1.25], [3.6, 95, 1.6], [-1.6, 94, 1.5], [2.2, 91, 1.35], [-3.2, 91, 1.6]]) leaves.push({ x, y: height(x, z), z, r: r() * 6, s, c: tint() });

  const fol = foliage(), fm = leafMat(fol, .12), wood = new MeshStandardMaterial({ color: '#756654', roughness: .95 });
  const k = small ? 48 : 72;
  g.add(place(crown(1, k, 3.4, 6.2, .75), fm, treesA, { lo: crown(1, 24, 3.4, 6.2, .75, 1.5) }), place(crown(2, k, 4, 7.4, .9), fm, treesB, { lo: crown(2, 24, 4, 7.4, .9, 1.5) }));
  const tg = new CylinderGeometry(.09, .19, 7, 7); tg.translate(0, 3.2, 0); g.add(place(tg, wood, trunks, { reach: 85 }));
  g.add(place(crown(3, 34, 1.25, .75, .8), leafMat(fol, .04), shrubs, { reach: 75 }), place(crown(4, 40, 1.25, .75, .8), leafMat(fol, .04), scrub, { lo: crown(4, 14, 1.25, .75, .8, 1.45) }));
  const pf = up(rosette(5, 21, (q, t) => { const e = arch(4.3 + q() * .5, 1.55, 1.05 + q() * .5 + t * .5, .95 - t * 1.15, 7, .16); e.translate(.1, 8.2, 0); return e; }));
  g.add(place(pf, leafMat(frond(), .2, .35), palms));
  const pt = new CylinderGeometry(.13, .24, 8.4, 9, 6); pt.translate(0, 4.1, 0); g.add(place(pt, new MeshStandardMaterial({ color: '#8d7d69', roughness: .9 }), palms));
  const bl = rosette(6, 13, (q, t) => { const e = arch(1.9 + q() * .9, .62, .9 + q() * .7, 1.25 - q() * .4, 7, .2); e.translate(.06, 0, 0); return e; });
  g.add(place(bl, leafMat(blade(), .06), leaves, { reach: 75 }));
  return g;
}
