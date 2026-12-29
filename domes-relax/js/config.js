/* Everything the owner may want to change: prices, contacts, capacity.
   Prices come from the two Dômes Relax flyers. `mad` is dirhams, `eur` is euros. */
window.SITE = {
  whatsapp: '212703201102',
  rate: 10, // 1 EUR = 10 MAD, the rate printed on the flyers
  stays: {
    dome:   { eur: 80,  mad: 800,  max: 2 },
    duplex: { eur: 120, mad: 1200, max: 4 },
    suite:  { eur: 85,  mad: 850,  max: 2 },
    villa:  { eur: 300, mad: 3000, max: 8 },
    camper: { max: 6 } // price on request
  },
  quad: { h1: 30, h2: 50, h3: 60, passenger: 10, max: 6 },
  shuttle: 10, // return trip, per person
  photos: [
    { id: 'lit',        src: 'dome-lit',        w: 1600, h: 1200 },
    { id: 'entree',     src: 'dome-entree',     w: 1200, h: 1600 },
    { id: 'table',      src: 'dome-table',      w: 1200, h: 1600 },
    { id: 'serviettes', src: 'dome-serviettes', w: 1200, h: 1600 }
  ]
};
