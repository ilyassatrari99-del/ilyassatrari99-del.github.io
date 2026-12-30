# Refda, gym example site

Invented gym. The visitor loads a bar: every colour plate is one option of the membership, the price adds up, and scrolling makes the athlete lift the bar with exactly those plates on it. Then a rolling seven-day timetable, the rooms, and a free session booked on WhatsApp.

Static site, no build step: `python3 -m http.server`, then open `/refda/`. English: `?lang=en`.

- Change number, address, hours, prices, plates and classes: `js/config.js`.
- English texts: `js/text.js`. French texts: `index.html`.
- The bar and the lift: `js/lift.js` (plain images moved with CSS transforms, no WebGL). Page logic: `js/main.js`.
- The four plate names (COURS, BOXE, COACH, SAUNA) are part of the images. To rename one, change `WORD` in `source-tools/plates.py` and run it again. Same for the name REFDA.

Photos: Pexels 4944004, 4944006, 4944312 (the lift, retouched: maker's name removed, colour plates made from the real one), 4162451, 17802645, 35270168, 4720236. Font: Archivo (SIL Open Font License, `fonts/OFL.txt`).
Order of the image scripts: get.py, bi.py, g2.py, g3.py (masks), clean.py, plates.py.
