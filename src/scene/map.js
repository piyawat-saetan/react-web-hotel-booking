// The map is traced from the same height function as the 3D land: east is right, north is up.
import { COTTAGES, height, walk } from './land.js';

function contour(level, step = 3) {
  let d = ''; const h = (x, z) => height(x, z) - level, e = (a, b) => a / (a - b);
  for (let z = -165; z < 150; z += step) for (let x = -126; x < 126; x += step) {
    const a = h(x, z), b = h(x, z + step), c = h(x + step, z + step), f = h(x + step, z), P = [];
    if (a > 0 !== b > 0) P.push([z + step * e(a, b), -x]); if (b > 0 !== c > 0) P.push([z + step, -x - step * e(b, c)]);
    if (f > 0 !== c > 0) P.push([z + step * e(f, c), -x - step]); if (a > 0 !== f > 0) P.push([z, -x - step * e(a, f)]);
    for (let i = 0; i + 1 < P.length; i += 2) d += `M${P[i].map(n => n.toFixed(1))}L${P[i + 1].map(n => n.toFixed(1))}`;
  }
  return d;
}

let trail = ''; for (let z = 42; z > -44; z -= 3) trail += (trail ? 'L' : 'M') + z + ' ' + (-walk(z)).toFixed(1);
const side = z => z > 50 ? 'sunrise' : z < -50 ? 'sunset' : 'forest';

export const shore = contour(.2), lines = [8, 16, 24, 31].map(l => contour(l)), path = trail;
export const spots = [...COTTAGES.map(([x, z]) => ({ villa: side(z), cx: z, cy: -x, r: 4 })), { villa: 'cape', cx: 58, cy: 0, r: 6 }];
