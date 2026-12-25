/* Edit this file to make the site yours. */
const SITE = {
  name: 'Big Noon',
  currency: 'USD',
  whatsapp: '',            // international format without +, e.g. 212600000000. Empty = demo mode.
  bun: 4,                  // price of the two buns with nothing in between
  most: 11,                // most layers between the buns
  start: ['sauce', 'lettuce', 'tomato', 'patty', 'cheese', 'onion', 'pickle'],
  /* pic: picture in images/layers. high: how much room it takes. */
  layers: {
    patty:   { name: 'Beef patty', price: 3.5, pic: '0004', high: .46 },
    cheese:  { name: 'Cheddar',    price: 1,   pic: '0005', high: .09 },
    lettuce: { name: 'Lettuce',    price: .5,  pic: '0002', high: .2 },
    tomato:  { name: 'Tomato',     price: .5,  pic: '0003', high: .13 },
    onion:   { name: 'Red onion',  price: .5,  pic: '0006', high: .11 },
    pickle:  { name: 'Pickles',    price: .5,  pic: '0007', high: .1 },
    sauce:   { name: 'Noon sauce', price: .5,  pic: '0001', high: .1 }
  }
};
