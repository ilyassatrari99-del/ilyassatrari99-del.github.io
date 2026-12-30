# Mèche & Laque, nail and hair salon example site

Static site, no build step. Open `index.html` through any web server (`python3 -m http.server`).

- `js/config.js`: WhatsApp number, address, hours, nail shapes and models, cuts, extras, prices. French and English texts.
- `js/relief.js`: WebGL. Lays a real photo on a relief made from its depth map, and paints the eight nail models with moving light.
- `js/scene.js`: the opening portrait, floating nails, the ring of five hands (one per nail shape) and the haircuts in 3D. Without WebGL the `*-flat.webp` photos are shown.
- `js/varnish.js`: repaints the small nails on the phone photo.
- `images/<name>-depth.webp` is the relief, `images/<name>-nails.webp` the nail map (light, position, mask), `images/f-<shape>.webp` one floating nail.
- `js/main.js`: the opening, the cut line, the two time tracks, the phone booking and the WhatsApp message. English version: `?lang=en`.
- With no WhatsApp number set, WhatsApp opens and asks for a contact (demo mode).

Invented brand and prices. Photos from Pexels (free commercial use), numbers:
16534358 (opening), 3997386 (square), 17010953 (oval), 41062006 (almond), 34997562 (ballerina), 32875639 (stiletto), 8217475 (phone), 17217971, 15783142, 30789672, 20165103, 15422148 (cuts),
34885847, 7255688, 34997562, 16534348, 35031988, 16534352, 13038494 (photo fan).
Backgrounds were removed and nail colours changed, faces were not altered. The silver bob was cropped at the crown: the hair outline was completed by hand.
Fonts: Elsie, Elsie Swash Caps and Albert Sans (SIL Open Font License).
