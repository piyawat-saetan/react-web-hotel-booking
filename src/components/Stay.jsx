import { useState } from 'react';
import { baht, GUESTS, VILLAS } from '../data/hotel.js';

const DAY = 864e5;
const iso = t => { const d = new Date(t); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const after = date => new Date(new Date(date).getTime() + DAY).toISOString().slice(0, 10);

// The sum is worked out in the page. Nothing is sent anywhere.
export default function Stay({ villa, onVilla }) {
  const [arrive, setArrive] = useState(() => iso(Date.now() + 30 * DAY)), [leave, setLeave] = useState(() => iso(Date.now() + 33 * DAY));
  const [guests, setGuests] = useState(GUESTS[1]), [asked, setAsked] = useState(null);
  const first = arrive && after(arrive), v = VILLAS[villa], nights = Math.round((new Date(leave) - new Date(arrive)) / DAY);
  // an answer only holds for the stay it was asked for
  const stay = [arrive, leave, villa, guests].join();
  const change = date => { setArrive(date); if (date && leave < after(date)) setLeave(after(date)); };

  return (
    <section id="stay">
      <h2>When would you like to come?</h2>
      <form id="form" onSubmit={e => { e.preventDefault(); setAsked(stay); }}>
        <p><label htmlFor="f-in">Arrive</label><input id="f-in" type="date" required min={iso(Date.now())} value={arrive} onChange={e => change(e.target.value)} /></p>
        <p><label htmlFor="f-out">Leave</label><input id="f-out" type="date" required min={first} value={leave} onChange={e => setLeave(e.target.value)} /></p>
        <p><label htmlFor="f-villa">Villa</label><select id="f-villa" value={villa} onChange={e => onVilla(e.target.value)}>{Object.entries(VILLAS).map(([k, o]) => <option key={k} value={k}>{o.name}</option>)}</select></p>
        <p><label htmlFor="f-who">Guests</label><select id="f-who" value={guests} onChange={e => setGuests(e.target.value)}>{GUESTS.map(g => <option key={g}>{g}</option>)}</select></p>
        <button type="submit">Check dates</button>
      </form>
      <p id="f-out-text" role="status">
        {asked === stay && `${nights} ${nights === 1 ? 'night' : 'nights'} in a ${v.name} for ${guests}: ${baht(nights * v.rate)}. This is a concept hotel, so nothing has been booked.`}
      </p>
    </section>
  );
}
