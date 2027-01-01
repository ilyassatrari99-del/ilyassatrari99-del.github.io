/**
 * Receives the shop's orders in a Google Sheet.
 *
 * 1. Open a new Google Sheet, then Extensions > Apps Script. Paste this file and save.
 * 2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 * 3. Copy the address ending in /exec into `ordersEndpoint` in js/config.js.
 *
 * The prices are worked out again here, so a changed page cannot send a false total.
 */
var LADDER = [199, 349, 449];           // same as `ladder` in js/config.js
var FREE_FROM = 2;                      // same as `freeFrom`
var MAX_FEE = 50;                       // highest delivery fee in `cities`
var HEAD = ['Order', 'Date', 'Name', 'Phone', 'City', 'Address', 'Pairs', 'Glasses DH', 'Delivery DH', 'Total DH', 'Source', 'Status'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var o = JSON.parse(e.postData.contents);
    var items = Array.isArray(o.items) ? o.items.slice(0, LADDER.length) : [];
    if (!/^0[5-7]\d{8}$/.test(o.phone) || !items.length || !o.name || !o.city || !o.address) return reply({ ok: false, error: 'incomplete' });
    var price = LADDER[items.length - 1];
    var fee = items.length >= FREE_FROM ? 0 : Math.min(MAX_FEE, Math.max(0, Number(o.shipping) || 0));
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (!sheet.getLastRow()) sheet.appendRow(HEAD);
    sheet.appendRow([text(o.id), new Date(), text(o.name), text(o.phone), text(o.city), text(o.address), text(items.join(', ')), price, fee, price + fee, text(o.source), 'new']);
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: 'server' });
  } finally {
    lock.releaseLock();
  }
}

/** Plain text only: the apostrophe keeps the first 0 of phones and stops formulas typed in a form from running. */
function text(v) { return "'" + String(v == null ? '' : v).slice(0, 200); }

function reply(x) { return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON); }
