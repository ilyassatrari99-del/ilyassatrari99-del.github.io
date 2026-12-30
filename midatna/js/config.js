/* Everything a restaurant owner changes lives here. */
window.RESTO = {
  name: "Midatna",
  whatsapp: "",                 // international format, digits only, e.g. "212600000000". Empty = demo.
  timeZone: "Africa/Casablanca",
  address: { fr: "12, derb Sidi Bouazza, médina (adresse d’exemple)", en: "12, derb Sidi Bouazza, medina (example address)" },
  services: [[12 * 60, 14 * 60 + 30], [19 * 60, 22 * 60 + 30]],  // minutes after midnight, first and last booking
  step: 30,
  maxPeople: 14,
  couscousDay: 5,               // 5 = Friday. null = every day
  currency: "DH",
  // size: how big the plate looks on the tray
  dishes: [
    { id: "zaalouk", group: 0, price: 25, size: .62, ar: "زعلوك", fr: ["Zaâlouk", "Aubergines fondues, tomate, ail, citron confit"], en: ["Zaalouk", "Soft aubergine, tomato, garlic, preserved lemon"] },
    { id: "taktouka", group: 0, price: 25, size: .62, ar: "تكتوكة", fr: ["Taktouka", "Poivrons grillés et tomates, à l’huile d’olive"], en: ["Taktouka", "Grilled peppers and tomatoes in olive oil"] },
    { id: "mrouzia", group: 0, price: 25, size: .62, ar: "مطيشة معسلة", fr: ["Maticha m’assla", "Tomates confites au miel, sésame et cannelle"], en: ["Maticha m’assla", "Tomatoes cooked down with honey, sesame, cinnamon"] },
    { id: "harira", group: 0, price: 25, size: .86, ar: "حريرة", fr: ["Harira", "Tomate, pois chiches, lentilles, coriandre"], en: ["Harira", "Tomato, chickpeas, lentils, coriander"] },
    { id: "briouate", group: 0, price: 40, size: .74, ar: "بريوات", fr: ["Briouates", "Deux feuilletés croustillants à la viande"], en: ["Briouates", "Two crisp pastry parcels filled with meat"] },
    { id: "batbout", group: 0, price: 35, size: .78, ar: "بطبوط", fr: ["Batbout", "Petit pain de la poêle, viande émincée, salade"], en: ["Batbout", "Pan-baked bread, chopped meat, salad"] },
    { id: "tajine", group: 1, price: 75, size: 1, ar: "طاجين الدجاج", fr: ["Tagine de poulet", "Olives violettes et citron confit"], en: ["Chicken tagine", "Purple olives and preserved lemon"] },
    { id: "couscous", group: 1, price: 80, size: 1.06, ar: "كســكســو", fr: ["Couscous aux sept légumes", "Le vendredi seulement, roulé le matin"], en: ["Seven-vegetable couscous", "Fridays only, rolled that morning"] },
    { id: "chaaria", group: 1, price: 65, size: 1, ar: "شعرية", fr: ["Chaâria au poulet", "Vermicelles au safran, abricots, amandes"], en: ["Chicken chaaria", "Saffron vermicelli, apricots, almonds"] },
    { id: "gambas", group: 1, price: 90, size: 1, ar: "قمرون", fr: ["Crevettes à la chermoula", "Ail, piment doux, coriandre, citron"], en: ["Prawns in chermoula", "Garlic, paprika, coriander, lemon"] },
    { id: "seffa", group: 2, price: 45, size: 1, ar: "سفة", fr: ["Seffa", "Vermicelles vapeur, cannelle, sucre glace, amandes"], en: ["Seffa", "Steamed vermicelli, cinnamon, icing sugar, almonds"] },
    { id: "chebakia", group: 2, price: 35, size: .86, ar: "شباكية", fr: ["Chebakia", "Sésame, miel et boutons de rose"], en: ["Chebakia", "Sesame, honey and rosebuds"] },
    { id: "orange", group: 2, price: 30, size: .9, ar: "ليمون بالقرفة", fr: ["Oranges à la cannelle", "Eau de fleur d’oranger, menthe"], en: ["Oranges with cinnamon", "Orange blossom water, mint"] },
    { id: "pot", group: 2, price: 25, size: .84, ar: "أتاي", fr: ["Atay", "Théière de thé vert à la menthe, bien mousseux"], en: ["Atay", "A pot of green tea with mint, poured for foam"] }
  ],
  // Tables suggested when somebody does not know what to pick
  tables: [
    { fr: "À deux", en: "For two", people: 2, items: { zaalouk: 1, tajine: 1, chaaria: 1, orange: 1, pot: 1 } },
    { fr: "En famille", en: "Family", people: 5, items: { harira: 5, zaalouk: 1, taktouka: 1, briouate: 2, tajine: 2, gambas: 1, chebakia: 1, pot: 2 } },
    { fr: "Le vendredi", en: "Friday", people: 4, friday: true, items: { taktouka: 1, mrouzia: 1, couscous: 2, seffa: 1, pot: 1 } }
  ],
  // The meal, one scene per scroll step. x, y, w are in plate widths from the plate's centre, z = nearness.
  scenes: [
    { id: "tajine", img: "tajine", word: "Tagine", ar: "طاجين", bg: "#1d3f9e", ink: "#fff1d6", edge: "#f2b632", height: .3, steam: 1,
      fr: "Poulet, olives violettes, citron confit. Le couvercle ne se lève qu’à table.", en: "Chicken, purple olives, preserved lemon. The lid only comes off at the table.",
      bits: [["lemon1", -.74, -.2, .27, 1.3, -14], ["lemon2", .72, .3, .22, .8, 20], ["parsley", .7, -.24, .24, 1.1, 30], ["mint1", -.62, .2, .14, 1.4, -30], ["lemon1", 1.12, .02, .15, .4, 60], ["parsley", -1.14, .1, .16, .4, -60]] },
    { id: "harira", img: "harira", word: "Harira", ar: "حريرة", bg: "#14573d", ink: "#ffe9c4", edge: "#e8622c", height: .26, steam: 1,
      fr: "Tomate, pois chiches, lentilles et coriandre, avec des dattes à côté.", en: "Tomato, chickpeas, lentils and coriander, with dates on the side.",
      bits: [["tomato", -.76, -.12, .29, 1.2, -10], ["date1", .7, -.2, .15, 1.4, 20], ["date3", .74, .26, .19, .9, -15], ["parsley", -.66, .36, .23, 1.5, 200], ["date2", 1.08, .06, .11, .4, 40], ["tomato", -1.16, .22, .14, .4, 50]] },
    { id: "couscous", img: "couscous", word: "Couscous", ar: "كســكســو", bg: "#f2a81d", ink: "#5a160f", edge: "#c43a1d", height: .26, steam: 1,
      fr: "Sept légumes sur une semoule roulée le matin. Chez nous, c’est le vendredi.", en: "Seven vegetables on couscous rolled that morning. Here, that means Friday.",
      bits: [["carrot", -.76, .0, .19, 1.2, -34], ["parsley", .72, -.24, .24, 1.1, 10], ["carrot", .8, .16, .14, .8, 24], ["mint1", -.62, -.36, .13, 1.6, 40], ["parsley", -1.2, -.2, .15, .4, 80]] },
    { id: "seffa", img: "seffa", word: "Seffa", ar: "سفة", bg: "#a01c3f", ink: "#ffe3c9", edge: "#f0a3b5", height: .2, steam: 0,
      fr: "Vermicelles à la vapeur, cannelle, sucre glace et amandes grillées.", en: "Steamed vermicelli, cinnamon, icing sugar and toasted almonds.",
      bits: [["cinnamon", -.78, -.1, .33, 1.3, -10], ["almond1", .7, -.24, .2, 1.1, 12], ["almond2", -.62, .36, .13, 1.7, 60], ["anise1", .74, .24, .2, .9, 24], ["almond2", 1.08, 0, .09, .4, 10], ["anise2", -1.16, .22, .13, .4, 80]] },
    { id: "chebakia", img: "chebakia", word: "Chebakia", ar: "شباكية", bg: "#f0a3b5", ink: "#5c0f2b", edge: "#a01c3f", height: .3, shade: .92, steam: 0,
      fr: "Pliée à la main, frite, plongée dans le miel, roulée dans le sésame.", en: "Folded by hand, fried, dipped in honey, rolled in sesame.",
      bits: [["almond1", -.68, -.2, .2, 1.2, -20], ["cinnamon", .74, .2, .28, 1.1, 30], ["anise1", -.66, .3, .17, 1.5, 40], ["almond2", .64, -.3, .11, 1.6, 100], ["anise2", 1.1, -.1, .12, .4, 0]] },
    { id: "pot", img: "pot", word: "Atay", ar: "أتاي", bg: "#a9d6b0", ink: "#0f3d2c", edge: "#1d6b4a", height: .34, shade: .6, steam: .6,
      fr: "Thé vert, menthe fraîche, et trois verres avant de partir.", en: "Green tea, fresh mint, and three glasses before you leave.",
      bits: [["mint3", -.7, .22, .36, 1.3, -8], ["mint1", .72, -.26, .22, 1.2, 30], ["mint2", -.6, -.3, .19, .9, 200], ["mint1", .74, .3, .16, 1.6, 120], ["mint2", 1.14, .06, .12, .4, 60], ["mint1", -1.16, -.06, .12, .4, 10]] }
  ]
};
