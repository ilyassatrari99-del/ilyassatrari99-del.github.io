/* Everything the owner may want to change lives in this file.
   Text values are written in four languages: [French, English, Spanish, Arabic]. */
const CONFIG = {
  brand: "HelloRabat",
  brandLines: ["Hello", "Rabat"],  // How the name is hung on the wall
  city: ["Rabat", "Rabat", "Rabat", "الرباط"],
  address: ["Hassan, Rabat", "Hassan, Rabat", "Hassan, Rabat", "حسان، الرباط"],
  whatsapp: "",            // International number, digits only. Example: "212600000000"
  currency: ["DH", "MAD", "MAD", "درهم"],
  cleaningFee: 200,        // Once per stay
  weekDiscount: 0.10,      // From 7 nights
  monthDiscount: 0.35,     // From 28 nights
  minNights: 2,
  maxMonths: 12,
  demo: true,              // Shows the "proposal" notes. Set to false for the real site.

  /* window: position on the building. 0-2 top row, 3-5 lower row, right to left.
     busy: sample bookings as [days from today, nights]. Remove them for the real site.
     plan: rooms drawn on a 100 x 64 grid as [room, x, y, width, height]. */
  apartments: [
    { id: "naanaa", window: 2, district: ["Médina", "Medina", "Medina", "المدينة العتيقة"], map: "Medina, Rabat", price: 850, guests: 3, beds: 1, size: 78, focus: "72% 50%",
      name: ["Naânaâ", "Naânaâ", "Naânaâ", "نعناع"],
      meaning: ["menthe", "mint", "menta", ""],
      text: ["Une cuisine bleu canard, un îlot en bois et un salon ouvert sous un haut plafond. C’est l’appartement de ceux qui cuisinent en vacances.",
        "A teal kitchen, a wooden island and an open living room under a high ceiling. This is the one for people who cook on holiday.",
        "Cocina azul verdosa, isla de madera y salón abierto con techo alto. Es el piso de quienes cocinan en vacaciones.",
        "مطبخ أزرق مخضر، طاولة خشبية كبيرة وصالون مفتوح بسقف عال. شقة لمن يحب الطبخ في العطلة."],
      rooms: ["living", "kitchen", "bedroom", "dressing"], busy: [[4, 5], [16, 3], [41, 6]],
      plan: [["living", 0, 0, 44, 40], ["kitchen", 44, 0, 32, 40], ["bathroom", 76, 0, 24, 26], ["hall", 0, 40, 56, 24], ["dressing", 76, 26, 24, 38], ["bedroom", 56, 40, 20, 24]] },
    { id: "louz", window: 1, district: ["Les Orangers", "Les Orangers", "Les Orangers", "الليمون"], map: "Les Orangers, Rabat", price: 1100, guests: 5, beds: 2, size: 104, focus: "18% 50%",
      name: ["Louz", "Louz", "Louz", "لوز"],
      meaning: ["amande", "almond", "almendra", ""],
      text: ["Deux chambres, un grand canapé couleur amande et une table pour six. Les enfants ont leurs deux lits, les parents ont leur porte.",
        "Two bedrooms, a long almond sofa and a table for six. The children get two beds, the parents get a door that closes.",
        "Dos dormitorios, un gran sofá color almendra y mesa para seis. Los niños tienen sus dos camas y los padres, su puerta.",
        "غرفتا نوم، أريكة كبيرة بلون اللوز وطاولة لستة أشخاص. سريران للأطفال وغرفة مستقلة للوالدين."],
      rooms: ["living", "dining", "kitchen", "bedroom", "twin"], busy: [[1, 4], [24, 4], [52, 7]],
      plan: [["living", 0, 0, 38, 38], ["dining", 38, 0, 26, 38], ["kitchen", 64, 0, 36, 26], ["bathroom", 64, 26, 36, 12], ["bedroom", 0, 38, 36, 26], ["hall", 36, 38, 28, 26], ["twin", 64, 38, 36, 26]] },
    { id: "romane", window: 0, district: ["Souissi", "Souissi", "Souissi", "السويسي"], map: "Souissi, Rabat", price: 1500, guests: 4, beds: 2, size: 126, focus: "62% 50%",
      name: ["Rommane", "Rommane", "Rommane", "رمان"],
      meaning: ["grenade", "pomegranate", "granada", ""],
      text: ["Le plus grand de tous. Parquet, tapis grenat, cuisine avec îlot et une salle de bain en marbre blanc.",
        "The largest of them all. Wooden floors, a garnet rug, a kitchen island and a white marble bathroom.",
        "El más grande de todos. Parqué, alfombra granate, cocina con isla y baño de mármol blanco.",
        "أكبر شققنا. أرضية خشبية، زربية بلون الرمان، مطبخ بطاولة وسطى وحمام من الرخام الأبيض."],
      rooms: ["living", "dining", "kitchen", "bedroom", "twin", "bath"], busy: [[9, 6], [33, 5]],
      plan: [["living", 0, 0, 42, 36], ["dining", 42, 0, 24, 36], ["kitchen", 66, 0, 34, 36], ["bedroom", 0, 36, 32, 28], ["hall", 32, 36, 18, 28], ["bath", 50, 36, 20, 28], ["twin", 70, 36, 30, 28]] },
    { id: "yasmine", window: 5, district: ["Océan", "Océan", "Océan", "المحيط"], map: "L'Océan, Rabat", price: 600, guests: 2, beds: 1, size: 52, focus: "22% 50%",
      name: ["Yasmine", "Yasmine", "Yasmine", "ياسمين"],
      meaning: ["jasmin", "jasmine", "jazmín", ""],
      text: ["Tout blanc, du mur de briques au carrelage. La table est contre la fenêtre et le soleil arrive avec le petit déjeuner.",
        "White all over, from the brick wall to the floor. The table sits by the window and the sun arrives with breakfast.",
        "Todo blanco, de la pared de ladrillo al suelo. La mesa está junto a la ventana y el sol llega con el desayuno.",
        "بيضاء بالكامل، من جدار الآجر إلى الأرضية. الطاولة قرب النافذة والشمس تصل مع الفطور."],
      rooms: ["living", "dining", "kitchen", "bedroom"], busy: [[2, 3], [61, 3]],
      plan: [["living", 0, 0, 36, 36], ["dining", 36, 0, 28, 36], ["kitchen", 64, 0, 36, 36], ["bedroom", 0, 36, 46, 28], ["hall", 46, 36, 26, 28], ["bathroom", 72, 36, 28, 28]] },
    { id: "secret", photos: "smaoui", window: 4, district: ["Hassan", "Hassan", "Hassan", "حسان"], map: "Avenue Allal Ben Abdellah, Rabat", price: 480, guests: 2, beds: 0, size: 34, focus: "42% 50%",
      name: ["Le Secret", "Le Secret", "Le Secret", "Le Secret"],
      meaning: ["", "", "", ""],
      text: ["Un studio en plein centre où le canapé devient un vrai lit. Petite table, cuisine complète, douche italienne : rien ne manque, rien ne dépasse.",
        "A studio right in the centre where the sofa turns into a proper bed. Small table, full kitchen, walk-in shower: nothing missing, nothing in the way.",
        "Un estudio en pleno centro donde el sofá se convierte en cama de verdad. Mesita, cocina completa y ducha: no falta nada.",
        "استوديو في قلب المدينة، أريكته تتحول إلى سرير حقيقي. طاولة صغيرة، مطبخ كامل ودوش: لا ينقصه شيء."],
      rooms: ["living", "bedroom", "kitchen", "bath"], busy: [[0, 2], [7, 4], [58, 2]],
      plan: [["living", 0, 0, 44, 40], ["bedroom", 44, 0, 30, 40], ["bath", 74, 0, 26, 40], ["kitchen", 0, 40, 62, 24], ["hall", 62, 40, 38, 24]] },
    { id: "zitoun", window: 3, district: ["Agdal", "Agdal", "Agdal", "أكدال"], map: "Agdal, Rabat", price: 650, guests: 4, beds: 1, size: 58, focus: "78% 50%",
      name: ["Zitoun", "Zitoun", "Zitoun", "زيتون"],
      meaning: ["olive", "olive", "aceituna", ""],
      text: ["Une chambre vert olive, un salon avec canapé-lit et un bureau face à la fenêtre. Pratique pour travailler le matin et sortir l’après-midi.",
        "An olive green bedroom, a living room with a sofa bed and a desk facing the window. Good for working in the morning and going out after lunch.",
        "Dormitorio verde oliva, salón con sofá cama y escritorio frente a la ventana. Para trabajar por la mañana y salir por la tarde.",
        "غرفة نوم بلون الزيتون، صالون بأريكة تتحول إلى سرير ومكتب مقابل النافذة. للعمل صباحا والخروج بعد الظهر."],
      rooms: ["living", "bedroom", "kitchen", "desk"], busy: [[6, 3], [55, 4]],
      plan: [["living", 0, 0, 40, 38], ["desk", 40, 0, 22, 38], ["bedroom", 62, 0, 38, 38], ["kitchen", 0, 38, 36, 26], ["hall", 36, 38, 30, 26], ["bathroom", 66, 38, 34, 26]] }
  ],

  /* minutes on foot from Hassan, estimates to check on site */
  places: [
    { photo: "tram", min: 4, name: ["Le tramway", "The tram", "El tranvía", "الترامواي"], text: ["Rabat d’un côté, Salé de l’autre côté du fleuve.", "Rabat on one side, Salé across the river.", "Rabat a un lado, Salé al otro lado del río.", "الرباط من جهة، وسلا في الضفة الأخرى."] },
    { photo: "medina", min: 8, name: ["La médina", "The medina", "La medina", "المدينة العتيقة"], text: ["Tapis, cuir et bois travaillé derrière des murs blancs.", "Rugs, leather and carved wood behind white walls.", "Alfombras, cuero y madera tallada tras muros blancos.", "زرابي وجلد وخشب منقوش خلف الجدران البيضاء."] },
    { photo: "tour", min: 20, name: ["Tour Hassan", "Hassan Tower", "Torre Hassan", "صومعة حسان"], text: ["Le minaret inachevé et sa forêt de colonnes.", "The unfinished minaret and its forest of columns.", "El alminar inacabado y su bosque de columnas.", "المئذنة غير المكتملة وصفوف أعمدتها."] },
    { photo: "mausolee", min: 21, name: ["Mausolée Mohammed V", "Mausoleum of Mohammed V", "Mausoleo de Mohammed V", "ضريح محمد الخامس"], text: ["Marbre blanc et toit de tuiles vertes, juste en face.", "White marble and a green tiled roof, just across.", "Mármol blanco y tejado verde, justo enfrente.", "رخام أبيض وسقف من القرميد الأخضر، في الجهة المقابلة."] },
    { photo: "oudayas", min: 22, name: ["Kasbah des Oudayas", "Kasbah of the Udayas", "Kasba de los Udayas", "قصبة الأوداية"], text: ["Des ruelles blanches et bleues au-dessus de l’océan.", "White and blue lanes above the ocean.", "Callejuelas blancas y azules sobre el océano.", "أزقة بيضاء وزرقاء تطل على المحيط."] },
    { photo: "plage", min: 28, name: ["Plage de Rabat", "Rabat beach", "Playa de Rabat", "شاطئ الرباط"], text: ["Sous les murailles. On y surfe toute l’année.", "Below the old walls. People surf here all year.", "Bajo las murallas. Se surfea todo el año.", "تحت الأسوار، وركوب الأمواج طوال السنة."] }
  ]
};

/* Position of each window on the building photo, in percent. Made together with images/facade.webp. */
const WINDOWS = [
  { frame: [77.497, 5.073, 8.097, 27.036], glass: [79.234, 7.744, 5.01, 23.531] },
  { frame: [59.514, 5.073, 8.097, 27.036], glass: [61.336, 8.144, 4.993, 23.131] },
  { frame: [40.705, 5.073, 8.097, 27.036], glass: [42.594, 7.844, 4.993, 23.331] },
  { frame: [77.497, 50.134, 8.097, 32.877], glass: [78.93, 52.937, 5.348, 28.571] },
  { frame: [59.514, 50.134, 8.097, 32.877], glass: [61.032, 52.804, 5.28, 28.538] },
  { frame: [40.621, 50.134, 8.097, 32.877], glass: [42.173, 52.67, 5.246, 28.672] }
];
