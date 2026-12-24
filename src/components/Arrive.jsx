import { FACTS } from '../data/hotel.js';

export default function Arrive() {
  return (
    <section id="arrive">
      <h2>Getting here</h2>
      <div>
        <p className="big">Fifty minutes by car from the airport, over the causeway. Tell us your flight and a driver will be waiting.</p>
        <dl>{FACTS.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>
      </div>
    </section>
  );
}
