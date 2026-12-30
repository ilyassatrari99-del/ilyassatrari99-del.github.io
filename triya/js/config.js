/* Everything the owner of the hall changes lives here. Prices in DH, all of them examples. */
window.SALLE = {
  name: "Triya",
  whatsapp: "",                       // digits only, e.g. "212600000000". Empty = demo, WhatsApp asks for a contact.
  currency: "DH",
  guests: { min: 40, max: 400, start: 200, step: 10 },
  hall: { price: 14000, width: 34, depth: 23 },   // evening hire, size in metres (used by the floor plan)
  cover: 45,                          // per guest: chair, cloth, plate, cutlery, glass
  tablesPerWaiter: 2, waiter: 300,
  cloths: [
    { id: "paon", hex: "#0e6468", fr: "Bleu paon", en: "Peacock" },
    { id: "ivoire", hex: "#efe6d6", fr: "Ivoire", en: "Ivory" },
    { id: "safran", hex: "#cf8a1e", fr: "Safran", en: "Saffron" },
    { id: "grenat", hex: "#861a35", fr: "Grenat", en: "Garnet" },
    { id: "nuit", hex: "#27407f", fr: "Bleu nuit", en: "Night blue" },
    { id: "rose", hex: "#cf8f93", fr: "Rose thé", en: "Tea rose" }
  ],
  centres: [                          // price per table
    { id: "hydra", price: 260, fr: "Hortensias blancs", en: "White hydrangeas" },
    { id: "red", price: 290, fr: "Roses rouges", en: "Red roses" },
    { id: "candel", price: 180, fr: "Chandeliers", en: "Candelabra" }
  ],
  menu: [                             // served in this order, price per guest
    { id: "pot", price: 15, on: 1, fr: ["Atay d’accueil", "Servi debout, à la menthe"], en: ["Welcome tea", "Mint tea, served standing"] },
    { id: "briouate", price: 25, on: 1, fr: ["Briouates", "Viande et kefta, croustillantes"], en: ["Briouates", "Crisp parcels of spiced meat"] },
    { id: "tajine", price: 85, on: 1, fr: ["Poulet m’qalli", "Olives et citron confit"], en: ["Chicken m’qalli", "Olives and preserved lemon"] },
    { id: "couscous", price: 80, on: 0, fr: ["Couscous", "Sept légumes"], en: ["Couscous", "Seven vegetables"] },
    { id: "seffa", price: 35, on: 1, fr: ["Seffa", "Cannelle, sucre et amandes"], en: ["Seffa", "Cinnamon, sugar, almonds"] },
    { id: "orange", price: 18, on: 0, fr: ["Oranges à la cannelle", "Bien fraîches"], en: ["Oranges with cinnamon", "Served cold"] },
    { id: "chebakia", price: 20, on: 1, fr: ["Chebakia", "Avec le dernier thé"], en: ["Chebakia", "With the last tea"] }
  ],
  extras: [
    { id: "scene", price: 4500, fr: ["La scène des mariés", "Canapé, voilages et deux colonnes de fleurs, montés le matin."], en: ["The couple’s stage", "Sofa, drapes and two flower columns, set up that morning."] },
    { id: "son", price: 5500, fr: ["Son et lumière", "Sono, micros et un technicien qui reste jusqu’à la fin."], en: ["Sound and light", "PA, microphones and a technician who stays until the end."] },
    { id: "salon", price: 2800, fr: ["Un coin salon", "Pour les parents, à l’écart des enceintes."], en: ["A lounge corner", "For the parents, away from the speakers."] },
    { id: "sucre", price: 3200, fr: ["Le buffet sucré", "Gâteaux marocains et petits fours sur trois étages."], en: ["The sweet table", "Moroccan pastries and petits fours on tiered stands."] }
  ],
  occasions: [
    { id: "mariage", cloth: "ivoire", centre: "red", extras: ["scene", "son"], fr: "Mariage", en: "Wedding" },
    { id: "fiancailles", cloth: "rose", centre: "hydra", extras: ["scene"], fr: "Fiançailles", en: "Engagement" },
    { id: "henne", cloth: "grenat", centre: "candel", extras: ["salon", "sucre"], fr: "Soirée du henné", en: "Henna night" },
    { id: "sbou3", cloth: "nuit", centre: "hydra", extras: ["sucre"], fr: "Aqiqa", en: "Naming day" },
    { id: "entreprise", cloth: "paon", centre: "hydra", extras: ["son"], fr: "Dîner d’entreprise", en: "Company dinner" }
  ]
};
