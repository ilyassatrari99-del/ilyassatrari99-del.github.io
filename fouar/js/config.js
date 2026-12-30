/* Everything a hammam owner changes lives here. */
window.HAMMAM = {
  whatsapp: "",                 // international format, digits only, e.g. "212600000000". Empty = demo.
  timeZone: "Africa/Casablanca",
  address: { fr: "7, derb Lferrane, médina (adresse d’exemple)", en: "7, derb Lferrane, medina (example address)" },
  currency: "DH",
  maxPeople: 8,
  slot: 30,                     // minutes between two booking times
  daysAhead: 10,
  // f = women, h = men. Hours of the day, 17.5 = 17:30. Index 0 = Sunday.
  week: [
    [["f", 9, 15], ["h", 15, 22]],
    [["f", 9, 17], ["h", 17, 23]],
    [["f", 9, 17], ["h", 17, 23]],
    [["f", 9, 17], ["h", 17, 23]],
    [["f", 9, 17], ["h", 17, 23]],
    [["h", 8, 13], ["f", 14, 22]],
    [["f", 9, 19], ["h", 19, 23]]
  ],
  privateRoom: { price: 300, open: [10, 22], people: 6 },   // price is for the room, treatments are added
  // price per person in DH. fixed = always in the bucket.
  // x, w: centre and width in % of the bucket picture. up: how far it rises above the rim. r: angle. z: front or back.
  care: [
    { id: "savon", min: 45, price: 120, fixed: true, x: 9, w: 19, up: 8, r: -66, z: 3, fr: ["Savon noir et kessa", "La base : vapeur, savon beldi, gommage au gant, rinçage"], en: ["Black soap and kessa", "The base: steam, beldi soap, glove scrub, rinse"] },
    { id: "clay", min: 20, price: 90, x: 33, w: 18, up: 8, r: -7, z: 5, fr: ["Masque à l’argile rose", "Corps et visage, on laisse poser au chaud"], en: ["Pink clay mask", "Body and face, left on in the warm"] },
    { id: "coffee", min: 15, price: 70, x: 26, w: 15, up: 15, r: 12, z: 2, fr: ["Gommage au café", "Marc de café et cannelle, pour les jambes et le dos"], en: ["Coffee scrub", "Ground coffee and cinnamon, for legs and back"] },
    { id: "petals", min: 15, price: 60, x: 19, w: 17, up: 9, r: 6, z: 4, fr: ["Rinçage à la rose", "Une bassine tiède aux boutons de Kelaat M’Gouna"], en: ["Rose rinse", "A warm basin with rosebuds from Kelaat M’Gouna"] },
    { id: "argan", min: 30, price: 180, x: 41, w: 7.4, up: 14, r: 9, z: 4, fr: ["Massage à l’argan", "Trente minutes, huile tiède, du dos jusqu’aux pieds"], en: ["Argan massage", "Thirty minutes, warm oil, from back to feet"] },
    { id: "ponce", min: 15, price: 50, x: 3.6, w: 8, up: 10, r: -13, z: 4, fr: ["Talons à la pierre ponce", "Bain de pieds, ponce, beurre de karité"], en: ["Pumice for the heels", "Foot bath, pumice, shea butter"] },
    { id: "fouta", min: 0, price: 80, x: 35, w: 21, up: 19, r: 14, z: 1, fr: ["Une fouta à garder", "Coton tissé, vous repartez avec"], en: ["A fouta to keep", "Woven cotton, yours to take home"] }
  ],
  sets: [
    { fr: "Comme au quartier", en: "Like the local one", items: [] },
    { fr: "Une demi-journée", en: "Half a day", items: ["clay", "petals", "argan"] },
    { fr: "La mariée", en: "The bride", items: ["clay", "coffee", "petals", "argan", "ponce", "fouta"] }
  ]
};
