/* English texts (?lang=en). French lives in index.html. L = short texts used by main.js. */
window.EN = {
  skip: "Skip to the trip", n1: "The trip", n2: "When to go", n3: "The camp",
  h1: "560&nbsp;km<br>before the&nbsp;sand.", lead: "Between Marrakech and the dunes there is a 2,260 m pass, a village made of earth and a gorge. Tizerg drives you there, and stops at all of them.", cta: "Build my trip", alt: "above sea level",
  t1: "How many days do&nbsp;you&nbsp;have?", no: "Two days means about 18 hours in a car for one night there. We would rather say no. Add one day and it becomes a trip.", to3: "See 3 days", from: "Start", back: "Finish",
  t2: "Which month?", src: "Average afternoon temperature in Merzouga (1991-2020 averages).",
  t3: "Switch off the&nbsp;tent.", t3p: "The nearest village is far away. When the last lamp goes out, this is what is left.", lamp: "Lamp",
  t4: "Your night, your car", oCamp: "At the camp", oCar: "On the road",
  t5: "Where do we pick you&nbsp;up?", ppl: "Travellers", name: "Your first name", where: "Pick-up place (hotel, riad, station)", send: "Send on WhatsApp", fine: "Nothing to pay now. We reply with the free dates.",
  t6: "Before you go", q1: "What is included?", a1: "The car, the driver, fuel, the nights, dinners and breakfasts. Lunches, drinks and travel insurance are up to you.",
  q2: "What if I don’t want to ride a camel?", a2: "We take you to the camp by 4x4, or on foot when the wind is calm. The price stays the same.",
  q3: "Can we bring children?", a3: "Yes. We suggest 4 days or more, to split the road, and a private car so you can stop when you need to.",
  q4: "What should I pack?", foot: "Tizi, the pass. Erg, the sea of sand. Tizerg is an invented agency: the site, prices and texts are an example.", by: "Site made by ilyas codes", dock: "Ask for it"
};
window.L = {
  fr: { min: "3 jours ou plus", days: "jours", day: "Jour", drive: "de route", none: "Aucune route", total: "km en tout", high: "point le plus haut", people: ["voyageur", "voyageurs"], per: "par personne", about: "environ", trip: "Voyage", month: "Mois", camp: "Camp", car: "Voiture", pick: "Départ", route: "Trajet", needName: "Il manque votre prénom.", hello: "Bonjour Tizerg, je voudrais ce voyage :", price: "Prix affiché sur le site", nightCamp: "camp", hours: function (h) { var m = h % 1 ? " 30" : ""; return Math.floor(h) + " h" + m; },
    say: ["Doux l’après-midi, froid la nuit : autour de 6 °C en janvier. Peu de monde.", "Chaud sans excès, et la nuit reste fraîche.", "Déjà fort l’après-midi. On marche tôt et tard.", "Très chaud : 29 °C la nuit en juillet. On part avant l’aube, ou vous choisissez un autre mois."],
    bag: ["Une doudoune et un bonnet pour la nuit, des couches pour la journée, des chaussures fermées.", "Un pull pour le soir, une veste pour le col, un chèche contre le vent.", "Du coton clair et long, un chapeau, un litre et demi d’eau par personne à portée de main.", "Du coton clair et long, un chapeau, de la crème solaire, et deux gourdes par personne."] },
  en: { min: "3 days or more", days: "days", day: "Day", drive: "driving", none: "No driving", total: "km in all", high: "highest point", people: ["traveller", "travellers"], per: "per person", about: "about", trip: "Trip", month: "Month", camp: "Camp", car: "Car", pick: "Pick-up", route: "Route", needName: "Your first name is missing.", hello: "Hello Tizerg, I would like this trip:", price: "Price shown on the site", nightCamp: "camp", hours: function (h) { return Math.floor(h) + " h" + (h % 1 ? " 30" : ""); },
    say: ["Mild afternoons, cold nights: around 6 °C in January. Few people.", "Warm but not too hot, and the nights stay cool.", "Already strong in the afternoon. We walk early and late.", "Very hot: 29 °C at night in July. We leave before dawn, or you pick another month."],
    bag: ["A down jacket and a hat for the night, layers for the day, closed shoes.", "A sweater for the evening, a jacket for the pass, a scarf against the wind.", "Long, light cotton, a hat, and a litre and a half of water per person within reach.", "Long, light cotton, a hat, sunscreen, and two bottles per person."] }
};
