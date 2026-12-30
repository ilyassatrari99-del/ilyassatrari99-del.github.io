/* Everything the salon owner may want to change lives in this file. */
window.SHOP = {
  // WhatsApp number in international format, digits only, e.g. "2126XXXXXXXX".
  // Left empty, WhatsApp opens and asks which contact should get the message.
  whatsapp: "",
  address: { fr: "Votre adresse, Oujda", en: "Your address, Oujda" },
  open: 11, close: 23,        // hours, salon time
  closedDays: [1],            // 0 = Sunday, 1 = Monday ...
  slotMinutes: 30,
  timeZone: "Africa/Casablanca",

  // price in dirhams, min = minutes in the chair.
  // "uses" stops two services that do the same job from being booked together.
  services: [
    { id: "coupe",   price: 60,  min: 30, uses: ["hair"],          fr: ["Coupe classique", "Ciseaux, finition à la tondeuse, coiffage"], en: ["Classic cut", "Scissors, clipper finish, styling"] },
    { id: "degrade", price: 80,  min: 45, uses: ["hair"],          fr: ["Dégradé", "Bas, moyen ou haut, contours au rasoir"], en: ["Fade", "Low, mid or high, razor edges"] },
    { id: "enfant",  price: 50,  min: 25, uses: ["hair"],          fr: ["Coupe enfant", "Jusqu’à 12 ans"], en: ["Kids’ cut", "Up to 12 years old"] },
    { id: "barbe",   price: 50,  min: 20, uses: ["beard"],         fr: ["Taille de barbe", "Forme, longueur, huile"], en: ["Beard trim", "Shape, length, oil"] },
    { id: "rasage",  price: 70,  min: 30, uses: ["beard"],         fr: ["Rasage à l’ancienne", "Serviette chaude, mousse, coupe-chou"], en: ["Straight razor shave", "Hot towel, lather, open razor"] },
    { id: "soin",    price: 90,  min: 25, uses: ["face"],          fr: ["Soin du visage", "Vapeur, gommage, masque"], en: ["Facial", "Steam, scrub, mask"] },
    { id: "complet", price: 150, min: 75, uses: ["hair", "beard"], fr: ["Le complet", "Dégradé, barbe et serviette chaude"], en: ["The full works", "Fade, beard and hot towel"] }
  ],

  cuts: [
    { id: "c1", wide: true, fr: "Raie sur le côté, dégradé moyen", en: "Side part, mid fade" },
    { id: "c2", fr: "Texturé, côtés courts", en: "Textured top, short sides" },
    { id: "c3", fr: "Boucles naturelles", en: "Natural curls" },
    { id: "c4", wide: true, fr: "Pompadour", en: "Pompadour" },
    { id: "c5", fr: "Afro, contours nets", en: "Afro, clean edges" }
  ],

  barbers: [
    { id: "b1", name: "Nabil",  fr: "Ciseaux et coupes longues", en: "Scissors and longer cuts" },
    { id: "b2", name: "Walid",  fr: "Dégradés",                  en: "Fades" },
    { id: "b3", name: "Ismaïl", fr: "Dessins et contours",       en: "Designs and line-ups" },
    { id: "b4", name: "Reda",   fr: "Barbe et rasage",           en: "Beards and shaves" }
  ]
};
