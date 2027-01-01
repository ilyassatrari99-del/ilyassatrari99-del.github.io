/* Everything the shop owner may want to change lives in this file. */
window.SHOP = {
  name: "Ghamza",
  currency: "DH",

  // WhatsApp number in international format, digits only, e.g. "2126XXXXXXXX".
  // Left empty, WhatsApp opens and asks which contact should get the message.
  whatsapp: "",

  // Google Sheets: paste the web app address here (see integrations/google-sheet.gs).
  // Left empty (demo), orders stay in this browser and show up on vendeur.html.
  ordersEndpoint: "",

  // Advertising pixels. Nothing is loaded while these are empty.
  pixels: { meta: "", tiktok: "" },

  // Price of 1, 2, 3 pairs. The last one is also the largest order.
  ladder: [199, 349, 449],

  // Delivery: fee in DH and delay in hours. Free from `freeFrom` pairs.
  freeFrom: 2,
  cities: [
    { id: "casablanca", fr: "Casablanca", ar: "الدار البيضاء", fee: 20, h: "24" },
    { id: "rabat", fr: "Rabat", ar: "الرباط", fee: 30, h: "24-48" },
    { id: "sale", fr: "Salé", ar: "سلا", fee: 30, h: "24-48" },
    { id: "temara", fr: "Témara", ar: "تمارة", fee: 30, h: "24-48" },
    { id: "mohammedia", fr: "Mohammedia", ar: "المحمدية", fee: 30, h: "24-48" },
    { id: "kenitra", fr: "Kénitra", ar: "القنيطرة", fee: 35, h: "24-48" },
    { id: "marrakech", fr: "Marrakech", ar: "مراكش", fee: 35, h: "24-48" },
    { id: "fes", fr: "Fès", ar: "فاس", fee: 35, h: "24-48" },
    { id: "meknes", fr: "Meknès", ar: "مكناس", fee: 35, h: "24-48" },
    { id: "tanger", fr: "Tanger", ar: "طنجة", fee: 35, h: "24-48" },
    { id: "tetouan", fr: "Tétouan", ar: "تطوان", fee: 35, h: "48" },
    { id: "agadir", fr: "Agadir", ar: "أكادير", fee: 35, h: "48" },
    { id: "eljadida", fr: "El Jadida", ar: "الجديدة", fee: 35, h: "24-48" },
    { id: "safi", fr: "Safi", ar: "آسفي", fee: 35, h: "48" },
    { id: "benimellal", fr: "Beni Mellal", ar: "بني ملال", fee: 35, h: "48" },
    { id: "oujda", fr: "Oujda", ar: "وجدة", fee: 40, h: "48" },
    { id: "nador", fr: "Nador", ar: "الناظور", fee: 40, h: "48" },
    { id: "laayoune", fr: "Laâyoune", ar: "العيون", fee: 50, h: "72" },
    { id: "autre", fr: "Autre ville", en: "Another town", ar: "مدينة أخرى", fee: 45, h: "48-72" }
  ],

  // The six pairs, in page order. bg = colour of the strip, ink = text on it.
  // img: w, h = size of the picture; x, y = centre of the glasses in it (the glasses are 620 px wide in every picture).
  // size = how large the face is when the strip is open. lens = colour of the glass, pass = light it lets through.
  products: [
    { id: "kohl", bg: "#dc2318", ink: "#ffffff", frame: "#0c0a0b", lens: "#4a4645", pass: .34, size: .5, img: { w: 2067, h: 1604, x: 1042, y: 519 },
      fr: ["Kohl", "Œil-de-chat épais, noir brillant.", "Verre gris, catégorie 3"], ar: ["كحل", "شكل عين القط، كحل لامع.", "زجاج رمادي، الفئة 3"], en: ["Kohl", "Thick cat-eye in glossy black.", "Grey lens, category 3"] },
    { id: "nana", bg: "#9ce2b2", ink: "#0d2a1a", frame: "#4bbd3c", lens: "#6b5a44", pass: .38, size: .53, img: { w: 1004, h: 1506, x: 611, y: 546 },
      fr: ["Naânaâ", "Ovale étiré, vert menthe fraîche.", "Verre brun, catégorie 3"], ar: ["نعناع", "بيضاوي ممدود، خضر نعناعي.", "زجاج بني، الفئة 3"], en: ["Naânaâ", "Stretched oval, fresh mint green.", "Brown lens, category 3"] },
    { id: "yasmine", bg: "#2136d8", ink: "#ffffff", frame: "#f3eef2", lens: "#3f3c42", pass: .3, size: .52, img: { w: 983, h: 1475, x: 449, y: 720 },
      fr: ["Yasmine", "Grand œil-de-chat, blanc cassé.", "Verre fumé, catégorie 3"], ar: ["ياسمين", "عين القط كبيرة، بيض مطفي.", "زجاج مدخن، الفئة 3"], en: ["Yasmine", "Big cat-eye in off-white.", "Smoked lens, category 3"] },
    { id: "safran", bg: "#ffb300", ink: "#2c1500", frame: "#8a6a2c", lens: "#ffc23a", pass: .72, size: .62, img: { w: 941, h: 1412, x: 426, y: 399 },
      fr: ["Safran", "Aviateur large, métal fin doré.", "Verre jaune, catégorie 1 : pour le style et le soir"], ar: ["زعفران", "أفياتور عريض، معدن رقيق ذهبي.", "زجاج صفر، الفئة 1: للستايل والعشية"], en: ["Safran", "Wide aviator, thin gold metal.", "Yellow lens, category 1: for style and evenings"] },
    { id: "ward", bg: "#ff8fb8", ink: "#3a0418", frame: "#e9b9c6", lens: "#e79bb0", pass: .58, size: .5, img: { w: 1229, h: 1844, x: 508, y: 941 },
      fr: ["Ward", "Masque taillé comme une pierre.", "Verre rose miroir, catégorie 2"], ar: ["ورد", "ماسك مقطوع بحال الحجرة الكريمة.", "زجاج وردي مرآة، الفئة 2"], en: ["Ward", "A shield cut like a gemstone.", "Pink mirror lens, category 2"] },
    { id: "zitoun", bg: "#a3a63a", ink: "#171800", frame: "#15130f", lens: "#55564a", pass: .32, size: .46, img: { w: 1704, h: 1509, x: 769, y: 424 },
      fr: ["Zitoun", "Carré classique, noir mat.", "Verre gris-vert, catégorie 3"], ar: ["زيتون", "كاري كلاسيكي، كحل مطفي.", "زجاج رمادي مخضر، الفئة 3"], en: ["Zitoun", "Classic square in matt black.", "Grey-green lens, category 3"] }
  ]
};
