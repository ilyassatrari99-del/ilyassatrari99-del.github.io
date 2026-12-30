/* Everything the agency changes lives here. Prices in DH, all of them examples. Texts: [French, English]. */
window.TIZERG = {
  whatsapp: "",                 // digits only, e.g. "212600000000". Empty = demo, WhatsApp asks for a contact.
  euro: 10.8,                   // DH for one euro, only used for the small "about" figure
  people: { min: 1, max: 14, start: 2 },
  prices: {
    seat: 650,                  // shared minibus, per person per day
    car: 1900, carSeats: 6,     // private 4x4 with driver, per car per day
    board: 250,                 // meals and guide, per person per day
    room: 320                   // night in a guesthouse on the road, per person
  },
  camps: [
    { id: "simple", price: 350, n: ["Tente simple", "Simple tent"], d: ["Vrais lits, douches communes", "Real beds, shared showers"] },
    { id: "bain", price: 900, n: ["Tente avec salle de bain", "Tent with bathroom"], d: ["Eau chaude, terrasse face aux dunes", "Hot water, terrace facing the dunes"] }
  ],
  cars: [
    { id: "bus", n: ["Minibus partagé", "Shared minibus"], d: ["Avec d’autres voyageurs, départ à 7 h 30", "With other travellers, leaves at 7:30"] },
    { id: "4x4", n: ["4x4 privé", "Private 4x4"], d: ["Vous choisissez les arrêts et l’heure", "You choose the stops and the time"] }
  ],
  cities: { M: ["Marrakech", "Marrakech"], F: ["Fès", "Fes"] },
  /* Real road profile: [km from the city, altitude in m], rounded. The last point is Merzouga. */
  roads: {
    M: [[0,466],[45,700],[80,1400],[105,2260],[130,1800],[185,1300],[215,1160],[265,1420],[310,1580],[340,1400],[390,1150],[440,980],[500,800],[560,700]],
    F: [[0,410],[35,900],[70,1665],[120,1900],[155,2178],[205,1500],[245,1650],[285,1350],[340,1040],[405,800],[460,700]]
  },
  /* Stops shown while scrolling the road. */
  stops: [
    { km: 0, alt: 466 },
    { km: 105, alt: 2260, road: "N 9", ar: "تيزي ن تيشكا", n: "Tizi n’Tichka", t: ["Le point le plus haut de la route. On coupe le moteur, on boit un thé, on met une veste.", "The highest point of the road. Engine off, a glass of tea, a jacket on."] },
    { km: 185, alt: 1300, road: "N 9", ar: "آيت بن حدو", n: "Aït Ben Haddou", t: ["Un village fortifié en terre crue, classé par l’Unesco. On y monte à pied, tôt, avant les bus.", "A fortified village of raw earth, listed by Unesco. We walk up early, before the coaches."] },
    { km: 340, alt: 1400, road: "N 10", ar: "تودغى", n: "Gorges du Todra", en: "Todra gorge", t: ["De la roche des deux côtés et une rivière froide au milieu. On déjeune à l’ombre.", "Rock on both sides and a cold river in the middle. Lunch is in the shade."] },
    { km: 560, alt: 700, road: "N 13", ar: "مرزوكة", n: "Merzouga", t: ["La route s’arrête ici. La suite se fait à pied ou à dos de dromadaire.", "The road ends here. The rest is on foot or by camel."] }
  ],
  /* Pieces of a trip. o1 = city to Merzouga in one day, o2 in two, o3 in three. Way back: r1, r2. at = km where the night is. */
  legs: {
    M: {
      o2: [
        { at: 340, h: 6.5, img: "d-todra", n: ["Le col, le village, la gorge", "The pass, the village, the gorge"], d: ["Thé au Tizi n’Tichka, marche à Aït Ben Haddou. Nuit dans une auberge du Todra.", "Tea at Tizi n’Tichka, a walk in Aït Ben Haddou. Night in a Todra guesthouse."] },
        { at: 560, h: 4, camp: 1, img: "d-caravane", n: ["De la palmeraie aux dunes", "From palm groves to dunes"], d: ["Baignade froide au Todra, puis la plaine. Montée au camp pour le coucher du soleil.", "A cold dip in the Todra, then the plain. Up to the camp for sunset."] }
      ],
      o3: [
        { at: 185, h: 3.5, img: "d-col", n: ["Passer l’Atlas", "Over the Atlas"], d: ["Le col sans se presser. Nuit face à Aït Ben Haddou, quand les bus sont repartis.", "The pass, unhurried. Night facing Aït Ben Haddou, once the coaches have left."] },
        { at: 340, h: 3, img: "d-todra", n: ["Les kasbahs et la gorge", "The kasbahs and the gorge"], d: ["Le village à l’aube, Ouarzazate, la vallée du Dadès. Nuit au Todra.", "The village at dawn, Ouarzazate, the Dadès valley. Night in the Todra."] },
        { at: 560, h: 4, camp: 1, img: "d-caravane", n: ["Entrer dans les dunes", "Into the dunes"], d: ["Rissani et son marché, puis le sable. Montée au camp pour le coucher du soleil.", "Rissani and its market, then the sand. Up to the camp for sunset."] }
      ],
      r1: [{ at: 0, h: 9, img: "d-col", n: ["Le retour en une journée", "Back in one day"], d: ["Lever du soleil sur la dune, puis une longue route avec trois arrêts.", "Sunrise on the dune, then a long road with three stops."] }],
      r2: [
        { at: 200, h: 6, img: "d-kasbah", n: ["Lever tôt, kasbahs l’après-midi", "Early sunrise, kasbahs after lunch"], d: ["Lever du soleil sur la dune, retour par le Dadès. Nuit à Ouarzazate.", "Sunrise on the dune, back through the Dadès. Night in Ouarzazate."] },
        { at: 0, h: 3.5, img: "d-col", n: ["Le col dans l’autre sens", "The pass, the other way"], d: ["Départ après le petit déjeuner, arrivée en début d’après-midi.", "Leave after breakfast, arrive in the early afternoon."] }
      ]
    },
    F: {
      o1: [{ at: 460, h: 8, camp: 1, img: "d-cedres", n: ["Des arbres aux dunes", "From trees to dunes"], d: ["Ifrane, le col du Zad, la vallée du Ziz. Arrivée au camp à la tombée du jour.", "Ifrane, the Zad pass, the Ziz valley. At the camp by nightfall."] }],
      o2: [
        { at: 205, h: 3.5, img: "d-cedres", n: ["Le Moyen Atlas", "The Middle Atlas"], d: ["Les arbres d’Ifrane, le col du Zad à 2 178 m. Nuit à Midelt, au frais.", "The trees of Ifrane, the Zad pass at 2,178 m. A cool night in Midelt."] },
        { at: 460, h: 4.5, camp: 1, img: "d-caravane", n: ["La vallée du Ziz jusqu’au sable", "Down the Ziz to the sand"], d: ["Des kilomètres de palmiers, Erfoud, puis la montée au camp.", "Kilometres of palm trees, Erfoud, then up to the camp."] }
      ],
      r1: [{ at: 0, h: 8, img: "d-cedres", n: ["Le retour en une journée", "Back in one day"], d: ["Lever du soleil sur la dune, puis la route du Ziz et du Moyen Atlas.", "Sunrise on the dune, then the Ziz road and the Middle Atlas."] }],
      r2: [
        { at: 205, h: 4.5, img: "d-dune", n: ["Remonter le Ziz", "Back up the Ziz"], d: ["Lever du soleil sur la dune, déjeuner dans la palmeraie. Nuit à Midelt.", "Sunrise on the dune, lunch in the palm grove. Night in Midelt."] },
        { at: 0, h: 3.5, img: "d-cedres", n: ["Le Moyen Atlas", "The Middle Atlas"], d: ["Marche sous les arbres, arrivée à Fès dans l’après-midi.", "A walk under the trees, in Fes by the afternoon."] }
      ]
    }
  },
  sand: { h: 0, camp: 1, img: "d-camp", n: ["Un jour sans voiture", "A day without the car"], d: ["Marche dans les dunes le matin, sieste, luge sur le sable. Deuxième nuit au camp.", "Walk the dunes in the morning, nap, slide down the sand. Another night at camp."] },
  /* What each length is made of, by starting city. */
  plans: { 3: { M: ["o2", "r1"], F: ["o1", "sand", "r1"] }, 4: { M: ["o2", "r2"], F: ["o2", "r2"] }, 5: { M: ["o2", "sand", "r2"], F: ["o2", "sand", "r2"] }, 6: { M: ["o3", "sand", "r2"], F: ["o2", "sand", "sand", "r2"] } },
  /* Average afternoon temperature in Merzouga, 1991-2020 (weather-and-climate.com). */
  months: { max: [19, 21, 26, 30, 34, 39, 43, 42, 37, 30, 24, 20], fr: ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"], en: ["January","February","March","April","May","June","July","August","September","October","November","December"],
    short: [["jan","fév","mars","avr","mai","juin","juil","août","sept","oct","nov","déc"], ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]], start: 9 }
};
