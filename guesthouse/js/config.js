/* Business details: edit this file first. */
const SITE = {
  name: 'Maison d’hôtes',
  phone: '',
  phoneLink: '',
  whatsapp: '',
  address: '',
  map: '',
  demo: true                  // Shows the "proposal" strip and keeps test messages away from the business.
};

/* The coloured windows. Facts come from public listings, to confirm with the riad. photo is optional. */
const WINDOWS = [
  { name: 'Piscine', text: 'Pour se rafraîchir au retour de la médina.', color: '#c22a35', photo: 'piscine' },
  { name: 'Petit déjeuner', text: 'Compris avec la chambre.', color: '#2456a8', photo: 'the' },
  { name: 'Restaurant', text: 'On dîne sur place, sans ressortir.', color: '#3f7d3a', photo: 'patio' },
  { name: 'Jardin', text: 'Un coin d’ombre pour lire ou prendre le thé.', color: '#14857d', photo: 'cour' },
  { name: 'Parking', text: 'Gratuit pour les clients.', color: '#c22a35' },
  { name: 'Navette aéroport', text: 'Sur demande, avec supplément.', color: '#2456a8' }
];
const MAX_NIGHTS = 30;
