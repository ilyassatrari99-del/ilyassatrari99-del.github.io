# Ghamza, example shop for cash-on-delivery sellers

Static site, no build step. French, Arabic (`?lang=ar`) and English (`?lang=en`).

- `index.html`: the shop. Six pairs opened by scroll, a look through each lens, an order in four fields.
- `vendeur.html`: what the seller receives: orders, status, WhatsApp confirmation, file for Excel, profit per advert. Customers marked "exemple" are invented.
- `js/config.js`: prices, cities and delivery fees, products, WhatsApp number, Google Sheets address, Meta and TikTok pixel ids.
- `js/text.js`: Arabic and English texts. French is in `index.html`.
- `integrations/google-sheet.gs`: receives orders in a Google Sheet; the steps are at the top of the file.

Demo mode (`ordersEndpoint` empty): orders stay in the visitor's own browser. For a real shop set `ordersEndpoint` and put `vendeur.html` behind a password with a real data source, or leave it out: it only reads orders from the browser it is opened in.

Adverts: links such as `?utm_source=tiktok` are recorded with each order.

Invented brand, prices and terms. Photos from Pexels (free commercial use), numbers: 22856116 (Kohl), 9769856 (Naânaâ), 1864848 (Yasmine), 1926768 (Safran), 9761338 (Ward), 15390203 (Zitoun), 30557503 (Agadir beach). Backgrounds were removed, light and contrast adjusted, and cropped shoulders rounded; faces and glasses were not altered.
Fonts: Lalezar and Zain (SIL Open Font License).
