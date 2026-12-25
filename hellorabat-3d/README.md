# HelloRabat 3D (version 2)

One day in Rabat on foot, in 3D, ending at the door of six apartments. Plain HTML, CSS and JavaScript: no build step, no library.

## Run it
Serve the folder with any static server (`python3 -m http.server`) and open `index.html`. Opening the file directly does not work, because browsers block WebGL pictures from `file://`.

## Files
- `js/config.js`: everything the owner may change (apartments, prices, the 15 places, hours, texts in 4 languages).
- `js/i18n.js`: interface texts in French, English, Spanish and Arabic.
- `js/walk.js`: small WebGL2 renderer. One photo + its depth map become a place the camera can enter; the big words hang inside the scene.
- `js/tour.js`: moves the camera from scene to scene.
- `js/store.js`: bookings and prices, kept in the visitor's browser in this example.
- `proprietaire/`: owner's page (requests, calendar, prices). No password in this example.
- `images/places`, `images/apt`: `name.webp`, `name-s.webp` (phones), `name-d.webp` (depth), `name-b.webp` (colours behind near objects).

## Before it becomes a real site
1. Set `whatsapp`, the real apartments, photos and prices in `js/config.js`; set `demo: false`.
2. Replace `load()` and `save()` in `js/store.js` with calls to a server, and protect `proprietaire/` with a password.
3. Check the walking times on site: they are estimates.
4. Remove the `noindex` line in `index.html`.

## Photos
Le Secret: the client's own photos. All others: Pexels (free licence), numbers in `js/config.js` under `credits`, shown on the page "Crédits photo". Depth maps: Depth Anything V2 Small (Apache 2.0).
