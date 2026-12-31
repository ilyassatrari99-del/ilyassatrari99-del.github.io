/* Everything the shop may want to change lives in this file. */
window.SHOP = {
  whatsapp: "212651835184",          // international format, digits only
  timeZone: "Africa/Casablanca",
  slotMinutes: 30,

  // Opening hours in minutes after midnight, Sunday first. null = closed.
  // Read on Google Maps. Thursday was shown as "24h/24" there, so it is a guess. To confirm.
  hours: [
    [600, 1320],   // Sunday    10:00 to 22:00
    [720, 1140],   // Monday    12:00 to 19:00
    [600, 1320],   // Tuesday
    [600, 1320],   // Wednesday
    [600, 1320],   // Thursday
    [600, 1290],   // Friday    10:00 to 21:30
    [600, 1320]    // Saturday
  ],

  // EXAMPLE services, prices (dirhams) and minutes, to be replaced with the real ones.
  // "say" is how the service reads inside the booking sentence.
  // Two services with the same "group" cannot be booked together.
  services: [
    { id: "coupe",     group: "hair", name: "Coupe",              say: "une coupe",           price: 40, min: 30 },
    { id: "degrade",   group: "hair", name: "Dégradé",            say: "un dégradé",          price: 50, min: 40 },
    { id: "enfant",    group: "hair", name: "Coupe enfant",       say: "une coupe enfant",    price: 30, min: 30 },
    { id: "barbe",     group: "beard", name: "Barbe dessinée",    say: "la barbe",            price: 30, min: 20 },
    { id: "moustache", group: "mou",  name: "Moustache taillée",  say: "la moustache",        price: 15, min: 10 }
  ],

  // EXAMPLE heads. Images: images/<id>.webp, all with the upper lip at the same point.
  // To be replaced with cuts made in the shop.
  heads: [
    { id: "bouc",    name: "Dégradé net, bouc dessiné",    serv: ["degrade", "barbe"] },
    { id: "barbe",   name: "Volume dessus, barbe pleine",  serv: ["coupe", "barbe"] },
    { id: "net",     name: "Côtés courts, rasé de près",   serv: ["coupe"] },
    { id: "boucles", name: "Boucles gardées, barbe taillée", serv: ["coupe", "barbe"] }
  ]
};
