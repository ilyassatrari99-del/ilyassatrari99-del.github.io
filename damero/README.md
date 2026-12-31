# Damero, barbershop example site

Static site, no build step. Open `index.html` through any web server (`python3 -m http.server`).

- `js/config.js`: WhatsApp number, address, hours, services and prices, cuts, barbers. French and English texts.
- `js/film.js`: the opening. A camera moves by scroll through real photo layers: lamp, chair, wall, then into the mirror.
- `js/main.js`: price list with stamps, barber carousel, cuts, clock, booking steps and the WhatsApp message. English version: `?lang=en`.
- With no WhatsApp number set, WhatsApp opens and asks for a contact (demo mode).
- After changing a file, raise the `?v=` number on its link in `index.html`, so phones load the new one.

Invented brand, prices and team. Photos from Pexels (free commercial use), numbers:
30547746 (chair, wall and lamp, cut into layers), 4625614 (barber at work), 4625632 (close-up, product name removed),
16030380, 2076930, 5812312, 34149042 (barbers, one shirt logo removed),
11333875, 5337944, 39559309, 7460149 (cuts), 16372624, 8552626, 1319459 (tools).
Fonts: Sofia Sans Extra Condensed and Instrument Sans (SIL Open Font License).
