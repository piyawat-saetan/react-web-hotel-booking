// Every texture is drawn here at load time. Nothing is downloaded.
import { CanvasTexture, DataTexture, RepeatWrapping, SRGBColorSpace, LinearFilter, LinearMipmapLinearFilter, RGBAFormat } from 'three';

export function random(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function canvas(w, h, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping; return t;
}
function speckle(g, w, h, r, n, alpha) { for (let i = 0; i < n; i++) { g.fillStyle = r() > .5 ? `rgba(255,255,255,${alpha * r()})` : `rgba(0,0,0,${alpha * r()})`; const s = 1 + r() * r() * 26; g.beginPath(); g.ellipse(r() * w, r() * h, s, s * (.4 + r() * .6), r() * 3, 0, 7); g.fill(); } }

export const concrete = () => canvas(512, 512, (g, w, h) => { const r = random(3); g.fillStyle = '#d9d2c6'; g.fillRect(0, 0, w, h); speckle(g, w, h, r, 2600, .05); g.strokeStyle = 'rgba(70,60,50,.28)'; g.lineWidth = 1.5; g.strokeRect(0, 0, w, h); });
export const timber = () => canvas(512, 512, (g, w, h) => {
  const r = random(8), n = 8, b = w / n;
  for (let i = 0; i < n; i++) {
    const l = 34 + r() * 11; g.fillStyle = `hsl(${24 + r() * 6} 38% ${l}%)`; g.fillRect(i * b, 0, b, h);
    for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(${r() > .6 ? '255,220,170' : '30,14,4'},${.05 + r() * .13})`; g.lineWidth = .6 + r() * 1.6; const x = i * b + r() * b, s = r() * 6 - 3; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + s, h * .3, x - s, h * .7, x, h); g.stroke(); }
    g.fillStyle = 'rgba(12,6,2,.8)'; g.fillRect(i * b, 0, 2.5, h);
  }
});
export const stone = () => canvas(512, 512, (g, w, h) => {
  const r = random(21); g.fillStyle = '#4b463f'; g.fillRect(0, 0, w, h); const rows = 9, rh = h / rows;
  for (let y = 0; y < rows; y++) { let x = -r() * 60; const first = x; while (x < w) { const bw = 46 + r() * 92; g.fillStyle = `hsl(${30 + r() * 12} ${7 + r() * 7}% ${40 + r() * 17}%)`; for (const o of [0, w]) { g.beginPath(); g.roundRect(x + 2 + (x < 0 ? o : 0), y * rh + 2, bw - 4, rh - 4, 5); g.fill(); } x += bw; } }
  speckle(g, w, h, r, 2400, .1);
});
export const ground = () => canvas(512, 512, (g, w, h) => { const r = random(5); g.fillStyle = '#b9b9b9'; g.fillRect(0, 0, w, h); speckle(g, w, h, r, 7000, .16); });
export const tiles = () => canvas(256, 256, (g, w, h) => { const r = random(9), n = 12, s = w / n; for (let i = 0; i < n * n; i++) { g.fillStyle = `hsl(${178 + r() * 14} 45% ${48 + r() * 12}%)`; g.fillRect(i % n * s, (i / n | 0) * s, s - 1.2, s - 1.2); } });

// A spray of leaves for tree crowns
export const foliage = () => canvas(512, 512, (g, w) => {
  const r = random(14), c = w / 2;
  for (let i = 0; i < 330; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * c * .8, l = 26 + r() * 30, up = 1 - d / c;
    g.save(); g.translate(c + Math.cos(a) * d, c + Math.sin(a) * d); g.rotate(a + (r() - .5) * 1.7);
    g.fillStyle = `hsl(${82 + r() * 34} ${34 + r() * 16}% ${17 + r() * 18 + i / 330 * 14}%)`;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .4, -l * .27, l, 0); g.quadraticCurveTo(l * .4, l * .27, 0, 0); g.fill();
    g.strokeStyle = 'rgba(220,235,160,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .9, 0); g.stroke(); g.restore();
  }
}, false);
// One palm frond, stem along u
export const frond = () => canvas(1024, 256, (g, w, h) => {
  const r = random(31), m = h / 2;
  for (let i = 0; i < 108; i++) for (const s of [-1, 1]) {
    const u = .05 + i / 108 * .93, l = m * .97 * Math.pow(Math.sin(Math.min(1, u * 1.08 + .1) * 2.75), .6) * (.88 + r() * .12), x = u * w;
    g.fillStyle = `hsl(${76 + r() * 22} ${38 + r() * 12}% ${24 + r() * 17}%)`;
    g.beginPath(); g.moveTo(x - 4, m); g.quadraticCurveTo(x + l * .22, m + s * l * .55, x + l * .5 + r() * 10, m + s * l); g.quadraticCurveTo(x + l * .32, m + s * l * .5, x + 5, m); g.fill();
  }
  g.fillStyle = '#8c8a4a'; g.fillRect(0, m - 3, w * .97, 6);
}, false);
// One broad leaf (banana, bird of paradise)
export const blade = () => canvas(512, 256, (g, w, h) => {
  const r = random(12), m = h / 2; const e = g.createLinearGradient(0, 0, 0, h); e.addColorStop(0, '#37592a'); e.addColorStop(.5, '#5d8437'); e.addColorStop(1, '#2f5026');
  g.fillStyle = e; g.beginPath(); g.moveTo(0, m); g.bezierCurveTo(w * .12, -h * .06, w * .7, -h * .06, w, m); g.bezierCurveTo(w * .7, h * 1.06, w * .12, h * 1.06, 0, m); g.fill();
  g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 90; i++) for (const s of [-1, 1]) { g.strokeStyle = `rgba(${r() > .5 ? '190,215,120' : '14,30,8'},${.08 + r() * .16})`; g.lineWidth = 1 + r() * 2; const x = i / 90 * w; g.beginPath(); g.moveTo(x, m); g.quadraticCurveTo(x + 22, m + s * h * .25, x + 54, m + s * h * .5); g.stroke(); }
  g.fillStyle = '#a9bd68'; g.fillRect(0, m - 3, w, 6);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 7; i++) { const x = w * (.2 + r() * .65), s = r() > .5 ? 1 : -1; g.beginPath(); g.moveTo(x + 8, m + s * h * .12); g.lineTo(x + 58, m + s * h * .6); g.lineTo(x + 74, m + s * h * .6); g.fill(); }
}, false);
export const glow = () => canvas(128, 128, g => { const e = g.createRadialGradient(64, 64, 0, 64, 64, 64); e.addColorStop(0, 'rgba(255,255,255,1)'); e.addColorStop(.18, 'rgba(255,255,255,.42)'); e.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = e; g.fillRect(0, 0, 128, 128); }, false);

// Tileable ripples: sine waves with whole-number wave vectors, stored as slopes
export function ripples() {
  const N = 256, r = random(77), W = []; for (let i = 0; i < 46; i++) { const k = 2 + Math.floor(Math.pow(r(), 1.7) * 26), a = r() * 6.283; const x = Math.round(Math.cos(a) * k), y = Math.round(Math.sin(a) * k), l = Math.hypot(x, y) || 1; W.push([x, y, r() * 6.283, 1 / Math.pow(l, .55)]); }
  const d = new Float32Array(N * N * 2); let m = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let sx = 0, sy = 0; for (const [a, b, f, k] of W) { const c = Math.cos((a * x + b * y) / N * 6.2832 + f) * k; const l = Math.hypot(a, b) || 1; sx += c * a / l; sy += c * b / l; } const i = (y * N + x) * 2; d[i] = sx; d[i + 1] = sy; m = Math.max(m, Math.abs(sx), Math.abs(sy)); }
  const o = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { o[i * 4] = 127.5 + d[i * 2] / m * 127; o[i * 4 + 1] = 127.5 + d[i * 2 + 1] / m * 127; o[i * 4 + 3] = 255; }
  const t = new DataTexture(o, N, N, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
