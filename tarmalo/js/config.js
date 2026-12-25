/* Edit this file to make the site yours: cars, prices, roads, terms. */
const SITE = {
  name: 'Tarmalo',
  currency: 'USD',
  whatsapp: '',            // international format without +, e.g. 212600000000. Empty = demo mode.
  included: 200,           // kilometres included in each day
  extraKm: 0.65,           // price of one kilometre more

  /* In the order they drive past. metres = real length, wide = photo width / height,
     wheels: rear then front, [centre x, centre y, radius x, radius y]. All but centre y are fractions of the width. */
  cars: [
    { id: 'camper', name: 'Rosie', what: 'camper', metres: 4.5, wide: 2.103, seats: 2, price: 128, road: 'valley', text: 'Sleeps two, curtains included. Best driven slowly, which is lucky.',
      wheels: [[0.2147, 0.8454, 0.0459, 0.0459], [0.7721, 0.8454, 0.0446, 0.0459]] },
    { id: 'cream', name: 'Custard', what: 'little round one', metres: 4.07, wide: 2.5772, seats: 4, price: 74, road: 'bridge', text: 'The engine is in the back and the picnic goes in the front.',
      wheels: [[0.1892, 0.7981, 0.0545, 0.0549], [0.8372, 0.7804, 0.058, 0.0566]] },
    { id: 'green', name: 'Basil', what: 'green two-door', metres: 3.9, wide: 2.5326, seats: 4, price: 82, road: 'desert', text: 'Small, loud and very green. People will wave.',
      wheels: [[0.2183, 0.8231, 0.0485, 0.0485], [0.8478, 0.8271, 0.0469, 0.0477]] },
    { id: 'white', name: 'Moose', what: 'tall one', metres: 4.0, wide: 1.8321, seats: 5, price: 118, road: 'pass', text: 'Goes up things. Bring mud home with you.',
      wheels: [[0.1784, 0.8008, 0.06, 0.06], [0.8252, 0.8032, 0.0606, 0.0606]] },
    { id: 'mint', name: 'Pearl', what: 'long saloon', metres: 4.75, wide: 3.6005, seats: 5, price: 96, road: 'bridge', text: 'A sofa in the front, a sofa in the back.',
      wheels: [[0.2668, 0.7755, 0.0392, 0.0401], [0.8261, 0.7903, 0.0392, 0.0392]] }
  ],

  /* km = there and back. ink = colour of the big name over that sky */
  roads: [
    { id: 'valley', name: 'The valley', km: 180 },
    { id: 'bridge', name: 'The long bridge', km: 340 },
    { id: 'desert', name: 'The desert', km: 860, ink: '#3a1330' },
    { id: 'pass', name: 'The mountain pass', km: 1240, ink: '#f7c51e' }
  ]
};
