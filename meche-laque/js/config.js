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
  // deep, glow, light = the room while this model is on. color and finish = the small nails in the phone photo.
  shades: [
    { id: "cerise", n: 1, color: "#a80416", finish: "gloss", deep: "#1f0007", glow: "#a00a2c", light: "#ff1f47", price: 130, min: 45, fr: ["Cerise", "Rouge laqué, très brillant"], en: ["Cherry", "Lacquered red, high shine"] },
    { id: "chrome", n: 7, color: "#d6d9e2", finish: "chrome", deep: "#0d0f16", glow: "#5d6884", light: "#b9c8ff", price: 190, min: 60, fr: ["Chrome glacé", "Effet miroir argenté"], en: ["Icy chrome", "Silver mirror finish"] },
    { id: "leopard", n: 5, color: "#b98350", finish: "gloss", deep: "#1c0d02", glow: "#a5601a", light: "#ffa23d", price: 200, min: 75, fr: ["Léopard", "Taches peintes à la main"], en: ["Leopard", "Spots painted by hand"] },
    { id: "velours", n: 0, color: "#0f6a49", finish: "cateye", deep: "#02130d", glow: "#0b6b48", light: "#2bffb0", price: 180, min: 60, fr: ["Velours", "Œil de chat, reflet qui bouge"], en: ["Velvet", "Cat eye, the light moves"] },
    { id: "givre", n: 3, color: "#c9d8e8", finish: "pearl", deep: "#04101f", glow: "#2d6ea8", light: "#7cc6ff", price: 160, min: 60, fr: ["Pointes givrées", "French bleu glacé, base nude"], en: ["Frosted tips", "Icy blue French, nude base"] },
    { id: "ecossais", n: 6, color: "#5c1422", finish: "gloss", deep: "#1a0208", glow: "#7d1230", light: "#ff5b7c", price: 200, min: 75, fr: ["Écossais", "Carreaux et lignes fines"], en: ["Tartan", "Checks and fine lines"] },
    { id: "halo", n: 2, color: "#a80d1f", finish: "gloss", deep: "#220206", glow: "#b0341a", light: "#ff8a3c", price: 170, min: 60, fr: ["Halo doré", "Rouge, contour or au pinceau"], en: ["Gold halo", "Red with a fine gold outline"] },
    { id: "espresso", n: 4, color: "#46261a", finish: "gloss", deep: "#120703", glow: "#73402a", light: "#ff9b6a", price: 130, min: 45, fr: ["Espresso", "Brun café, très brillant"], en: ["Espresso", "Coffee brown, high shine"] }
  ],

  // Nail shapes. price and min are added to the model.
  shapes: [
    { id: "square", price: 0, min: 0, fr: "Carré", en: "Square" },
    { id: "oval", price: 0, min: 0, fr: "Ovale", en: "Oval" },
    { id: "almond", price: 30, min: 10, fr: "Amande", en: "Almond" },
    { id: "coffin", price: 50, min: 15, fr: "Ballerine", en: "Ballerina" },
    { id: "stiletto", price: 70, min: 20, fr: "Stiletto", en: "Stiletto" }
  ],
  // Where the nails are in the two portraits (x, y, width, height as a share of the photo).
  heroBox: [0.74821, 0.41913, 0.14481, 0.19478],
  tryBox: [0.18069, 0.55652, 0.38160, 0.33826],

  // The haircuts, shortest to longest. The first word is the giant one behind the hair. price in dirhams.
  // bg = page colour, word = colour of the giant word, dark = dark text on this page.
  // pos: "left", "right" or "center", h = height of the photo (1 = the screen), top = where it starts.
  cuts: [
    { id: "c1", bg: "#f49dbb", word: "#c4062d", dark: true, pos: "right", h: 1.08, top: .05, price: 150, min: 45, fr: ["Pixie", "Nuque nette, frange aux ciseaux."], en: ["Pixie", "Neat neck, scissor-cut fringe."] },
    { id: "c2", bg: "#c4062d", word: "#ffb7cd", pos: "right", h: 1.36, top: 0, price: 150, min: 45, fr: ["Carré", "Une ligne nette au menton, une frange légère."], en: ["Bob", "One clean line at the chin, a light fringe."] },
    { id: "c3", bg: "#260706", word: "#e2532f", pos: "center", h: 1.28, top: 0, price: 180, min: 60, fr: ["Frange", "Droite et dense, les longueurs restent."], en: ["Fringe", "Straight and full, the length stays."] },
    { id: "c4", bg: "#8a0a34", word: "#ff86ac", pos: "left", h: 1.5, top: .02, price: 170, min: 60, fr: ["Dégradé", "Des mèches plus courtes autour du visage."], en: ["Layers", "Shorter pieces around the face."] },
    { id: "c5", bg: "#073a2e", word: "#f3a9c1", pos: "right", h: 1.5, top: .02, price: 120, min: 30, fr: ["Pointes", "Deux centimètres, pas un de plus. C’est promis."], en: ["Ends", "Two centimetres, not one more. That’s a promise."] }
  ],

  extras: [
    { id: "depose",  side: "nails", price: 40,  min: 15, fr: ["Dépose", "On retire l’ancien vernis sans abîmer l’ongle"], en: ["Removal", "Old varnish off, nail left intact"] },
    { id: "art",     side: "nails", price: 50,  min: 15, fr: ["Dessin sur deux ongles", "Fleurs, lignes, initiales"], en: ["Art on two nails", "Flowers, lines, initials"] },
    { id: "mains",   side: "nails", price: 80,  min: 20, fr: ["Soin des mains", "Gommage, huile d’argan, massage"], en: ["Hand treatment", "Scrub, argan oil, massage"] },
    { id: "brush",   side: "hair",  price: 80,  min: 30, fr: ["Brushing", "Lisse, volume ou boucles"], en: ["Blow-dry", "Sleek, full or curled"] },
    { id: "soin",    side: "hair",  price: 120, min: 25, fr: ["Soin profond", "Masque et vapeur, pour cheveux secs"], en: ["Deep treatment", "Mask and steam, for dry hair"] },
    { id: "racines", side: "hair",  price: 250, min: 75, fr: ["Couleur racines", "Test de peau 48 h avant"], en: ["Root colour", "Skin test 48 hours before"] }
  ]
};

