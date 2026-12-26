/* Everything the owner may want to change lives in this file.
   Text values are written in four languages: [French, English, Spanish, Arabic]. */
const CONFIG = {
  brand: "HelloRabat",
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

  /* The order here is the order of the walk and of the list.
     busy: sample bookings as [days from today, nights]. Remove them for the real site.
     plan: rooms drawn on a 100 x 64 grid as [room, x, y, width, height]. */
  apartments: [
    /* real: the client's own photos. gallery: every photo of the visit, night = same spot with the coloured lamps.
       size: 0 hides the surface until the client gives it. */
    { id: "secret", real: true, cover: "room", district: ["Hassan", "Hassan", "Hassan", "حسان"], map: "Avenue Allal Ben Abdellah, Rabat", price: 480, guests: 2, beds: 0, size: 0, focus: "50% 60%",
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
    { id: "zitoun", sleeps: ["1 lit double, 1 canapé-lit", "1 double bed, 1 sofa bed", "1 cama doble, 1 sofá cama", "سرير مزدوج وأريكة سرير"], district: ["Agdal", "Agdal", "Agdal", "أكدال"], map: "Agdal, Rabat", price: 650, guests: 4, beds: 1, size: 58, focus: "78% 50%",
      name: ["Zitoun", "Zitoun", "Zitoun", "زيتون"],
      meaning: ["olive", "olive", "aceituna", ""],
      text: ["Une chambre vert olive, un salon avec canapé-lit et un bureau face à la fenêtre. Pratique pour travailler le matin et sortir l’après-midi.",
        "An olive green bedroom, a living room with a sofa bed and a desk facing the window. Good for working in the morning and going out after lunch.",
        "Dormitorio verde oliva, salón con sofá cama y escritorio frente a la ventana. Para trabajar por la mañana y salir por la tarde.",
        "غرفة نوم بلون الزيتون، صالون بأريكة تتحول إلى سرير ومكتب مقابل النافذة. للعمل صباحا والخروج بعد الظهر."],
      rooms: ["living", "bedroom", "kitchen", "desk"], busy: [[6, 3], [55, 4]],
      plan: [["living", 0, 0, 40, 38], ["desk", 40, 0, 22, 38], ["bedroom", 62, 0, 38, 38], ["kitchen", 0, 38, 36, 26], ["hall", 36, 38, 30, 26], ["bathroom", 66, 38, 34, 26]] },
    { id: "naanaa", sleeps: ["1 lit double, 1 canapé-lit", "1 double bed, 1 sofa bed", "1 cama doble, 1 sofá cama", "سرير مزدوج وأريكة سرير"], district: ["Médina", "Medina", "Medina", "المدينة العتيقة"], map: "Medina, Rabat", price: 850, guests: 3, beds: 1, size: 78, focus: "72% 50%",
      name: ["Naânaâ", "Naânaâ", "Naânaâ", "نعناع"],
      meaning: ["menthe", "mint", "menta", ""],
      text: ["Une cuisine bleu canard, un îlot en bois et un salon ouvert sous un haut plafond. C’est l’appartement de ceux qui cuisinent en vacances.",
        "A teal kitchen, a wooden island and an open living room under a high ceiling. This is the one for people who cook on holiday.",
        "Cocina azul verdosa, isla de madera y salón abierto con techo alto. Es el piso de quienes cocinan en vacaciones.",
        "مطبخ أزرق مخضر، طاولة خشبية كبيرة وصالون مفتوح بسقف عال. شقة لمن يحب الطبخ في العطلة."],
      rooms: ["living", "kitchen", "bedroom", "dressing"], busy: [[4, 5], [16, 3], [41, 6]],
      plan: [["living", 0, 0, 44, 40], ["kitchen", 44, 0, 32, 40], ["bathroom", 76, 0, 24, 26], ["hall", 0, 40, 56, 24], ["dressing", 76, 26, 24, 38], ["bedroom", 56, 40, 20, 24]] },
    { id: "louz", sleeps: ["1 lit double, 2 lits simples, 1 canapé-lit", "1 double bed, 2 single beds, 1 sofa bed", "1 cama doble, 2 camas individuales, 1 sofá cama", "سرير مزدوج وسريران فرديان وأريكة سرير"], district: ["Les Orangers", "Les Orangers", "Les Orangers", "الليمون"], map: "Les Orangers, Rabat", price: 1100, guests: 5, beds: 2, size: 104, focus: "18% 50%",
      name: ["Louz", "Louz", "Louz", "لوز"],
      meaning: ["amande", "almond", "almendra", ""],
      text: ["Deux chambres, un grand canapé couleur amande et une table pour six. Les enfants ont leurs deux lits, les parents ont leur porte.",
        "Two bedrooms, a long almond sofa and a table for six. The children get two beds, the parents get a door that closes.",
        "Dos dormitorios, un gran sofá color almendra y mesa para seis. Los niños tienen sus dos camas y los padres, su puerta.",
        "غرفتا نوم، أريكة كبيرة بلون اللوز وطاولة لستة أشخاص. سريران للأطفال وغرفة مستقلة للوالدين."],
      rooms: ["living", "dining", "kitchen", "bedroom", "twin"], busy: [[1, 4], [24, 4], [52, 7]],
      plan: [["living", 0, 0, 38, 38], ["dining", 38, 0, 26, 38], ["kitchen", 64, 0, 36, 26], ["bathroom", 64, 26, 36, 12], ["bedroom", 0, 38, 36, 26], ["hall", 36, 38, 28, 26], ["twin", 64, 38, 36, 26]] },
    { id: "romane", sleeps: ["2 lits doubles", "2 double beds", "2 camas dobles", "سريران مزدوجان"], district: ["Souissi", "Souissi", "Souissi", "السويسي"], map: "Souissi, Rabat", price: 1500, guests: 4, beds: 2, size: 126, focus: "62% 50%",
      name: ["Rommane", "Rommane", "Rommane", "رمان"],
      meaning: ["grenade", "pomegranate", "granada", ""],
      text: ["Le plus grand de tous. Parquet, tapis grenat, cuisine avec îlot et une salle de bain en marbre blanc.",
        "The largest of them all. Wooden floors, a garnet rug, a kitchen island and a white marble bathroom.",
        "El más grande de todos. Parqué, alfombra granate, cocina con isla y baño de mármol blanco.",
        "أكبر شققنا. أرضية خشبية، زربية بلون الرمان، مطبخ بطاولة وسطى وحمام من الرخام الأبيض."],
      rooms: ["living", "dining", "kitchen", "bedroom", "twin", "bath"], busy: [[9, 6], [33, 5]],
      plan: [["living", 0, 0, 42, 36], ["dining", 42, 0, 24, 36], ["kitchen", 66, 0, 34, 36], ["bedroom", 0, 36, 32, 28], ["hall", 32, 36, 18, 28], ["bath", 50, 36, 20, 28], ["twin", 70, 36, 30, 28]] },
    { id: "yasmine", sleeps: ["1 lit double", "1 double bed", "1 cama doble", "سرير مزدوج"], district: ["Océan", "Océan", "Océan", "المحيط"], map: "L'Océan, Rabat", price: 600, guests: 2, beds: 1, size: 52, focus: "22% 50%",
      name: ["Yasmine", "Yasmine", "Yasmine", "ياسمين"],
      meaning: ["jasmin", "jasmine", "jazmín", ""],
      text: ["Tout blanc, du mur de briques au carrelage. La table est contre la fenêtre et le soleil arrive avec le petit déjeuner.",
        "White all over, from the brick wall to the floor. The table sits by the window and the sun arrives with breakfast.",
        "Todo blanco, de la pared de ladrillo al suelo. La mesa está junto a la ventana y el sol llega con el desayuno.",
        "بيضاء بالكامل، من جدار الآجر إلى الأرضية. الطاولة قرب النافذة والشمس تصل مع الفطور."],
      rooms: ["living", "dining", "kitchen", "bedroom"], busy: [[2, 3], [61, 3]],
      plan: [["living", 0, 0, 36, 36], ["dining", 36, 0, 28, 36], ["kitchen", 64, 0, 36, 36], ["bedroom", 0, 36, 46, 28], ["hall", 46, 36, 26, 28], ["bathroom", 72, 36, 28, 28]] }
  ],

  station: { min: 6, name: ["Gare Rabat-Ville", "Rabat-Ville station", "Estación Rabat-Ville", "محطة الرباط المدينة"] },
  /* The day in Rabat, in order. time: hour shown. min: minutes on foot from Le Secret, estimates to check on site; 0: too far to walk.
     word: the giant letters. scene: goal = where the camera walks (x, y in the photo), reach = how near that point is (0 far, 1 close),
     focus = part kept in view on a phone, word = [depth at which the letters hang, height, size, shift sideways]. */
  places: [
    { id: "hassan", time: "08:30", min: 21, name: ["Tour Hassan", "Hassan Tower", "Torre Hassan", "صومعة حسان"], big: ["Hello Rabat", "Hello Rabat", "Hello Rabat", "Hello Rabat"],
      text: ["Le minaret devait être le plus haut du monde. Il s’est arrêté à 44 mètres, au milieu de ses colonnes.", "It was meant to be the tallest minaret in the world. It stopped at 44 metres, among its columns.", "Iba a ser el alminar más alto del mundo. Se quedó en 44 metros, entre sus columnas.", "كان مقررا أن تكون أعلى مئذنة في العالم. توقفت عند 44 مترا وسط أعمدتها."],
      scene: { goal: [.41, .5], reach: .14, focus: .5, word: [.25, .3, .5] } },
    { id: "mausolee", time: "09:15", min: 23, name: ["Mausolée Mohammed V", "Mausoleum of Mohammed V", "Mausoleo de Mohammed V", "ضريح محمد الخامس"], big: ["Mausolée", "Mausoleum", "Mausoleo", "الضريح"],
      text: ["Marbre blanc et arcs dentelés, juste en face de la tour. L’entrée est libre.", "White marble and scalloped arches, right across from the tower. Entry is free.", "Mármol blanco y arcos lobulados, justo frente a la torre. La entrada es libre.", "رخام أبيض وأقواس مزخرفة، مقابل الصومعة تماما. الدخول مجاني."],
      scene: { goal: [.5, .56], reach: .22, word: [.33, .27, .36] } },
    { id: "chellah", time: "10:00", min: 28, name: ["Chellah", "Chellah", "Chellah", "شالة"], big: ["Chellah", "Chellah", "Chellah", "شالة"],
      text: ["Une cité romaine, puis une nécropole royale. Aujourd’hui, un jardin.", "A Roman town, then a royal burial ground. Today, a garden.", "Una ciudad romana, luego una necrópolis real. Hoy, un jardín.", "مدينة رومانية ثم مقبرة ملكية، وهي اليوم حديقة."],
      scene: { goal: [.3, .52], reach: .16, focus: .35, word: [.1, .28, .42] } },
    { id: "rouah", time: "11:00", min: 14, name: ["Bab Rouah", "Bab Rouah", "Bab Rouah", "باب الرواح"], big: ["Bab Rouah", "Bab Rouah", "Bab Rouah", "باب الرواح"],
      text: ["Une porte fortifiée du douzième siècle. On la traverse encore.", "A fortified gate from the twelfth century. People still walk through it.", "Una puerta fortificada del siglo doce. Todavía se cruza.", "باب محصن من القرن الثاني عشر، وما زال الناس يعبرونه."],
      scene: { goal: [.54, .66], reach: .28, focus: .5, word: [.44, .24, .36] } },
    { id: "medina", time: "12:30", min: 8, name: ["La médina", "The medina", "La medina", "المدينة العتيقة"], big: ["Médina", "Medina", "Medina", "المدينة"],
      text: ["Tapis, cuir et bois travaillé. À huit minutes de votre porte.", "Rugs, leather and carved wood. Eight minutes from your door.", "Alfombras, cuero y madera tallada. A ocho minutos de su puerta.", "زرابي وجلد وخشب منقوش، على بعد ثماني دقائق من بابك."],
      scene: { goal: [.5, .58], reach: .1, focus: .55, word: [.4, .28, .44] } },
    { id: "babkasbah", time: "14:00", min: 22, name: ["Bab Oudaïa", "Bab Oudaia", "Bab Udaya", "باب الأوداية"], big: ["Oudayas", "Udayas", "Udayas", "الأوداية"],
      text: ["La grande porte de la kasbah, sculptée dans la pierre ocre.", "The great gate of the kasbah, carved in ochre stone.", "La gran puerta de la kasba, tallada en piedra ocre.", "الباب الكبير للقصبة، منحوت في الحجر."],
      scene: { goal: [.49, .56], reach: .32, word: [.42, .25, .36, -.05] } },
    { id: "ruelle", time: "14:40", min: 24, name: ["Ruelles de la kasbah", "Kasbah lanes", "Callejuelas de la kasba", "أزقة القصبة"], big: ["Sans bruit", "So quiet", "Sin ruido", "هدوء"],
      text: ["Des murs blancs, des pots de fleurs, et vous.", "White walls, flower pots, and you.", "Paredes blancas, macetas y usted.", "جدران بيضاء وأصص زهور وأنت."],
      scene: { goal: [.62, .6], reach: .3, focus: .6, far: .24, word: [.5, .3, .4] } },
    { id: "terrasse", time: "15:20", min: 25, name: ["Face à l’Atlantique", "Facing the Atlantic", "Frente al Atlántico", "أمام المحيط الأطلسي"], big: ["Océan", "Ocean", "Océano", "المحيط"],
      text: ["Au bout de la kasbah, il n’y a plus que l’eau.", "At the end of the kasbah there is only water.", "Al final de la kasba solo queda el agua.", "في نهاية القصبة لا يبقى أمامك إلا البحر."],
      scene: { goal: [.45, .4], reach: .1, focus: .32, word: [.14, .37, .46] } },
    { id: "bouregreg", time: "16:15", min: 24, name: ["Le Bouregreg", "The Bouregreg", "El Bouregreg", "أبو رقراق"], big: ["Bouregreg", "Bouregreg", "Bouregreg", "أبو رقراق"],
      text: ["Une barque bleue vous passe sur l’autre rive.", "A blue rowing boat takes you to the other bank.", "Una barca azul le cruza a la otra orilla.", "قارب أزرق ينقلك إلى الضفة الأخرى."],
      scene: { goal: [.42, .42], reach: .06, focus: .32, word: [.03, .22, .38] } },
    { id: "tram", time: "17:10", min: 4, name: ["Le tramway", "The tram", "El tranvía", "الترامواي"], big: ["Tramway", "Tramway", "Tranvía", "الترامواي"],
      text: ["Il relie Rabat et Salé. Un arrêt est à quatre minutes de chez vous.", "It links Rabat and Salé. One stop is four minutes from your door.", "Une Rabat y Salé. Hay una parada a cuatro minutos de su puerta.", "يربط الرباط وسلا، وإحدى محطاته على بعد أربع دقائق من سكنك."],
      scene: { goal: [.2, .56], reach: .12, focus: .42, word: [.12, .27, .4] } },
    { id: "theatre", time: "17:45", min: 0, name: ["Grand Théâtre de Rabat", "Grand Theatre of Rabat", "Gran Teatro de Rabat", "المسرح الكبير بالرباط"], big: ["Théâtre", "Theatre", "Teatro", "المسرح"],
      text: ["Une vague de béton blanc dessinée par Zaha Hadid.", "A wave of white concrete designed by Zaha Hadid.", "Una ola de hormigón blanco diseñada por Zaha Hadid.", "موجة من الخرسانة البيضاء من تصميم زها حديد."],
      scene: { goal: [.5, .55], reach: .2, focus: .45, word: [.045, .27, .44] } },
    { id: "tourmvi", time: "19:00", min: 0, name: ["Tour Mohammed VI", "Mohammed VI Tower", "Torre Mohammed VI", "برج محمد السادس"], big: ["250 m", "250 m", "250 m", "250 م"],
      text: ["Au coucher du soleil, elle passe à l’or. On la voit de partout.", "At sunset it turns to gold. You see it from everywhere.", "Al atardecer se vuelve dorada. Se ve desde todas partes.", "عند الغروب يصبح ذهبيا، ويرى من كل مكان."],
      scene: { goal: [.655, .5], reach: .12, focus: .64, word: [.05, .28, .5] } },
    { id: "plage", time: "19:40", min: 28, name: ["La plage", "The beach", "La playa", "الشاطئ"], big: ["Le soir tombe", "Sunset", "Atardecer", "الغروب"],
      text: ["Le soleil tombe dans l’océan. Tout le monde s’arrête.", "The sun drops into the ocean. Everyone stops.", "El sol cae en el océano. Todo el mundo se para.", "تغيب الشمس في المحيط، والجميع يتوقف."],
      scene: { goal: [.45, .5], reach: .05, focus: .4, word: [.03, .22, .42] } },
    { id: "nuit", time: "20:45", min: 21, name: ["La tour, la nuit", "The tower at night", "La torre de noche", "الصومعة ليلا"], big: ["Bonsoir", "Good evening", "Buenas noches", "مساء الخير"],
      text: ["La tour de ce matin, allumée. 44 mètres, jamais terminée.", "This morning’s tower, lit up. 44 metres, never finished.", "La torre de esta mañana, iluminada. 44 metros, nunca terminada.", "صومعة هذا الصباح وقد أضيئت. 44 مترا ولم تكتمل أبدا."],
      scene: { goal: [.6, .66], reach: .28, focus: .6, focusY: .4, far: .22, word: [.62, .25, .36] } },
    { id: "fleuve", time: "21:20", min: 0, name: ["Les quais du Bouregreg", "The Bouregreg quays", "Los muelles del Bouregreg", "ضفاف أبي رقراق"], big: ["Et chez vous", "And home", "Y a casa", "ثم إلى البيت"],
      text: ["Un dernier tour au bord de l’eau, puis votre porte.", "One last walk by the water, then your door.", "Un último paseo junto al agua y luego su puerta.", "جولة أخيرة قرب الماء، ثم باب بيتك."],
      scene: { goal: [.52, .5], reach: .05, focus: .55, word: [.04, .24, .36] } }
  ],

  /* The six rooms at the end of the walk, same settings as the places. dark: green letters on a pale wall */
  roomScenes: {
    secret: { photo: "room-night", goal: [.5, .55], reach: .2, far: .32, focus: .45, word: [.3, .3, .4] },
    zitoun: { goal: [.4, .55], reach: .2, far: .34, focus: .3, dark: true, word: [.5, .3, .4] },
    naanaa: { goal: [.4, .5], reach: .15, far: .32, focus: .35, dark: true, word: [.42, .3, .4] },
    louz: { goal: [.55, .5], reach: .2, far: .32, dark: true, word: [.5, .3, .4] },
    romane: { goal: [.5, .5], reach: .2, far: .32, focus: .4, dark: true, word: [.42, .3, .4] },
    yasmine: { goal: [.6, .5], reach: .2, far: .32, focus: .6, dark: true, word: [.42, .3, .4] }
  },

  homeTime: "22:00",       // Hour shown when the walk reaches the apartments

  /* Shown on the photo credits page. Numbers are Pexels photo ids. */
  credits: [
    [["Rabat, une journée", "Rabat, one day", "Rabat, un día", "يوم في الرباط"], [33998377, 29794673, 32173501, 39494381, 2971385, 2945595, 32821021, 30563472, 31239789, 34011217, 34024382, 34059549, 34059516, 31452910, 1524073]],
    [["Naânaâ", "Naânaâ", "Naânaâ", "نعناع"], [10117724, 10117722, 10117726, 10117736]],
    [["Louz", "Louz", "Louz", "لوز"], [18470969, 18470980, 18470955, 18470954, 18470965]],
    [["Rommane", "Rommane", "Rommane", "رمان"], [7534559, 7534540, 7534562, 7534541, 7534552, 7534565]],
    [["Yasmine", "Yasmine", "Yasmine", "ياسمين"], [7061335, 7061330, 7061339, 7061338]],
    [["Zitoun", "Zitoun", "Zitoun", "زيتون"], [41380032, 41380027, 41380025, 41380023]]
  ]
};
