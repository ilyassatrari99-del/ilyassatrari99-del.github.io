# Longswell, crewed yacht charter site (demo)

Invented company. Four yachts lie on a real-time 3D sea. Scrolling sails from one to the next and from morning to night, two sliders set the hour and the wind, "Step aboard" walks through rooms with depth, "Jump in" goes underwater, and a sea chart prices a day from the stops you pick.

## Run it
Open the folder with any static server, for example `npx serve .`, then visit the address it prints. No build step, no libraries.

## Change it
- `js/config.js`: yachts, prices, speeds, guests, skies for each hour, islands and stops of the chart, texts, WhatsApp number.
- `css/style.css`: look. `js/sea.js`: the ocean and underwater shaders (WebGL2). `js/depth.js`: rooms from a photo and its depth map. `js/main.js`: scroll, sliders, boarding. `js/chart.js`: chart, route finding, price, request form.
- New yacht: a side-on photo cut out on a transparent background in `images/boats/<id>.webp`, plus `<id>-lit.webp` with only its lamps for the night, then an entry in `config.js`.
- New room: `images/rooms/<room>.webp` and its depth map `<room>-d.jpg`.
- Without WebGL2 the site falls back to flat photos. With reduced motion the camera moves are skipped.

## Before a real launch
- Set `whatsapp` in `js/config.js`. While it is empty the site is in demo mode and sends nothing.
- Yachts, prices, speeds and places are examples. Dates are not checked against a calendar. A real site needs a booking system behind the form.
- Replace the photos with the client's own boats.

## Photos
All from Pexels (free for commercial use, changes allowed, credit not required). Numbers are the Pexels photo IDs.
Yachts: Longswell 15564500, Tern 6752179, Marigold 9600225, Greywether 15883432.
Skies: morning 10880743, noon 10229605, gold 30490354, sunset 7197243, dusk 5116972.
Rooms: deck 6752176, saloon 6510311, cabin 6510302, terrace 40548274, walk 18681297, bow 6750217, foredeck 238367, galley 23626408, dinner 17461431, underwater 5231680.
Changes: names, sail number, maker marks and flags removed, buildings and a hill cut out, the top rail of Greywether redrawn, a logo removed from the bow photo. The rooms were photographed on different boats and places.
Depth maps made with Depth Anything V2 Small (Apache 2.0). Font: Ysabeau (SIL Open Font License).
