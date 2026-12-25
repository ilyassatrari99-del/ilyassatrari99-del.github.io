/* Edit this file to make the site yours: floors, prices, hours, photos. */
const SITE = {
  name: 'Hotel Verrick',
  currency: 'USD',
  whatsapp: '',            // international format without +, e.g. 212600000000. Empty = demo mode.
  start: 'L',
  route: ['L', '2', '3', '4', '5', '6', '7', '8', '9', 'P'],   // the order the lift takes when you scroll

  /* From the bottom of the building to the top. wide = photo width / height.
     hours: [opens, closes] on the 24 hour clock. A floor with a price is a bedroom. */
  floors: [
    { id: 'P', name: 'The night pool', wide: 1.5, hours: [7, 24], text: 'Under the building, warm, and lit from below. Towels are by the arches.' },
    { id: 'L', name: 'The lobby', wide: 1.7778, hours: [0, 24], text: 'Leave your bags by the orchid. They’ll be upstairs before you are.' },
    { id: '2', name: 'Breakfast', wide: 1.5, hours: [7, 11], text: 'Eggs until eleven. Ask for the table under the fig tree.' },
    { id: '3', name: 'The library', wide: 0.6667, hours: [8, 24], text: 'Four thousand books and one good chair. Be early.' },
    { id: '4', name: 'The lamp room', wide: 1.5, price: 165, sleeps: 2, text: 'Our smallest room, and the one people ask for again.' },
    { id: '5', name: 'The lotus room', wide: 1.4953, price: 215, sleeps: 2, text: 'A wide bed, thick curtains, and a painting that glows at dusk.' },
    { id: '6', name: 'The garden twin', wide: 1.5, price: 205, sleeps: 2, text: 'Two beds and a wall of leaves outside the window.' },
    { id: '7', name: 'The corner', wide: 1.4981, price: 340, sleeps: 3, text: 'Glass on two sides. You wake up above the trees.' },
    { id: '8', name: 'The bar', wide: 1.5028, hours: [17, 2], text: 'Red stools, low lamps. The last order is at half past one.' },
    { id: '9', name: 'The roof', wide: 1.4981, hours: [10, 22], text: 'Swim between the towers until ten at night.' }
  ],

  /* The button panel is one photograph. Centres and radius of its buttons, on a 900 x 1158 grid. */
  panel: {
    size: [900, 1158], radius: 36, reader: [220, 440, 74],
    wideBox: [128, 128, 742, 1022], tallBox: [134, 352, 742, 918],
    buttons: { 8: [480, 409], 9: [686, 414], 6: [478, 502], 7: [685, 508], 4: [476, 595], 5: [684, 600], 2: [474, 689], 3: [682, 695], P: [472, 783], L: [679, 788], open: [469, 877], close: [678, 882], help: [467, 969], alarm: [675, 975] }
  }
};
