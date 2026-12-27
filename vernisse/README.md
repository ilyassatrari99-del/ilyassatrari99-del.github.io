# Vernisse, luxury car hire (demo)

Invented company. Six cars stand in front of a painted wall, one paint for each car. Scrolling moves from car to car, a glowing arch slides over the bodywork, "Sit inside" opens the cabin, and one box books the car on WhatsApp.

## Run it
Open the folder with any static server, for example `npx serve .`, then visit the address it prints. No build step, no libraries. The whole site weighs about 1.3 MB and the first car loads first.

## Change it
- `js/config.js`: cars, prices, seats, wall colours, discounts, handover places, currency, WhatsApp number.
- `css/style.css`: look. `js/main.js`: scroll, light, booking. `js/hall.js`: the 3D hall (WebGL2). `js/depth.js`: the cabin view.
- `js/shells.js`: shape of each car, written by the prep script. A new car needs a front three-quarter photo and that script.
- `images/cars/<id>.webp` is the cut-out photo, `-n` its surface direction and depth, `-g` where it shines. `images/seats/<id>.webp` is the cabin, `-d` its depth.
- Without WebGL2 the site shows the plain photos. With reduced motion the camera jumps instead of gliding.

## Before a real launch
- Set `whatsapp` in `js/config.js`. While it is empty the site is in demo mode and sends nothing.
- Prices, terms and seats are examples. Dates are not checked against a calendar.
- Replace the photos with the client's own cars.

## Photos
All from Pexels (free for commercial use, changes allowed, credit not required). Numbers are the Pexels photo IDs.
Cars: Cinnabar 10899873, Buttermilk 18509923, Bottle 11583778, Cobalt 10836789, Tortoise 18776099, Ink 18369292.
Cabins: Cinnabar 17856978, Buttermilk 4141987, Bottle 36646941, Cobalt 31779519, Tortoise 8065769, Ink 5213025.
Changes: backgrounds, most maker badges, lettering and number plates removed or replaced, three cars mirrored, light redrawn. A cabin photo was not taken in the same car as the outside photo.
Depth maps made with Depth Anything V2 Small (Apache 2.0). Fonts: Zalando Sans and Zalando Sans Expanded (SIL Open Font License).
