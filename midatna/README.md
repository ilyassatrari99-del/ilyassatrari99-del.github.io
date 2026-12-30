# Midatna, Moroccan home cooking example site

Static site, no build step. Open `index.html` through any web server (`python3 -m http.server`).

- `js/config.js`: WhatsApp number, address, opening hours, dishes, prices, suggested tables, scenes. French and English texts.
- `js/meal.js`: the meal by scroll: lid, plates, ingredients, zellige change of colour.
- `js/plate.js`: WebGL, dish photos given height by a depth map (`images/d-*.webp`). Flat photos without WebGL.
- `js/main.js`: the turning tray, the booking and the WhatsApp message. English version: `?lang=en`.
- With no WhatsApp number set, WhatsApp opens and asks for a contact (demo mode).

Invented restaurant, prices and address. Photos from Pexels (free commercial use), numbers:
38855294, 38855296, 38855298 (table, plates, hand and lid), 36984667 (couscous), 14855604 (seffa), 30906051 (teapot),
6475298 (tray), 18320911 (room), 30593208 (tea), 5498004, 5475170, 4033326, 15792768, 15707374, 4197822, 6740693, 33434038 (ingredients).
Changes: cut out, colours lifted, hidden parts of two rims and of the tray filled from the same photos.
Fonts: Rakkas and Schibsted Grotesk (SIL Open Font License).
