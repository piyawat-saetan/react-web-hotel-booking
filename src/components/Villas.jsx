import { useEffect, useRef, useState } from 'react';
import { baht, EVERY_VILLA, photo, VILLAS } from '../data/hotel.js';
import VillaMap from './VillaMap.jsx';

export default function Villas({ onChoose }) {
  const [current, setCurrent] = useState('cape'), section = useRef(null), villa = VILLAS[current];

  // fetch the other pictures only when the section is close
  useEffect(() => {
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect(); for (const k of Object.keys(VILLAS)) new Image().src = photo(k);
    }, { rootMargin: '600px' });
    near.observe(section.current);
    return () => near.disconnect();
  }, []);

  return (
    <section id="villas" ref={section}>
      <h2>Four kinds of villa, all with a pool</h2>
      <div className="villa">
        <figure><img id="v-img" src={photo(current)} width="1600" height="1000" alt={villa.alt} /></figure>
        <div className="pick">
          <div id="v-list" role="group" aria-label="Villa type">
            {Object.entries(VILLAS).map(([k, v]) => (
              <button key={k} type="button" aria-pressed={k === current} onClick={() => setCurrent(k)}><b>{v.name}</b><span>{baht(v.rate)} a night</span></button>
            ))}
          </div>
          <div id="v-text" aria-live="polite">
            <p>{villa.text}</p>
            <ul>{[villa.count, ...villa.facts].map(f => <li key={f}>{f}</li>)}</ul>
            <a className="go" href="#stay" onClick={() => onChoose(current)}>Choose dates for this villa</a>
          </div>
        </div>
        <VillaMap villa={current} onPick={setCurrent} />
      </div>
      <div className="every"><h3>In every villa</h3><ul>{EVERY_VILLA.map(e => <li key={e}>{e}</li>)}</ul></div>
    </section>
  );
}
