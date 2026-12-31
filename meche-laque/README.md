# Mèche & Laque, nail and hair salon example site

Static site, no build step. Open `index.html` through any web server (`python3 -m http.server`).

- `js/config.js`: WhatsApp number, address, hours, nail shapes and models, cuts, extras, prices. French and English texts.
- `js/relief.js`: WebGL. Lays a real photo on a relief made from its depth map, lights its outline, and paints the eight nail models with moving light.
- `js/scene.js`: the opening (she leaves, the hand arrives), the five nail shapes, the painted buttons. Without WebGL the `p142-m` and `p144-m` photos are shown.
- `js/varnish.js`: repaints the small nails on the phone photo.
- `images/w<number>-depth.webp` is the relief, `images/w<number>-nails.webp` the nail map (light, position, mask), `images/f-<shape>.webp` one nail tip.
- `js/main.js`: the haircut lookbook (each page is cut in two by scroll), prices, the phone booking and the WhatsApp message. English version: `?lang=en`.
- With no WhatsApp number set, WhatsApp opens and asks for a contact (demo mode).

Invented brand and prices. Photos from Pexels (free commercial use), numbers:
15783142 (opening), 15783144 (trying the varnish), 15783139 (mirror), 17217971, 15783141, 7255688, 16534348, 16534352 (cuts), 8217475 (phone).
Backgrounds were removed, light and nail colours changed, some photos mirrored; faces were not altered. The five nail tips are data images lit by the same shader.
Fonts: Bodoni Moda, Imperial Script and Instrument Sans (SIL Open Font License).
