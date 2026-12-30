/* Everything the workshop changes lives here. Prices and address are examples, in DH.
   Labels are [French, English]. */
window.ATELIER = {
  name: "Deffa",
  whatsapp: "",            // digits only, e.g. "212600000000". Empty = demo, WhatsApp asks for a contact.
  play: 1,                 // cm taken off the opening, width and height, so the frame can be set level (5 to 15 mm is usual)
  minArea: 1,              // a window smaller than this is charged as this many m²
  showPrices: true,        // false hides every price
  // perM2: frame, simple glass and fittings. w, h: smallest and largest opening in cm. door: goes down to the floor.
  models: [
    { id: "c2", draw: "slide", leaves: 2, perM2: 950,  w: [80, 300],  h: [50, 180],  start: [140, 120], name: ["Coulissante, 2 vantaux", "Sliding, 2 panels"], use: ["Ne prend pas de place dans la pièce.", "Takes no room inside."] },
    { id: "c3", draw: "slide", leaves: 3, perM2: 1100, w: [150, 300], h: [50, 180],  start: [210, 120], name: ["Coulissante, 3 vantaux", "Sliding, 3 panels"], use: ["S’ouvre aux deux tiers, sur trois rails.", "Opens two thirds wide, on three tracks."] },
    { id: "b1", draw: "turn",  leaves: 1, perM2: 1200, w: [40, 90],   h: [50, 180],  start: [70, 120],  name: ["Battante, 1 vantail", "Casement, 1 panel"], use: ["S’ouvre en grand et ferme sur un joint continu.", "Opens fully and closes on a continuous seal."] },
    { id: "b2", draw: "turn",  leaves: 2, perM2: 1200, w: [80, 180],  h: [50, 180],  start: [120, 120], name: ["Battante, 2 vantaux", "Casement, 2 panels"], use: ["S’ouvre en grand, facile à nettoyer dehors.", "Opens fully, easy to clean outside."] },
    { id: "so", draw: "tilt",  leaves: 1, perM2: 1200, w: [40, 160],  h: [30, 90],   start: [80, 50],   name: ["À soufflet", "Tilting"], use: ["Aère la salle de bain sans tout ouvrir.", "Airs a bathroom without opening wide."] },
    { id: "fx", draw: "fixed", leaves: 1, perM2: 800,  w: [40, 250],  h: [30, 220],  start: [120, 140], name: ["Fixe", "Fixed"], use: ["Le plus de verre possible, sans ouverture.", "As much glass as possible, does not open."] },
    { id: "pc", draw: "slide", leaves: 2, perM2: 1150, w: [140, 300], h: [195, 240], start: [240, 215], door: true, name: ["Porte-fenêtre coulissante", "Sliding patio door"], use: ["Pour le balcon ou la terrasse.", "For a balcony or a terrace."] },
    { id: "pb", draw: "turn",  leaves: 2, perM2: 1350, w: [110, 180], h: [195, 240], start: [140, 215], door: true, name: ["Porte-fenêtre battante", "French door"], use: ["Le passage est libre sur toute la largeur.", "The whole width is free to walk through."] }
  ],
  // rgb: the powder coat. extra: added to the frame price, .08 = 8 %.
  colours: [
    { id: "blanc", rgb: [240, 240, 236], ref: "RAL 9016", extra: 0,   name: ["Blanc", "White"] },
    { id: "gris",  rgb: [62, 69, 74],    ref: "RAL 7016", extra: .08, name: ["Gris anthracite", "Anthracite grey"] },
    { id: "noir",  rgb: [31, 32, 34],    ref: "RAL 9005", extra: .08, name: ["Noir", "Black"] },
    { id: "alu",   rgb: [172, 176, 178], ref: ["Anodisé", "Anodised"], extra: 0, name: ["Aluminium naturel", "Natural aluminium"] },
    { id: "champ", rgb: [178, 160, 128], ref: ["Anodisé", "Anodised"], extra: .1, name: ["Champagne", "Champagne"] },
    { id: "brun",  rgb: [74, 57, 45],    ref: "RAL 8014", extra: .08, name: ["Brun sépia", "Sepia brown"] },
    { id: "chene", rgb: [150, 98, 54], wood: true, ref: ["Effet bois", "Wood effect"], extra: .2, name: ["Chêne doré", "Golden oak"] }
  ],
  glass: [
    { id: "simple", perM2: 0,   name: ["Simple, 6 mm", "Single, 6 mm"], use: ["Pour une pièce peu utilisée ou un climat doux.", "For a room used little, or a mild climate."] },
    { id: "double", perM2: 250, name: ["Double, 4/12/4", "Double, 4/12/4"], use: ["Deux verres et 12 mm d’air : moins de chaleur, de froid et de bruit.", "Two panes and 12 mm of air: less heat, cold and noise."] },
    { id: "secur",  perM2: 450, name: ["Double feuilleté, 44.2/12/4", "Double laminated, 44.2/12/4"], use: ["Le verre reste collé s’il casse. Pour un rez-de-chaussée.", "The glass holds together if it breaks. For a ground floor."] }
  ],
  looks: [
    { id: "clair",  perM2: 0,  name: ["Clair", "Clear"] },
    { id: "sable",  perM2: 60, name: ["Sablé", "Frosted"] },
    { id: "reflet", perM2: 90, name: ["Réfléchissant", "Reflective"] }
  ],
  extras: [
    { id: "volet", perM2: 700, name: ["Volet roulant", "Roller shutter"], use: ["Lames de la couleur du cadre.", "Slats in the frame colour."] },
    { id: "mous",  perM2: 250, name: ["Moustiquaire", "Insect screen"], use: ["Posée côté extérieur.", "Fitted on the outside."] }
  ],
  views: [
    { id: "ville",  name: ["Ville", "City"],     size: 736, horizon: .247 },
    { id: "mer",    name: ["Mer", "Sea"],        size: 860, horizon: .462 },
    { id: "kasbah", name: ["Kasbah", "Kasbah"],  size: 680, horizon: .30 }
  ],
  rooms: [["Salon", "Living room"], ["Chambre", "Bedroom"], ["Cuisine", "Kitchen"], ["Salle de bain", "Bathroom"], ["Balcon", "Balcony"], ["Escalier", "Stairs"], ["Autre", "Other"]]
};
