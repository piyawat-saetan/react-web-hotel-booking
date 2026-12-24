import { photo, PLACES } from '../data/hotel.js';

export default function Dining() {
  return (
    <section id="dining">
      <h2>Three places to eat, one of them your own terrace</h2>
      <div className="tables">
        {PLACES.map(p => (
          <article key={p.name}>
            <img src={photo(p.photo)} width="1600" height="1000" loading="lazy" alt={p.alt} />
            <h3>{p.name}</h3><p>{p.text}</p><p className="when">{p.open}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
