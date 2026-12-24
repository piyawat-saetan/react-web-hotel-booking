import { hour, speed, position } from './take.js';
import './hotel.js';
import { MathUtils, Vector3 } from 'three';

const $ = s => document.querySelector(s), clamp = MathUtils.clamp, S = MathUtils.smoothstep;
const STOPS = [[0, 'Arrive'], [.225, 'Pool villa'], [.36, 'Bedroom', 1], [.45, 'Spa'], [.535, 'Gate', 1], [.62, 'Rooftop'], [.83, 'Boats', 1], [1, 'Night']];
const CAPS = [['#c-hero', -1, -1, .035, .075], ['#c-pool', .215, .235, .295, .315], ['#c-room', .335, .35, .385, .4], ['#c-spa', .415, .435, .475, .495], ['#c-dive', .585, .61, .7, .73], ['#c-boat', .81, .83, .88, .9], ['#c-end', .965, .99, 2, 2]];
const time = h => { const m = Math.floor(h * 60 + .5); return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

// flight plan strip: altitude over scroll
const v = new Vector3(), alt = p => 54 - position(p, v).y / 62 * 48; let line = ''; for (let i = 0; i <= 300; i++) line += (i ? 'L' : 'M') + (i / 300 * 1000).toFixed(1) + ' ' + alt(i / 300).toFixed(2);
$('#plan-all').setAttribute('d', line); $('#plan-done').setAttribute('d', line);
const flight = $('#flight'), run = () => flight.offsetHeight - innerHeight, go = (p, smooth = true) => scrollTo({ top: flight.offsetTop + p * run(), behavior: smooth ? 'smooth' : 'instant' });
STOPS.forEach(([p, name, minor]) => { const li = document.createElement('li'), a = document.createElement('a'); if (minor) li.className = 'minor'; if (p === 1) li.style.right = 0; else li.style.left = p * 100 + '%'; a.href = '#flight'; a.textContent = name; a.onclick = e => { e.preventDefault(); stop(); target = p; go(p, false); }; li.append(a); $('#strip ol').append(li); });
const links = [...document.querySelectorAll('#strip a')];

let target = 0, p = 0, playing = 0, override = null, orbit = 0, tilt = 0, rigView = false, api;
history.scrollRestoration = 'manual';
const read = () => { target = clamp((scrollY - flight.offsetTop) / run(), 0, 1); };
const stop = () => { if (playing) { playing = 0; $('#play').textContent = 'Take the tour'; } };
$('#play').onclick = () => { if (playing) return stop(); playing = 1; $('#play').textContent = 'Stop the tour'; };
for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, ev => { if (e !== 'keydown' || /Arrow|Page|Space|Home|End|Escape/.test(ev.code)) stop(); }, { passive: true });
const drone = on => { rigView = on; document.body.classList.toggle('split', on); };
$('#rig').onclick = () => drone(false); $('#drone').onclick = () => { drone(true); target = p = 0; go(0, false); };
$('#sun').oninput = e => { override = +e.target.value; $('#sun').setAttribute('aria-valuetext', time(override)); };
{ let x, y, on = false; const c = $('#gl'); c.onpointerdown = e => { if (p < .97) return; on = true; x = e.clientX; y = e.clientY; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (!on) return; orbit -= (e.clientX - x) * .004; tilt = clamp(tilt + (e.clientY - y) * .003, -.75, .9); x = e.clientX; y = e.clientY; }; c.onpointerup = c.onpointercancel = () => { on = false; }; }

function hud() {
  for (const [s, a, b, c, d] of CAPS) { const e = $(s), o = Math.min(a < 0 ? 1 : S(p, a, b), c > 1 ? 1 : 1 - S(p, c, d)); e.style.opacity = o; e.style.visibility = o > .01 ? 'visible' : 'hidden'; e.classList.toggle('on', o > .5); }
  $('#plan-done').style.clipPath = `inset(-20px ${(1 - p) * 100}% -20px 0)`; $('#dot').style.left = p * 100 + '%'; $('#dot').style.top = alt(p) * .9 + 'px';
  $('#clock b').textContent = time(override ?? hour(p));
  let k = 0; STOPS.forEach((s, i) => { if (p >= s[0] - .02) k = i; }); links.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
  document.body.classList.toggle('look', p > .97);
}

async function start() {
  const { stage } = await import('./stage.js'); api = await stage($('#gl'), v => $('#load i').style.setProperty('--v', v * 100 + '%'));
  let last = performance.now(), pp = 0, k = 0, clock = 0; const pos = new Vector3(), prev = new Vector3(); read(); p = pp = target; position(p, prev);
  addEventListener('scroll', () => { if (!playing) read(); }, { passive: true }); addEventListener('resize', () => { api.resize(); read(); });
  const frame = t => {
    requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000); last = t; clock += dt; if (clock > 2) api.pace(dt);
    if (playing) { target = Math.min(1, target + dt / (target > .575 && target < .71 ? 38 : target > .9 ? 40 : 30)); go(target, false); if (target >= 1) stop(); }
    if (scrollY > flight.offsetTop + run() + innerHeight * .98) return;
    p += (target - p) * (1 - Math.exp(-dt * (playing ? 9 : 5))); if (Math.abs(target - p) < 1e-5) p = target;
    if (p < .96) { if (override !== null) { override = null; $('#sun').value = 19.6; } orbit *= .9; tilt *= .9; if (Math.abs(orbit) < 1e-3) orbit = tilt = 0; }
    position(p, pos); const vel = pos.distanceTo(prev) / Math.max(dt, .004); prev.copy(pos); k += (clamp(vel * .0032, 0, .2) - k) * .25;
    api.draw({ p, time: clock, k, hourOverride: override, orbit, tilt, rigView }); hud();
  };
  if (import.meta.env.DEV) window.take = { shot: (q, o = {}) => { p = target = q; go(q, false); api.draw({ p: q, time: 3, k: 0, rigView, ...o }); hud(); }, api, speed };
  hud(); requestAnimationFrame(frame); document.body.classList.add('ready');
}

function still() {
  $('#flight').remove(); $('#drone').remove(); document.body.classList.add('flat'); const s = $('#stills'); s.hidden = false;
  s.innerHTML = '<h1>Sunrise at the villa. Sunset on the roof.</h1><p>Twenty pool villas on a forested cape in southern Thailand, with the sea on both sides.</p>' + [['still-2', 'The Cape Villa: a 12-metre pool that runs up to the bedroom.', 'A long pool leading into a glass bedroom'], ['still-3', 'The rooftop pool faces due west.', 'A guest diving into the rooftop pool at sunset']].map(([f, c, a]) => `<figure><img src="./stills/${f}.webp" width="1600" height="900" alt="${a}"><figcaption>${c}</figcaption></figure>`).join('');
}
const gl = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
if (matchMedia('(prefers-reduced-motion: reduce)').matches || !gl()) still(); else start().catch(e => { console.error(e); still(); });
