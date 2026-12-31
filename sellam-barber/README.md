# Sellam Barber, site proposal

Static site, no build step. Open `index.html` through any web server (`python3 -m http.server`).
Unlisted proposal: `noindex`, no card on the home page.

- `js/config.js`: WhatsApp number, hours, services, prices, cuts.
- `js/film.js`: the opening. A real photo of a lit barber pole, its stripes redrawn on a canvas so they turn.
- `js/main.js`: open or closed state (Oujda time), price list, cuts, booking form and WhatsApp message.
- After changing a file, raise its `?v=` number in `index.html`.

Name, address, phone and hours come from the public Google Maps listing (31 Dec 2026), to be confirmed by the shop.
Services, prices and photos are examples. The name is plain type, not the shop's logo.

Photos (Pexels licence): 31399656 (pole), 7447141 and 18503633 (opening), 12074386, 6487911, 7956486, 11373111 (cuts), 7697712, 4730937 (tools).
Font: Archivo (SIL Open Font License).
