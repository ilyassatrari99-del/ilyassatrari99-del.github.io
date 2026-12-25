/* Edit this file to make the site yours. */
const SITE = {
  name: 'Nivale',
  currency: 'USD',
  whatsapp: '',            // international format without +, e.g. 212600000000. Empty = demo mode.
  minNights: 2,
  taken: [[11, 13], [24, 26]],  // demo: days of every month that are already full, first and last night
  lights: {
    dawn:  { label: 'Dawn', line: 'The baker goes up first. You smell it before you see him.' },
    day:   { label: 'Day', line: 'Skis from the front door. Soup at one, whether you are back or not.' },
    night: { label: 'Night', line: 'Two street lamps, one fireplace and more stars than you remember.' }
  },
  rooms: {
    porch: { name: 'The Porch Room', price: 190, frame: 53, line: 'Ground floor, for two. You step out straight into the snow.' },
    attic: { name: 'The Attic',      price: 160, frame: 36, line: 'Under the roof, for one or two. The small window is yours.' },
    whole: { name: 'The Whole House', price: 540, frame: 66, line: 'All of it, for eight. The fireplace is yours to argue over.' }
  }
};
