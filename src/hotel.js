// Everything about the hotel itself: villas, map, services and dates.
import { COTTAGES, SPA, height, walk } from './land.js';

const $ = s => document.querySelector(s), baht = n => '฿' + n.toLocaleString('en');
const side = z => z > 50 ? 'sunrise' : z < -50 ? 'sunset' : 'forest';
const VILLAS = {
  cape: { name: 'Cape Villa', rate: 48000, count: 'One of these', text: 'The villa from the tour. The bedroom is glass on two sides, with the pool in front and the forest behind.', facts: ['340 m², one bedroom', '12-metre pool', 'Bath with a forest view'], alt: 'Timber terrace and a long pool in front of an open glass bedroom' },
  sunrise: { name: 'Sunrise Villa', rate: 19500, count: 'Six of these', text: 'On the east shore, just above the water. First light comes straight in, so there are blackout curtains too.', facts: ['95 m², one bedroom', '5-metre pool', 'Two minutes to the boats'], alt: 'A small villa with its own pool among trees in early light' },
  forest: { name: 'Forest Villa', rate: 26500, count: 'Six of these', text: 'Halfway up the hill in deep shade. Two bedrooms on either side of the pool make this the one for families.', facts: ['140 m², two bedrooms', '5-metre pool in the trees', 'Four minutes to the spa'], alt: 'A villa and pool surrounded by forest' },
  sunset: { name: 'Sunset Villa', rate: 22000, count: 'Seven of these', text: 'On the west shore with nothing in front of it. You can watch the whole sunset without leaving the pool.', facts: ['95 m², one bedroom', '5-metre pool facing west', 'Sea on three sides'], alt: 'A villa with a pool facing the sea in warm evening light' },
};
const DAY = [
  ['06:15', 'Sunrise by longtail', 'Two hours around the cape with coffee on board. ฿2,400 a boat.', 'boat', 'A wooden longtail boat close to the shore'],
  ['08:00', 'Yoga on the rooftop', 'An hour beside the empty pool, for every level. Free.', 'roofday', 'The empty rooftop pool and deck in the morning'],
  ['09:30', 'Kayaks and snorkels', 'Straight off the east shore, where the water is calmest. Free, with a guide if you want one.', 'sea', 'Clear shallow water along the wooded shore of the cape'],
  ['11:00', 'Children’s hour', 'Swimming lessons, batik painting or a treasure hunt, while you do nothing at all. Ages 4 to 12.', 'cape', 'A shaded lounger beside a villa pool'],
  ['14:00', 'The forest path', 'Shaded steps from the villas to the stone gate, with the gardener who planted much of it.', 'walk', 'Stone steps climbing through dense forest'],
  ['15:30', 'Cook with the chef', 'Pound a curry paste, cook three dishes and eat them at the bar. ฿1,900 each.', 'barday', 'The rooftop bar in daylight'],
  ['18:12', 'Sunset swim', 'The rooftop pool faces the sun at the end of every clear day.', 'roof', 'The rooftop pool and dinner tables as the sun sets'],
];

// villa picker
let current = 'cape'; const image = $('#v-img');
$('#v-list').innerHTML = Object.entries(VILLAS).map(([k, v]) => `<button type="button" data-villa="${k}"><b>${v.name}</b><span>${baht(v.rate)} a night</span></button>`).join('');
function show(k) {
  current = k; const v = VILLAS[k]; image.src = `./photos/${k}.webp`; image.alt = v.alt;
  document.querySelectorAll('#v-list button').forEach(b => b.setAttribute('aria-pressed', b.dataset.villa === k));
  $('#v-text').innerHTML = `<p>${v.text}</p><ul>${[v.count, ...v.facts].map(f => `<li>${f}</li>`).join('')}</ul><a class="go" href="#stay">Choose dates for this villa</a>`;
  $('#v-text a').onclick = () => { $('#f-villa').value = k; };
  document.querySelectorAll('#map [data-villa]').forEach(e => e.classList.toggle('on', e.dataset.villa === k));
}
$('.villa').addEventListener('click', e => { const b = e.target.closest('[data-villa]'); if (b) show(b.dataset.villa); });
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); for (const k of Object.keys(VILLAS)) new Image().src = `./photos/${k}.webp`; } }, { rootMargin: '600px' }).observe($('#villas'));

// the map is traced from the same height function as the 3D land: east is right, north is up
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
let path = ''; for (let z = 42; z > -44; z -= 3) path += (path ? 'L' : 'M') + z + ' ' + (-walk(z)).toFixed(1);
const dot = (x, z, k, r = 4) => `<circle data-villa="${k}" cx="${z}" cy="${-x}" r="${r}"/>`;
$('#map').innerHTML = `<path class="shore" d="${contour(.2)}"/>${[8, 16, 24, 31].map(l => `<path class="line" d="${contour(l)}"/>`).join('')}<path class="path" d="${path}"/><path class="road" d="M22 -121C20 -104 16 -84 14 -58"/>`
  + COTTAGES.map(([x, z]) => dot(x, z, side(z))).join('') + dot(0, 58, 'cape', 6)
  + `<g class="place"><rect x="-76" y="-7" width="20" height="14"/><text x="-66" y="-12" text-anchor="middle">Rooftop</text><rect x="${SPA.z - 3}" y="${-SPA.x - 3}" width="6" height="6"/><text x="${SPA.z}" y="${-SPA.x + 14}" text-anchor="middle">Spa</text></g><g class="way"><text x="28" y="-112">Causeway to the mainland</text><text x="146" y="-88" text-anchor="end">Sunrise side</text><text x="-156" y="-88">Sunset side</text></g>`;

// the day
$('#d-list').innerHTML = DAY.map(([t, n, d], i) => `<li><button type="button" data-i="${i}"><time>${t}</time><b>${n}</b></button><p>${d}</p></li>`).join('');
$('#d-shots').innerHTML = DAY.map(([, , , f, a]) => `<img src="./photos/${f}.webp" width="1600" height="1000" loading="lazy" alt="${a}">`).join('');
const rows = [...document.querySelectorAll('#d-list li')], shots = [...document.querySelectorAll('#d-shots img')];
const pick = i => { rows.forEach((r, k) => { r.classList.toggle('on', k === i); r.firstChild.setAttribute('aria-pressed', k === i); }); shots.forEach((s, k) => { s.classList.toggle('on', k === i); s.toggleAttribute('aria-hidden', k !== i); }); };
rows.forEach((r, i) => { r.firstChild.onclick = () => pick(i); r.onpointerenter = e => { if (e.pointerType === 'mouse') pick(i); }; }); pick(6);

// dates: worked out in the page, nothing is sent anywhere
$('#f-villa').innerHTML = Object.entries(VILLAS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join(''); $('#f-villa').value = 'sunset';
const DAYMS = 864e5, iso = t => { const d = new Date(t); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }, arrive = $('#f-in'), leave = $('#f-out');
arrive.min = iso(Date.now()); arrive.value = iso(Date.now() + 30 * DAYMS); leave.value = iso(Date.now() + 33 * DAYMS);
const next = () => { if (!arrive.value) return; const n = new Date(arrive.value).getTime() + DAYMS; leave.min = new Date(n).toISOString().slice(0, 10); if (leave.value < leave.min) leave.value = leave.min; }; next();
const say = t => { $('#f-out-text').textContent = t; };
arrive.onchange = next; $('#form').oninput = () => say('');
$('#form').onsubmit = e => {
  e.preventDefault(); const v = VILLAS[$('#f-villa').value], n = Math.round((new Date(leave.value) - new Date(arrive.value)) / DAYMS);
  say(`${n} ${n === 1 ? 'night' : 'nights'} in a ${v.name} for ${$('#f-who').value}: ${baht(n * v.rate)}. This is a concept hotel, so nothing has been booked.`);
};

// header
const menu = $('#menu'), open = v => { menu.setAttribute('aria-expanded', v); document.body.classList.toggle('menu', v); };
menu.onclick = () => open(menu.getAttribute('aria-expanded') !== 'true'); $('#nav').onclick = () => open(false); addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
new IntersectionObserver(([e]) => document.body.classList.toggle('day', e.isIntersecting), { rootMargin: '0px 0px -92% 0px' }).observe($('#hotel'));
show('cape');
