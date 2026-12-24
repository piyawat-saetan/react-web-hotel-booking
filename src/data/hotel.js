// Everything the hotel sells, in one place.
export const VILLAS = {
  cape: { name: 'Cape Villa', rate: 48000, count: 'One of these', text: 'The villa from the tour. The bedroom is glass on two sides, with the pool in front and the forest behind.', facts: ['340 m², one bedroom', '12-metre pool', 'Bath with a forest view'], alt: 'Timber terrace and a long pool in front of an open glass bedroom' },
  sunrise: { name: 'Sunrise Villa', rate: 19500, count: 'Six of these', text: 'On the east shore, just above the water. First light comes straight in, so there are blackout curtains too.', facts: ['95 m², one bedroom', '5-metre pool', 'Two minutes to the boats'], alt: 'A small villa with its own pool among trees in early light' },
  forest: { name: 'Forest Villa', rate: 26500, count: 'Six of these', text: 'Halfway up the hill in deep shade. Two bedrooms on either side of the pool make this the one for families.', facts: ['140 m², two bedrooms', '5-metre pool in the trees', 'Four minutes to the spa'], alt: 'A villa and pool surrounded by forest' },
  sunset: { name: 'Sunset Villa', rate: 22000, count: 'Seven of these', text: 'On the west shore with nothing in front of it. You can watch the whole sunset without leaving the pool.', facts: ['95 m², one bedroom', '5-metre pool facing west', 'Sea on three sides'], alt: 'A villa with a pool facing the sea in warm evening light' },
};

export const EVERY_VILLA = [
  'Private pool, cleaned each morning',
  'Breakfast',
  'Minibar and coffee, refilled daily',
  'Airport car both ways',
  'Outdoor shower and bath',
  'Fast wifi',
  'Kayaks, snorkels and yoga mats',
  'A buggy to any door, day and night',
];

export const PLACES = [
  { name: 'The Rooftop', photo: 'table', alt: 'Dinner tables with small lamps beside the rooftop pool at dusk', text: 'Southern Thai cooking and whatever the morning boats bring in. Six tables, so book when you arrive.', open: 'Lunch 12:00 to 15:00, dinner 18:30 to 22:00' },
  { name: 'The Rooftop Bar', photo: 'bar', alt: 'A timber bar with hanging lamps next to the pool', text: 'Lemongrass gin, cold beer and small plates. Come before six for a stool facing the sun.', open: '17:00 to midnight' },
  { name: 'In your villa', photo: 'bed', alt: 'A bedroom open to its terrace and pool', text: 'Breakfast is laid out by the pool at the hour you choose. For dinner, a chef can cook on your terrace.', open: 'Breakfast 06:30 to 11:00, kitchen open all night' },
];

export const TREATMENTS = [
  { name: 'Thai massage', minutes: 60, price: 2800 },
  { name: 'Warm oil massage', minutes: 90, price: 3900 },
  { name: 'Herbal compress', minutes: 90, price: 4200 },
  { name: 'Coconut scrub and bath', minutes: 75, price: 3400 },
  { name: 'Forest ritual for two', minutes: 150, price: 11500 },
];

export const DAY = [
  { time: '06:15', name: 'Sunrise by longtail', text: 'Two hours around the cape with coffee on board. ฿2,400 a boat.', photo: 'boat', alt: 'A wooden longtail boat close to the shore' },
  { time: '08:00', name: 'Yoga on the rooftop', text: 'An hour beside the empty pool, for every level. Free.', photo: 'roofday', alt: 'The empty rooftop pool and deck in the morning' },
  { time: '09:30', name: 'Kayaks and snorkels', text: 'Straight off the east shore, where the water is calmest. Free, with a guide if you want one.', photo: 'sea', alt: 'Clear shallow water along the wooded shore of the cape' },
  { time: '11:00', name: 'Children’s hour', text: 'Swimming lessons, batik painting or a treasure hunt, while you do nothing at all. Ages 4 to 12.', photo: 'cape', alt: 'A shaded lounger beside a villa pool' },
  { time: '14:00', name: 'The forest path', text: 'Shaded steps from the villas to the stone gate, with the gardener who planted much of it.', photo: 'walk', alt: 'Stone steps climbing through dense forest' },
  { time: '15:30', name: 'Cook with the chef', text: 'Pound a curry paste, cook three dishes and eat them at the bar. ฿1,900 each.', photo: 'barday', alt: 'The rooftop bar in daylight' },
  { time: '18:12', name: 'Sunset swim', text: 'The rooftop pool faces the sun at the end of every clear day.', photo: 'roof', alt: 'The rooftop pool and dinner tables as the sun sets' },
];

export const FACTS = [
  ['Check in', 'From 15:00. Come earlier and use the rooftop while your villa is made ready.'],
  ['Check out', 'Until 12:00'],
  ['Getting around', 'A buggy to any door, day and night. The forest path has steps.'],
  ['Children', 'Welcome in every villa. The rooftop is for adults after 17:00.'],
];

export const GUESTS = ['1 guest', '2 guests', '2 guests and a child'];
export const baht = n => '฿' + n.toLocaleString('en');
export const photo = name => `./photos/${name}.webp`;
