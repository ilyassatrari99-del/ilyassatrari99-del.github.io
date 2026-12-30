# Snina, dental clinic example site

Static site, no build step. Open `index.html` through any web server (`python3 -m http.server`).

- `js/config.js`: WhatsApp and phone numbers, address, hours, questions, instruments, care explained. French and English texts.
- `js/jaw.js`: the dental model, five real photographs with depth maps, drawn on demand in WebGL. It opens, turns, and tells which tooth is touched.
- `js/main.js`: the page and the WhatsApp message. English version: `?lang=en`.
- With no WhatsApp number set, WhatsApp opens and asks for a contact (demo mode).
- The site shows no prices, offers, reviews or before/after pictures, on purpose: the Moroccan dentists' code of ethics forbids advertising. Have the practice check every text, and the names of the instruments, before publishing it as theirs.

Invented brand. Photos from Pexels (free commercial use), numbers:
5794069, 5794071, 5794072, 5794073, 5794074 (model), 12374350 to 12374354 (instruments), 6502343 (implant), 19328507 (braces),
6529217 (X-ray, patient details removed), 37458356 (dentist, embroidered names removed).
Fonts: Titan One and Atkinson Hyperlegible Next (SIL Open Font License).
