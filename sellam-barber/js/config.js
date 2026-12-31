/* Everything the shop may want to change lives in this file. */
window.SHOP = {
  whatsapp: "212600972525",          // international format, digits only
  timeZone: "Africa/Casablanca",
  slotMinutes: 30,

  // Opening hours in minutes after midnight, Sunday first. null = closed.
  hours: [
    [630, 1320],   // Sunday    10:30 to 22:00
    null,          // Monday
    [600, 1320],   // Tuesday   10:00 to 22:00
    [600, 1320],   // Wednesday 10:00 to 22:00
    [600, 1200],   // Thursday  10:00 to 20:00
    [900, 1320],   // Friday    15:00 to 22:00
    [600, 1290]    // Saturday  10:00 to 21:30
  ],

  // EXAMPLE services, prices (dirhams) and durations, to be replaced with the real ones.
  // Two services with the same "group" cannot be booked together.
  services: [
    { id: "coupe",   group: "hair",  name: "Coupe",             note: "Ciseaux ou tondeuse",         price: 40, min: 30 },
    { id: "degrade", group: "hair",  name: "Dégradé",           note: "Bas, moyen ou haut",          price: 50, min: 40 },
    { id: "enfant",  group: "hair",  name: "Coupe enfant",      note: "Jusqu’à 12 ans",              price: 30, min: 25 },
    { id: "barbe",   group: "beard", name: "Barbe",             note: "Taille et contours au rasoir", price: 30, min: 20 },
    { id: "soin",    group: "face",  name: "Soin du visage",    note: "Gommage et masque",           price: 60, min: 30 }
  ],

  // EXAMPLE photos, to be replaced with cuts made in the shop.
  cuts: [
    { id: "c1", name: "Dégradé et barbe" },
    { id: "c2", name: "Bouclé, côtés dégradés" },
    { id: "c3", name: "Nuque dégradée, dessus long" },
    { id: "c4", name: "Rasé haut, dessus court" }
  ]
};
