import { useState } from 'react';
import { DAY, photo } from '../data/hotel.js';

export default function Day() {
  const [current, setCurrent] = useState(DAY.length - 1);
  return (
    <section id="day">
      <div className="shots">
        {DAY.map((d, i) => <img key={d.time} className={i === current ? 'on' : undefined} src={photo(d.photo)} width="1600" height="1000" loading="lazy" alt={d.alt} aria-hidden={i !== current} />)}
      </div>
      <div className="hours">
        <h2>Things to do, by the hour</h2>
        <ol id="d-list">
          {DAY.map((d, i) => (
            <li key={d.time} className={i === current ? 'on' : undefined} onPointerEnter={e => { if (e.pointerType === 'mouse') setCurrent(i); }}>
              <button type="button" aria-pressed={i === current} onClick={() => setCurrent(i)}><time>{d.time}</time><b>{d.name}</b></button>
              <p>{d.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
