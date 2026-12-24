// The cape: one height function. The mesh, the trees, the shoreline and the shallow water all read it.
import { PlaneGeometry, Mesh, MeshStandardMaterial, BufferAttribute, Color, DataTexture, FloatType, RedFormat, LinearFilter, HalfFloatType, DataUtils, MathUtils } from 'three';
import { ground } from './textures.js';
const S = MathUtils.smoothstep, L = MathUtils.lerp;
const ss = (a, b, x) => a < b ? S(x, a, b) : 1 - S(x, b, a);

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return L(L(hash(i, j), hash(i + 1, j), u), L(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
export const noise = (x, y) => vn(x, y) * .55 + vn(x * 2.1 + 9, y * 2.1) * .28 + vn(x * 4.3, y * 4.3 + 5) * .17;

// centre line of the forest walk, west to east
export const walk = z => ss(42, 34, z) * ss(-46, -36, z) * (Math.sin((z - 40) * .075) * 5.4);
const walkY = z => L(12.4, 33, ss(40, -47, z));

export function height(x, z) {
  const n = noise(x * .035 + 3, z * .035), e = noise(x * .11, z * .11 + 8);
  const m = ss(122 + n * 10, 90, z) * ss(-134 - n * 10, -102, z) * ss(118 + n * 22, 50, Math.abs(x + 6 * Math.sin(z * .03)));
  let h = L(-11, 12.4 + 20.5 * ss(38, -46, z) + (n - .5) * 12 - Math.abs(x) * .06, m) + (e - .5) * 4.2 * S(m, .05, .5);
  if (z < -84) h = Math.min(h, 32 - (-84 - z) * .34 + (n - .5) * 3); // keep the western horizon open
  const w = 1 - S(Math.abs(x - walk(z)), 2, 9); if (z < 46 && z > -50) h = L(h, walkY(z) - .05, w);
  const flat = (cx, cz, a, b, y, r) => { const d = Math.hypot(Math.max(0, Math.abs(x - cx) - a), Math.max(0, Math.abs(z - cz) - b)); h = L(h, y, 1 - S(d, 0, r)); };
  flat(0, 59, 15, 18, 11.2, 9); flat(0, -74, 15, 22, 31.6, 8);
  flat(SPA.x, SPA.z, 4, 3.6, SPA.y - .3, 4);
  for (const c of COTTAGES) flat(c[0], c[1], 6, 5, c[2] - .4, 5);
  return h;
}
export const SPA = { x: -10.6, z: 4, y: 20.4 }; // the open pavilion beside the forest walk
// smaller villas on the slopes: x, z, floor height, turn
export const COTTAGES = [[34, 66, 9.5, .2], [-37, 60, 10, -.15], [44, 24, 14, .3], [-44, 20, 15, -.3], [36, -18, 23, .5], [-36, -26, 25, -.35], [47, -62, 21, .8], [-46, -70, 21, -.7], [26, -112, 14, 1.2], [-22, -115, 13, -1.1], [4, -121, 9, .1], [47, -94, 14, .9], [-44, -99, 13, -.9], [60, 78, 8, .3], [-60, 74, 8.5, -.3], [26, 88, 8.5, .15], [-25, 87, 8.5, -.2], [60, -22, 13, 1], [-62, -24, 13, -1]];

export const EXTENT = 220;
export function heightTexture() {
  const N = 256, d = new Uint16Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) d[j * N + i] = DataUtils.toHalfFloat(height((i / (N - 1) * 2 - 1) * EXTENT, (j / (N - 1) * 2 - 1) * EXTENT));
  const t = new DataTexture(d, N, N, RedFormat, HalfFloatType); t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}
export function land() {
  const g = new PlaneGeometry(300, 320, 200, 214); g.rotateX(-Math.PI / 2); const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new Color(), uv = g.attributes.uv;
  const rock = new Color('#77736a'), wet = new Color('#3a342e'), soil = new Color('#454c2c'), moss = new Color('#2a3a1f'), path = new Color('#8d8272');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = height(x, z), s = Math.hypot(height(x + .8, z) - y, height(x, z + .8) - y) / .8, n = noise(x * .3, z * .3);
    p.setY(i, y); uv.setXY(i, x / 7, z / 7);
    k.copy(soil).lerp(moss, n).lerp(rock, S(s, .7, 1.25)).lerp(rock, 1 - S(y, 2, 5.5)).lerp(wet, 1 - S(y + n * 1.5, .5, 2.4));
    if (z < 46 && z > -50) k.lerp(path, (1 - S(Math.abs(x - walk(z)), 1.1, 1.9)) * .9);
    k.multiplyScalar(1.7 + n * 1.1); c.set([k.r, k.g, k.b], i * 3);
  }
  g.setAttribute('color', new BufferAttribute(c, 3)); g.computeVertexNormals();
  const mat = new MeshStandardMaterial({ vertexColors: true, map: ground(), roughness: .95 });
  // three projections, so cliffs do not stretch the texture
  mat.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vW,vG;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vG=normal;'); s.fragmentShader = 'varying vec3 vW,vG;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec3 b=pow(abs(normalize(vG)),vec3(4.));b/=b.x+b.y+b.z;vec3 q=vW/5.;diffuseColor.rgb*=texture2D(map,q.xz).rgb*b.y+texture2D(map,q.zy*vec2(1.,2.2)).rgb*b.x+texture2D(map,q.xy*vec2(1.,2.2)).rgb*b.z;diffuseColor.rgb*=.55+.9*texture2D(map,vW.xz/31.+vW.y/17.).r;'); };
  const m = new Mesh(g, mat); m.receiveShadow = m.castShadow = true; return m;
}
