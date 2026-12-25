/* Business details: edit this file first. */
const SITE = {
  name: 'Salle de mariage',
  phone: '',
  phoneLink: '',
  whatsapp: '',
  address: '',
  map: '',
  demo: true                  // Shows the "proposal" strip and keeps test messages away from the business.
};

/* Guest range offered by the planner. Replace max with the real capacity of the hall. */
const GUESTS = { min: 50, max: 500, step: 10, value: 250 };

/* Usual order of the evening. Times are examples. */
const EVENING = [
  { time: '21 h', name: 'Accueil des invités', text: 'Thé, dattes et lait' },
  { time: '22 h', name: 'Entrée des mariés', text: 'Sur l’amariya, avec les chants' },
  { time: '23 h', name: 'Dîner à table', text: 'Pastilla, viande, dessert' },
  { time: '1 h', name: 'Changements de tenue', text: 'Avec la negafa, une tenue après l’autre' },
  { time: '3 h', name: 'Pièce montée', text: 'Le gâteau, puis les photos avec les familles' }
];
