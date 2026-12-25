/* Edit this file to make the shop yours: shoes, prices, sizes, sky colours. */
const SITE = {
  name: 'Tordone',
  currency: 'USD',
  whatsapp: '',            // international format without +, e.g. 212600000000. Empty = demo mode.
  sizes: [36, 37, 38, 39, 40, 41],
  sky: { first: '#c9b8ff', last: '#160e40' },

  /* One shoe per letter of the name, lowest heel first.
     photos: file names in images/shoes, first one stands on the letter. colours: optional, each with its own photos. */
  shoes: [
    { id: 'pip',    name: 'Pip',    heel: 2.5,  price: 190, sky: '#c9b8ff', line: 'Crinkled patent, a grosgrain strap and a heel like a black pebble.', photos: ['pip', 'pip-top'] },
    { id: 'lido',   name: 'Lido',   heel: 5,    price: 165, sky: '#ffb9cf', line: 'Suede mules with a stretch band. Step in, walk out.', photos: ['lido'] },
    { id: 'ruby',   name: 'Ruby',   heel: 6,    price: 210, sky: '#ffd6a5', line: 'Red suede, crossed straps, and a block heel that forgives cobbles.', photos: ['ruby', 'ruby-pair'] },
    { id: 'zola',   name: 'Zola',   heel: 6.5,  price: 240, sky: '#ff9c7d', line: 'Smooth and black from the front. Saves the pattern for people behind you.', photos: ['zola', 'zola-pair'] },
    { id: 'fiesta', name: 'Fiesta', heel: 9,    price: 255, sky: '#f0598f', dark: true, line: 'Tangerine, lemon and black suede on a heel wide enough to dance on.', photos: ['fiesta', 'fiesta-pair'] },
    { id: 'nina',   name: 'Nina',   heel: 10,   price: 260, sky: '#93308f', dark: true, line: 'Blush panels laced together with black, open at the toe.', photos: ['nina', 'nina-pair'] },
    { id: 'vesper', name: 'Vesper', heel: 10.5, price: 275, sky: '#1f1350', dark: true, line: 'Three thin straps and a zip at the back. As high as we go.',
      colours: [
        { name: 'Silver', swatch: '#cfd3da', photos: ['vesper-silver', 'vesper-silver-pair'] },
        { name: 'Gold',   swatch: '#d8b56a', photos: ['vesper-gold', 'vesper-gold-pair'] },
        { name: 'Black',  swatch: '#0c0a10', photos: ['vesper-black', 'vesper-black-pair'] }
      ] }
  ],

  /* [width, height, width on the letter: 1 = as wide as the letter] */
  photos: {
    'pip': [900, 421, 1], 'pip-top': [900, 735, .84], 'lido': [1000, 982, .84], 'ruby': [900, 757, .88], 'ruby-pair': [1000, 608, 1.18],
    'zola': [900, 549, 1], 'zola-pair': [1000, 817, 1.12], 'fiesta': [900, 949, .8], 'fiesta-pair': [1000, 909, 1.06], 'nina': [823, 1059, .72], 'nina-pair': [1000, 878, 1.12],
    'vesper-black': [900, 830, .94], 'vesper-black-pair': [1000, 1079, .92], 'vesper-silver': [900, 831, .94], 'vesper-silver-pair': [1000, 858, 1.06], 'vesper-gold': [900, 857, .94], 'vesper-gold-pair': [1000, 1080, .92]
  }
};
