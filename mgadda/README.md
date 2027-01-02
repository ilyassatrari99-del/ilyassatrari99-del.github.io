# Mgadda

Demo of a till-closing tool for cafés, snacks and shops. "Mgadda" means "level, even" in Darija: the bubble sits between the marks when the drawer matches the ticket.

1. The employee photographs the closing ticket.
2. They count the notes and coins in the drawer.
3. They note what was paid out of the till.
4. The owner receives sales, gap, explanation and shopping list on WhatsApp.

**Real:** reading the ticket (Tesseract OCR in the browser, the photo never leaves the device), all sums, the WhatsApp message.
**Invented:** the three shops, their morning stock and recipes, the 13 previous days. Nothing is saved.

French by default, Darija with `?lang=ar`.

## Files

- `js/reader.js` photo to figures (paper detection, clean-up, up to three readings until the figures agree)
- `js/data.js` the example shops: float, count, recipes, stock, history
- `js/text.js` every word, in both languages
- `js/app.js` sums, message, screens
- `reader/` Tesseract.js and the French model, served from this site (Apache 2.0)

Run locally with any static server, for example `python3 -m http.server`, then open `/mgadda/`.
