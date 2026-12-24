import { useCallback, useEffect, useRef, useState } from 'react';
import Arrive from './components/Arrive.jsx';
import Day from './components/Day.jsx';
import Dining from './components/Dining.jsx';
import Events from './components/Events.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import Spa from './components/Spa.jsx';
import Stay from './components/Stay.jsx';
import Stills from './components/Stills.jsx';
import Tour from './components/Tour.jsx';
import Villas from './components/Villas.jsx';

const canFly = () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
};

export default function App() {
  const [flying, setFlying] = useState(canFly), [drone, setDrone] = useState(false);
  const [menu, setMenu] = useState(false), [below, setBelow] = useState(false), [villa, setVilla] = useState('sunset');
  const tour = useRef(null), hotel = useRef(null), fail = useCallback(() => setFlying(false), []);

  // the header turns light once the hotel pages reach it
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setBelow(e.isIntersecting), { rootMargin: '0px 0px -92% 0px' });
    seen.observe(hotel.current); return () => seen.disconnect();
  }, []);
  // the browser looked for #villas before React had drawn it
  useEffect(() => { if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView(); }, []);

  return (
    <div className={[below && 'day', menu && 'menu', !flying && 'flat'].filter(Boolean).join(' ')}>
      <a className="skip" href="#hotel">Skip the tour</a>
      <Header open={menu} onOpen={setMenu} />
      <main id="top">
        {flying ? <Tour tour={tour} drone={drone} onDrone={setDrone} onFail={fail} /> : <Stills />}
        <div id="hotel" ref={hotel}>
          <section id="intro">
            <h2>You wake to the sun coming out of the sea, and eat dinner watching it go back in.</h2>
            <p>A short causeway joins the cape to the mainland. It is narrow enough to walk across in ten minutes. Villas sit along both shores and in the trees between them. The spa is on the path, and the rooftop is at the top.</p>
          </section>
          <Villas onChoose={setVilla} />
          <Dining />
          <Spa />
          <Day />
          <Events />
          <Arrive />
          <Stay villa={villa} onVilla={setVilla} />
        </div>
      </main>
      <Footer onDrone={flying ? () => { setDrone(true); tour.current?.jump(0); } : null} />
    </div>
  );
}
