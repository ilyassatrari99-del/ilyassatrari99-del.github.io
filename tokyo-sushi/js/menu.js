/* The menu. One dish per line:  Name | price in MAD | ingredients
   Several versions of a dish:   Name | poulet 70, bœuf 80 | ingredients
   draw: how the dish is illustrated when it has no photo.  list: true shows a price list instead of plates. */
const MENU = [
  { id: 'california', name: 'California', unit: '4 pièces', draw: 'california', items: `
Classique|25|surimi, avocat, concombre, cheese, masago
Crème cheese|35|saumon, surimi, avocat, cheese, tobiko
Saumon cuit|30|saumon cuit, avocat, cheese, tobiko
Salmon roll|30|saumon, avocat, cheese, sésame
Eby fry|30|crevette panée, avocat, cheese, ciboulette
Poulet fry|30|poulet, avocat, cheese, ciboulette
Saumon épicé|35|saumon, avocat, cheese, shichimi
Sesame roll|35|saumon, surimi, cheese, sésame
Thon roll|30|thon, avocat, cheese, sésame
Casher classique|30|saumon, avocat, cheese
Végétarien|25|avocat, concombre, cheese
Golden roll|50|saumon, surimi pané, avocat, cheese
Tiger roll|50|crevettes, avocat, cheese, tobiko
Boston|55|chair de crabe, crevettes, cheese, tobiko
New York roll|55|double crevette panée, saumon, cheese
Chicago roll|55|crevettes panées, saumon, crevettes pochées, cheese
Paradise roll|55|saumon, surimi, ebi, avocat, cheese
Shake roll|55|chair de crabe, saumon, avocat, cheese` },
  { id: 'speciaux', name: 'Rolls spéciaux', unit: '5 pièces', draw: 'special', items: `
Tokyo roll|60|eby fry, surimi tempura, surimi, anguille, cheese
Mango roll|55|mangue, saumon, crevettes, surimi, cheese
Avocado|60|avocat, crevette panée, saumon, cheese
Fresh|55|saumon, cheese
Crunchy roll|60|double crevette panée, avocat, shichimi, cheese
Osaka|60|surimi, double crevette, avocat, masago, cheese
Kani roll|65|saumon haché, anguille, crabe, tobiko, cheese
Saint-Jacques roll|65|Saint-Jacques, saumon, concombre, cheese
Anaconda|70|anguille, crevettes, avocat, concombre, cheese
Special rolls|60|saumon, crevettes panées, avocat, crabe, cheese
Sunset|60|double crevette panée, surimi, ebi haché, cheese, tobiko
Triangle roll|70|saumon, crevettes, avocat, surimi, tobiko, cheese
Hanami roll|60|crabe, surimi pané, avocat, cheese, tobiko
Crabe meat roll|70|saumon, crevettes, crabe, ciboulette, cheese
Bling bling|60|saumon, épinards, poireaux, sésame, cheese
Futomaki|50|saumon, avocat, surimi, cheese, tobiko, laitue
Futomaki anguille|60|saumon, anguille, surimi, tobiko, cheese
Futomaki ebi rolls|60|crevette, avocat, surimi, cheese, tobiko, ebi
Nakiyama (4 pièces)|60|` },
  { id: 'fry', name: 'Fry rolls', unit: '6 pièces', draw: 'fry', items: `
Fry ebi fry|35|crevettes, cheese
Fry shaky fry|45|saumon, cheese, avocat
Tiger eye|55|saumon, surimi, crevettes, cheese
Aromaki pané|50|saumon, crevettes, surimi, cheese
Dragon eye|55|saumon, poireaux, masago
Casablanca|55|crevettes, ananas, chair de crabe, concombre, tobiko, sauce concept
La volcano roll|60|saumon, surimi, crevettes, cheese
L’étoile de mer|75|saumon, surimi, anguille, tobiko, cheese` },
  { id: 'aromaki', name: 'Aromaki', unit: '6 pièces', draw: 'maki', items: `
Poulet cheese|40|poulet, avocat, surimi, cheese
Saumon cheese|50|saumon, avocat, surimi, cheese
Crevette surimi|50|crevette, surimi, avocat, cheese
Saumon crevette|55|saumon, surimi, crevettes, cheese
Saint-Jacques|60|Saint-Jacques, avocat, surimi, cheese
Crabe|60|crabe, avocat, surimi, cheese
Aromaki nori|60|surimi, poulet, avocat, nori, cheese
Saumon épinard|65|saumon, surimi, épinards, cheese
Aromaki cheddar|65|saumon, crevettes, avocat, cheddar
Aromaki anguille|70|surimi, crevettes, saumon, anguille, cheese` },
  { id: 'maki', name: 'Maki', unit: '6 pièces', draw: 'maki', items: `
Concombre cheese|15|concombre, cheese
Avocat|20|avocat
Cheese|20|cheese
Saumon|25|saumon
Thon|25|thon
Surimi|25|surimi
Saumon cuit|25|saumon cuit
Crevette panée|25|crevette panée
Poulet pané|25|poulet pané
Mangue|25|mangue
Concombre avocat|25|concombre, avocat
Saumon avocat|30|saumon, avocat
Crevette avocat|30|crevette, avocat
Crevette pochée|30|crevette pochée
Œufs de saumon|35|œufs de saumon
Crabe|35|crabe
Anguille|35|anguille
Anguille avocat|40|anguille, avocat
Makislim végétarien|25|légumes
Makislim chicken|35|poulet
Makislim crevettes|40|crevettes
Makislim saumon avocat|45|saumon, avocat` },
  { id: 'nigiri', name: 'Nigiri', unit: '2 pièces', draw: 'nigiri', items: `
Surimi|20|surimi
Saumon|25|saumon
Saumon épicé|25|saumon épicé
Thon|25|thon
Thon épicé|25|thon épicé
Thon braisé|25|thon braisé
Crevette|25|crevette
Avocat|30|avocat
Saumon avocat|30|saumon, avocat
Saumon cheese|30|saumon, cheese
Saumon braisé|30|saumon braisé
Saumon cheddar|35|saumon, cheddar
Saint-Jacques|35|Saint-Jacques
Saint-Jacques braisées|35|Saint-Jacques braisées
Anguille|35|anguille` },
  { id: 'gunkan', name: 'Gunkan', unit: '2 pièces', items: `
Gunkan thon|25|
Gunkan saumon|25|
Gunkan crabe|30|` },
  { id: 'sashimi', name: 'Sashimi', unit: '4 pièces', draw: 'sashimi', items: `
Saumon|40|saumon
Thon|40|thon
Saumon tataki|45|saumon braisé
Anguille|55|anguille
Noix de Saint-Jacques|55|Saint-Jacques` },
  { id: 'temaki', name: 'Temaki et chirashi', unit: '', draw: 'temaki', items: `
Temaki thon avocat|30|thon, avocat
Temaki crevette avocat|30|crevette, avocat
Temaki saumon avocat|40|saumon, avocat
Temaki crabe avocat|40|crabe, avocat
Chirashi mixte|70|
Chirashi saumon|75|saumon` },
  { id: 'pizza', name: 'Sushi pizza', unit: '4 pièces', draw: 'pizza', items: `
Pizza mozzarella|30|saumon, mozzarella, masago, cheese
Pizza saumon|35|saumon, surimi, avocat, tobiko, cheese
Pizza de luxe|40|saumon, crabe, avocat, tobiko, cheese
Pizza royal|50|saumon, crabe, tobiko, avocat, Saint-Jacques, cheese` },
  { id: 'brochettes', name: 'Brochettes', unit: '2 pièces', items: `
Boulette de poulet|30|
Poulet|35|
Bœuf|40|
Poulet fromage|40|
Saumon|40|
Thon|40|
Poisson blanc|40|
Bœuf fromage|45|
Crevette|45|
Saint-Jacques|60|
Thaï|65|` },
  { id: 'entrees', name: 'Entrées', items: `
Poulet caragué|35|
Gambas panées, 4 pièces|35|
Nems au poulet, 8 pièces|40|
Rouleaux de poulet au fromage, 4 pièces|40|
Samoussas thaïs, 4 pièces|40|
Crevettes tempura, 8 pièces|40|
Rouleaux de bœuf au fromage, 4 pièces|45|
Nems aux fruits de mer, 8 pièces|50|
Boulette de saumon|50|
Noix de Saint-Jacques panées, 4 pièces|60|` },
  { id: 'soupes', name: 'Soupes et salades', items: `
Soupe mien|35|vermicelles, poulet, gingembre, champignons noirs
Soupe poulet royal|35|poulet, gingembre, champignons, crème
Soupe de fruits de mer|45|crevettes, surimi, poisson blanc, champignons, gingembre
Soupe pékinoise|50|poulet, crevettes, carotte, champignons, germes de soja, piment
Soupe phở bò|55|nouilles de riz, bœuf, gingembre, oignon
Salade wakamé|25|algues
Salade de fruits de mer|45|mangue, ananas, crevettes, surimi, poisson blanc
Salade de poulet pané|45|mangue, ananas, poulet pané
Salade vietnamienne|50|poulet, crevettes, germes de soja, cacahuètes
Salade hải sản|60|crabe, crevettes, calamars, poisson blanc
Salade Tokyo|65|saumon, crevettes, avocat, tobiko` },
  { id: 'woks', name: 'Woks', list: true, items: `
Saté asian|poulet 70, bœuf 80, fruits de mer 85, crevettes 90|saveur épicée, champignons blancs
Red curry|poulet 70, bœuf 80, fruits de mer 90, crevettes 90|curry rouge, lait de coco
Aigre-doux|poulet 70, bœuf 80, crevettes 90|sauce sucrée-salée, ananas
Thaï basilic frais|poulet 60, bœuf 75, fruits de mer 80|
Kung pao|poulet 60, bœuf 70, fruits de mer 80|piment, sauce hoisin
Gingembre frais|poulet 55, crevettes 75, saumon 100|gingembre, nuoc-mâm
Poulet à l’ananas|80|poulet, crème d’ananas
Spécial du chef|85|crevettes, calamars, poisson blanc, sauce épicée, morilles
Bœuf aux oignons|90|bœuf, oignons
Saté thaï|95|poulet, bœuf, crevettes, calamars, champignons` },
  { id: 'nouilles', name: 'Nouilles et riz', list: true, items: `
Nouilles sautées|légumes 40, poulet 50, bœuf 55, fruits de mer 60, crevettes 65|
Riz cantonais|végétarien 40, poulet 50, bœuf 55, fruits de mer 60, crevettes 65|
Pad thaï|poulet 60, bœuf 70, fruits de mer 75, crevettes 80|nouilles de riz, cajou, germes de soja
Mi xao|poulet 60, bœuf 70, fruits de mer 75, crevettes 80|nouilles sautées, légumes
Vermicelles de Chine|poulet 55, bœuf 65, crevettes 75|
Chop suey|poulet 55, bœuf 65, fruits de mer 75|légumes
Riz thaï|75|poulet, bœuf, crevettes, champignons, légumes
Nouilles saté thaï|80|crevettes, calamars, poulet, poisson blanc, saté
Nouilles épicées mixtes|80|crevettes, calamars, poisson blanc, poulet, piment
Riz au saumon|80|saumon, œuf, poireaux` },
  { id: 'poissons', name: 'Tokyo Fish', items: `
Pavé de thon|60|
Calamars à la thaïlandaise|65|
Pavé de saumon|80|
Filet d’espadon|80|
Filet de saint-pierre|80|
Filet de dorade|95|
Plat de Saint-Jacques, 3 pièces|95|
Crevettes à l’ail|110|
Filet de loup-bar|120|` },
  { id: 'assortiments', name: 'Assortiments', items: `
California mixte, 12 pièces|80|
Nigiri saumon, 10 pièces|95|
Nigiri mixte, 10 pièces|95|
Sashimi saumon, 10 pièces|95|
Maki mixte, 24 pièces|110|
Assortiment vegan, 22 pièces|110|
Tokyo Sushi, 22 pièces|165|
Fry lovers, 22 pièces|170|
Assortiment, 28 pièces|180|` },
  { id: 'desserts', name: 'Desserts', list: true, items: `
Maki Nutella banane, 5 pièces|25|
Cheesecake|25|
Tiramisu|25|
Banoffee pie|25|
Tarte au citron|25|
Crème brûlée|25|
Fondant au chocolat|25|
Nougat glacé|25|
Salade de fruits|25|` },
  { id: 'boissons', name: 'Boissons', list: true, items: `
Jus Tokyo|30|ananas, crème de coco
Jus de mangue|25|
Jus mangue kiwi|30|
Jus gingembre kiwi|30|
Jus gingembre citron|20|
Jus banane gingembre|25|
Jus de fraise|30|
Jus fraise banane|30|
Jus d’orange|20|
Jus de citron|15|
Jus citron banane|20|
Jus d’ananas|25|
Jus de coco|20|
Thé au jasmin|20|
Café|15|
Soda|10|
Oasis|20|
Red Bull|20|
Eau minérale|50 cl 10, 75 cl 20|
Oulmès|50 cl 10, 1 l 20|` }
];
/* Party platters: pieces, people, classic price, premium price */
const PLATTERS = [
  { pieces: 40, people: '2 à 3', classic: 240, premium: 320 },
  { pieces: 50, people: '3 à 4', classic: 300, premium: 400 },
  { pieces: 70, people: '4 à 5', classic: 420, premium: 560 },
  { pieces: 100, people: '7 à 8', classic: 590, premium: 790 }
];
/* Dishes on the belt at the top of the page: "category/name" */
const BELT = ['speciaux/Mango roll','nigiri/Saumon','california/Crème cheese','fry/Dragon eye','temaki/Temaki saumon avocat','speciaux/Tokyo roll','sashimi/Thon','gunkan/Gunkan saumon','brochettes/Crevette','california/Eby fry','pizza/Pizza de luxe','nigiri/Crevette','speciaux/Avocado','temaki/Chirashi saumon','speciaux/Anaconda','maki/Œufs de saumon','fry/Casablanca'];
/* Plate colour by price, as in a conveyor-belt sushi bar */
const PLATES = [
  { max: 25, colour: '#a9cf54', label: '25 DH et moins' }, { max: 35, colour: '#ffb3ac', label: '26 à 35 DH' },
  { max: 50, colour: '#ffc531', label: '36 à 50 DH' }, { max: 60, colour: '#3f8fd0', label: '51 à 60 DH' },
  { max: Infinity, colour: '#d92f2f', label: 'Plus de 60 DH' }
];
/* Photos cut from the restaurant's own printed menu. A dish without a photo is drawn from its ingredients. */
const PHOTOS = {
 "sashimi/Thon": "images/sashimi-thon.jpg",
 "sashimi/Saumon": "images/sashimi-saumon.jpg",
 "sashimi/Anguille": "images/sashimi-anguille.jpg",
 "sashimi/Noix de Saint-Jacques": "images/sashimi-noix-de-saint-jacques.jpg",
 "sashimi/Saumon tataki": "images/sashimi-saumon-tataki.jpg",
 "temaki/Temaki saumon avocat": "images/temaki-temaki-saumon-avocat.jpg",
 "temaki/Temaki crabe avocat": "images/temaki-temaki-crabe-avocat.jpg",
 "temaki/Temaki thon avocat": "images/temaki-temaki-thon-avocat.jpg",
 "temaki/Temaki crevette avocat": "images/temaki-temaki-crevette-avocat.jpg",
 "temaki/Chirashi saumon": "images/temaki-chirashi-saumon.jpg",
 "temaki/Chirashi mixte": "images/temaki-chirashi-mixte.jpg",
 "soupes/Soupe de fruits de mer": "images/soupes-soupe-de-fruits-de-mer.jpg",
 "soupes/Soupe mien": "images/soupes-soupe-mien.jpg",
 "soupes/Soupe pékinoise": "images/soupes-soupe-pekinoise.jpg",
 "soupes/Soupe poulet royal": "images/soupes-soupe-poulet-royal.jpg",
 "soupes/Soupe phở bò": "images/soupes-soupe-pho-bo.jpg",
 "soupes/Salade vietnamienne": "images/soupes-salade-vietnamienne.jpg",
 "soupes/Salade de fruits de mer": "images/soupes-salade-de-fruits-de-mer.jpg",
 "soupes/Salade de poulet pané": "images/soupes-salade-de-poulet-pane.jpg",
 "soupes/Salade hải sản": "images/soupes-salade-hai-san.jpg",
 "soupes/Salade Tokyo": "images/soupes-salade-tokyo.jpg",
 "soupes/Salade wakamé": "images/soupes-salade-wakame.jpg",
 "woks/Saté asian": "images/woks-sate-asian.jpg",
 "woks/Spécial du chef": "images/woks-special-du-chef.jpg",
 "woks/Red curry": "images/woks-red-curry.jpg",
 "woks/Aigre-doux": "images/woks-aigre-doux.jpg",
 "woks/Thaï basilic frais": "images/woks-thai-basilic-frais.jpg",
 "woks/Kung pao": "images/woks-kung-pao.jpg",
 "woks/Poulet à l’ananas": "images/woks-poulet-a-lananas.jpg",
 "california/Crème cheese": "images/california-creme-cheese.jpg",
 "california/Classique": "images/california-classique.jpg",
 "california/Saumon cuit": "images/california-saumon-cuit.jpg",
 "california/Salmon roll": "images/california-salmon-roll.jpg",
 "california/Eby fry": "images/california-eby-fry.jpg",
 "california/Poulet fry": "images/california-poulet-fry.jpg",
 "california/Saumon épicé": "images/california-saumon-epice.jpg",
 "california/Sesame roll": "images/california-sesame-roll.jpg",
 "california/Thon roll": "images/california-thon-roll.jpg",
 "california/Casher classique": "images/california-casher-classique.jpg",
 "california/Golden roll": "images/california-golden-roll.jpg",
 "california/Végétarien": "images/california-vegetarien.jpg",
 "california/Boston": "images/california-boston.jpg",
 "california/New York roll": "images/california-new-york-roll.jpg",
 "california/Chicago roll": "images/california-chicago-roll.jpg",
 "california/Tiger roll": "images/california-tiger-roll.jpg",
 "california/Paradise roll": "images/california-paradise-roll.jpg",
 "california/Shake roll": "images/california-shake-roll.jpg",
 "entrees/Nems au poulet, 8 pièces": "images/entrees-nems-au-poulet-8-pieces.jpg",
 "entrees/Nems aux fruits de mer, 8 pièces": "images/entrees-nems-aux-fruits-de-mer-8-pieces.jpg",
 "entrees/Gambas panées, 4 pièces": "images/entrees-gambas-panees-4-pieces.jpg",
 "entrees/Noix de Saint-Jacques panées, 4 pièces": "images/entrees-noix-de-saint-jacques-panees-4-pieces.jpg",
 "entrees/Rouleaux de bœuf au fromage, 4 pièces": "images/entrees-rouleaux-de-boeuf-au-fromage-4-pieces.jpg",
 "entrees/Rouleaux de poulet au fromage, 4 pièces": "images/entrees-rouleaux-de-poulet-au-fromage-4-pieces.jpg",
 "entrees/Boulette de saumon": "images/entrees-boulette-de-saumon.jpg",
 "entrees/Samoussas thaïs, 4 pièces": "images/entrees-samoussas-thais-4-pieces.jpg",
 "entrees/Poulet caragué": "images/entrees-poulet-carague.jpg",
 "entrees/Crevettes tempura, 8 pièces": "images/entrees-crevettes-tempura-8-pieces.jpg",
 "nigiri/Saumon avocat": "images/nigiri-saumon-avocat.jpg",
 "nigiri/Saumon": "images/nigiri-saumon.jpg",
 "nigiri/Saumon épicé": "images/nigiri-saumon-epice.jpg",
 "nigiri/Saumon cheddar": "images/nigiri-saumon-cheddar.jpg",
 "nigiri/Saumon cheese": "images/nigiri-saumon-cheese.jpg",
 "nigiri/Saumon braisé": "images/nigiri-saumon-braise.jpg",
 "nigiri/Thon braisé": "images/nigiri-thon-braise.jpg",
 "nigiri/Thon": "images/nigiri-thon.jpg",
 "nigiri/Thon épicé": "images/nigiri-thon-epice.jpg",
 "nigiri/Avocat": "images/nigiri-avocat.jpg",
 "nigiri/Saint-Jacques": "images/nigiri-saint-jacques.jpg",
 "nigiri/Saint-Jacques braisées": "images/nigiri-saint-jacques-braisees.jpg",
 "nigiri/Anguille": "images/nigiri-anguille.jpg",
 "nigiri/Surimi": "images/nigiri-surimi.jpg",
 "nigiri/Crevette": "images/nigiri-crevette.jpg",
 "gunkan/Gunkan crabe": "images/gunkan-gunkan-crabe.jpg",
 "gunkan/Gunkan thon": "images/gunkan-gunkan-thon.jpg",
 "gunkan/Gunkan saumon": "images/gunkan-gunkan-saumon.jpg",
 "aromaki/Saumon cheese": "images/aromaki-saumon-cheese.jpg",
 "aromaki/Poulet cheese": "images/aromaki-poulet-cheese.jpg",
 "aromaki/Crevette surimi": "images/aromaki-crevette-surimi.jpg",
 "aromaki/Saumon crevette": "images/aromaki-saumon-crevette.jpg",
 "aromaki/Saint-Jacques": "images/aromaki-saint-jacques.jpg",
 "aromaki/Crabe": "images/aromaki-crabe.jpg",
 "aromaki/Saumon épinard": "images/aromaki-saumon-epinard.jpg",
 "aromaki/Aromaki cheddar": "images/aromaki-aromaki-cheddar.jpg",
 "aromaki/Aromaki nori": "images/aromaki-aromaki-nori.jpg",
 "aromaki/Aromaki anguille": "images/aromaki-aromaki-anguille.jpg",
 "maki/Makislim végétarien": "images/maki-makislim-vegetarien.jpg",
 "maki/Makislim chicken": "images/maki-makislim-chicken.jpg",
 "maki/Makislim crevettes": "images/maki-makislim-crevettes.jpg",
 "maki/Makislim saumon avocat": "images/maki-makislim-saumon-avocat.jpg",
 "assortiments/California mixte, 12 pièces": "images/assortiments-california-mixte-12-pieces.jpg",
 "assortiments/Fry lovers, 22 pièces": "images/assortiments-fry-lovers-22-pieces.jpg",
 "assortiments/Maki mixte, 24 pièces": "images/assortiments-maki-mixte-24-pieces.jpg",
 "assortiments/Tokyo Sushi, 22 pièces": "images/assortiments-tokyo-sushi-22-pieces.jpg",
 "assortiments/Nigiri saumon, 10 pièces": "images/assortiments-nigiri-saumon-10-pieces.jpg",
 "assortiments/Assortiment vegan, 22 pièces": "images/assortiments-assortiment-vegan-22-pieces.jpg",
 "assortiments/Sashimi saumon, 10 pièces": "images/assortiments-sashimi-saumon-10-pieces.jpg",
 "assortiments/Nigiri mixte, 10 pièces": "images/assortiments-nigiri-mixte-10-pieces.jpg",
 "assortiments/Assortiment, 28 pièces": "images/assortiments-assortiment-28-pieces.jpg",
 "nouilles/Nouilles sautées": "images/nouilles-nouilles-sautees.jpg",
 "nouilles/Nouilles saté thaï": "images/nouilles-nouilles-sate-thai.jpg",
 "nouilles/Mi xao": "images/nouilles-mi-xao.jpg",
 "nouilles/Pad thaï": "images/nouilles-pad-thai.jpg",
 "nouilles/Vermicelles de Chine": "images/nouilles-vermicelles-de-chine.jpg",
 "nouilles/Chop suey": "images/nouilles-chop-suey.jpg",
 "nouilles/Riz cantonais": "images/nouilles-riz-cantonais.jpg",
 "desserts/Banoffee pie": "images/desserts-banoffee-pie.jpg",
 "desserts/Cheesecake": "images/desserts-cheesecake.jpg",
 "desserts/Tiramisu": "images/desserts-tiramisu.jpg",
 "desserts/Salade de fruits": "images/desserts-salade-de-fruits.jpg",
 "desserts/Tarte au citron": "images/desserts-tarte-au-citron.jpg",
 "desserts/Nougat glacé": "images/desserts-nougat-glace.jpg",
 "desserts/Maki Nutella banane, 5 pièces": "images/desserts-maki-nutella-banane-5-pieces.jpg",
 "desserts/Crème brûlée": "images/desserts-creme-brulee.jpg",
 "desserts/Fondant au chocolat": "images/desserts-fondant-au-chocolat.jpg",
 "brochettes/Bœuf fromage": "images/brochettes-boeuf-fromage.jpg",
 "brochettes/Poulet fromage": "images/brochettes-poulet-fromage.jpg",
 "brochettes/Poulet": "images/brochettes-poulet.jpg",
 "brochettes/Bœuf": "images/brochettes-boeuf.jpg",
 "brochettes/Boulette de poulet": "images/brochettes-boulette-de-poulet.jpg",
 "brochettes/Saumon": "images/brochettes-saumon.jpg",
 "brochettes/Thon": "images/brochettes-thon.jpg",
 "brochettes/Saint-Jacques": "images/brochettes-saint-jacques.jpg",
 "brochettes/Poisson blanc": "images/brochettes-poisson-blanc.jpg",
 "brochettes/Thaï": "images/brochettes-thai.jpg",
 "brochettes/Crevette": "images/brochettes-crevette.jpg",
 "speciaux/Avocado": "images/speciaux-avocado.jpg",
 "speciaux/Fresh": "images/speciaux-fresh.jpg",
 "speciaux/Crunchy roll": "images/speciaux-crunchy-roll.jpg",
 "speciaux/Osaka": "images/speciaux-osaka.jpg",
 "speciaux/Mango roll": "images/speciaux-mango-roll.jpg",
 "speciaux/Tokyo roll": "images/speciaux-tokyo-roll.jpg",
 "speciaux/Kani roll": "images/speciaux-kani-roll.jpg",
 "speciaux/Saint-Jacques roll": "images/speciaux-saint-jacques-roll.jpg",
 "speciaux/Anaconda": "images/speciaux-anaconda.jpg",
 "speciaux/Special rolls": "images/speciaux-special-rolls.jpg",
 "speciaux/Sunset": "images/speciaux-sunset.jpg",
 "speciaux/Triangle roll": "images/speciaux-triangle-roll.jpg",
 "speciaux/Hanami roll": "images/speciaux-hanami-roll.jpg",
 "speciaux/Crabe meat roll": "images/speciaux-crabe-meat-roll.jpg",
 "speciaux/Bling bling": "images/speciaux-bling-bling.jpg",
 "speciaux/Futomaki": "images/speciaux-futomaki.jpg",
 "speciaux/Futomaki anguille": "images/speciaux-futomaki-anguille.jpg",
 "speciaux/Futomaki ebi rolls": "images/speciaux-futomaki-ebi-rolls.jpg",
 "speciaux/Nakiyama (4 pièces)": "images/speciaux-nakiyama-4-pieces.jpg",
 "fry/Fry ebi fry": "images/fry-fry-ebi-fry.jpg",
 "fry/Fry shaky fry": "images/fry-fry-shaky-fry.jpg",
 "fry/Tiger eye": "images/fry-tiger-eye.jpg",
 "fry/Aromaki pané": "images/fry-aromaki-pane.jpg",
 "fry/Dragon eye": "images/fry-dragon-eye.jpg",
 "fry/Casablanca": "images/fry-casablanca.jpg",
 "fry/La volcano roll": "images/fry-la-volcano-roll.jpg",
 "fry/L’étoile de mer": "images/fry-letoile-de-mer.jpg",
 "pizza/Pizza de luxe": "images/pizza-pizza-de-luxe.jpg",
 "pizza/Pizza saumon": "images/pizza-pizza-saumon.jpg",
 "pizza/Pizza mozzarella": "images/pizza-pizza-mozzarella.jpg",
 "pizza/Pizza royal": "images/pizza-pizza-royal.jpg",
 "maki/Saumon": "images/maki-saumon.jpg",
 "maki/Avocat": "images/maki-avocat.jpg",
 "maki/Surimi": "images/maki-surimi.jpg",
 "maki/Cheese": "images/maki-cheese.jpg",
 "maki/Saumon avocat": "images/maki-saumon-avocat.jpg",
 "maki/Crevette panée": "images/maki-crevette-panee.jpg",
 "maki/Saumon cuit": "images/maki-saumon-cuit.jpg",
 "maki/Mangue": "images/maki-mangue.jpg",
 "maki/Anguille avocat": "images/maki-anguille-avocat.jpg",
 "maki/Concombre cheese": "images/maki-concombre-cheese.jpg",
 "maki/Poulet pané": "images/maki-poulet-pane.jpg",
 "maki/Crevette avocat": "images/maki-crevette-avocat.jpg",
 "maki/Œufs de saumon": "images/maki-oeufs-de-saumon.jpg",
 "maki/Crabe": "images/maki-crabe.jpg",
 "maki/Crevette pochée": "images/maki-crevette-pochee.jpg",
 "maki/Thon": "images/maki-thon.jpg",
 "maki/Concombre avocat": "images/maki-concombre-avocat.jpg",
 "maki/Anguille": "images/maki-anguille.jpg",
 "poissons/Pavé de thon": "images/poissons-pave-de-thon.jpg",
 "poissons/Calamars à la thaïlandaise": "images/poissons-calamars-a-la-thailandaise.jpg",
 "poissons/Pavé de saumon": "images/poissons-pave-de-saumon.jpg",
 "poissons/Filet d’espadon": "images/poissons-filet-despadon.jpg",
 "poissons/Filet de saint-pierre": "images/poissons-filet-de-saint-pierre.jpg",
 "poissons/Filet de dorade": "images/poissons-filet-de-dorade.jpg",
 "poissons/Plat de Saint-Jacques, 3 pièces": "images/poissons-plat-de-saint-jacques-3-pieces.jpg",
 "poissons/Crevettes à l’ail": "images/poissons-crevettes-a-lail.jpg",
 "poissons/Filet de loup-bar": "images/poissons-filet-de-loup-bar.jpg"
};
