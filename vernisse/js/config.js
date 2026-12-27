/* Everything you change for a client is here. */
window.SITE = {
  name: 'Vernisse',
  whatsapp: '',            /* digits only, for example '212600000000'. Empty = demo mode, nothing is sent */
  currency: 'EUR',
  kmPerDay: 250,
  longer: [[7, .2], [3, .1]],   /* from 7 days: 20% less, from 3 days: 10% less */
  maxDays: 30,
  /* wall = paint of the room, dark = true when the text on it should be dark */
  cars: [
    { id: 'red',    name: 'Cinnabar',   kind: 'Mid-engined supercar',      seats: 2, bags: 1, day: 1450, wall: '#a3101c' },
    { id: 'cream',  name: 'Buttermilk', kind: 'Open four‑seat drophead',   seats: 4, bags: 2, day: 1190, wall: '#dcc391', dark: true },
    { id: 'green',  name: 'Bottle',     kind: 'Tall four-wheel drive',     seats: 5, bags: 5, day: 420,  wall: '#0f5a3e' },
    { id: 'blue',   name: 'Cobalt',     kind: 'Italian-style coupé',       seats: 4, bags: 2, day: 480,  wall: '#1c3fc4' },
    { id: 'bronze', name: 'Tortoise',   kind: 'Twelve-cylinder grand tourer', seats: 4, bags: 3, day: 690, wall: '#8a4a22' },
    { id: 'ink',    name: 'Ink',        kind: 'Long saloon, driver on request', seats: 5, bags: 3, day: 540, wall: '#27345e' }
  ],
  places: ['Hotel or home', 'Airport', 'I will collect it']
};
