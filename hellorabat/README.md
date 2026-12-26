# HelloRabat, website proposal

Six apartments to rent, shown as six windows of a building. A lit window is a free apartment for the chosen dates.
Plain HTML, CSS and JavaScript. No build step.

The opening is a real photo of the Hassan Tower with a depth map: the name stands behind the columns, night falls with the scroll, the tower lights up, the camera moves in and the building appears (`js/city.js`, own small WebGL shader). Without WebGL a still picture is shown; with reduced motion nothing moves.

    index.html            page shell
    css/style.css         design
    js/config.js          name, WhatsApp, prices, apartments, sample bookings, places (edit this one)
    js/i18n.js            texts in French, English, Spanish, Arabic
    js/store.js           availability, prices, requests (browser storage in this example)
    js/city.js            the opening
    js/app.js             home, apartment pages, gallery (#/galerie), photo credits (#/credits), calendar, request and contact forms
    proprietaire/         owner's page: accept requests, close nights, change prices
    images/               ville (opening), quartier (sights), facade, window frames with clear glass, rooms, Rabat

## Run it
`python3 -m http.server 8000` in this folder, then open http://localhost:8000

## Before it becomes a real site
- Replace names, texts, prices, districts, photos and walking times with the client's own. Only the name HelloRabat, and Le Secret as a studio in Hassan, were seen in material shown by the client; everything else is a sample. The floor plan of Le Secret is a guess from the photos, its surface is hidden (`size: 0`) until known. Its beds, floor, equipment and address come from the client's Airbnb page and messages; its price and bookings are samples. "No parties", "no smoking", "no pets" and the quiet hours were read in the video: ask the client to confirm.
- Put the WhatsApp number in `js/config.js`, empty the `busy` lists, set `demo: false`, remove the `robots` tag.
- Walking times are estimates from Avenue Allal Ben Abdellah.
- Requests, closed nights and prices are kept in one browser only. A real site needs a small server and a password for the owner's page: replace `load()` and `save()` in `js/store.js`. There is no online payment.

## Photos (Pexels, free commercial use)
Opening 20580492 (straightened, scaffold hidden), its sky replaced by 19068576; night, floodlights and depth added by retouching (script: source-tools/tour.py in the project files). The closing picture is 14722175. Depth map made with Depth Anything V2 Small (Apache 2.0).
Facade 8983882 (mirrored, wall extended, dusk version made from it).
Le Secret uses the client's own photos (white rounded corners cropped out). Zitoun 41380032 41380027 41380025 41380023.
Louz 18470969 18470980 18470955 18470954 18470965. Rommane 7534559 7534540 7534562 7534541 7534552 7534565.
Naânaâ 10117724 10117722 10117726 10117736. Yasmine 7061335 7061330 7061339 7061338.
Rabat 12504063 31027327 14722175 30550618 34024382 30460910 19068578 34011222.
Font: Alexandria (SIL Open Font License, see fonts/OFL.txt).
