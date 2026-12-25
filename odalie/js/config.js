/* Edit this file to make the shop yours: names, prices, photos, wall colours. */
const SITE = {
  name: 'Odalie',
  currency: 'USD',
  whatsapp: '',            // international format without +, e.g. 212600000000. Empty = demo mode.

  /* What people carry. The ids are used in "fits" below. */
  carry: [
    { id: 'phone', name: 'Phone' }, { id: 'book', name: 'Paperback' }, { id: 'umbrella', name: 'Umbrella' },
    { id: 'bottle', name: 'Water bottle' }, { id: 'laptop', name: '13-inch laptop' }, { id: 'shoes', name: 'Flat shoes' }
  ],

  /* w, h, d in centimetres */
  models: {
    tessa:  { name: 'Tessa',  price: 285, w: 27, h: 21, d: 12, fits: ['phone', 'book', 'umbrella'], line: 'Stands up on its own. The two gold clasps on the tie hold a scarf, or just jingle.' },
    margot: { name: 'Margot', price: 310, w: 38, h: 26, d: 13, fits: ['phone', 'book', 'umbrella', 'bottle', 'laptop'], line: 'Quilted all over, so it keeps its shape with a laptop in it and hides scuffs without one.' },
    ines:   { name: 'Ines',   price: 340, w: 36, h: 30, d: 14, fits: ['phone', 'book', 'umbrella', 'bottle', 'laptop', 'shoes'], line: 'The big one. Croc-embossed leather, open top, handles long enough to go over a coat.' },
    dot:    { name: 'Dot',    price: 260, w: 28, h: 22, d: 13, fits: ['phone', 'book', 'umbrella'], line: 'A dome with one long zip. Opens flat to the sides, so you can see the bottom.' },
    nell:   { name: 'Nell',   price: 245, w: 29, h: 24, d: 12, fits: ['phone', 'book', 'umbrella', 'bottle'], line: 'Woven canvas with black leather handles, and a strap for when both hands are busy.' },
    rolla:  { name: 'Rolla',  price: 330, w: 34, h: 21, d: 18, fits: ['phone', 'book', 'umbrella', 'bottle', 'shoes'], line: 'A bowling bag that goes away for one night. Shoes go in first, along the bottom.' },
    pleat:  { name: 'Pleat',  price: 220, w: 29, h: 18, d: 9,  fits: ['phone', 'book'], line: 'Gathered by hand along the top, soft as a sleeve. Phone, keys, one book.' },
    reel:   { name: 'Reel',   price: 195, w: 23, h: 16, d: 8,  fits: ['phone', 'book'], line: 'Camera bag proportions, one outside pocket. The one you forget you’re wearing.' },
    flap:   { name: 'Flap',   price: 235, w: 21, h: 24, d: 10, fits: ['phone', 'book', 'umbrella'], line: 'Croc-embossed, magnetic flap, a zipped pocket inside for the things you’d hate to lose.' }
  },

  /* One line per colour. photos: first one is shown on the rail. wall: colour of the room behind it. */
  bags: [
    { id: 'tessa-sage',   model: 'tessa',  colour: 'Sage',     photos: ['22432995', '22432980'], wall: '#f7cd56', ink: '#2c1a05' },
    { id: 'margot-wine',  model: 'margot', colour: 'Wine',     photos: ['22432982', '22432994'], wall: '#f7a9b9', ink: '#4a0717' },
    { id: 'ines-slate',   model: 'ines',   colour: 'Slate',    photos: ['22434758'],             wall: '#cddc52', ink: '#20260a' },
    { id: 'dot-red',      model: 'dot',    colour: 'Red',      photos: ['22434764', '22434768'], wall: '#93c8ec', ink: '#2d0710' },
    { id: 'nell-linen',   model: 'nell',   colour: 'Linen',    photos: ['22434760'],             wall: '#dd6420', ink: '#1f0a00' },
    { id: 'rolla-dusk',   model: 'rolla',  colour: 'Dusk',     photos: ['22434773', '22434757'], wall: '#5c1127', ink: '#ffdcd6' },
    { id: 'margot-rose',  model: 'margot', colour: 'Rose',     photos: ['22432987'],             wall: '#c4261d', ink: '#ffe6e4' },
    { id: 'dot-black',    model: 'dot',    colour: 'Black',    photos: ['22434770', '22434774'], wall: '#eba6da', ink: '#26081f' },
    { id: 'ines-sand',    model: 'ines',   colour: 'Sand',     photos: ['22434765'],             wall: '#1f4cab', ink: '#ffeacb' },
    { id: 'rolla-wine',   model: 'rolla',  colour: 'Wine',     photos: ['22434772', '22434763'], wall: '#a5d8b3', ink: '#3b0713' },
    { id: 'tessa-blush',  model: 'tessa',  colour: 'Blush',    photos: ['22432983'],             wall: '#124f3b', ink: '#ffd9cf' },
    /* shoulder bags, shown under the rail */
    { id: 'pleat-wine',   model: 'pleat',  colour: 'Wine',     photos: ['22432979'],             wall: '#f4b13d', ink: '#3d0613', shoulder: true },
    { id: 'pleat-grey',   model: 'pleat',  colour: 'Grey',     photos: ['22432993'],             wall: '#e2502b', ink: '#1f0500', shoulder: true },
    { id: 'reel-brown',   model: 'reel',   colour: 'Chestnut', photos: ['22432989'],             wall: '#b9d3e6', ink: '#2b1512', shoulder: true },
    { id: 'reel-black',   model: 'reel',   colour: 'Black',    photos: ['22432986'],             wall: '#f28fa5', ink: '#24060d', shoulder: true },
    { id: 'flap-cognac',  model: 'flap',   colour: 'Cognac',   photos: ['22434767', '22434761'], wall: '#1d3f37', ink: '#ffe0bd', shoulder: true }
  ],

  /* width, height, and the point of the handle that sits on the peg (x, y), in photo pixels */
  photo: {
    22432983: [954, 1333, 483, 40], 22432995: [1009, 1327, 511, 62], 22432980: [824, 1328], 22432982: [1050, 1340, 548, 24], 22432994: [692, 1360],
    22432987: [1006, 1316, 441, 29], 22434758: [886, 1345, 434, 34], 22434765: [968, 1336, 437, 33], 22434764: [1016, 1317, 504, 28], 22434768: [1327, 909],
    22434770: [1030, 1307, 456, 42], 22434774: [703, 1362], 22434772: [1316, 1325, 615, 52], 22434763: [1199, 1320], 22434773: [1274, 1028, 712, 25],
    22434757: [1324, 1192], 22434760: [1025, 1315, 483, 28], 22432979: [1321, 925], 22432993: [1248, 958], 22432986: [1319, 882], 22432989: [1194, 1095],
    22434767: [1345, 1202], 22434761: [1333, 788]
  },

  /* The opening picture: the outline of the gap under the handle, in photo pixels */
  door: { photo: '22432983', centre: [470, 318], gap: [435,48,421,55,393,75,373,96,358,122,348,180,346,262,341,314,297,534,457,538,461,521,481,507,485,507,488,516,502,517,511,514,516,504,520,502,522,506,516,538,661,538,623,353,606,238,602,189,593,141,574,76,562,62,546,53,515,42,467,40] }
};
