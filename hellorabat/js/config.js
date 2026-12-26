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
    { id: "naanaa", sleeps: ["1 lit double, 1 canapé-lit", "1 double bed, 1 sofa bed", "1 cama doble, 1 sofá cama", "سرير مزدوج وأريكة سرير"], window: 2, district: ["Médina", "Medina", "Medina", "المدينة العتيقة"], map: "Medina, Rabat", price: 850, guests: 3, beds: 1, size: 78, focus: "72% 50%",
      name: ["Naânaâ", "Naânaâ", "Naânaâ", "نعناع"],
      meaning: ["menthe", "mint", "menta", ""],
      text: ["Une cuisine bleu canard, un îlot en bois et un salon ouvert sous un haut plafond. C’est l’appartement de ceux qui cuisinent en vacances.",
        "A teal kitchen, a wooden island and an open living room under a high ceiling. This is the one for people who cook on holiday.",
        "Cocina azul verdosa, isla de madera y salón abierto con techo alto. Es el piso de quienes cocinan en vacaciones.",
        "مطبخ أزرق مخضر، طاولة خشبية كبيرة وصالون مفتوح بسقف عال. شقة لمن يحب الطبخ في العطلة."],
      rooms: ["living", "kitchen", "bedroom", "dressing"], busy: [[4, 5], [16, 3], [41, 6]],
      plan: [["living", 0, 0, 44, 40], ["kitchen", 44, 0, 32, 40], ["bathroom", 76, 0, 24, 26], ["hall", 0, 40, 56, 24], ["dressing", 76, 26, 24, 38], ["bedroom", 56, 40, 20, 24]] },
    { id: "louz", sleeps: ["1 lit double, 2 lits simples, 1 canapé-lit", "1 double bed, 2 single beds, 1 sofa bed", "1 cama doble, 2 camas individuales, 1 sofá cama", "سرير مزدوج وسريران فرديان وأريكة سرير"], window: 1, district: ["Les Orangers", "Les Orangers", "Les Orangers", "الليمون"], map: "Les Orangers, Rabat", price: 1100, guests: 5, beds: 2, size: 104, focus: "18% 50%",
      name: ["Louz", "Louz", "Louz", "لوز"],
      meaning: ["amande", "almond", "almendra", ""],
      text: ["Deux chambres, un grand canapé couleur amande et une table pour six. Les enfants ont leurs deux lits, les parents ont leur porte.",
        "Two bedrooms, a long almond sofa and a table for six. The children get two beds, the parents get a door that closes.",
        "Dos dormitorios, un gran sofá color almendra y mesa para seis. Los niños tienen sus dos camas y los padres, su puerta.",
        "غرفتا نوم، أريكة كبيرة بلون اللوز وطاولة لستة أشخاص. سريران للأطفال وغرفة مستقلة للوالدين."],
      rooms: ["living", "dining", "kitchen", "bedroom", "twin"], busy: [[1, 4], [24, 4], [52, 7]],
      plan: [["living", 0, 0, 38, 38], ["dining", 38, 0, 26, 38], ["kitchen", 64, 0, 36, 26], ["bathroom", 64, 26, 36, 12], ["bedroom", 0, 38, 36, 26], ["hall", 36, 38, 28, 26], ["twin", 64, 38, 36, 26]] },
    { id: "romane", sleeps: ["2 lits doubles", "2 double beds", "2 camas dobles", "سريران مزدوجان"], window: 0, district: ["Souissi", "Souissi", "Souissi", "السويسي"], map: "Souissi, Rabat", price: 1500, guests: 4, beds: 2, size: 126, focus: "62% 50%",
      name: ["Rommane", "Rommane", "Rommane", "رمان"],
      meaning: ["grenade", "pomegranate", "granada", ""],
      text: ["Le plus grand de tous. Parquet, tapis grenat, cuisine avec îlot et une salle de bain en marbre blanc.",
        "The largest of them all. Wooden floors, a garnet rug, a kitchen island and a white marble bathroom.",
        "El más grande de todos. Parqué, alfombra granate, cocina con isla y baño de mármol blanco.",
        "أكبر شققنا. أرضية خشبية، زربية بلون الرمان، مطبخ بطاولة وسطى وحمام من الرخام الأبيض."],
      rooms: ["living", "dining", "kitchen", "bedroom", "twin", "bath"], busy: [[9, 6], [33, 5]],
      plan: [["living", 0, 0, 42, 36], ["dining", 42, 0, 24, 36], ["kitchen", 66, 0, 34, 36], ["bedroom", 0, 36, 32, 28], ["hall", 32, 36, 18, 28], ["bath", 50, 36, 20, 28], ["twin", 70, 36, 30, 28]] },
    { id: "yasmine", sleeps: ["1 lit double", "1 double bed", "1 cama doble", "سرير مزدوج"], window: 5, district: ["Océan", "Océan", "Océan", "المحيط"], map: "L'Océan, Rabat", price: 600, guests: 2, beds: 1, size: 52, focus: "22% 50%",
      name: ["Yasmine", "Yasmine", "Yasmine", "ياسمين"],
      meaning: ["jasmin", "jasmine", "jazmín", ""],
      text: ["Tout blanc, du mur de briques au carrelage. La table est contre la fenêtre et le soleil arrive avec le petit déjeuner.",
        "White all over, from the brick wall to the floor. The table sits by the window and the sun arrives with breakfast.",
        "Todo blanco, de la pared de ladrillo al suelo. La mesa está junto a la ventana y el sol llega con el desayuno.",
        "بيضاء بالكامل، من جدار الآجر إلى الأرضية. الطاولة قرب النافذة والشمس تصل مع الفطور."],
      rooms: ["living", "dining", "kitchen", "bedroom"], busy: [[2, 3], [61, 3]],
      plan: [["living", 0, 0, 36, 36], ["dining", 36, 0, 28, 36], ["kitchen", 64, 0, 36, 36], ["bedroom", 0, 36, 46, 28], ["hall", 46, 36, 26, 28], ["bathroom", 72, 36, 28, 28]] },
    /* real: the client's own photos. gallery: every photo of the visit, night = same spot with the coloured lamps.
       size: 0 hides the surface until the client gives it. */
    { id: "secret", real: true, cover: "room", window: 4, district: ["Hassan", "Hassan", "Hassan", "حسان"], map: "Avenue Allal Ben Abdellah, Rabat", price: 480, guests: 2, beds: 0, size: 0, focus: "50% 60%",
      name: ["Le Secret", "Le Secret", "Le Secret", "Le Secret"],
      meaning: ["", "", "", ""],
      text: ["Un mur rouge, un grand lit en bois, deux canapés et une cible pour jouer aux fléchettes. Le soir, la pièce passe au rouge et au bleu : essayez l’interrupteur.",
        "A red wall, a big wooden bed, two sofas and a dartboard. In the evening the room turns red and blue: try the light switch.",
        "Una pared roja, una gran cama de madera, dos sofás y una diana de dardos. Por la noche la sala se vuelve roja y azul: pruebe el interruptor.",
        "جدار أحمر، سرير خشبي كبير، أريكتان ولوحة سهام. في المساء تضاء الغرفة بالأحمر والأزرق: جرب مفتاح الإنارة."],
      /* Facts below come from the client's own Airbnb page and from the address and map link the client sent. */
      sleeps: ["1 lit double, 1 canapé-lit", "1 double bed, 1 sofa bed", "1 cama doble, 1 sofá cama", "سرير مزدوج وأريكة سرير"],
      floor: ["5e étage avec ascenseur", "5th floor with lift", "5.ª planta con ascensor", "الطابق الخامس مع مصعد"],
      address: ["Avenue Allal Ben Abdellah, Rabat", "Avenue Allal Ben Abdellah, Rabat", "Avenue Allal Ben Abdellah, Rabat", "شارع علال بن عبد الله، الرباط"],
      pin: "34.021101,-6.836189", // Exact point of the map link below
      mapLink: "https://maps.app.goo.gl/xFrqrqFNibo9G5zT6",
      airbnb: "https://www.airbnb.com/rooms/1373964921296893263",
      rules: [["Deux personnes au maximum", "Arrivée autonome avec un code", "Stationnement gratuit dans la rue", "Non fumeur, sans fête", "Pas d’animaux", "Calme de 22 h à 7 h"],
        ["Two people at most", "Let yourself in with a code", "Free street parking", "No smoking, no parties", "No pets", "Quiet from 10 pm to 7 am"],
        ["Dos personas como máximo", "Entrada autónoma con código", "Aparcamiento gratuito en la calle", "Sin humo ni fiestas", "Sin animales", "Silencio de 22 h a 7 h"],
        ["شخصان كحد أقصى", "دخول مستقل برمز سري", "ركن مجاني في الشارع", "ممنوع التدخين والحفلات", "ممنوع اصطحاب الحيوانات", "الهدوء من 22:00 إلى 7:00"]],
      included: [["Wifi haut débit", "Climatisation", "Smart TV de 40 pouces", "Bureau et fauteuil", "Plaque de cuisson et micro-ondes", "Cafetière et bouilloire", "Lave-linge séchant", "Draps et serviettes", "Sèche-cheveux", "Jeu de fléchettes"],
        ["Fast wifi", "Air conditioning", "40-inch smart TV", "Desk and office chair", "Hob and microwave", "Coffee maker and kettle", "Washer and dryer", "Sheets and towels", "Hairdryer", "Dartboard"],
        ["Wifi rápido", "Aire acondicionado", "Smart TV de 40 pulgadas", "Escritorio y silla", "Placa de cocina y microondas", "Cafetera y hervidor", "Lavadora y secadora", "Sábanas y toallas", "Secador de pelo", "Diana de dardos"],
        ["واي فاي سريع", "مكيف هواء", "تلفاز ذكي 40 بوصة", "مكتب وكرسي", "موقد وميكروويف", "آلة قهوة وغلاية", "آلة غسيل وتجفيف", "أغطية ومناشف", "مجفف شعر", "لعبة السهام"]],
      gallery: [
        { room: "living", photo: "room", wide: true, night: "room-night", label: ["Toute la pièce", "The whole room", "Toda la sala", "الغرفة كاملة"] },
        { room: "living", photo: "living", night: "living-night", label: ["Le salon", "The sofas", "El salón", "الصالون"] },
        { room: "sleep", photo: "sleep", label: ["Le grand lit", "The big bed", "La cama grande", "السرير الكبير"] },
        { room: "desk", photo: "desk", label: ["Le bureau et les fléchettes", "The desk and the dartboard", "El escritorio y los dardos", "المكتب ولوحة السهام"] },
        { room: "kitchen", photo: "kitchen", label: ["La cuisine", "The kitchen", "La cocina", "المطبخ"] },
        { room: "kitchen", photo: "coffee", label: ["Le coin café", "The coffee corner", "El rincón del café", "ركن القهوة"] },
        { room: "kitchen", photo: "cupboard", label: ["La vaisselle", "The tableware", "La vajilla", "الأواني"] },
        { room: "kitchen", photo: "washer", label: ["Le lave-linge", "The washing machine", "La lavadora", "آلة الغسيل"] },
        { room: "bath", photo: "bath", label: ["Le lavabo", "The washbasin", "El lavabo", "المغسلة"] },
        { room: "bath", photo: "shower", label: ["La douche", "The shower", "La ducha", "الدوش"] },
        { room: "wc", photo: "wc", label: ["Les toilettes séparées", "The separate toilet", "El aseo aparte", "المرحاض المنفصل"] },
        { room: "hall", photo: "hall", label: ["L’entrée", "The hallway", "La entrada", "المدخل"] }],
      rooms: ["living", "sleep", "desk", "kitchen", "bath", "hall"], busy: [[0, 2], [7, 4], [58, 2]],
      plan: [["desk", 0, 0, 22, 40], ["sleep", 22, 0, 32, 40], ["living", 54, 0, 46, 40], ["kitchen", 0, 40, 34, 24], ["hall", 34, 40, 22, 24], ["bath", 56, 40, 28, 24], ["wc", 84, 40, 16, 24]] },
    { id: "zitoun", sleeps: ["1 lit double, 1 canapé-lit", "1 double bed, 1 sofa bed", "1 cama doble, 1 sofá cama", "سرير مزدوج وأريكة سرير"], window: 3, district: ["Agdal", "Agdal", "Agdal", "أكدال"], map: "Agdal, Rabat", price: 650, guests: 4, beds: 1, size: 58, focus: "78% 50%",
      name: ["Zitoun", "Zitoun", "Zitoun", "زيتون"],
      meaning: ["olive", "olive", "aceituna", ""],
      text: ["Une chambre vert olive, un salon avec canapé-lit et un bureau face à la fenêtre. Pratique pour travailler le matin et sortir l’après-midi.",
        "An olive green bedroom, a living room with a sofa bed and a desk facing the window. Good for working in the morning and going out after lunch.",
        "Dormitorio verde oliva, salón con sofá cama y escritorio frente a la ventana. Para trabajar por la mañana y salir por la tarde.",
        "غرفة نوم بلون الزيتون، صالون بأريكة تتحول إلى سرير ومكتب مقابل النافذة. للعمل صباحا والخروج بعد الظهر."],
      rooms: ["living", "bedroom", "kitchen", "desk"], busy: [[6, 3], [55, 4]],
      plan: [["living", 0, 0, 40, 38], ["desk", 40, 0, 22, 38], ["bedroom", 62, 0, 38, 38], ["kitchen", 0, 38, 36, 26], ["hall", 36, 38, 30, 26], ["bathroom", 66, 38, 34, 26]] }
  ],

  station: { min: 6, name: ["Gare Rabat-Ville", "Rabat-Ville station", "Estación Rabat-Ville", "محطة الرباط المدينة"] },
  /* The sights. min: minutes on foot from Le Secret, estimates to check on site. Without min: too far to walk. */
  places: [
    { photo: "tour", min: 21, name: ["Tour Hassan", "Hassan Tower", "Torre Hassan", "صومعة حسان"], text: ["Le minaret inachevé et sa forêt de colonnes.", "The unfinished minaret and its forest of columns.", "El alminar inacabado y su bosque de columnas.", "المئذنة التي لم يكتمل بناؤها، وحولها صفوف الأعمدة."] },
    { photo: "mausolee", min: 23, name: ["Mausolée Mohammed V", "Mausoleum of Mohammed V", "Mausoleo de Mohammed V", "ضريح محمد الخامس"], text: ["Marbre blanc et toit de tuiles vertes, face à la tour.", "White marble and a green tiled roof, facing the tower.", "Mármol blanco y tejado verde, frente a la torre.", "رخام أبيض وسقف من القرميد الأخضر، مقابل الصومعة."] },
    { photo: "oudayas", min: 22, name: ["Kasbah des Oudayas", "Kasbah of the Udayas", "Kasba de los Udayas", "قصبة الأوداية"], text: ["Des maisons blanches au-dessus du fleuve et de l’océan.", "White houses above the river and the ocean.", "Casas blancas sobre el río y el océano.", "بيوت بيضاء تطل على النهر والمحيط."] },
    { photo: "medina", min: 8, name: ["La médina", "The medina", "La medina", "المدينة العتيقة"], text: ["Tapis, cuir et bois travaillé derrière des murs blancs.", "Rugs, leather and carved wood behind white walls.", "Alfombras, cuero y madera tallada tras muros blancos.", "زرابي وجلد وخشب منقوش خلف الجدران البيضاء."] },
    { photo: "theatre", name: ["Grand Théâtre de Rabat", "Grand Theatre of Rabat", "Gran Teatro de Rabat", "المسرح الكبير بالرباط"], text: ["Dessiné par Zaha Hadid, au bord du Bouregreg.", "Designed by Zaha Hadid, on the bank of the Bouregreg.", "Diseñado por Zaha Hadid, a orillas del Bouregreg.", "من تصميم زها حديد، على ضفة أبي رقراق."] },
    { photo: "tourmvi", focus: "50% 47%", name: ["Tour Mohammed VI", "Mohammed VI Tower", "Torre Mohammed VI", "برج محمد السادس"], text: ["250 mètres, sur la rive de Salé. On la voit de partout.", "250 metres, on the Salé side. You see it from everywhere.", "250 metros, en la orilla de Salé. Se ve desde todas partes.", "250 مترا، على ضفة سلا، ويرى من كل مكان."] },
    { photo: "plage", min: 28, name: ["Plage de Rabat", "Rabat beach", "Playa de Rabat", "شاطئ الرباط"], text: ["Le sable au pied des murailles.", "Sand at the foot of the old walls.", "Arena al pie de las murallas.", "رمال عند قدم الأسوار."] },
    { photo: "tram", focus: "50% 78%", min: 4, name: ["Le tramway", "The tram", "El tranvía", "الترامواي"], text: ["Rabat d’un côté, Salé de l’autre côté du fleuve.", "Rabat on one side, Salé across the river.", "Rabat a un lado, Salé al otro lado del río.", "الرباط من جهة، وسلا في الضفة الأخرى."] }
  ],

  /* Photo of each service, in the order of TEXT.services */
  servicePhotos: ["living", "washer", "hall", "sleep", "desk", "kitchen"],

  /* Shown on the photo credits page. Numbers are Pexels photo ids. */
  credits: [
    [["Tour Hassan (redressée, ciel remplacé, nuit ajoutée par retouche)", "Hassan Tower (straightened, sky replaced, night added by retouching)", "Torre Hasán (enderezada, cielo sustituido, noche añadida con retoque)", "صومعة حسان (تم تقويم الصورة وتغيير السماء وإضافة الليل بالتعديل)"], [20580492, 14722175, 19068576]],
    [["Façade aux six fenêtres (retouchée)", "Building with six windows (retouched)", "Fachada de seis ventanas (retocada)", "واجهة النوافذ الست (معدلة)"], [8983882]],
    [["Rabat, les lieux", "Rabat, the sights", "Rabat, los lugares", "معالم الرباط"], [12504063, 31027327, 14722175, 30550618, 34024382, 30460910, 19068578, 34011222]],
    [["Naânaâ", "Naânaâ", "Naânaâ", "نعناع"], [10117724, 10117722, 10117726, 10117736]],
    [["Louz", "Louz", "Louz", "لوز"], [18470969, 18470980, 18470955, 18470954, 18470965]],
    [["Rommane", "Rommane", "Rommane", "رمان"], [7534559, 7534540, 7534562, 7534541, 7534552, 7534565]],
    [["Yasmine", "Yasmine", "Yasmine", "ياسمين"], [7061335, 7061330, 7061339, 7061338]],
    [["Zitoun", "Zitoun", "Zitoun", "زيتون"], [41380032, 41380027, 41380025, 41380023]]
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
