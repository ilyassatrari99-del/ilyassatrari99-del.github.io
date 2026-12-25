/* Everything the camp owner may want to change lives in this file. */
const CAMP = {
  name: 'Camp Oumlil',
  whatsapp: '',           // international format, digits only. Replace before going live.
  phoneLabel: '+212 600 000 000',
  lat: 31.1457, lon: -3.9763,         // Erg Chebbi, near Merzouga
  timeZone: 'Etc/GMT',               // Morocco has been on GMT all year since 20 September 2026; older browsers do not know that yet
  madPerEuro: 10.8,                   // used only to show dirham prices

  // Sizes are in metres. Prices are in euros per tent, per night, for two guests.
  tents: [
    { id: 'poste', name: 'Poste', width: 5, depth: 4, bath: 'shared', guests: 2, price: 110, extraGuest: 0,
      line: 'One double bed, a rug and a door that faces east. Hot showers are 30 steps away.' },
    { id: 'caid', name: 'Caïd', width: 8, depth: 5, bath: 'private', guests: 3, price: 190, extraGuest: 35,
      line: 'A king bed, a daybed and your own bathroom behind a canvas wall.' },
    { id: 'famille', name: 'Famille', width: 12, depth: 6, bath: 'private', guests: 5, price: 290, extraGuest: 35,
      line: 'Two rooms with a curtain between them, so the children can sleep before you do.' }
  ],

  extras: [
    { id: 'camel', name: 'Camel ride at sunset', price: 25, per: 'guest' },
    { id: 'telescope', name: 'Private hour with the telescope', price: 40, per: 'booking' },
    { id: 'transfer', name: 'Pick-up from Errachidia airport', price: 90, per: 'booking' }
  ],

  // Rough monthly averages (day, night) in °C for the Merzouga area. Check them before going live.
  temps: [[17,2],[20,5],[24,9],[29,13],[33,18],[38,23],[42,27],[41,26],[36,22],[29,15],[22,8],[18,3]],

  // Demo availability. On a live site this comes from the booking system.
  isFull: (tentId, date) => {
    const n = date.getFullYear() * 372 + date.getMonth() * 31 + date.getDate();
    return (n * 7 + tentId.length * 5) % 11 === 0 || (n * 3 + tentId.length) % 17 === 0;
  }
};
