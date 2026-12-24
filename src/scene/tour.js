// Runs the 3D tour outside React: scroll in, frames out. React only hears about things that rarely change.
import { MathUtils, Vector3 } from 'three';
import { hour, position, speed } from './take.js';

const clamp = MathUtils.clamp, ease = MathUtils.smoothstep, v = new Vector3();
export const clockText = h => { const m = Math.floor(h * 60 + .5); return String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

// the strip at the bottom: altitude over scroll
const altitude = p => 54 - position(p, v).y / 62 * 48;
export const planLine = Array.from({ length: 301 }, (_, i) => (i ? 'L' : 'M') + (i / 300 * 1000).toFixed(1) + ' ' + altitude(i / 300).toFixed(2)).join('');

export function createTour(root, { fades, stops, onReady, onPlaying, onLook, onStop, onHourReset, onFail }) {
  const $ = s => root.querySelector(s), canvas = $('#gl'), caps = [...root.querySelectorAll('.cap')], done = $('#plan-done'), dot = $('#dot'), clock = $('#clock b');
  const off = new AbortController(), on = (target, type, fn) => target.addEventListener(type, fn, { passive: true, signal: off.signal });
  let api, raf, target = 0, p = 0, playing = false, override = null, orbit = 0, tilt = 0, rigView = false, look = false, stopAt = 0;

  const run = () => root.offsetHeight - innerHeight, go = q => scrollTo({ top: root.offsetTop + q * run(), behavior: 'instant' });
  const read = () => { target = clamp((scrollY - root.offsetTop) / run(), 0, 1); };
  const play = v => { if (playing !== v) onPlaying(playing = v); };
  history.scrollRestoration = 'manual';

  // any sign of the visitor wanting control ends the film
  on(window, 'wheel', () => play(false)); on(window, 'touchstart', e => { if (!e.target.closest?.('#play')) play(false); });
  on(window, 'keydown', e => { if (/Arrow|Page|Home|End|Escape/.test(e.code)) play(false); }); on(window, 'click', e => { if (e.target.closest?.('a[href^="#"]')) play(false); });
  { let x, y, held = false;
    on(canvas, 'pointerdown', e => { if (p < .97) return; held = true; x = e.clientX; y = e.clientY; canvas.setPointerCapture(e.pointerId); });
    on(canvas, 'pointermove', e => { if (!held) return; orbit -= (e.clientX - x) * .004; tilt = clamp(tilt + (e.clientY - y) * .003, -.75, .9); x = e.clientX; y = e.clientY; });
    for (const t of ['pointerup', 'pointercancel']) on(canvas, t, () => { held = false; }); }

  function hud() {
    fades.forEach(([a, b, c, d], i) => { const s = caps[i].style, o = Math.min(a < 0 ? 1 : ease(p, a, b), c > 1 ? 1 : 1 - ease(p, c, d)); s.opacity = o; s.visibility = o > .01 ? 'visible' : 'hidden'; s.pointerEvents = o > .5 ? 'auto' : 'none'; });
    done.style.clipPath = `inset(-20px ${(1 - p) * 100}% -20px 0)`; dot.style.left = p * 100 + '%'; dot.style.top = altitude(p) * .9 + 'px';
    clock.textContent = clockText(override ?? hour(p));
    const k = Math.max(0, stops.findLastIndex(s => p >= s - .02)); if (k !== stopAt) onStop(stopAt = k);
    if (look !== p > .97) onLook(look = !look);
  }

  async function start() {
    const { stage } = await import('./stage.js'); if (off.signal.aborted) return;
    api = await stage(canvas, v => $('#load i')?.style.setProperty('--v', v * 100 + '%')); if (off.signal.aborted) return api.dispose();
    let last = performance.now(), k = 0, time = 0; const pos = new Vector3(), prev = new Vector3(); read(); p = target; position(p, prev);
    on(window, 'scroll', () => { if (!playing) read(); }); on(window, 'resize', () => { api.resize(); read(); });
    const frame = t => {
      raf = requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000); last = t; time += dt; if (time > 2) api.pace(dt);
      if (playing) { target = Math.min(1, target + dt / (target > .575 && target < .71 ? 38 : target > .9 ? 40 : 30)); go(target); if (target >= 1) play(false); }
      if (scrollY > root.offsetTop + run() + innerHeight * .98) return;
      p += (target - p) * (1 - Math.exp(-dt * (playing ? 9 : 5))); if (Math.abs(target - p) < 1e-5) p = target;
      if (p < .96) { if (override !== null) { override = null; onHourReset(); } orbit *= .9; tilt *= .9; if (Math.abs(orbit) < 1e-3) orbit = tilt = 0; }
      position(p, pos); const vel = pos.distanceTo(prev) / Math.max(dt, .004); prev.copy(pos); k += (clamp(vel * .0032, 0, .2) - k) * .25;
      api.draw({ p, time, k, hourOverride: override, orbit, tilt, rigView }); hud();
    };
    if (import.meta.env.DEV) window.take = { shot: (q, o = {}) => { p = target = q; go(q); api.draw({ p: q, time: 3, k: 0, rigView, ...o }); hud(); }, api, speed };
    hud(); raf = requestAnimationFrame(frame); onReady();
  }
  start().catch(e => { if (off.signal.aborted) return; console.error(e); onFail(); });

  return {
    toggle: () => play(!playing),
    jump: q => { play(false); target = p = q; go(q); },
    setDrone: v => { rigView = v; },
    setHour: h => { override = h; },
    dispose: () => { off.abort(); cancelAnimationFrame(raf); api?.dispose(); },
  };
}
