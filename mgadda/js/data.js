/* Example shops. Everything here is invented; a real shop gets its own products, recipes and stock.
   stock: start = quantity this morning, min = alert level, full = level to go back to,
   uses = quantity consumed by one sale of each product. */
window.SHOPS = {
  cafe: {
    name: 'Café Nwara', kind: { fr: 'Café', ar: 'قهوة' }, photo: 'images/ticket-cafe.jpg', float: 500,
    count: { 200: 7, 100: 7, 50: 5, 20: 6, 10: 5, 5: 4, 2: 2, 1: 1 },
    outs: [{ fr: 'Lait', ar: 'الحليب', amount: 180 }, { fr: 'Livreur', ar: 'الليفرور', amount: 60 }],
    stock: [
      { fr: 'Lait', ar: 'الحليب', unit: 'L', start: 7, min: 5, full: 10, uses: { 'cafe creme': 0.09, 'petit dejeuner': 0.09 } },
      { fr: 'Oranges', ar: 'الليمون', unit: 'kg', start: 12, min: 9, full: 15, uses: { "jus d'orange": 0.4 } },
      { fr: 'Croissants', ar: 'كرواسون', unit: '', start: 24, min: 20, full: 30, uses: { croissant: 1 } },
      { fr: 'Café en grains', ar: 'القهوة حبوب', unit: 'kg', start: 2.6, min: 1, full: 3, uses: { 'cafe noir': 0.008, 'cafe creme': 0.008, 'petit dejeuner': 0.008 } },
      { fr: 'Eau 33 cl', ar: 'الما 33 سل', unit: '', start: 72, min: 24, full: 96, uses: { 'eau minerale': 1 } },
    ],
    days: [[2410, 0], [2580, 0], [2235, 0], [2690, -40], [2310, 0], [2295, 0], [2480, 0], [2530, 10], [2620, 0], [2260, 0], [2745, -60], [2350, 0], [2540, 0]],
  },
  snack: {
    name: 'Snack Bab Sidi', kind: { fr: 'Snack', ar: 'سناك' }, photo: 'images/ticket-snack.jpg', float: 600,
    count: { 200: 11, 100: 8, 50: 4, 20: 4, 10: 4, 5: 4, 2: 0, 1: 0 },
    outs: [{ fr: 'Pain', ar: 'الخبز', amount: 150 }],
    stock: [
      { fr: 'Pain panini', ar: 'خبز بانيني', unit: '', start: 30, min: 20, full: 50, uses: { panini: 1 } },
      { fr: 'Poulet', ar: 'الدجاج', unit: 'kg', start: 14, min: 8, full: 16, uses: { 'tacos poulet': 0.15, shawarma: 0.16 } },
      { fr: 'Pommes de terre', ar: 'البطاطا', unit: 'kg', start: 25, min: 12, full: 30, uses: { frites: 0.3, 'tacos poulet': 0.1 } },
      { fr: 'Sodas', ar: 'المونادا', unit: '', start: 120, min: 48, full: 144, uses: { soda: 1 } },
      { fr: 'Tortillas', ar: 'تورتيا', unit: '', start: 60, min: 40, full: 100, uses: { 'tacos poulet': 1 } },
    ],
    days: [[3120, 0], [3340, -50], [2890, 0], [2760, 0], [2910, 0], [3050, 0], [3610, -120], [3480, 0], [3390, -70], [2800, 20], [2870, 0], [2990, 0], [3120, 0]],
  },
  boutique: {
    name: 'Boutique Lina', kind: { fr: 'Boutique', ar: 'حانوت ديال الحوايج' }, photo: 'images/ticket-boutique.jpg', float: 400,
    count: { 200: 13, 100: 7, 50: 3, 20: 3, 10: 2, 5: 2, 2: 0, 1: 0 },
    outs: [],
    stock: [
      { fr: 'Foulards', ar: 'الفولارات', unit: '', start: 16, min: 10, full: 30, uses: { foulard: 1 } },
      { fr: 'Jeans', ar: 'دجينات', unit: '', start: 13, min: 8, full: 20, uses: { jean: 1 } },
      { fr: 'T-shirts', ar: 'تيشورتات', unit: '', start: 52, min: 20, full: 60, uses: { 't-shirt': 1 } },
      { fr: 'Robes', ar: 'الكساوي', unit: '', start: 18, min: 6, full: 20, uses: { robe: 1 } },
      { fr: 'Ceintures', ar: 'السماطي', unit: '', start: 25, min: 8, full: 30, uses: { ceinture: 1 } },
    ],
    days: [[3980, 0], [4650, 0], [2870, 0], [3120, 0], [2990, -100], [3300, 0], [3710, 0], [4210, 0], [4980, 0], [3050, 0], [3240, 0], [2880, 0], [3460, 0]],
  },
};
window.DENOMINATIONS = [200, 100, 50, 20, 10, 5, 2, 1];
