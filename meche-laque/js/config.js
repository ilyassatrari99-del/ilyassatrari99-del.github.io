/* Everything the salon owner may want to change lives in this file. */
window.SALON = {
  // WhatsApp number in international format, digits only, e.g. "2126XXXXXXXX".
  // Left empty, WhatsApp opens and asks which contact should get the message.
  whatsapp: "",
  address: { fr: "Votre adresse, Oujda", en: "Your address, Oujda" },
  open: 10, close: 20,          // hours, salon time
  closedDays: [1],              // 0 = Sunday, 1 = Monday ...
  slotMinutes: 30,
  timeZone: "Africa/Casablanca",

  // finish: gloss, pearl, cateye or chrome.
  // color = the varnish. deep, glow, pale = the page while this varnish is on.
  shades: [
    { id: "grenade",   color: "#c00f2c", deep: "#3a0310", glow: "#8d0b24", pale: "#f9dfe1", finish: "gloss",  price: 120, min: 45, fr: "Grenade",         en: "Pomegranate" },
    { id: "rose",      color: "#eba3b3", deep: "#5e2338", glow: "#b35a75", pale: "#fbe6ea", finish: "pearl",  price: 140, min: 50, fr: "Rose de Kelaâ",   en: "Kelaa rose" },
    { id: "figue",     color: "#7c2466", deep: "#22081f", glow: "#5c1a4e", pale: "#f1e2ee", finish: "cateye", price: 160, min: 60, fr: "Figue",           en: "Fig" },
    { id: "safran",    color: "#ec8a12", deep: "#4a1c02", glow: "#a84f07", pale: "#fdeacb", finish: "gloss",  price: 120, min: 45, fr: "Safran",          en: "Saffron" },
    { id: "majorelle", color: "#2c49d8", deep: "#0a1145", glow: "#2338a4", pale: "#e2e7fb", finish: "gloss",  price: 120, min: 45, fr: "Bleu Majorelle",  en: "Majorelle blue" },
    { id: "lune",      color: "#d6d9e2", deep: "#1f222b", glow: "#5c6373", pale: "#eceef2", finish: "chrome", price: 180, min: 60, fr: "Pleine lune",     en: "Full moon" }
  ],

  // Shortest to longest. eyes and chin place each face at the same size and height,
  // tip is where the hair ends (all three as a share of the photo height, x = middle of the face).
  // size makes a photo a little bigger, base is where the hair track starts (price in dirhams).
  cuts: [
    { id: "c1", ratio: .8,    eyes: .425, chin: .75,  x: .42, tip: .57, size: 1.2,  price: 150, min: 45, fr: ["Très courte", "Nuque nette, frange aux ciseaux. À reprendre toutes les cinq semaines."], en: ["Pixie", "Neat neck, scissor-cut fringe. Tidy it up every five weeks."] },
    { id: "c2", ratio: .6665, eyes: .30,  chin: .425, x: .58, tip: .42, size: 1.05, price: 150, min: 45, fr: ["Carré au menton", "Une ligne droite qui bouge avec vous. Se coiffe en dix minutes."], en: ["Chin bob", "One straight line that moves with you. Ten minutes to style."] },
    { id: "c3", ratio: .6667, eyes: .255, chin: .46,  x: .55, tip: .69, size: 1,    price: 180, min: 60, fr: ["Boucles aux épaules", "Coupées à sec, boucle par boucle, pour garder le volume."], en: ["Shoulder curls", "Cut dry, curl by curl, so the volume stays."] },
    { id: "c4", ratio: .8,    eyes: .275, chin: .475, x: .50, tip: .84, size: 1.02, price: 170, min: 60, fr: ["Dégradé ondulé", "Des mèches plus courtes autour du visage, la longueur reste."], en: ["Wavy layers", "Shorter pieces around the face, the length stays."] },
    { id: "c5", ratio: .757,  eyes: .375, chin: .56,  x: .47, tip: .95, size: 1.12, price: 120, min: 30, fr: ["Longs, juste les pointes", "Deux centimètres, pas un de plus. C’est promis."], en: ["Long, ends only", "Two centimetres, not one more. That’s a promise."] }
  ],

  extras: [
    { id: "depose",  side: "nails", price: 40,  min: 15, fr: ["Dépose", "On retire l’ancien vernis sans abîmer l’ongle"], en: ["Removal", "Old varnish off, nail left intact"] },
    { id: "art",     side: "nails", price: 50,  min: 15, fr: ["Dessin sur deux ongles", "Fleurs, lignes, initiales"], en: ["Art on two nails", "Flowers, lines, initials"] },
    { id: "mains",   side: "nails", price: 80,  min: 20, fr: ["Soin des mains", "Gommage, huile d’argan, massage"], en: ["Hand treatment", "Scrub, argan oil, massage"] },
    { id: "brush",   side: "hair",  price: 80,  min: 30, fr: ["Brushing", "Lisse, volume ou boucles"], en: ["Blow-dry", "Sleek, full or curled"] },
    { id: "soin",    side: "hair",  price: 120, min: 25, fr: ["Soin profond", "Masque et vapeur, pour cheveux secs"], en: ["Deep treatment", "Mask and steam, for dry hair"] },
    { id: "racines", side: "hair",  price: 250, min: 75, fr: ["Couleur racines", "Test de peau 48 h avant"], en: ["Root colour", "Skin test 48 hours before"] }
  ],

  looks: [
    { id: "g1", fr: "Rouge sur rouge",      en: "Red on red" },
    { id: "g2", fr: "Frange cuivrée",       en: "Copper fringe" },
    { id: "g3", fr: "French longue",        en: "Long French" },
    { id: "g4", fr: "Boucles au fer",       en: "Curls with the iron" },
    { id: "g5", fr: "Dentelle rose",        en: "Pink lace" },
    { id: "g6", fr: "Carré droit",          en: "Straight bob" },
    { id: "g7", fr: "French blanche",       en: "White French" }
  ]
};
