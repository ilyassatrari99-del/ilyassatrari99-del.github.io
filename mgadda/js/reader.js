/* Reads a till closing ticket from a photo, entirely inside the browser.
   readTicket(file, onProgress) -> { date, tickets, total, cash, card, items:[{name, qty, amount}], text } */
(function () {
  'use strict';

  const BASE = new URL('reader/', document.baseURI).href;
  let workerPromise = null;
  let progressCallback = null;

  function getWorker() {
    if (!workerPromise) {
      workerPromise = Tesseract.createWorker('fra', 1, {
        workerPath: BASE + 'worker.min.js',
        corePath: BASE,
        langPath: BASE,
        workerBlobURL: false,
        logger: (m) => {
          if (m.status === 'recognizing text' && progressCallback) progressCallback(m.progress);
        },
      }).then(async (worker) => {
        await worker.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
        return worker;
      });
      workerPromise.catch(() => { workerPromise = null; });
    }
    return workerPromise;
  }

  /* ---------- picture preparation ---------- */

  async function toCanvas(file, maxSide) {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const ratio = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * ratio);
    canvas.height = Math.round(bitmap.height * ratio);
    canvas.getContext('2d', { willReadFrequently: true }).drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas;
  }

  /* whiteness: uses the darkest colour channel, so yellow wood does not pass for white paper. */
  function greyOf(canvas, whiteness) {
    const { width, height } = canvas;
    const data = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, width, height).data;
    const grey = new Uint8ClampedArray(width * height);
    for (let i = 0; i < grey.length; i++) {
      grey[i] = whiteness
        ? Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2])
        : data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11;
    }
    return { grey, width, height };
  }

  /* The paper is normally the largest bright area: find its box so the table around it is ignored. */
  function findPaper(canvas) {
    const small = document.createElement('canvas');
    const k = 200 / Math.max(canvas.width, canvas.height);
    small.width = Math.max(1, Math.round(canvas.width * k));
    small.height = Math.max(1, Math.round(canvas.height * k));
    small.getContext('2d', { willReadFrequently: true }).drawImage(canvas, 0, 0, small.width, small.height);
    const { grey, width, height } = greyOf(small, true);

    const histogram = new Array(256).fill(0);
    grey.forEach((v) => histogram[v]++);
    let sum = 0;
    histogram.forEach((n, v) => { sum += n * v; });
    let weight = 0, partial = 0, best = -1, threshold = 128;
    for (let v = 0; v < 256; v++) {
      weight += histogram[v];
      const rest = grey.length - weight;
      if (!weight || !rest) continue;
      partial += v * histogram[v];
      const gap = partial / weight - (sum - partial) / rest;
      const score = weight * rest * gap * gap;
      if (score > best) { best = score; threshold = v; }
    }

    const seen = new Uint8Array(grey.length);
    let paper = null;
    for (let start = 0; start < grey.length; start++) {
      if (seen[start] || grey[start] <= threshold) continue;
      const stack = [start];
      const box = { x0: width, y0: height, x1: 0, y1: 0, size: 0 };
      seen[start] = 1;
      while (stack.length) {
        const p = stack.pop();
        const x = p % width, y = (p / width) | 0;
        box.size++;
        if (x < box.x0) box.x0 = x; if (x > box.x1) box.x1 = x;
        if (y < box.y0) box.y0 = y; if (y > box.y1) box.y1 = y;
        for (const q of [x > 0 ? p - 1 : -1, x < width - 1 ? p + 1 : -1, p - width, p + width]) {
          if (q >= 0 && q < grey.length && !seen[q] && grey[q] > threshold) { seen[q] = 1; stack.push(q); }
        }
      }
      if (!paper || box.size > paper.size) paper = box;
    }
    const area = paper ? (paper.x1 - paper.x0) * (paper.y1 - paper.y0) : 0;
    if (!paper || area < grey.length * 0.1) return { x: 0, y: 0, w: canvas.width, h: canvas.height };
    const x = paper.x0 / k, y = paper.y0 / k;
    return { x, y, w: Math.min(canvas.width - x, (paper.x1 - paper.x0 + 1) / k), h: Math.min(canvas.height - y, (paper.y1 - paper.y0 + 1) / k) };
  }

  /* Local threshold: keeps the ink, drops shadows and folds. */
  function inkOnly(canvas, level) {
    const { grey, width, height } = greyOf(canvas);
    const sums = new Float64Array((width + 1) * (height + 1));
    for (let y = 0; y < height; y++) {
      let row = 0;
      for (let x = 0; x < width; x++) {
        row += grey[y * width + x];
        sums[(y + 1) * (width + 1) + x + 1] = sums[y * (width + 1) + x + 1] + row;
      }
    }
    const context = canvas.getContext('2d');
    const out = context.createImageData(width, height);
    const r = Math.round(width / 36);
    for (let y = 0; y < height; y++) {
      const y0 = Math.max(0, y - r), y1 = Math.min(height, y + r + 1);
      for (let x = 0; x < width; x++) {
        const x0 = Math.max(0, x - r), x1 = Math.min(width, x + r + 1);
        const mean = (sums[y1 * (width + 1) + x1] - sums[y0 * (width + 1) + x1] - sums[y1 * (width + 1) + x0] + sums[y0 * (width + 1) + x0]) / ((x1 - x0) * (y1 - y0));
        // Soft edge around the threshold reads better than pure black and white.
        const v = Math.max(0, Math.min(255, (grey[y * width + x] - mean * level) * 255 / (mean * 0.16)));
        const i = (y * width + x) * 4;
        out.data[i] = out.data[i + 1] = out.data[i + 2] = v;
        out.data[i + 3] = 255;
      }
    }
    context.putImageData(out, 0, 0);
    return canvas;
  }

  function prepare(source, paper, paperWidth, level) {
    const canvas = document.createElement('canvas');
    const scale = Math.min(2, paperWidth / paper.w);
    const margin = 30;
    canvas.width = Math.round(paper.w * scale) + margin * 2;
    canvas.height = Math.round(paper.h * scale) + margin * 2;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.fillStyle = '#eee';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(source, paper.x, paper.y, paper.w, paper.h, margin, margin, canvas.width - margin * 2, canvas.height - margin * 2);
    return inkOnly(canvas, level);
  }

  /* ---------- understanding the lines ---------- */

  const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const AMOUNT = /^-?(\d{1,3}(?: \d{3})+|\d+)[.,]\d{2}$/;
  const toNumber = (s) => parseFloat(s.replace(/ /g, '').replace(',', '.'));
  // Typical misreadings of digits, fixed only in words that are already mostly digits.
  function fixDigits(word) {
    const digits = (word.match(/\d/g) || []).length;
    if (digits < word.length / 2) return word;
    return word.replace(/[Oo]/g, '0').replace(/[Il|]/g, '1').replace(/S/g, '5').replace(/B/g, '8');
  }

  // "812,080", "494,08" : a slashed or smudged zero. Prices here end in 00 or 50, never in 0x.
  const fixCents = (word) => word.replace(/^(-?\d+[.,])0\d{1,2}$/, (_, whole) => whole + '00').replace(/^(-?\d+[.,]\d{2})[^\d]$/, '$1');

  /* Words of one line -> cells. "1" and "190,00" are one number when they nearly touch. */
  function cellsOf(words) {
    const letters = words.reduce((n, w) => n + w.text.length, 0) || 1;
    const charWidth = words.reduce((n, w) => n + (w.bbox.x1 - w.bbox.x0), 0) / letters;
    const cells = [];
    for (const w of words) {
      const text = fixCents(fixDigits(w.text.replace(/[“”"«»_]/g, '').replace(/(\d)(DH|MAD|DHS)$/i, '$1')));
      if (!text || /^[^\p{L}\d]+$/u.test(text)) continue;
      const last = cells[cells.length - 1];
      const gap = last ? w.bbox.x0 - last.x1 : 0;
      if (last && gap < charWidth * 1.9 && /^-?\d{1,3}$/.test(last.text) && /^\d{3}([.,]\d{0,2})?$/.test(text)) {
        last.text += ' ' + text;
        last.x1 = w.bbox.x1;
      } else if (last && gap < charWidth * 2.5 && /^-?[\d ]+[.,]$/.test(last.text) && /^\d{2}$/.test(text)) {
        last.text += text;
        last.x1 = w.bbox.x1;
      } else {
        cells.push({ text, x1: w.bbox.x1 });
      }
    }
    return cells.map((c) => c.text);
  }

  function parseLines(lines) {
    const result = { date: null, tickets: null, total: null, cash: null, card: null, items: [] };
    for (const cells of lines) {
      const line = cells.join(' ');
      const key = plain(line);
      const date = key.match(/(\d{2})[/.-](\d{2})[/.-](20\d{2}|\d{2})(?!\d)/);
      if (date && +date[2] >= 1 && +date[2] <= 12 && +date[1] <= 31) {
        result.date = result.date || [(date[3].length === 2 ? '20' : '') + date[3], date[2], date[1]].join('-');
        continue;
      }
      const amounts = cells.filter((c) => AMOUNT.test(c)).map(toNumber);
      const amount = amounts.length ? amounts[amounts.length - 1] : null;

      if (amount === null) {
        const count = key.match(/(?:ticket|client|couvert|transaction)\D*(\d{1,4})\s*$/);
        if (count) result.tickets = +count[1];
        continue;
      }
      if (/\btva\b|\bht\b|hors taxe|rendu|moyen|annul|\bfond\b|remise/.test(key)) continue;
      if (/esp[eèc]{1,2}[ceo]s?|\bcash\b|liquide/.test(key)) { result.cash = amount; continue; }
      if (/\bcarte|\bcb\b|\btpe\b/.test(key)) { result.card = amount; continue; }
      if (/t[o0]tal|chiffre|\bca\b|net a payer/.test(key)) { result.total = Math.max(result.total || 0, amount); continue; }

      const lastAmount = cells.map((c) => AMOUNT.test(c)).lastIndexOf(true);
      const rest = cells.slice(0, lastAmount).filter((c) => !AMOUNT.test(c));
      let qty = null;
      const words = [];
      rest.forEach((c, i) => {
        const glued = c.match(/^(\d{1,4})[x×*]$/i);
        if (glued) { qty = qty || +glued[1]; return; }
        if (/^[x×*]$/i.test(c)) return;
        if (/^\d{1,4}$/.test(c) && (i === 0 || i === rest.length - 1 || /^[x×*]$/i.test(rest[i + 1] || ''))) { qty = qty || +c; return; }
        words.push(c);
      });
      const name = words.join(' ').replace(/^[^\p{L}\d]+|[^\p{L}\d)]+$/gu, '');
      if ((name.match(/\p{L}/gu) || []).length < 3) continue;
      result.items.push({ name, qty: qty || null, amount });
    }
    const sum = result.items.reduce((n, i) => n + i.amount, 0);
    result.totalFromItems = false;
    if (result.total === null && result.cash !== null && result.card !== null) result.total = result.cash + result.card;
    if (result.total === null && sum) { result.total = sum; result.totalFromItems = true; }
    if (result.total !== null && result.cash !== null && result.card === null) result.card = Math.max(0, result.total - result.cash);
    if (result.total !== null && result.card !== null && result.cash === null) result.cash = Math.max(0, result.total - result.card);
    return result;
  }

  /* How well the figures of the ticket confirm each other. 5 = everything adds up. */
  function consistency(r) {
    const near = (a, b) => Math.abs(a - b) < 0.01;
    const sum = r.items.reduce((n, i) => n + i.amount, 0);
    let score = 0;
    if (r.total !== null && !r.totalFromItems) score += 1;
    if (r.total !== null && r.items.length && near(sum, r.total)) score += 2;
    if (r.cash !== null && r.card !== null && near(r.cash + r.card, r.total)) score += 1;
    if (r.tickets !== null && r.items.length && r.items.every((i) => i.qty)) score += 1;
    return score;
  }

  /* Three readings at most, each with other settings; stops as soon as the figures add up. */
  const PASSES = [[1300, 0.74], [1000, 0.8], [1600, 0.68]];

  async function readTicket(file, onProgress) {
    const source = await toCanvas(file, 2600);
    const paper = findPaper(source);
    const worker = await getWorker();
    let best = null;
    for (const [index, [paperWidth, level]] of PASSES.entries()) {
      progressCallback = (p) => onProgress && onProgress(p, index + 1);
      const canvas = prepare(source, paper, paperWidth, level);
      const { data } = await worker.recognize(canvas, { rotateAuto: true }, { blocks: true, text: true });
      const lines = (data.blocks || []).flatMap((b) => b.paragraphs).flatMap((p) => p.lines);
      lines.sort((a, b) => a.bbox.y0 - b.bbox.y0);
      const reading = Object.assign(parseLines(lines.map((l) => cellsOf(l.words))), { text: data.text });
      reading.score = consistency(reading);
      if (!best || reading.score > best.score) best = reading;
      if (best.score >= 5) break;
    }
    return best;
  }

  window.TicketReader = { readTicket, parseLines, warmUp: () => getWorker().catch(() => {}) };
})();
