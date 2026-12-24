import { photo } from '../data/hotel.js';

export default function Events() {
  return (
    <section id="events">
      <div><h2>Weddings and gatherings</h2><p>Take the rooftop for an evening, for up to 60 guests, or all twenty villas for a weekend. One planner looks after the food, the music, the boats and the rooms.</p></div>
      <img src={photo('night')} width="1600" height="1000" loading="lazy" alt="The cape after dark, with the rooftop pool and villas lit" />
    </section>
  );
}
