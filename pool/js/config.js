/* Business details: edit this file first. */
const SITE = {
  name: 'Palais et piscine',
  phone: '',
  phoneLink: '',
  whatsapp: '',
  address: '',
  map: '',
  demo: true                  // Shows the "proposal" strip and keeps test messages away from the business.
};

/* Opening hours, in hours after midnight. 26 means 2 h the next morning. */
const OPEN = 9, CLOSE = 26;
/* The hour reached by each photo of the opening story */
const STORY_HOURS = [9, 13, 16, 19, 21.5, 25];
/* What the planner suggests, by hour of arrival. Examples to confirm with the complex. */
const MOMENTS = [
  { from: 9, title: 'La matinée au bord de l’eau', text: 'Le calme avant midi, idéal avec les petits.' },
  { from: 12, title: 'Le déjeuner en famille', text: 'Grillades et plats marocains. Réservez la table, c’est l’heure la plus demandée.' },
  { from: 15, title: 'L’après-midi des enfants', text: 'L’aire de jeux d’un côté, un jus de mangue de l’autre.' },
  { from: 18, title: 'Le coucher du soleil', text: 'La lumière baisse, le jardin s’allume.' },
  { from: 20, title: 'Le dîner dehors', text: 'Une table au jardin, le temps de parler.' },
  { from: 23, title: 'La fin de soirée', text: 'Encore ouvert quand la ville dort. Fermeture à 2 h.' }
];
