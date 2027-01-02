/* Tout ce que le salon peut changer est ici. */
const SALON = {
  whatsapp: "212688154326",
  ouverture: "09:00",
  dernier: "19:30",
  pas: 30, // minutes entre deux heures proposées
  levres: [
    { nom: "Rouge", c: [0.62, 0.025, 0.05] },
    { nom: "Bordeaux", c: [0.40, 0.02, 0.07] },
    { nom: "Nude rosé", c: [0.74, 0.36, 0.31] },
    { nom: "Corail", c: [0.88, 0.24, 0.17] },
    { nom: "Prune", c: [0.42, 0.07, 0.25] },
  ],
  yeux: [
    { nom: "Or", c: [0.96, 0.66, 0.31] },
    { nom: "Cuivre", c: [0.84, 0.37, 0.17] },
    { nom: "Brun fumé", c: [0.24, 0.13, 0.09] },
    { nom: "Rose", c: [0.86, 0.42, 0.45] },
    { nom: "Émeraude", c: [0.05, 0.42, 0.29] },
  ],
  /* Prix du salon. Liste vide = la partie "Tarifs" n'apparaît pas.
     Une ligne par prestation, par exemple :
     { nom: "Maquillage mariée", prix: 0, detail: "Essai compris", des: true },
     prix en DH ; des: true écrit "dès" devant le prix ; detail et des sont facultatifs. */
  tarifs: [],
  occasions: [
    { nom: "Mariée", texte: "Le jour où tout le monde vous regarde.", img: "mariee", alt: "Mariée en caftan ivoire brodé d’or, couronne dorée" },
    { nom: "Fiançailles", texte: "Caftan, bijoux, et un teint qui tient.", img: "fiancailles", alt: "Femme en caftan mauve brodé, diadème" },
    { nom: "Soirée", texte: "De l’or sur les yeux, rien de timide.", img: "soiree", alt: "Visage de face, paupières couvertes d’or" },
    { nom: "Naturel", texte: "Juste vous, en plus reposée.", img: "naturel", alt: "Femme aux longs cheveux noirs, maquillage doux" },
  ],
};
