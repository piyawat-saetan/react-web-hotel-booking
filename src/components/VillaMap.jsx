import { SPA } from '../scene/land.js';
import { lines, path, shore, spots } from '../scene/map.js';

export default function VillaMap({ villa, onPick }) {
  return (
    <figure className="map">
      <svg id="map" viewBox="-158 -122 306 240" role="img" aria-label="Map of the cape. Sunrise villas on the east shore, forest villas in the middle, sunset villas on the west shore.">
        <path className="shore" d={shore} />
        {lines.map((d, i) => <path key={i} className="line" d={d} />)}
        <path className="path" d={path} />
        <path className="road" d="M22 -121C20 -104 16 -84 14 -58" />
        {spots.map(s => <circle key={`${s.cx} ${s.cy}`} className={s.villa === villa ? 'on' : undefined} cx={s.cx} cy={s.cy} r={s.r} onClick={() => onPick(s.villa)} />)}
        <g className="place">
          <rect x="-76" y="-7" width="20" height="14" /><text x="-66" y="-12" textAnchor="middle">Rooftop</text>
          <rect x={SPA.z - 3} y={-SPA.x - 3} width="6" height="6" /><text x={SPA.z} y={-SPA.x + 14} textAnchor="middle">Spa</text>
        </g>
        <g className="way">
          <text x="28" y="-112">Causeway to the mainland</text>
          <text x="146" y="-88" textAnchor="end">Sunrise side</text>
          <text x="-156" y="-88">Sunset side</text>
        </g>
      </svg>
    </figure>
  );
}
