# HelloRabat, version 3: rooms, prices, booking

Static site (HTML, CSS, JavaScript, no build step). Open `index.html` through any web server.

- First screen: six apartments with their price, photos of every room, calendar, total and booking button.
- Compare the same room in the six apartments, board of free nights, price table by length of stay, map.
- `js/config.js`: prices, discounts, texts of the apartments, colours, WhatsApp number (`whatsapp`, digits only).
- `js/i18n.js`: interface texts in French, English, Spanish and Arabic.
- `js/store.js`: bookings. In this example they stay in the visitor's browser; replace `load()` and `save()` with calls to a server for the real site.
- `proprietaire/`: owner's page (accept requests, close nights, change prices). It has no password in this example.
- Only Le Secret is a real apartment with its own photos. The other five, all prices and all bookings are samples (photos from Pexels, numbers on the page under "Crédits photo").
- Font: Readex Pro, SIL Open Font License (`fonts/OFL.txt`).
