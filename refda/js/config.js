/* Everything the gym owner may want to change lives in this file. */
window.GYM = {
  // WhatsApp number in international format, digits only, e.g. "2126XXXXXXXX".
  // Left empty, WhatsApp opens and asks which contact should get the message.
  whatsapp: "",
  address: { fr: "Votre adresse, Oujda", en: "Your address, Oujda" },
  timeZone: "Africa/Casablanca",
  // opening hours by weekday, 0 = Sunday
  hours: { 0: [8, 14], 1: [6, 23], 2: [6, 23], 3: [6, 23], 4: [6, 23], 5: [6, 23], 6: [7, 21] },

  // Monthly price in dirhams. "base" is always on the bar.
  base: { price: 250, fr: "Accès libre à la salle", en: "Open gym access" },
  // One plate = one option. The colour is also used in the timetable.
  plates: [
    { id: "yellow", price: 100, fr: ["Cours collectifs", "Tous les cours de la semaine"], en: ["Group classes", "Every class of the week"] },
    { id: "blue",   price: 150, fr: ["Boxe", "Toutes les séances de la semaine"],                en: ["Boxing", "Every session of the week"] },
    { id: "red",    price: 400, fr: ["Coach", "Petit groupe de quatre"],   en: ["Coach", "Small group of four"] },
    { id: "green",  price: 80,  fr: ["Sauna et récupération", "Sauna, étirements guidés"], en: ["Sauna and recovery", "Sauna, guided stretching"] }
  ],
  // Discount by length of commitment
  terms: [
    { months: 1,  off: 0,    fr: "1 mois", en: "1 month" },
    { months: 3,  off: 0.10, fr: "3 mois", en: "3 months" },
    { months: 12, off: 0.20, fr: "12 mois", en: "12 months" }
  ],

  // days: 0 = Sunday ... 6 = Saturday. who: "all", "women" or "kids"
  classes: [
    { days: [1, 3, 5], at: "07:00", min: 45, plate: "yellow", who: "all",   coach: "Yassir", fr: "Réveil cardio",      en: "Morning cardio" },
    { days: [2, 4],    at: "10:00", min: 50, plate: "yellow", who: "women", coach: "Hanane", fr: "Renfo",              en: "Strength basics" },
    { days: [1, 3],    at: "10:00", min: 50, plate: "green",  who: "women", coach: "Hanane", fr: "Mobilité",           en: "Mobility" },
    { days: [1, 3, 5], at: "18:30", min: 60, plate: "blue",   who: "all",   coach: "Anouar", fr: "Boxe",               en: "Boxing" },
    { days: [2, 4],    at: "18:00", min: 60, plate: "blue",   who: "women", coach: "Anouar", fr: "Boxe",               en: "Boxing" },
    { days: [2, 4, 6], at: "19:30", min: 60, plate: "red",    who: "all",   coach: "Yassir", fr: "Barre et technique", en: "Barbell technique" },
    { days: [1, 3, 5], at: "20:00", min: 45, plate: "yellow", who: "all",   coach: "Yassir", fr: "Circuit kettlebell", en: "Kettlebell circuit" },
    { days: [6],       at: "10:00", min: 45, plate: "blue",   who: "kids",  coach: "Anouar", fr: "Boxe, 8 à 13 ans",   en: "Boxing, ages 8 to 13" },
    { days: [6, 0],    at: "11:30", min: 40, plate: "green",  who: "all",   coach: "Hanane", fr: "Étirements",         en: "Stretching" },
    { days: [0],       at: "09:30", min: 60, plate: "yellow", who: "all",   coach: "Yassir", fr: "Circuit en équipe",  en: "Team circuit" }
  ]
};
