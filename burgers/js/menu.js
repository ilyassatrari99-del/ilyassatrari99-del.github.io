/* Dishes and prices (samples)
   Burgers: number, name, price in DH, ingredients. The photo is images/n<number>.webp. */
const BURGERS = [
  { no: 1, name: 'Truffe', price: 65, meat: 'boeuf', text: 'Double smash, cheddar, champignons poêlés, sauce truffe maison' },
  { no: 2, name: 'Jalapeños', price: 60, meat: 'boeuf', text: 'Double smash, cheddar, jalapeños, oignons crispy, roquette, sauce jalapeños maison' },
  { no: 3, name: 'Original', price: 60, meat: 'boeuf', text: 'Double smash, cheddar, iceberg, cornichons, oignons en brunoise, sauce originale maison' },
  { no: 4, name: 'Signature', price: 60, meat: 'boeuf', text: 'Double smash, cheddar, roquette, oignons caramélisés, sauce smoky maison' },
  { no: 5, name: 'Le Frenchy', price: 95, meat: 'boeuf', text: 'Triple smash, triple cheddar, brie, gruyère, bacon de bœuf, champignons poêlés, sauce truffe maison' },
  { no: 6, name: 'Le Bénédicte', price: 80, meat: 'boeuf', text: 'Double smash, double cheddar, bacon de bœuf, œuf au plat, sauce Bénédicte maison' },
  { no: 7, name: 'Bacon Jam', price: 75, meat: 'boeuf', text: 'Double smash, double cheddar, bacon jam, pickles d’oignons, sauce secrète maison' },
  { no: 8, name: 'Hash Brown', price: 55, meat: 'boeuf', text: 'Double smash, cheddar, iceberg, hash brown croustillant, sauce maison' },
  { no: 9, name: 'Le Classique', price: 45, meat: 'boeuf', text: 'Double smash, double cheddar, oignons frais, tomate, sauce classique maison' },
  { no: 10, name: 'Le Ranch', price: 55, meat: 'poulet', text: 'Poulet croustillant, cheddar, choux, double sauce cheddar et aïoli maison' },
  { no: 11, name: 'Spicy Honey', price: 50, meat: 'poulet', text: 'Poulet croustillant, iceberg, cheddar fondant, sauce spicy honey maison' },
  { no: 12, name: 'Nashville', price: 60, meat: 'poulet', text: 'Poulet croustillant, roquette, jalapeños, oignons crispy, sauce cheddar jalapeños maison' },
  { no: 13, name: 'Chicken Pesto', price: 70, meat: 'poulet', text: 'Poulet croustillant, tomates confites maison, stracciatella, parmesan, crème pesto, roquette, sauce pesto maison' },
  { no: 14, name: 'Le Crunch', price: 55, meat: 'poulet', text: 'Poulet croustillant, cheddar, galette de pomme de terre, cornichons, sauce originale maison' },
  { no: 15, name: 'ChickenZilla', price: 75, meat: 'poulet', text: 'Deux filets de poulet croustillants, double hash brown, iceberg, maasdam, cornichons, sauce originale maison' },
  { no: 16, name: 'Chicken Bacon', price: 70, meat: 'poulet', text: 'Poulet croustillant, bacon de bœuf, oignons caramélisés, roquette, cheddar, sauce signature maison' },
  { no: 17, name: 'Chicken Truffe', price: 70, meat: 'poulet', text: 'Poulet croustillant, maasdam, parmesan, champignons poêlés, sauce truffe maison' }
];
/* Filters: a word looked up in the ingredients and the name, or a meat. */
const CRAVINGS = [
  { label: 'Tous', test: () => true },
  { label: 'Bœuf', test: b => b.meat === 'boeuf' },
  { label: 'Poulet', test: b => b.meat === 'poulet' },
  { label: 'À la truffe', test: b => /truffe/i.test(b.text) },
  { label: 'Qui pique', test: b => /jalape|spicy|nashville/i.test(b.name + b.text) },
  { label: 'Bacon de bœuf', test: b => /bacon/i.test(b.text) },
  { label: 'Hash brown', test: b => /hash|pomme de terre/i.test(b.text) }
];
/* items: name, price, optional details. label: how the item is named in the order; {} is the item name. */
const SIDES = [
  { id: 'tenders', name: 'Tenders', label: 'Tenders {}', photo: 'fingers', items: [['Nature', 40], ['Cheddar', 40], ['Spicy honey', 35], ['Truffe parmesan', 50], ['Nashville jalapeños', 40], ['Cheddar bacon', 60]] },
  { id: 'frites', name: 'Frites', label: 'Frites {}', photo: 'frites', items: [['Nature', 15], ['Cheddar', 30], ['Cheddar bacon', 45], ['Jalapeños', 45], ['Truffe parmesan', 45]] },
  { id: 'salades', name: 'Salades', label: '{}', photo: 'salade', items: [['Sweet corn salad', 55, 'Maïs grillé, avocat, poulet grillé, poivrons, oignons confits, vinaigrette balsamique'], ['Chicken cabbage salad', 50, 'Choux blanc et violet, tomate cerise, concombre, poulet pané, sauce verte maison']] },
  { id: 'bowl', name: 'Frite bowl', note: 'Frites et tenders', label: 'Frite bowl {}', items: [['Jalapeños', 50], ['Cheddar oignons crispy', 50], ['Truffe parmesan', 50], ['Bacon cheddar', 55]] },
  { id: 'formules', name: 'Formules', note: 'En plus de votre burger', label: 'Formule {}', items: [['Frites et boisson 33 cl', 25], ['Frites et Oasis', 30], ['Menu enfant', 49, 'Cheeseburger ou chicken burger, frites, jus de fraise ou d’orange']] },
  { id: 'boissons', name: 'Boissons', label: '{}', items: [['Soda 33 cl', 15, 'Coca-Cola, Coca-Cola Zéro, Poms, Hawaï, Schweppes citron ou mojito'], ['Oasis 33 cl', 20, 'Tropical ou framboise'], ['Oulmès', 10], ['Sidi Ali', 10]] },
  { id: 'supplements', name: 'Suppléments', label: 'Supplément {}', items: [['Steak smash', 15], ['Filet de poulet croustillant', 15], ['Bacon de bœuf', 15], ['Tranche de cheddar', 5], ['Oignons caramélisés', 5], ['Oignons crispy', 5]] },
  { id: 'sauces', name: 'Sauces maison', label: 'Sauce {}', items: [['Originale', 5], ['Aïoli', 5], ['Smoky signature', 5], ['Truffe', 5], ['Pesto', 5], ['Jalapeños', 5], ['Moutarde', 5], ['Cheddar', 10], ['Hollandaise', 10]] }
];
