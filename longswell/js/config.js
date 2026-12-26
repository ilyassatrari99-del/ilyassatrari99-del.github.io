/* Everything you change for a real charter company is in this file. */
window.SITE = {
  name: 'Longswell',
  currency: 'USD',
  whatsapp: '', /* international number, digits only. Empty = demo mode, nothing is sent */

  /* photo: file in images/boats. at = waterline point on the photo (0 to 1), wide = width on the water,
     turn = how far the yacht is turned from the camera (radians), own = colour of the light it was photographed in */
  yachts: [
    { id: 'longswell', name: 'Longswell', hour: 10, kind: 'Motor yacht, 49 metres', sleeps: 12, day: 28500, knots: 16, fuel: 74,
      line: 'Three decks, eleven crew, and nobody asks what time you want breakfast.',
      photo: 'super', size: [1675, 466], at: [.5, .955], wide: 15.4, turn: 0, own: [.93, 1, 1.06], letters: { wide: 31, x: 0, z: -7, y: 1.5 },
      rooms: [['terrace', 'The upper terrace, first coffee', .62], ['walk', 'Side deck, all the way to the bow', .6]] },
    { id: 'tern', name: 'Tern', hour: 13, kind: 'Power catamaran, 24 metres', sleeps: 8, day: 7400, knots: 14, fuel: 22,
      line: 'Two hulls, so your glass stays where you put it down.',
      photo: 'cat', size: [1348, 1156], at: [.52, .905], wide: 7.8, turn: 0, own: [.97, 1, 1.04], letters: { wide: 18, x: 0, z: -7, y: 3.2 },
      rooms: [['deck', 'Foredeck, mats out before the heat', .12], ['saloon', 'The saloon, books included', .5], ['cabin', 'Your cabin, at anchor', .5, .35]] },
    { id: 'marigold', name: 'Marigold', hour: 18, kind: 'Gaff cutter, 27 metres', sleeps: 6, day: 6200, knots: 8, fuel: 3,
      line: 'No engine noise. She leans, you lean, dinner is a sandwich.',
      photo: 'cutter', size: [1596, 1595], at: [.5, .985], wide: 8.6, turn: 0, own: [1.02, .84, .62], letters: { wide: 32, x: 0, z: -7, y: 1.2 },
      rooms: [['bow', 'Out on the bowsprit, net below', .62], ['foredeck', 'Foredeck, last light', .5]] },
    { id: 'greywether', name: 'Greywether', hour: 21, kind: 'Explorer yacht, 34 metres', sleeps: 10, day: 14900, knots: 12, fuel: 31,
      line: 'Built for bad weather. Mostly used for long dinners.',
      photo: 'explorer', size: [1800, 1003], at: [.55, .945], wide: 13.6, turn: .42, own: [.7, .5, .4], letters: { wide: 31, x: 0, z: -9, y: 2.8 },
      rooms: [['galley', 'The saloon, galley open all night', .5, .2], ['dinner', 'Dinner ashore, lantern lit', .55, .45]] }
  ],

  /* one sky photograph per hour. light = colour that falls on the yachts, deep and shoal = colour of the water,
     sun = [direction, height] in radians, lamps = how bright the windows are */
  skies: [
    { hour: 8, photo: 'morning', light: [.98, .98, 1], deep: [.012, .085, .17], shoal: [.05, .33, .42], sun: [.5, .55], glow: [1, .97, .9], power: .5, lamps: 0 },
    { hour: 11.5, photo: 'morning', light: [1.04, 1.03, 1.02], deep: [.01, .1, .19], shoal: [.05, .4, .48], sun: [.35, .8], glow: [1, .98, .94], power: .5, lamps: 0 },
    { hour: 13.5, photo: 'noon', light: [1.05, 1.04, 1.02], deep: [.015, .16, .23], shoal: [.09, .5, .54], sun: [-.3, .8], glow: [1, .99, .95], power: .4, lamps: 0 },
    { hour: 18, photo: 'gold', light: [1.04, .85, .6], deep: [.04, .09, .1], shoal: [.24, .24, .13], sun: [.1, .2], glow: [1, .78, .4], power: .8, lamps: .12 },
    { hour: 19.8, photo: 'sunset', light: [.78, .5, .42], deep: [.05, .035, .07], shoal: [.22, .1, .1], sun: [.12, .07], glow: [1, .5, .22], power: 1, lamps: .75 },
    { hour: 21, photo: 'dusk', light: [.36, .4, .52], deep: [.008, .025, .055], shoal: [.04, .09, .15], sun: [.1, .04], glow: [.9, .35, .3], power: .25, lamps: 1 }
  ],

  /* the chart: positions on a sheet 72 wide and 72 high, one unit = scale nautical miles. Islands outside the sheet fill wide screens */
  scale: .5,
  home: { name: 'Port Amity', at: [15, 59] },
  islands: [
    { at: [5, 67], r: 10, seed: 4 }, { at: [29, 45], r: 7, seed: 11 }, { at: [47, 17], r: 8.5, seed: 23 }, { at: [60, 48], r: 7, seed: 37 },
    { at: [12, 21], r: 6, seed: 58 }, { at: [30, 27], r: 1.8, seed: 71 }, { at: [44, 61.5], r: 3.4, seed: 66 }, { at: [67, 22], r: 3.6, seed: 41 },
    { at: [89, 12], r: 8, seed: 83 }, { at: [91, 52], r: 6, seed: 90 }, { at: [-14, 30], r: 7, seed: 97 }, { at: [80, 74], r: 5, seed: 101 }, { at: [-13, 6], r: 4, seed: 107 }, { at: [28, 86], r: 8, seed: 113 }, { at: [30, -11], r: 7, seed: 127 }
  ],
  stops: [
    { id: 'lamp', name: 'Lamp Cove', at: [38.5, 43], line: 'Sand bottom, four metres, and you can read the anchor.' },
    { id: 'widow', name: 'Widow’s Table', at: [44, 55], line: 'A flat rock the size of a tennis court. Lunch goes there.' },
    { id: 'salt', name: 'Saltmarket', at: [42, 29], line: 'Eleven houses, one bakery, open when it is open.' },
    { id: 'deaf', name: 'Deaf Man’s Bay', at: [16, 30.5], line: 'Cliffs on three sides. No wind, no signal.' },
    { id: 'ninth', name: 'Ninth Light', at: [67, 28.5], left: true, line: 'The lighthouse keeper sells honey.' },
    { id: 'long', name: 'The Long Beach', at: [66, 58.5], left: true, line: 'Two miles of it. Bring shoes, it gets hot.' }
  ]
};
