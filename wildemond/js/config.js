/* Edit this file to make the shop yours: flowers, prices, vases, ready-made bunches. */
const SITE = {
  name: 'Wildemond',
  currency: 'USD',
  whatsapp: '',            // international format without +, e.g. 212600000000. Empty = demo mode.

  /* photo: [width, height, foot of the stem x, y, middle of the flower x, y] in photo pixels
     tall: distance from foot to flower, measured in vase widths. back: filler that stands behind the others */
  stems: {
    'rose':           { name: 'Red rose',        price: 6,   tall: 1.55, photo: [534, 1300, 268, 1300, 309, 187] },
    'gerbera-pink':   { name: 'Pink gerbera',    price: 4,   tall: 1.25, photo: [852, 872, 819, 872, 208, 165] },
    'spider':         { name: 'Spider gerbera',  price: 4.5, tall: 1.1,  photo: [611, 1026, 317, 1026, 288, 217] },
    'tulip-lilac':    { name: 'Double tulip',    price: 5,   tall: 1.2,  photo: [674, 1128, 239, 1128, 418, 214] },
    'protea':         { name: 'King protea',     price: 14,  tall: 1.0,  photo: [778, 738, 427, 738, 250, 168] },
    'eucalyptus':     { name: 'Eucalyptus',      price: 3,   tall: 1.7,  photo: [541, 1300, 496, 1300, 150, 223], back: true },
    'rose-cabbage':   { name: 'Cabbage rose',    price: 8,   tall: 1.2,  photo: [691, 1180, 158, 1180, 385, 229] },
    'craspedia':      { name: 'Craspedia', price: 7,   tall: 1.5,  photo: [553, 1300, 296, 1300, 252, 201], back: true },
    'poppy':          { name: 'Poppy',           price: 3.5, tall: 1.05, photo: [536, 766, 26, 766, 256, 162] },
    'gerbera-white':  { name: 'White gerbera',   price: 4,   tall: 1.05, photo: [569, 1053, 469, 1053, 279, 208] },
    'rose-yellow':    { name: 'Yellow rose',     price: 6,   tall: 1.45, photo: [704, 1300, 325, 1300, 276, 221] },
    'gypsophila':     { name: 'Baby’s breath',   price: 5,   tall: 1.4,  photo: [775, 1300, 372, 1300, 384, 309], back: true },
    'tulip-pink':     { name: 'Pink tulip',      price: 3.5, tall: 0.95, photo: [461, 830, 239, 830, 291, 174] },
    'gerbera-yellow': { name: 'Yellow gerbera',  price: 4,   tall: 1.1,  photo: [632, 911, 608, 911, 245, 185] },
    'rain-lily':      { name: 'Rain lily',       price: 4.5, tall: 0.95, photo: [990, 994, 960, 994, 504, 340] },
    'statice':        { name: 'Statice',         price: 3,   tall: 1.35, photo: [665, 962, 650, 962, 201, 160], back: true }
  },
  most: 18,

  /* photo: [width, height, middle of the mouth x, y, half its width, half its height] */
  vases: {
    lemon:  { name: 'Lemon bowl',  price: 48, photo: [1124, 811, 568, 79, 392, 56] },
    stripe: { name: 'Striped pot', price: 42, photo: [889, 854, 453, 100, 370, 88] },
    tripod: { name: 'Three legs',  price: 54, photo: [861, 712, 434, 80, 400, 148] }
  },

  /* [flower, lean in degrees, length factor], back to front */
  bunches: [
    { id: 'first', name: 'Sunday lunch', vase: 'lemon', stems: [['eucalyptus', -26, 1], ['craspedia', 17, 1.02], ['rose', -9, 1.02], ['gypsophila', 35, .9], ['tulip-lilac', 9, 1.1], ['gerbera-pink', -37, .92], ['rose-cabbage', 29, .98], ['spider', -17, .86], ['protea', 5, .78]] },
    { id: 'red',   name: 'I’m sorry', vase: 'stripe', stems: [['eucalyptus', 24, .98], ['rose', -4, 1.08], ['rose', 20, .98], ['rose', -25, .98], ['poppy', 38, .95], ['rose-cabbage', -38, .85], ['rose-cabbage', 9, .92], ['poppy', -13, .9]] },
    { id: 'pale',  name: 'New baby', vase: 'tripod', stems: [['gypsophila', -20, 1.05], ['gypsophila', 22, 1], ['gerbera-white', 1, 1.25], ['tulip-lilac', -30, 1], ['tulip-pink', 34, 1.05], ['gerbera-pink', 15, .9], ['rain-lily', -12, .85]] }
  ]
};
