# Fouar, hammam and spa example site

Static site, no build step. Open `index.html` through any web server (`python3 -m http.server`).

- `js/config.js`: WhatsApp number, address, women's and men's hours for each day, private room, treatments, prices, minutes, ready-made buckets. French and English names.
- `js/glass.js`: WebGL2. The steamed-up glass that a finger wipes, the name written on it, three rooms given depth by a depth map, steam, moving pool water. One draw call per frame; the picture gets lighter by itself on a slow phone and stops when it is off screen.
- `js/main.js`: the bucket, the week, the booking and the WhatsApp message. `js/text.js`: English texts (`?lang=en`).
- With no WhatsApp number set, WhatsApp opens and asks for a contact (demo mode).
- Without WebGL2 the rooms are still photographs and everything else works.
- The name written on the glass is the list of strokes `NAME` in `js/glass.js` (box 1000 x 400).

Invented hammam, address and prices. Photos from Pexels (free commercial use), numbers:
7598373, 11774389, 18320915, 33852650 (rooms), 15528975 (bucket and towel), 15528967 (basin),
16244097 (soap), 5928029 (clay), 6621308 (coffee, oil bottle), 5649524 (rosebuds), 9475388 (pumice), 30982095 (fouta).
Changes: cropped, colours of the hot room and soap warmed, objects cut out.
Fonts: El Messiri and Hanken Grotesk (SIL Open Font License).
