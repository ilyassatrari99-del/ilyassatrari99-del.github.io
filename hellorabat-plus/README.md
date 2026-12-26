# HelloRabat, version 4

Proposal, unlisted (noindex). Plain HTML, CSS and JavaScript, no build step. Open `index.html` through any web server.

- `js/config.js`: apartments, prices, discounts, sample bookings, walking times, WhatsApp number, euro rate (indicative).
- `js/i18n.js`: every text in French, English, Spanish and Arabic.
- `js/hero.js`: first screen, one number (the hour) drives sky, sun, moon, stars, photo and letters.
- `js/app.js`: pages, calendar, comparison, booking, stay ticket.
- `js/walk.js`, `js/tour.js`: 3D visit made from photos and depth maps.
- `js/store.js`: apartments, prices (seasons, weekend), bookings, commissions, team, tasks, history. All kept in the visitor's own browser. A real site needs a small server here, which must also check rights and send the e-mails.
- `proprietaire/`: the agency's side, with one view per role (administrator, sales, reception, cleaning). No password in this proposal: the account is picked at the top of the page.
- `?de=CODE` after the address: a partner's personal link. Requests made within 30 days carry that partner's name.

An apartment added in the agency's side has no 3D visit (its photos have no depth map) and its texts are the same in the four languages.

Sample data: the team, partners, guests and figures of the agency's side, every price and booking, and all apartments except Le Secret (the client's own photos). Walking times and the walking sketch are estimates. No online payment.
Photos: Pexels, numbers in `config.js`. Fonts: SIL Open Font License, `fonts/OFL.txt`.
