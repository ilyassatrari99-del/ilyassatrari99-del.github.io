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

  // The nail models. n = the number of its painting in js/relief.js.
  // deep, glow, pale, polish = the page while this model is on. color and finish = the small nails in the phone photo.
  shades: [
    { id: "velours", n: 0, color: "#0f6a49", finish: "cateye", deep: "#03170f", glow: "#0f6a49", pale: "#dcf1e7", polish: "#12885c", price: 180, min: 60, fr: ["Velours", "Œil de chat, reflet qui bouge"], en: ["Velvet", "Cat eye, the light moves"] },
    { id: "cerise", n: 1, color: "#660a1e", finish: "gloss", deep: "#25030c", glow: "#7a1029", pale: "#f8dfe3", polish: "#9c1230", price: 130, min: 45, fr: ["Cerise noire", "Rouge profond, très brillant"], en: ["Black cherry", "Deep red, high shine"] },
    { id: "halo", n: 2, color: "#a80d1f", finish: "gloss", deep: "#360309", glow: "#a01324", pale: "#fbe6d9", polish: "#b5122a", price: 170, min: 60, fr: ["Halo doré", "Rouge, contour or au pinceau"], en: ["Gold halo", "Red with a fine gold outline"] },
    { id: "givre", n: 3, color: "#c9d8e8", finish: "pearl", deep: "#0c2236", glow: "#3a6d97", pale: "#e2eef8", polish: "#3270a3", price: 160, min: 60, fr: ["Pointes givrées", "French bleu glacé, base nude"], en: ["Frosted tips", "Icy blue French, nude base"] },
    { id: "espresso", n: 4, color: "#46261a", finish: "gloss", deep: "#1b0c06", glow: "#6b3a22", pale: "#f3e4d8", polish: "#6e3b24", price: 130, min: 45, fr: ["Espresso", "Brun café, très brillant"], en: ["Espresso", "Coffee brown, high shine"] },
    { id: "leopard", n: 5, color: "#b98350", finish: "gloss", deep: "#2b1806", glow: "#96612a", pale: "#f9ead4", polish: "#96581d", price: 200, min: 75, fr: ["Léopard", "Taches peintes à la main"], en: ["Leopard", "Spots painted by hand"] },
    { id: "ecossais", n: 6, color: "#5c1422", finish: "gloss", deep: "#0a1530", glow: "#274680", pale: "#e3e9f6", polish: "#2c4d8e", price: 200, min: 75, fr: ["Écossais", "Carreaux et lignes fines"], en: ["Tartan", "Checks and fine lines"] },
    { id: "chrome", n: 7, color: "#d6d9e2", finish: "chrome", deep: "#1a1d26", glow: "#596173", pale: "#eceef2", polish: "#555d70", price: 190, min: 60, fr: ["Chrome glacé", "Effet miroir argenté"], en: ["Icy chrome", "Silver mirror finish"] }
  ],

  // Nail shapes. box = where the nails are in the photo (x, y, width, height as a share of it).
  // price and min are added to the model.
  shapes: [
    { id: "square", box: [0.11389, 0.05056, 0.60278, 0.74056], price: 0, min: 0, fr: "Carré", en: "Square" },
    { id: "oval", box: [0.13681, 0.33889, 0.79653, 0.48722], price: 0, min: 0, fr: "Ovale", en: "Oval" },
    { id: "almond", box: [0.19653, 0.02222, 0.73958, 0.60833], price: 30, min: 10, fr: "Amande", en: "Almond" },
    { id: "coffin", box: [0.13958, 0.05111, 0.68611, 0.43667], price: 50, min: 15, fr: "Ballerine", en: "Ballerina" },
    { id: "stiletto", box: [0.27917, 0.14722, 0.59444, 0.60500], price: 70, min: 20, fr: "Stiletto", en: "Stiletto" }
  ],
  heroBox: [0.10139, 0.43944, 0.20486, 0.10500],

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
