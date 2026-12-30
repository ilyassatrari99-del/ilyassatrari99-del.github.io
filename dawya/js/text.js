/* English words. The French ones are in index.html; js/main.js uses SAY for both. */
window.EN = {
  skip: "Go to the homes", n1: "Homes", n2: "Sell or let", n3: "The agency",
  h1: "See the sun come in before you&nbsp;visit.", lead: "Apartments and villas in Casablanca, for sale and to let. For every home we give the hours of sun in the living room.",
  hour: "Time of day", season: "Season", face: "Which way the windows face", s1: "Winter", s2: "Spring", s3: "Summer", f0: "North", f1: "East", f2: "South", f3: "West",
  t1: "When are you at&nbsp;home?", p1: "Pick your hours. Homes that have the sun while you are there move to the front.",
  when: "Your hours at home", w0: "Morning", w1: "Midday", w2: "Afternoon", w3: "Evening", deal: "Type of listing", d0: "All", d1: "Buy", d2: "Rent", beds: "Bedrooms", seas: "Season",
  none: "No home matches these choices.", reset: "Back to all homes",
  t2: "Selling or letting?", p2: "Turn the arrow to the street your living room looks at. We come and photograph at the hour the room looks its best.",
  rose: "Compass: which way the living room faces and the path of the sun", turn: "Your living room faces", odeal: "Your plan", o1: "I’m selling", o2: "I’m letting", otype: "Type of home", k1: "Apartment", k2: "Villa", k3: "House", k4: "Office",
  oarea: "Area in m²", owhere: "Neighbourhood", oerr: "Tell us the neighbourhood so we know where to come.", osend: "Ask for a visit on WhatsApp",
  t3: "Checked before it is listed.", v1: "The land title", v1p: "We ask for the ownership certificate and tell you about any mortgage on it.", v2: "Building charges", v2p: "The monthly amount is on the listing, with any works already voted.",
  v3: "The area", v3p: "Measured by laser, room by room, balcony apart.", v4: "The sun", v4p: "Compass bearing and height of the building opposite, taken from the living room window. The hours are worked out for clear weather.",
  addr: "14 rue des Orangers, Gauthier, Casablanca (example address)", open: "Monday to Saturday, 9:00 to 19:00", write: "Write to the agency on WhatsApp",
  foot: "Example site made by <a href=\"../\">ilyas codes</a>. The agency, homes, prices and address are invented. Photos: Pexels.", up: "Back to top",
  aimg: "A Casablanca building, half in the sun, half in the shade"
};
window.SAY = {
  fr: { sunin: "Le soleil est dans le salon.", nosun: "Pas de soleil direct à cette heure.", off: "Il est encore derrière l’immeuble.", night: "La nuit est tombée, on allume.", dawn: "Le jour n’est pas levé.",
    never: "Pas de soleil direct", from: "Soleil de {a} à {b}", inSeason: { hiver: "en hiver", printemps: "au printemps", ete: "en été" }, seasons: { hiver: "Hiver", printemps: "Printemps", ete: "Été" },
    month: "par mois", one: "1 bien", many: "{n} biens", shade: "À l’ombre à vos heures", with_: "{h} avec vous", bed: ["chambre", "chambres"], see: "Voir le bien", close: "Fermer", photos: "Photos", prev: "Photo précédente", next: "Photo suivante",
    area: "Surface", beds: "Chambres", baths: "Salles de bain", level: "Étage", year: "Année", syndic: "Syndic", none: "Aucun", yes: "Compris",
    sunT: "Le soleil dans le salon", perday: "{h} par jour", costT: "Ce que vous payez", price: "Prix du bien", reg: "Enregistrement, {p} %", land: "Conservation foncière, {p} % + {f} DH", ag: "Agence, {p} % + TVA", total: "Total avant notaire", notary: "Les honoraires du notaire s’ajoutent. Il n’y a pas de barème officiel : nous demandons le devis avec vous.",
    loanT: "Avec un crédit", down: "Apport", years: "Durée", rate: "Taux", yr: "ans", monthly: "par mois, hors assurance", rentT: "Pour entrer", first: "Premier loyer", dep: "Caution, {n} mois", agr: "Agence, {n} mois", totr: "Total à la signature",
    visT: "Visiter", visP: "Le meilleur moment est quand le soleil est dans le salon.", visP0: "Ce salon n’a pas de soleil direct en cette saison : venez en fin de matinée, la lumière du ciel est la plus forte.", day: "Jour", at: "Heure", ask: "Demander la visite sur WhatsApp", sunny: "soleil",
    best: "Venez à {t}, le soleil est dans la pièce.", bestMe: "Photos à {t}, en ce moment de l’année.", bestNo: "Pas de soleil direct en ce moment de l’année. Photos à 12 h, avec la lumière du ciel.", ex: "Exemple",
    dirs: ["le nord", "le nord-est", "l’est", "le sud-est", "le sud", "le sud-ouest", "l’ouest", "le nord-ouest"], card: ["N", "E", "S", "O"],
    mVisit: "Bonjour, je voudrais visiter ce bien.", mOwner: { sell: "Bonjour, je veux vendre un bien.", let: "Bonjour, je veux louer un bien." }, mHello: "Bonjour, j’ai une question.", m: ["Bien", "Prix", "Jour", "Heure", "Type", "Surface", "Quartier", "Salon vers", "Photos à"] },
  en: { sunin: "The sun is in the living room.", nosun: "No direct sun at this hour.", off: "It is still behind the building.", night: "Night has come, the lamps are on.", dawn: "The sun is not up yet.",
    never: "No direct sun", from: "Sun from {a} to {b}", inSeason: { hiver: "in winter", printemps: "in spring", ete: "in summer" }, seasons: { hiver: "Winter", printemps: "Spring", ete: "Summer" },
    month: "a month", one: "1 home", many: "{n} homes", shade: "In the shade at your hours", with_: "{h} with you", bed: ["bedroom", "bedrooms"], see: "See this home", close: "Close", photos: "Photos", prev: "Previous photo", next: "Next photo",
    area: "Area", beds: "Bedrooms", baths: "Bathrooms", level: "Floor", year: "Built", syndic: "Building charges", none: "None", yes: "Included",
    sunT: "Sun in the living room", perday: "{h} a day", costT: "What you pay", price: "Price of the home", reg: "Registration duty, {p}%", land: "Land registry, {p}% + {f} MAD", ag: "Agency, {p}% + VAT", total: "Total before notary", notary: "The notary’s fee comes on top. There is no official scale, so we ask for the quote with you.",
    loanT: "With a mortgage", down: "Deposit", years: "Length", rate: "Rate", yr: "years", monthly: "a month, without insurance", rentT: "To move in", first: "First month", dep: "Security deposit, months: {n}", agr: "Agency, months: {n}", totr: "Total on signing",
    visT: "Visit", visP: "The best moment is when the sun is in the living room.", visP0: "This living room gets no direct sun in this season: come late in the morning, when the sky is brightest.", day: "Day", at: "Time", ask: "Ask for a visit on WhatsApp", sunny: "sun",
    best: "Come at {t}, the sun is in the room.", bestMe: "Photos at {t}, at this time of year.", bestNo: "No direct sun at this time of year. Photos at 12:00, by the light of the sky.", ex: "Example",
    dirs: ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"], card: ["N", "E", "S", "W"],
    mVisit: "Hello, I would like to visit this home.", mOwner: { sell: "Hello, I want to sell a home.", let: "Hello, I want to let a home." }, mHello: "Hello, I have a question.", m: ["Home", "Price", "Day", "Time", "Type", "Area", "Neighbourhood", "Living room faces", "Photos at"] }
};
