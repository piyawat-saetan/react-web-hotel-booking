import { useEffect } from 'react';

const LINKS = [
  ['#villas', 'Villas'],
  ['#dining', 'Dining'],
  ['#spa', 'Spa'],
  ['#day', 'Things to do'],
  ['#events', 'Events'],
  ['#arrive', 'Getting here'],
];

export default function Header({ open, onOpen }) {
  useEffect(() => {
    const close = e => { if (e.key === 'Escape') onOpen(false); };
    addEventListener('keydown', close); return () => removeEventListener('keydown', close);
  }, [onOpen]);

  return (
    <header>
      <a className="name" href="#top">Laem Tawan</a>
      <button id="menu" type="button" aria-expanded={open} aria-controls="nav" onClick={() => onOpen(!open)}>Menu</button>
      <nav id="nav" aria-label="Main" onClick={() => onOpen(false)}>{LINKS.map(([href, name]) => <a key={href} href={href}>{name}</a>)}</nav>
      <a className="book" href="#stay">Check dates</a>
    </header>
  );
}
