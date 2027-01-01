# Manzeh, apartment building (example site)
Idea: lights on means for sale. Pick a lit window, the floor comes out of the building, pick a room, step inside. The pool is on the roof. Residence, homes and prices are invented.

Run: any static server, for example `python3 -m http.server`, then open the folder. No build step, no library.

- `js/config.js`: WhatsApp number, homes (floor, bays, area, balcony, price, rooms), payment steps, French and English texts.
- `js/engine.js`: WebGL 2. The facade is one real photograph cut floor by floor; each room is a real photograph with a depth map.
- `js/main.js`: camera moves, tags, filters, list of homes, visit request.
- `img/`: `dusk-` (all windows dark) and `lit-` (homes for sale lit) facades; per room `X-s` (behind the balcony), `X-l` (inside), `X-d` (depth).
- Without WebGL 2 the still facade and the list of homes stay.

Before a real launch: fill `whatsapp` in `js/config.js` (country code, no +; empty = demo, nothing is sent), use the developer's own photographs, homes, prices and payment schedule, and replace the name, the address and the example notices.

Photos: Pexels. Facade 38340549 (two cluttered balconies replaced by tidy ones of the same building, a green neon removed, lamps switched on or off). Rooms 31817163, 31817155, 41389822, 31817168, 31817166, 7722160, 7722164, 7722155, 7060823, 7060822, 7060818, 7018387, 7018391, 8134985, 28054895, 28054888, 28054890, 40707546, 28054891, 40707548, 6283973, 6283972, 6283974, 7722153, 7534551, 7534543, 7534549, 7061669, 11018286, 7061668 (some brightened). They were taken in different places.
Depth maps: Depth Anything V2 Small (Apache 2.0).
Fonts: Sofia Sans, Sofia Sans Extra Condensed (SIL Open Font License).
