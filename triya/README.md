# Triya, reception hall and catering example site

Static site, no build step. Open `index.html` through any web server (`python3 -m http.server`).

- `js/config.js`: WhatsApp number, hall size, prices, cloth colours, centrepieces, dishes, extras, occasions. French and English names.
- `js/hall.js`: WebGL. One photograph with a depth map: camera move, eight chandeliers lit one by one, cloth colour, table settings.
- `js/plan.js`: canvas. A table painted from real photographs, then repeated into a floor plan for the number of guests.
- `js/main.js`: choices, estimate, scroll and the WhatsApp message. `js/text.js`: English texts (`?lang=en`).
- With no WhatsApp number set, WhatsApp opens and asks for a contact (demo mode).
- Without WebGL the hall is a still photograph and everything else works.

Invented hall, address, terms and prices. Photos from Pexels (free commercial use), numbers:
19569865 (hall), 2306279, 2306281, 2306282, 16120244, 16120242 (centrepieces, glass), 4717554, 4717555 (plate, chair, dish),
2306286, 14646742, 4717557, 14646746 (extras); dishes: 30906051, 38855296, 36984667, 14855604 and others listed in ../midatna/README.md.
Changes: objects cut out and set on the tables, one person and some equipment removed from the hall, light recalculated.
Fonts: Yeseva One and Commissioner (SIL Open Font License).
