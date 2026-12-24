// Longtail boats: a lofted hull with the raised bow, a ribbon, a canopy and a lamp.
import { BufferGeometry, BufferAttribute, Mesh, MeshStandardMaterial, Group, DoubleSide, CylinderGeometry, SphereGeometry, BoxGeometry, TorusGeometry, Sprite, SpriteMaterial, AdditiveBlending } from 'three';
import { timber, glow } from './textures.js';

export function boats(spots) {
  const n = 28, m = 8, P = [], U = [], I = [];
  for (let i = 0; i <= n; i++) { const t = i / n, x = (t - .5) * 10, w = .92 * Math.pow(Math.sin(Math.PI * Math.min(.985, .16 + t * .83)), .8), sheer = .62 + 1.9 * Math.pow(Math.max(0, t - .55) / .45, 2.3) + .22 * Math.pow(Math.max(0, .3 - t) / .3, 2), keel = -.25 + 1.7 * Math.pow(Math.max(0, t - .7) / .3, 2.4); for (let j = 0; j <= m; j++) { const a = (j / m - .5) * Math.PI; P.push(x, keel + (sheer - keel) * (1 - Math.cos(a)), Math.sin(a) * w); U.push(j / m * .5, t * 3); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const hull = new BufferGeometry(); hull.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); hull.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); hull.setIndex(I); hull.computeVertexNormals();
  const wood = new MeshStandardMaterial({ map: timber(), color: '#d9a878', side: DoubleSide, roughness: .8 }), cloth = new MeshStandardMaterial({ color: '#d8d2c4', side: DoubleSide }), red = new MeshStandardMaterial({ color: '#d2432b' }), lamp = new MeshStandardMaterial({ emissive: '#ffbe70', emissiveIntensity: 0 }), halo = new SpriteMaterial({ map: glow(), color: '#ff9a45', blending: AdditiveBlending, depthWrite: false, transparent: true, fog: false });
  const all = new Group();
  for (const [x, z, r] of spots) {
    const g = new Group(); g.add(new Mesh(hull, wood)); const top = new Mesh(new CylinderGeometry(.95, .95, 3.4, 14, 1, true, -.95, 1.9), cloth); top.rotation.set(0, 0, Math.PI / 2); top.rotation.order = 'ZYX'; top.position.set(-1, 1.15, 0); g.add(top);
    for (const a of [-2.5, .5]) for (const s of [-1, 1]) { const p = new Mesh(new CylinderGeometry(.03, .03, 1.2, 6), wood); p.position.set(a, 1.2, s * .72); g.add(p); }
    for (const a of [-3, -.6, 1.5]) { const s = new Mesh(new BoxGeometry(.3, .05, 1.4), wood); s.position.set(a, .42, 0); g.add(s); }
    const rb = new Mesh(new TorusGeometry(.17, .07, 8, 16), red); rb.position.set(4.72, 2.2, 0); rb.rotation.y = Math.PI / 2; g.add(rb);
    const l = new Mesh(new SphereGeometry(.09, 10, 8), lamp); l.position.set(-1, 1.75, 0); const h = new Sprite(halo); h.scale.setScalar(2.8); h.position.copy(l.position); g.add(l, h);
    g.position.set(x, .12, z); g.rotation.y = r; g.userData.y = r; all.add(g);
  }
  all.userData.set = (t, v) => { lamp.emissiveIntensity = v * 6; halo.opacity = Math.min(1, v) * .8; all.children.forEach((g, i) => { g.position.y = .12 + Math.sin(t * .9 + i * 2) * .07; g.rotation.x = Math.sin(t * .7 + i) * .035; g.rotation.z = Math.sin(t * .8 + i * 1.7) * .018; }); };
  return all;
}
