// What the tour says and where. Positions are scroll progress, 0 to 1.
export const STOPS = [
  { at: 0, name: 'Arrive' }, { at: .225, name: 'Pool villa' }, { at: .36, name: 'Bedroom', minor: true }, { at: .45, name: 'Spa' },
  { at: .535, name: 'Gate', minor: true }, { at: .62, name: 'Rooftop' }, { at: .83, name: 'Boats', minor: true }, { at: 1, name: 'Night' },
];
// fade: starts, full, starts to leave, gone
export const CAPTIONS = [
  { fade: [.215, .235, .295, .315], title: 'The Cape Villa', text: 'A 12-metre pool that runs up to the bedroom. Nobody else uses it.', href: '#villas', link: 'See all four villas' },
  { fade: [.335, .35, .385, .4], title: 'Breakfast comes to you', text: 'Laid out by the pool at the hour you choose. It is included with every villa.', href: '#dining', link: 'All the places to eat' },
  { fade: [.415, .435, .475, .495], title: 'The forest spa', text: 'Two beds under one roof, on the path between your villa and the rooftop.', href: '#spa', link: 'Treatments and prices' },
  { fade: [.585, .61, .7, .73], title: 'The rooftop pool', text: 'Faces due west. The bar opens at 17:00, an hour before the sun goes down.', href: '#dining', link: 'Dinner and drinks' },
  { fade: [.81, .83, .88, .9], title: 'Out by longtail', text: 'Our boats leave at sunrise and come home by lamplight.', href: '#day', link: 'Boat trips' },
];
export const HERO_FADE = [-1, -1, .035, .075], END_FADE = [.965, .99, 2, 2];
