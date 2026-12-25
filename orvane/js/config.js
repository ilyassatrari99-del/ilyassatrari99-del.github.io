/* Edit this file to make the site yours. */
const SITE = {
  name: 'Orvane',
  currency: 'USD',
  whatsapp: '',            // international format without +, e.g. 212600000000. Empty = demo mode.
  price: 1480,
  dials: {
    emerald: { name: 'Emerald dial', strap: 'Cognac calf leather', ground: '#0a4a3a', glow: '#17795f' },
    ivory:   { name: 'Ivory dial',   strap: 'Forest calf leather', ground: '#6d5a3c', glow: '#b39a6c' },
    plum:    { name: 'Plum dial',    strap: 'Slate calf leather',  ground: '#3c1433', glow: '#7d3568' }
  }
};

/* Names of the layers and where they sit in the last picture (l = wide screen, p = phone) */
const LAYERS = [
  { name: 'Sapphire crystal', l: [.142, .368], stem: .06, p: [.22, .15] },
  { name: 'Hands',            l: [.273, .393], stem: .1,  p: [.31, .235] },
  { name: 'Dial',             l: [.394, .311], stem: .06, p: [.51, .335] },
  { name: 'Gears',            l: [.588, .331], stem: .12, p: [.60, .425] },
  { name: 'Bridge',           l: [.672, .247], stem: .05, p: [.49, .60], left: true },
  { name: 'Case',             l: [.724, .196], stem: .03,  p: null },
  { name: 'Back',             l: [.809, .208], stem: .06, p: [.66, .745], left: true }
];
