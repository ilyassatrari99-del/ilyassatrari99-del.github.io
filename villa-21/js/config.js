// Everything the owner may want to change is in this file.
window.VILLA = {
  whatsapp: '212661598550', // number shown on the Google Maps listing
  openHour: 9,
  closeHour: 19,
  // Event types named by Villa 21 in its own listing
  usages: ['Journée d’étude', 'Séminaire', 'Formation', 'Workshop', 'Team building', 'Conférence', 'Interview', 'Shooting'],
  // Time slots: examples, to confirm with the owner
  slots: [
    { id: 'jour', label: 'La journée', from: 9, to: 19 },
    { id: 'matin', label: 'Le matin', from: 9, to: 13 },
    { id: 'aprem', label: 'L’après-midi', from: 14, to: 19 }
  ],
  // Training titles: examples, to replace with the real programme
  formations: [
    { title: 'Prendre la parole en réunion', length: '1 jour' },
    { title: 'Mener un entretien annuel', length: '1 jour' },
    { title: 'Animer un atelier d’équipe', length: '2 jours' }
  ]
};
