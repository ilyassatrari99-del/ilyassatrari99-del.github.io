# Tizerg, Sahara trips agency example site

Static site, no build step. Open `index.html` through any web server (`python3 -m http.server`).

- `js/config.js`: WhatsApp number, prices, camps, cars, road profile, stops, days of each trip, months. French and English.
- `js/road.js`: the scroll scene. Five photographs with their sky removed, stacked like ridges. Only transform and opacity change (no WebGL, no video), so it stays light on phones.
- `js/main.js`: trip builder, relief of the chosen trip, price, month, lamp, WhatsApp message. `js/text.js`: English texts (`?lang=en`).
- With no WhatsApp number set, WhatsApp opens and asks for a contact (demo mode).

Invented agency and prices. Distances, altitudes and driving times are real but rounded: check them before using the site for a real agency.
Afternoon temperatures: weather-and-climate.com, 1991-2020 averages for Merzouga.
Photos from Pexels (free commercial use), numbers: 36338948 (Koutoubia), 30254940 (Atlas road), 29107896 (Ait Ben Haddou), 30369008 (Todra),
4869960, 15848441, 9726809, 29107888 (dunes), 18671249 (camp), 11181888 (tent), 27103101 (stars), 30765924 (Ifrane).
Changes: skies removed, light and colour adjusted, palms repeated on wide screens, tent lamp turned off and starry sky added for the night slider.
Fonts: Sofia Sans, Sofia Sans Extra Condensed, Cairo (SIL Open Font License).
