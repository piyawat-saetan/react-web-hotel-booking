import { useEffect, useRef, useState } from 'react';
import { CAPTIONS, END_FADE, HERO_FADE, STOPS } from '../data/tour.js';
import { clockText, createTour, planLine } from '../scene/tour.js';

const LAST_HOUR = 19.6;

// React owns the words and the controls. The scene, which changes every frame, is run by createTour and never re-renders this tree.
export default function Tour({ tour, drone, onDrone, onFail }) {
  const root = useRef(null);
  const [ready, setReady] = useState(false), [playing, setPlaying] = useState(false), [look, setLook] = useState(false);
  const [stop, setStop] = useState(0), [hour, setHour] = useState(null);

  useEffect(() => {
    const t = tour.current = createTour(root.current, {
      fades: [HERO_FADE, ...CAPTIONS.map(c => c.fade), END_FADE], stops: STOPS.map(s => s.at),
      onReady: () => setReady(true), onPlaying: setPlaying, onLook: setLook, onStop: setStop, onHourReset: () => setHour(null), onFail,
    });
    return () => { t.dispose(); tour.current = null; };
  }, [tour, onFail]);
  useEffect(() => { tour.current?.setDrone(drone); }, [tour, drone]);
  useEffect(() => { tour.current?.setHour(hour); }, [tour, hour]);

  return (
    <section id="flight" ref={root} className={[ready && 'ready', look && 'look', drone && 'split'].filter(Boolean).join(' ')} aria-label="Tour of the hotel">
      <div className="pin">
        <canvas id="gl" role="img" aria-label="One continuous flight through the hotel: in from the sea, over a villa pool, through the bedroom, past the forest spa, onto the rooftop pool at sunset, out over the boats, and back to the lit cape at night" />
        <div id="load"><i /></div>
        <div className="cap" id="c-hero">
          <h1>Sunrise at the villa. Sunset on the roof.</h1>
          <div>
            <p>Twenty pool villas on a forested cape in southern Thailand, with the sea on both sides.</p>
            <button id="play" type="button" onClick={() => tour.current?.toggle()}>{playing ? 'Stop the tour' : 'Take the tour'}</button>
            <span>or scroll to walk in yourself</span>
          </div>
        </div>
        {CAPTIONS.map(c => <div key={c.title} className="cap low"><h2>{c.title}</h2><p>{c.text}</p><a href={c.href}>{c.link}</a></div>)}
        <div className="cap end" id="c-end">
          <h2>Pick your hour.</h2>
          <label htmlFor="sun">See the hotel at any time of day</label>
          <input id="sun" type="range" min="5.75" max="19.7" step="0.01" value={hour ?? LAST_HOUR} aria-valuetext={clockText(hour ?? LAST_HOUR)} onChange={e => setHour(+e.target.value)} />
          <p>Drag the picture to look around.</p>
          <a className="go" href="#stay">Check dates</a>
        </div>
        <nav id="strip" aria-label="Tour stops">
          <svg id="plan" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path id="plan-all" d={planLine} /><path id="plan-done" d={planLine} /></svg>
          <i id="dot" />
          <ol>
            {STOPS.map((s, i) => (
              <li key={s.name} className={s.minor ? 'minor' : undefined} style={s.at === 1 ? { right: 0 } : { left: s.at * 100 + '%' }}>
                <a href="#flight" aria-current={i === stop ? 'step' : undefined} onClick={e => { e.preventDefault(); tour.current?.jump(s.at); }}>{s.name}</a>
              </li>
            ))}
          </ol>
        </nav>
        <p id="clock" aria-hidden="true"><b>05:49</b></p>
        <button id="rig" type="button" onClick={() => onDrone(false)}>Hide the drone</button>
      </div>
    </section>
  );
}
