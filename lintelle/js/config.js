/* Edit this file to make the site yours: houses, prices, colours, photos. */
const SITE = {
  name: 'Lintelle',
  currency: 'USD',
  whatsapp: '',            // international format without +, e.g. 212600000000. Empty = demo mode.

  /* wall and ink: colours of the band above the street, taken from each house. soft: tint for the form.
     photo: measurements of the house photo, made by prepd.py. hole = doorway, leaves = door panels [from, to, hinge side] */
  homes: [
    { id: 'cartagena', name: 'Casa Girasol', place: 'Cartagena, Colombia', sleeps: 6, price: 240, cleaning: 60, wall: '#f6aa03', ink: '#3d1408', soft: '#ffe9bd',
      line: 'Yellow walls, two palms and a door you could ride a horse through. Somebody once did.',
      rooms: [{ photo: 'cartagena-1', wide: 1.5, text: 'The courtyard, where breakfast happens' }, { photo: 'cartagena-2', wide: 1.5, text: 'The big bedroom, fan on slow' }],
      photo: { wide: 1.5574, relief: 0.848, jamb: [70, 40, 14], leaves: [[0.376, 0.5015, "l"], [0.5015, 0.619, "r"]],
        hole: [[0.376, 0.4574], [0.619, 0.4574], [0.619, 0.9408], [0.376, 0.9408]] } },
    { id: 'marrakech', name: 'Dar Azraq', place: 'Marrakech, Morocco', sleeps: 8, price: 310, cleaning: 75, wall: '#e79a80', ink: '#0b4448', soft: '#ffe6da',
      line: 'A plain door on a plain lane, and then a pool. Nobody walking past would guess.',
      rooms: [{ photo: 'marrakech-1', wide: 1.5, text: 'The pool, under the orange trees' }, { photo: 'marrakech-2', wide: 1.5, text: 'The striped room upstairs' }],
      photo: { wide: 0.6656, relief: 0.953, jamb: [49, 87, 81], leaves: [[0.0856, 0.5095, "l"], [0.5095, 0.914, "r"]],
        hole: [[0.0856, 0.1422], [0.914, 0.1422], [0.914, 0.9093], [0.0856, 0.9093]] } },
    { id: 'london', name: 'Number Eight', place: 'London, England', sleeps: 4, price: 340, cleaning: 80, wall: '#93d3b5', ink: '#3a2015', soft: '#e6f7ee',
      line: 'A Victorian parlour that never got the memo. The piano stool squeaks.',
      rooms: [{ photo: 'london-1', wide: 1.5, text: 'The parlour, fire laid' }, { photo: 'london-2', wide: 1.5, text: 'The amber room at the back' }],
      photo: { wide: 0.7207, relief: 1.0, jamb: [146, 163, 170], leaves: [[0.4077, 0.7525, "l"]],
        hole: [[0.4077, 0.2829], [0.7525, 0.2829], [0.7525, 0.8843], [0.4077, 0.8843]] } },
    { id: 'cottage', name: 'Ivy Cottage', place: 'Hampshire, England', sleeps: 5, price: 195, cleaning: 50, wall: '#1d6b3f', ink: '#ffe3ea', soft: '#124728',
      line: 'Low beams, so mind your head. The ivy has been trying to get in for years.',
      rooms: [{ photo: 'cottage-1', wide: 1.5, text: 'The sitting room and its enormous hearth' }, { photo: 'cottage-2', wide: 0.75, text: 'The window seat, best when it rains' }],
      photo: { wide: 1.5852, relief: 0.946, jamb: [98, 104, 90], leaves: [[0.748, 0.896, "r"]],
        hole: [[0.748, 0.2341], [0.896, 0.2341], [0.896, 0.8403], [0.748, 0.8403]] } },
    { id: 'paros', name: 'Spiti Mple', place: 'Paros, Greece', sleeps: 2, price: 220, cleaning: 45, wall: '#f2f3f8', ink: '#1c55b8', soft: '#d5e2f8',
      line: 'Whitewash, bougainvillea, and a terrace that ends where the sea starts.',
      rooms: [{ photo: 'paros-1', wide: 1.5, text: 'The terrace at noon' }, { photo: 'paros-2', wide: 1.5, text: 'The same terrace, seven hours later' }],
      photo: { wide: 0.7207, relief: 0.578, jamb: [16, 92, 161], leaves: [[0.5115, 0.6805, "l"], [0.6805, 0.842, "r"]],
        hole: [[0.5115, 0.4368], [0.545, 0.4238], [0.585, 0.413], [0.63, 0.4032], [0.675, 0.3989], [0.72, 0.4022], [0.765, 0.413], [0.805, 0.427], [0.842, 0.4454], [0.842, 0.8984], [0.5115, 0.8984]] } },
    { id: 'vermont', name: 'Marigold Porch', place: 'Vermont, USA', sleeps: 7, price: 265, cleaning: 70, wall: '#2c5560', ink: '#ffb24d', soft: '#1d3b43',
      line: 'Five steps up, boots off. There is always wood by the fire.',
      rooms: [{ photo: 'vermont-1', wide: 1.5, text: 'The cabin room, late sun' }, { photo: 'vermont-2', wide: 1.5, text: 'The bedroom with the trees in it' }],
      photo: { wide: 0.8054, relief: 0.767, jamb: [167, 134, 111], leaves: [[0.3997, 0.632, "l"]],
        hole: [[0.3997, 0.1793], [0.632, 0.1793], [0.632, 0.5943], [0.3997, 0.5943]] } }
  ]
};
