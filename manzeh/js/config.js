/* Everything a real developer changes: homes, prices, photos, words, WhatsApp number. */
window.MANZEH = {
  whatsapp: '',            // international format without +, e.g. '212600000000'. Empty = demo mode, nothing is sent.
  /* The building photo is 1950 units wide. Each home: floor, its openings on the photo, its rooms. */
  photo: { w: 1950, h: 1283.33 },
  floors: {
    5: { top: 43, bottom: 378 }, 4: { top: 378, bottom: 576 }, 3: { top: 576, bottom: 770 }, 2: { top: 770, bottom: 963 }, 1: { top: 963, bottom: 1160 }
  },
  homes: [
    { id: '5A', floor: 5, beds: 2, area: 168, out: 34, price: 4850000, x: [60, 1000], bays: [[115, 64, 319.5, 353, 22], [388, 63, 591, 353, 22], [767, 63, 970.5, 353, 22]], rooms: [['l1', 'living'], ['x1', 'bed'], ['l3', 'fire']] },
    { id: '5B', floor: 5, beds: 2, area: 124, out: 26, price: 3600000, x: [1160, 1740], bays: [[1194.5, 59, 1397, 352, 21], [1492.6, 58, 1697.5, 352, 21]], rooms: [['m1', 'dining'], ['m2', 'bed'], ['m3', 'bath']] },
    { id: '4A', floor: 4, beds: 2, area: 104, out: 11, price: 2350000, x: [176, 711], bays: [[181, 380, 341, 554], [353, 380, 706, 554]], rooms: [['a2', 'bed'], ['a1', 'living'], ['a3', 'kitchen']], start: 1 },
    { id: '4B', floor: 4, beds: 2, area: 96, out: 10, price: 2180000, x: [711, 1155], bays: [[717, 380, 949, 554], [960, 380, 1150, 554]], rooms: [['b1', 'living'], ['b2', 'bed'], ['b3', 'bath']] },
    { id: '4C', floor: 4, beds: 3, area: 118, out: 12, price: 2690000, x: [1155, 1587], bays: [[1161, 380, 1392, 554], [1404, 380, 1582, 554]], rooms: [['c1', 'living'], ['c2', 'bed'], ['c3', 'bath']] },
    { id: '3A', floor: 3, beds: 1, area: 92, out: 11, price: 2050000, x: [180, 715], bays: [[185, 577, 343, 752], [357, 577, 710, 752]], rooms: [['s3', 'kitchen'], ['s1', 'living'], ['s2', 'bed']], start: 1 },
    { id: '3C', floor: 3, beds: 3, area: 112, out: 12, price: 2420000, x: [1156, 1588], bays: [[1162, 577, 1395, 752], [1405, 577, 1582.5, 752]], rooms: [['k1', 'living'], ['k3', 'kitchen'], ['k4', 'bath'], ['x2', 'bed']] },
    { id: '2B', floor: 2, beds: 2, area: 98, out: 10, price: 1980000, x: [716, 1159], bays: [[721, 771, 952, 947.5], [963, 771, 1154, 947.5]], rooms: [['d1', 'living'], ['d2', 'bed'], ['d3', 'dining']] },
    { id: '1B', floor: 1, beds: 1, area: 88, out: 10, price: 1690000, x: [717, 1161], bays: [[722.5, 964, 955, 1139], [966, 964, 1156, 1139]], rooms: [['g1', 'dining'], ['g2', 'bed'], ['g3', 'kitchen']] }
  ],
  roof: { rooms: [['p2', 'pool'], ['p3', 'pergola']] },
  sold: 9,
  ratio: { a3: 1.474, b2: 1.385, b3: 1.364, s1: 1.333 },   // width / height of the room photos, 1.499 when not listed
  text: {
    fr: {
      title: 'Manzeh, 18 appartements face à la mer à Tanger | Exemple de site par ilyas codes',
      desc: 'Choisissez une fenêtre allumée, ouvrez l’étage et entrez dans l’appartement. Surfaces, prix et demande de visite sur WhatsApp. Exemple de site par ilyas codes.',
      other: 'English', h1: 'Les fenêtres allumées sont à vendre.', lead: 'Choisissez une fenêtre pour ouvrir l’étage, puis entrez.', place: 'Résidence Manzeh, Malabata, Tanger',
      beds: 'Chambres', any: 'Toutes', budget: 'Budget', upto: 'jusqu’à', lit: n => n > 1 ? `${n} appartements allumés` : n ? '1 appartement allumé' : 'Aucun appartement à ce prix. Montez le budget.',
      floor: n => n === 1 ? '1er étage' : n + 'e étage', roof: 'Toit', floors: 'Étages', time: 'Heure', day: 'Jour', night: 'Nuit',
      back: 'Fermer l’étage', out: 'Sortir', enter: 'Entrer', pick: 'Choisissez une pièce pour y entrer.', sold: 'Vendu', soldmsg: 'Cet appartement est vendu. Les fenêtres allumées sont à vendre.', nofit: 'À vendre, mais hors de vos critères. Changez le budget ou les chambres.', prev: 'Pièce précédente', next: 'Pièce suivante',
      bedn: n => n > 1 ? n + ' chambres' : '1 chambre', terrace: n => `${n} m² de balcon`, visit: 'Visiter', visitx: id => `Visiter le ${id}`, roofh: 'Le toit', roofp: 'Piscine et pergola, réservées aux habitants.',
      rooms: { living: 'Salon', bed: 'Chambre', fire: 'Coin cheminée', dining: 'Salle à manger', bath: 'Salle de bain', kitchen: 'Cuisine', pool: 'Piscine', pergola: 'Pergola' },
      listh: 'Tous les appartements à vendre', lc: ['Appartement', 'Étage', 'Chambres', 'Surface', 'Balcon', 'Prix', ''], see: 'Entrer',
      payh: 'Payer en quatre fois', pays: [['5 %', 'à la réservation'], ['15 %', 'au contrat préliminaire, chez le notaire'], ['60 %', 'pendant les travaux, étape par étape'], ['20 %', 'à la remise des clés']], payn: 'Exemple d’échéancier. Un vrai promoteur met ici le sien.',
      foot: 'Manzeh est une résidence inventée. Ce site est un exemple fait par ilyas codes. Les photos sont de vraies photos (Pexels), prises dans des lieux différents.', home: 'Voir nos autres sites',
      dh: 'Visiter l’appartement', dn: 'Votre nom', dd: 'Jour', dt: 'Heure', dw: 'Quel appartement ?', send: 'Envoyer sur WhatsApp', close: 'Fermer', need: 'Écrivez votre nom pour que l’on sache qui vient.', needd: 'Choisissez un jour à partir de demain.',
      demo: 'Exemple de site : rien n’est envoyé. Voici le message que le promoteur recevrait :', msg: (n, id, d, t) => `Bonjour, je suis ${n}. Je voudrais visiter l’appartement ${id} de la résidence Manzeh le ${d} à ${t}.`, cur: 'DH', load: 'La résidence arrive…', nogl: 'Votre navigateur ne peut pas afficher la résidence en relief. Tous les appartements sont dans la liste ci-dessous.'
    },
    en: {
      title: 'Manzeh, 18 homes facing the sea in Tangier | Example site by ilyas codes',
      desc: 'Pick a lit window, open the floor and step inside the home. Areas, prices and visit requests on WhatsApp. Example site by ilyas codes.',
      other: 'Français', h1: 'Lights on means for sale.', lead: 'Pick a lit window to open its floor, then step inside.', place: 'Manzeh Residence, Malabata, Tangier',
      beds: 'Bedrooms', any: 'Any', budget: 'Budget', upto: 'up to', lit: n => n > 1 ? `${n} homes lit` : n ? '1 home lit' : 'No home at this price. Raise the budget.',
      floor: n => 'Floor ' + n, roof: 'Roof', floors: 'Floors', time: 'Time', day: 'Day', night: 'Night',
      back: 'Close the floor', out: 'Step out', enter: 'Step inside', pick: 'Pick a room to step inside.', sold: 'Sold', soldmsg: 'This home is sold. Lit windows are for sale.', nofit: 'For sale, but outside your choices. Change the budget or bedrooms.', prev: 'Previous room', next: 'Next room',
      bedn: n => n > 1 ? n + ' bedrooms' : '1 bedroom', terrace: n => `${n} m² balcony`, visit: 'Visit', visitx: id => `Visit ${id}`, roofh: 'The roof', roofp: 'Pool and pergola, for residents only.',
      rooms: { living: 'Living room', bed: 'Bedroom', fire: 'Fireplace side', dining: 'Dining room', bath: 'Bathroom', kitchen: 'Kitchen', pool: 'Pool', pergola: 'Pergola' },
      listh: 'Every home for sale', lc: ['Home', 'Floor', 'Bedrooms', 'Area', 'Balcony', 'Price', ''], see: 'Step inside',
      payh: 'Pay in four steps', pays: [['5%', 'to reserve'], ['15%', 'at the preliminary contract, with the notary'], ['60%', 'during the works, stage by stage'], ['20%', 'when you get the keys']], payn: 'Example schedule. A real developer puts their own here.',
      foot: 'Manzeh is an invented residence. This site is an example made by ilyas codes. The photos are real photographs (Pexels), taken in different places.', home: 'See our other sites',
      dh: 'Visit the home', dn: 'Your name', dd: 'Day', dt: 'Time', dw: 'Which home?', send: 'Send on WhatsApp', close: 'Close', need: 'Write your name so we know who is coming.', needd: 'Choose a day from tomorrow on.',
      demo: 'Example site: nothing is sent. This is the message the developer would receive:', msg: (n, id, d, t) => `Hello, I am ${n}. I would like to visit home ${id} at Manzeh Residence on ${d} at ${t}.`, cur: 'MAD', load: 'The building is arriving…', nogl: 'Your browser cannot show the building in depth. Every home is in the list below.'
    }
  }
};
