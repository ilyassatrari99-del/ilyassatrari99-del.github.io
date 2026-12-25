/* Edit this file first. */
window.SITE = {
  name: 'Location de voitures',
  demo: true,                    // true: strip shown, WhatsApp opens with no recipient
  phone: '',
  phoneLabel: '',
  whatsapp: '',
  eurRate: 10.8,                 // DH for 1 euro, indicative
  sunday: ['09:00', '17:00'],    // Sunday hours; open 24 h the other days

  // ask: extra field shown in the form for this place
  places: [
    { id: 'airport', label: 'Aéroport', ask: 'flight' },
    { id: 'agency', label: 'Agence' },
    { id: 'address', label: 'Autre adresse', ask: 'address' }
  ],

  // SAMPLE fleet and prices (DH per day). Replace with the agency's own cars and photos.
  cars: [
    { id: 'duster', brand: 'Dacia', name: 'Duster', art: 'le', seats: 5, kind: 'SUV', price: 400, pos: '34% 50%' },
    { id: 'picanto', brand: 'Kia', name: 'Picanto', art: 'la', seats: 5, kind: 'Citadine', price: 300, pos: '60% 60%' },
    { id: '208', brand: 'Peugeot', name: '208', art: 'la', seats: 5, kind: 'Citadine', price: 350, pos: '50% 55%' },
    { id: 'tucson', brand: 'Hyundai', name: 'Tucson', art: 'le', seats: 5, kind: 'SUV', price: 500, pos: '52% 60%' },
    { id: 'golf', brand: 'Volkswagen', name: 'Golf', art: 'la', seats: 5, kind: 'Compacte', price: 700, pos: '48% 70%' },
    { id: 'touareg', brand: 'Volkswagen', name: 'Touareg', art: 'le', seats: 5, kind: 'Grand SUV', price: 1000, pos: '55% 60%' }
  ]
};
