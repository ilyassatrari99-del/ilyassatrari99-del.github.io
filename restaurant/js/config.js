/* Business details: edit this file first. */
const SITE = {
  name: 'Restaurant marocain',
  phone: '',
  phoneLink: '',
  whatsapp: '',
  address: '',
  map: '',
  demo: true                  // Shows the "proposal" strip and keeps test messages away from the business.
};

/* Sample dishes. Replace with the restaurant's own menu and photos. */
const DISHES = [
  { id: 'legumes', name: 'Tajine aux légumes' },
  { id: 'pommes', name: 'Tajine aux pommes de terre et olives' },
  { id: 'coriandre', name: 'Tajine mijoté à la coriandre' },
  { id: 'amandes', name: 'Tajine aux oignons et raisins secs' },
  { id: 'couscous', name: 'Couscous aux légumes' },
  { id: 'seffa', name: 'Seffa aux amandes' }
];
const TIMES = ['12:30', '13:00', '13:30', '14:00', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'];
const CLOSED_DAY = 5;         // 0 = Sunday ... 5 = Friday
