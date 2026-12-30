/* Everything the agency changes lives here. Homes, prices and address are examples. Prices in DH. */
window.AGENCE = {
  name: "Dawya",
  whatsapp: "",                        // digits only, e.g. "212600000000". Empty = demo, WhatsApp asks for a contact.
  sun: { lat: 33.57, lon: -7.6, utc: 0 }, // Casablanca. Morocco is on UTC+0 since 20 September 2026.
  buy: { registration: .04, land: .015, landFixed: 100, agency: .025, vat: .2 }, // notary: asked for each time, no official scale
  loan: { down: 30, years: 20, rate: 5 },  // starting values, the visitor changes them
  rent: { deposit: 2, agency: 1 },     // months of rent
  // facing: where the living room windows look, in degrees from north, clockwise (90 east, 180 south, 270 west)
  // low: how high, in degrees, the building opposite hides the sky
  homes: [
    { id: "racine", deal: "buy", price: 3450000, area: 164, beds: 2, baths: 2, facing: 180, low: 0, photos: 5, year: 2017, fees: 950,
      place: "Racine", type: ["Appartement", "Apartment"], floor: ["9e étage, ascenseur", "9th floor, lift"],
      text: ["Le salon et la salle à manger donnent plein sud, sans vis-à-vis. En hiver, le soleil traverse la pièce jusqu’au mur du fond.", "Living and dining room face due south with nothing opposite. In winter the sun crosses the room to the far wall."],
      rooms: [["Salon", "Côté repas", "Cuisine", "Chambre", "Salle de bain"], ["Living room", "Dining side", "Kitchen", "Bedroom", "Bathroom"]] },
    { id: "cil", deal: "rent", price: 9800, area: 92, beds: 1, baths: 1, facing: 120, low: 12, photos: 4, year: 2019, fees: 0,
      place: "CIL", type: ["Appartement meublé", "Furnished apartment"], floor: ["4e étage, ascenseur", "4th floor, lift"],
      text: ["Soleil au petit déjeuner et jusqu’au début de l’après-midi. Meublé, charges d’immeuble comprises dans le loyer.", "Sun from breakfast to early afternoon. Furnished, building charges included in the rent."],
      rooms: [["Salon", "Cuisine ouverte", "Chambre", "Salle d’eau"], ["Living room", "Open kitchen", "Bedroom", "Shower room"]] },
    { id: "bouskoura", deal: "buy", price: 6200000, area: 380, beds: 4, baths: 4, facing: 180, low: 4, photos: 3, year: 2020, fees: 1400,
      place: "Bouskoura", type: ["Villa avec piscine", "Villa with pool"], floor: ["2 niveaux, terrain de 520 m²", "2 storeys, 520 m² plot"],
      text: ["La terrasse, la piscine et le séjour regardent le sud. La pergola coupe le soleil haut de l’été et laisse entrer celui de l’hiver.", "Terrace, pool and living room look south. The pergola stops the high summer sun and lets the winter sun in."],
      rooms: [["Façade", "Terrasse", "Piscine"], ["Front", "Terrace", "Pool"]] },
    { id: "anfa", deal: "buy", price: 2980000, area: 128, beds: 2, baths: 2, facing: 250, low: 3, photos: 4, year: 2021, fees: 1100,
      place: "Anfa", type: ["Appartement", "Apartment"], floor: ["14e étage, ascenseur", "14th floor, lift"],
      text: ["Une grande baie vers l’ouest : la lumière arrive après midi et reste jusqu’au coucher. Cuisine ouverte avec îlot.", "A wide window to the west: light comes in after noon and stays until sunset. Open kitchen with an island."],
      rooms: [["Salon", "Cuisine", "Salle à manger", "Îlot"], ["Living room", "Kitchen", "Dining room", "Island"]] },
    { id: "maarif", deal: "rent", price: 7500, area: 72, beds: 1, baths: 1, facing: 90, low: 10, photos: 4, year: 2012, fees: 0,
      place: "Maârif", type: ["Loft meublé", "Furnished loft"], floor: ["6e étage, ascenseur", "6th floor, lift"],
      text: ["Fenêtres à l’est, briques et poutres. Le soleil est là au réveil, l’après-midi reste au frais.", "East windows, brick and beams. Sun when you wake up, a cool room in the afternoon."],
      rooms: [["Salon", "Cuisine", "Chambre", "Salle d’eau"], ["Living room", "Kitchen", "Bedroom", "Shower room"]] },
    { id: "patio", deal: "buy", price: 2400000, area: 210, beds: 3, baths: 3, facing: 165, low: 24, photos: 2, year: 1936, fees: 0,
      place: "Habous", type: ["Maison à patio", "Courtyard house"], floor: ["2 niveaux et terrasse", "2 storeys and roof terrace"],
      text: ["Les pièces s’ouvrent sur le patio et son bassin. Les murs cachent le soleil bas : il descend dans la cour en milieu de journée.", "Rooms open onto the courtyard and its pool. The walls hide the low sun: it reaches the yard in the middle of the day."],
      rooms: [["Patio", "Fontaine"], ["Courtyard", "Fountain"]] },
    { id: "oasis", deal: "buy", price: 1650000, area: 112, beds: 2, baths: 1, facing: 270, low: 14, photos: 4, year: 2014, fees: 600,
      place: "Oasis", type: ["Appartement", "Apartment"], floor: ["3e étage, ascenseur", "3rd floor, lift"],
      text: ["Salon à l’ouest, ensoleillé en rentrant du travail au printemps et en été. En hiver, l’immeuble d’en face le cache plus tôt.", "West-facing living room, sunny when you get home in spring and summer. In winter the building opposite hides it earlier."],
      rooms: [["Salon", "Cuisine", "Chambre", "Plan de travail"], ["Living room", "Kitchen", "Bedroom", "Worktop"]] },
    { id: "gauthier", deal: "rent", price: 11500, area: 98, beds: 2, baths: 1, facing: 160, low: 27, photos: 4, year: 2016, fees: 0,
      place: "Gauthier", type: ["Appartement", "Apartment"], floor: ["2e étage, ascenseur", "2nd floor, lift"],
      text: ["Rue étroite : en hiver, le soleil ne passe au-dessus de l’immeuble d’en face que quelques heures. Bonne isolation, pièces blanches.", "Narrow street: in winter the sun clears the building opposite for only a few hours. Good insulation, white rooms."],
      rooms: [["Salon", "Chambre", "Cuisine", "Salle de bain"], ["Living room", "Bedroom", "Kitchen", "Bathroom"]] },
    { id: "darbouazza", deal: "rent", price: 24000, area: 260, beds: 3, baths: 3, facing: 285, low: 2, photos: 4, year: 2018, fees: 0,
      place: "Dar Bouazza", type: ["Villa avec piscine", "Villa with pool"], floor: ["2 niveaux, jardin de 300 m²", "2 storeys, 300 m² garden"],
      text: ["Tournée vers la mer et le couchant. La piscine garde le soleil jusqu’au soir en été.", "Turned to the sea and the sunset. The pool keeps the sun until evening in summer."],
      rooms: [["Jardin et piscine", "Terrasse", "Escalier", "Entrée"], ["Garden and pool", "Terrace", "Staircase", "Entrance"]] }
  ]
};
