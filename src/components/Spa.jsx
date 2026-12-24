import { baht, photo, TREATMENTS } from '../data/hotel.js';

export default function Spa() {
  return (
    <section id="spa">
      <img src={photo('spa')} width="1600" height="1000" loading="lazy" alt="An open timber pavilion with two treatment beds in the forest" />
      <div>
        <h2>The forest spa</h2>
        <p>An open pavilion halfway up the hill, with two beds so you can go together. Open 10:00 to 20:00.</p>
        <table>
          <caption>Treatments</caption>
          <tbody>{TREATMENTS.map(t => <tr key={t.name}><th scope="row">{t.name}</th><td>{t.minutes} min</td><td>{baht(t.price)}</td></tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}
