# Deffa, made to measure aluminium windows (example site)
Idea: the visitor sees the window at its true size on a real wall, sets the width and height with a tape measure, picks colour and glass, and sends the list on WhatsApp. "Deffa" is the leaf of a door or window in Moroccan Arabic.

- js/config.js: WhatsApp number, models with their smallest and largest sizes, prices per m², colours, glass, extras. `showPrices: false` hides every price. `play`: cm taken off the opening (5 to 15 mm is usual).
- index.html (French) and js/text.js (English and shared words).
- js/wall.js: draws the window in centimetres with the camera of the photo (Canvas 2D, only when something changes).
- js/main.js: choices, tape measure, three-point measuring, list, WhatsApp message. The list stays in the visitor's browser.
- Workshop drawing: the dashed triangle has its base on the hinges and its point on the handle.
- Not real: the workshop, address, hours and prices. The sizes a model accepts are examples too, to be set with the workshop.

Photos: Pexels 6373655 (room, blank panel retouched out), 14601014, 34059509, 37684114 (views), 6373675 (wood grain), 9729601, 9729566, 9729573, 9729565 (workshop).
Fonts: Sofia Sans Semi Condensed and Extra Condensed (SIL Open Font License).
