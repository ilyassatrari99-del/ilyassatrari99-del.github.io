/* Everything the practice may want to change lives in this file. */
window.CABINET = {
  // WhatsApp number in international format, digits only, e.g. "2126XXXXXXXX".
  // Left empty, WhatsApp opens and asks which contact should get the message.
  whatsapp: "",
  // Phone number for urgent calls. Left empty, the page shows the text below instead of a link.
  phone: "",
  phoneText: { fr: "05 XX XX XX XX", en: "05 XX XX XX XX" },
  address: { fr: "Votre adresse, votre ville", en: "Your address, your city" },
  timeZone: "Africa/Casablanca",
  // Opening hours per weekday, 0 = Sunday. A missing day is closed.
  hours: { 1: [9, 18.5], 2: [9, 18.5], 3: [9, 18.5], 4: [9, 18.5], 5: [9, 18.5], 6: [9, 13] },

  feelings: [
    { id: "temp",  fr: "Le froid ou le chaud", en: "Hot or cold" },
    { id: "bite",  fr: "Quand je mâche",       en: "When I chew" },
    { id: "alone", fr: "Toute seule, par moments", en: "On its own, now and then" },
    { id: "broke", fr: "Dent cassée ou plombage tombé", en: "Broken tooth or lost filling" },
    { id: "blood", fr: "La gencive saigne",    en: "The gum bleeds" },
    { id: "none",  fr: "Rien, je viens contrôler", en: "Nothing, just a check-up" },
    { id: "swell", urgent: true, fr: "Joue gonflée ou fièvre", en: "Swollen cheek or fever" }
  ],
  since: [
    { id: "d", fr: "Aujourd’hui", en: "Today" },
    { id: "w", fr: "Quelques jours", en: "A few days" },
    { id: "m", fr: "Plus longtemps", en: "Longer" }
  ],

  // Five real instruments: what they do, what the patient feels.
  tools: [
    { id: 1, fr: ["Le miroir", "Il montre l’arrière des dents et renvoie la lumière là où il fait sombre.", "Un petit rond de métal, parfois froid, contre la joue."],
             en: ["The mirror", "It shows the back of your teeth and throws light where it is dark.", "A small metal disc against your cheek, sometimes cold."] },
    { id: 0, fr: ["La sonde", "Sa pointe suit la surface de la dent et repère un creux ou du tartre.", "Un léger grattement. Dites-le si un endroit est sensible."],
             en: ["The probe", "Its tip follows the surface of the tooth and finds a hollow or some tartar.", "A light scratching. Tell us if a spot is sensitive."] },
    { id: 3, fr: ["L’excavateur", "Une toute petite cuillère. Elle retire à la main la partie abîmée d’une carie.", "Une pression, et le bruit d’un grattage."],
             en: ["The excavator", "A tiny spoon. It lifts out the damaged part of a cavity by hand.", "Some pressure, and a scraping sound."] },
    { id: 2, fr: ["Le sculpteur", "Il redonne ses reliefs à la dent pendant que le plombage est encore souple.", "Presque rien : il travaille sur la matière, pas sur vous."],
             en: ["The carver", "It gives the tooth its shape back while the filling is still soft.", "Next to nothing: it works on the material, not on you."] },
    { id: 4, fr: ["La pince coupe-fil", "Elle sert aux bagues : elle coupe le bout du fil et retient le morceau coupé.", "Un clic près de l’oreille."],
             en: ["The wire cutter", "Used for braces: it trims the end of the wire and holds on to the cut piece.", "A click near your ear."] }
  ],

  // The dentist's words, in plain language.
  care: [
    { fr: ["Contrôle et détartrage", "On regarde chaque dent et la gencive, puis on retire le dépôt dur que la brosse ne peut plus enlever."],
      en: ["Check-up and scaling", "We look at every tooth and the gums, then remove the hard deposit a brush can no longer shift."] },
    { fr: ["Carie", "Une partie de la dent s’est ramollie. On la nettoie, puis on referme avec une matière de la couleur de la dent."],
      en: ["Cavity", "Part of the tooth has gone soft. We clean it out, then close it with a tooth-coloured material."] },
    { fr: ["Dévitalisation", "Quand l’intérieur de la dent est atteint, on retire le nerf, on désinfecte et on ferme. La dent reste en place."],
      en: ["Root canal", "When the inside of the tooth is affected, we remove the nerve, disinfect and seal it. The tooth stays."] },
    { fr: ["Couronne et bridge", "Une couronne coiffe une dent fragile. Un bridge s’appuie sur les voisines pour remplacer celle qui manque."],
      en: ["Crown and bridge", "A crown caps a fragile tooth. A bridge leans on its neighbours to replace a missing one."] },
    { photo: "implant", fr: ["Implant", "Une petite vis posée dans l’os, là où était la racine, pour porter une nouvelle dent. Un examen dit d’abord si c’est possible pour vous."],
      en: ["Implant", "A small screw set in the bone where the root was, to carry a new tooth. An examination first tells whether it is possible for you."] },
    { photo: "bagues", fr: ["Bagues et alignement", "Des attaches et un fil guident les dents petit à petit. On vous dit avant de commencer combien de temps cela peut prendre."],
      en: ["Braces", "Brackets and a wire guide the teeth little by little. We tell you before starting how long it may take."] },
    { fr: ["Enfants", "La première visite peut servir juste à monter dans le fauteuil, compter les dents et repartir."],
      en: ["Children", "The first visit can simply be to climb into the chair, count the teeth and go home."] }
  ]
};
