// One dive, one second of real gravity. t is seconds since the feet left the board.
import { Group, Mesh, MeshStandardMaterial, SphereGeometry, LatheGeometry, CatmullRomCurve3, Vector3, Vector2, InstancedMesh, Object3D, MathUtils } from 'three';
import { random } from './textures.js';
import { splash } from './water.js';

const X0 = 5.9, Y0 = 35.25, Z = -70, VX = -3.7, VY = 3.5, G = 9.81, WATER = 32.94;
const HIT = (VY + Math.sqrt(VY * VY + 2 * G * (Y0 - WATER - .75))) / G, HX = X0 + VX * HIT - .45;
const bez = (a, b, c) => MathUtils.smoothstep(c, a, b);

export function dive() {
  const g = new Group(), skin = new MeshStandardMaterial({ color: '#6b4430', roughness: .5 }), suit = new MeshStandardMaterial({ color: '#8e2a1e', roughness: .6 }), hair = new MeshStandardMaterial({ color: '#17110d', roughness: .8 });
  // the body lies along +x, head first; every limb is a turned profile of [distance, radius]
  const body = new Group(), chest = new Group(), hips = new Group(), legs = new Group(), shins = new Group(), arms = new Group();
  const turn = (parent, m, rows, y = 0, z = 0, sz = 1, yaw = 0) => { const pts = new CatmullRomCurve3(rows.map(r => new Vector3(r[1], r[0], 0))).getPoints(26).map(v => new Vector2(Math.max(.0005, v.x), v.y)); const e = new LatheGeometry(pts, 18); e.rotateZ(-Math.PI / 2); const c = new Mesh(e, m); c.position.set(0, y, z); c.scale.z = sz; c.rotation.y = yaw; c.castShadow = true; parent.add(c); };
  body.add(hips); hips.add(chest, legs);
  turn(hips, suit, [[-.2, .05], [-.14, .125], [-.02, .135], [.1, .112], [.14, .06]], 0, 0, 1.22);
  turn(chest, skin, [[.02, .09], [.1, .108], [.24, .122], [.38, .138], [.48, .115], [.55, .06], [.62, .05], [.7, .04]], 0, 0, 1.34);
  const head = new Mesh(new SphereGeometry(.1, 20, 16), skin); head.scale.set(1.2, 1, .84); head.position.set(.72, -.02, 0); const cap = new Mesh(new SphereGeometry(.106, 20, 16), hair); cap.scale.set(1.12, .98, .9); cap.position.set(.738, .012, 0); chest.add(head, cap);
  arms.position.set(.45, .02, 0); chest.add(arms); for (const s of [-1, 1]) turn(arms, skin, [[-.03, .03], [.02, .056], [.14, .05], [.3, .036], [.4, .04], [.56, .024], [.64, .032], [.78, .006]], 0, s * .15, 1, s * .16);
  legs.position.x = -.08; for (const s of [-1, 1]) turn(legs, skin, [[.04, .04], [-.02, .09], [-.18, .08], [-.38, .056], [-.46, .054], [-.5, .03]].reverse(), 0, s * .075);
  shins.position.x = -.47; legs.add(shins); for (const s of [-1, 1]) turn(shins, skin, [[.03, .03], [-.02, .052], [-.14, .057], [-.36, .032], [-.44, .034], [-.6, .022], [-.64, .003]].reverse(), 0, s * .06);
  body.rotation.order = 'ZXY'; g.add(body);

  // spray: each drop is launched at the hit and then only gravity acts
  const r = random(11), N = 1500, D = Array.from({ length: N }, (_, i) => { const a = r() * 6.283, crown = i % 3, up = crown === 2 ? 2 + r() * 3.4 : 1.4 + r() * r() * 5, out = crown === 2 ? r() * .5 : .6 + r() * 1.9; return [Math.cos(a) * out - .35, up, Math.sin(a) * out * .9, .008 + r() * r() * .034, r() * .16, Math.cos(a) * .22 * r(), Math.sin(a) * .22 * r()]; });
  const drops = new InstancedMesh(new SphereGeometry(1, 6, 5), new MeshStandardMaterial({ color: '#ffffff', roughness: .12, emissive: '#ffd9b8', emissiveIntensity: .35 }), N); drops.frustumCulled = false; g.add(drops); const o = new Object3D();
  g.userData.set = t => {
    const s = t - HIT; body.visible = t < HIT + .42; const T = Math.max(t, 0);
    const vy = VY - G * T, x = X0 + VX * T, y = Y0 + VY * T - G * T * T / 2; let ang = Math.atan2(vy, -VX);
    const ready = 1 - bez(-.02, .16, t); // crouched on the board, then stretching out
    ang = MathUtils.lerp(ang, 1.25, ready); body.position.set(x, y, Z); body.scale.set(-1.08, 1.08, 1.08); body.rotation.z = -ang;
    const pike = Math.sin(MathUtils.clamp(T / HIT, 0, 1) * Math.PI); chest.rotation.z = -.42 * pike + ready * -.5 + .1; legs.rotation.z = .3 * pike * (1 - bez(.5, 1, T / HIT)) + ready * -.55 - .06; shins.rotation.z = ready * .9 + .05; arms.rotation.z = .04 + ready * -1.9 + .1 * pike;
    drops.visible = s > 0 && s < 1.6; splash.uHit.value.set(HX, Z, s);
    if (drops.visible) { for (let i = 0; i < N; i++) { const d = D[i], q = s - d[4]; if (q <= 0) { o.scale.setScalar(0); } else { const yy = WATER + d[1] * q - G * q * q / 2, v = d[1] - G * q; if (yy < WATER) o.scale.setScalar(0); else { o.position.set(HX + d[5] + d[0] * q, yy, Z + d[6] + d[2] * q); const e = 1 + Math.min(1.6, Math.abs(v) * .28); o.scale.set(d[3], d[3] * e, d[3]); o.rotation.z = Math.atan2(-d[0], v) || 0; } } o.updateMatrix(); drops.setMatrixAt(i, o.matrix); } drops.instanceMatrix.needsUpdate = true; }
  };
  return g;
}
