// The flight plan. Everything here is a pure function of p, the scroll position from 0 to 1.
import { CatmullRomCurve3, Vector3, MathUtils } from 'three';

// position, what the camera looks at (metres, y up, the drone flies towards -z = west)
const KEYS = [
  [[16, 2.9, 178], [-3, 20, 60]],
  [[8, 2.2, 146], [-1, 15, 60]],
  [[4, 6.5, 118], [0, 15.5, 66]],
  [[1.6, 13.6, 95], [0, 14, 66]],
  [[.2, 14.3, 80], [0, 13.6, 54]],
  [[0, 13.55, 68], [0, 13.9, 40]],
  [[0, 13.9, 54], [-1, 14.6, 30]],
  [[-1.2, 14.6, 40], [-5, 16.2, 20]],
  [[-5, 17.2, 21], [-1, 21.5, 2]],
  [[1.2, 25.4, -5], [5.4, 31, -22]],
  [[4.9, 31.7, -25], [.6, 34.8, -46]],
  [[1.6, 34.7, -40], [0, 35.2, -52]],
  [[0, 35.2, -50], [1.4, 35.2, -70]],
  [[1.8, 35.1, -57], [3.1, 35.35, -70]],
  [[2.9, 34.75, -61.8], [3.1, 35.15, -70]],
  [[3, 34.6, -63.2], [2.4, 34.7, -71]],
  [[-3, 35.6, -80], [-6, 35, -110]],
  [[-10, 41, -122], [-20, 39, -170]],
  [[-14, 54, -178], [40, 22, -205]],
  [[24, 55, -208], [20, 24, -100]],
  [[44, 45, -192], [2, 21, -62]],
];
export const LAST = KEYS.length - 1;
const curve = new CatmullRomCurve3(KEYS.map(k => new Vector3(...k[0])), false, 'centripetal');

// monotone cubic (Fritsch–Carlson): passes through every key without overshoot
export function pchip(xs, ys) {
  const n = xs.length, h = [], d = [], m = [];
  for (let i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; d[i] = (ys[i + 1] - ys[i]) / h[i]; }
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) { m[i] = 0; continue; }
    const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1];
    m[i] = (a + b) / (a / d[i - 1] + b / d[i]);
  }
  return x => {
    if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const t = (x - xs[i]) / h[i], t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (3 * t2 - 2 * t3) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1];
  };
}
const track = rows => pchip(rows.map(r => r[0]), rows.map(r => r[1]));

// The speed ramp: scroll position -> key index. Steep = fast, flat = slow.
const ramp = track([[0, 0], [.09, .8], [.15, 2], [.19, 3], [.235, 4], [.31, 5], [.36, 6], [.405, 7], [.46, 8.1], [.495, 9], [.522, 10], [.55, 12], [.58, 13], [.7, 14], [.75, 14.9], [.795, 16], [.865, 17.4], [.935, 18.9], [1, 20]]);
// Clock in hours
export const hour = track([[0, 5.82], [.12, 6.25], [.2, 6.75], [.32, 7.6], [.42, 10.5], [.5, 14.5], [.545, 17.6], [.6, 18.12], [.71, 18.24], [.8, 18.45], [.88, 19.0], [1, 19.6]]);
const fov = track([[0, 44], [.13, 66], [.19, 74], [.27, 62], [.34, 70], [.4, 66], [.52, 84], [.56, 74], [.63, 40], [.71, 40], [.78, 72], [.86, 62], [1, 46]]);
// The dive has its own clock, in seconds
export const dive = track([[.555, -.25], [.6, .02], [.7, 1.0], [.745, 1.65], [.8, 3.4], [.9, 8]]);

const yaws = [], pitches = [], q = new Vector3();
KEYS.forEach(([p, l]) => {
  q.set(l[0] - p[0], l[1] - p[1], l[2] - p[2]);
  let y = Math.atan2(-q.x, -q.z); const prev = yaws.at(-1) ?? y;
  while (y - prev > Math.PI) y -= 2 * Math.PI; while (y - prev < -Math.PI) y += 2 * Math.PI;
  yaws.push(y); pitches.push(Math.atan2(q.y, Math.hypot(q.x, q.z)));
});
const idx = KEYS.map((_, i) => i), yaw = pchip(idx, yaws), pitch = pchip(idx, pitches);

export const position = (p, out = new Vector3()) => curve.getPoint(MathUtils.clamp(ramp(p) / LAST, 0, 1), out);
export const pathPoint = (u, out) => curve.getPoint(u, out);
const a = new Vector3(), b = new Vector3();
// metres per 1% of scroll
export const speed = p => { const e = .002, lo = Math.max(0, p - e), hi = Math.min(1, p + e); return position(hi, a).distanceTo(position(lo, b)) / (hi - lo) / 100; };

export function aim(cam, p, aspect) {
  position(p, cam.position);
  const u = ramp(p), e = .02, turn = yaw(ramp(Math.min(1, p + e))) - yaw(ramp(Math.max(0, p - e)));
  const slow = 1 - MathUtils.smoothstep(speed(p), .1, .8);
  cam.rotation.set(pitch(u), yaw(u), MathUtils.clamp(turn * .3, -.17, .17) * (1 - slow), 'YXZ');
  let f = fov(p); if (aspect < 1) f = Math.min(92, 2 * Math.atan(Math.tan(f * Math.PI / 360) * MathUtils.lerp(1.45, 1, aspect)) * 180 / Math.PI);
  cam.fov = f; cam.aspect = aspect; cam.updateProjectionMatrix();
}
