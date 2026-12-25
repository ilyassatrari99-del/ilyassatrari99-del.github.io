/* Month calendar for choosing arrival and departure. Needs a <div>, calls back with { from, to, nights }. */
(() => {
  const DAY = 864e5, iso = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const nightsBetween = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY);
  class Stay {
    constructor(el, { min = 1, taken = () => false, change }) {
      Object.assign(this, { el, min, taken, change, from: null, to: null });
      const now = new Date(); this.today = new Date(now.getFullYear(), now.getMonth(), now.getDate()); this.month = new Date(now.getFullYear(), now.getMonth(), 1);
      el.innerHTML = '<div class="cal-top"><button type="button" data-m="-1" aria-label="Previous month">&larr;</button><strong aria-live="polite"></strong><button type="button" data-m="1" aria-label="Next month">&rarr;</button></div><div class="cal-week" aria-hidden="true"></div><div class="cal-days"></div>';
      el.querySelector('.cal-week').innerHTML = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => `<span>${d}</span>`).join('');
      el.addEventListener('click', e => {
        const m = e.target.closest('[data-m]'), d = e.target.closest('[data-d]');
        if (m) { this.month = new Date(this.month.getFullYear(), this.month.getMonth() + +m.dataset.m, 1); this.render(); }
        if (d) { const day = +d.dataset.d; this.pick(new Date(this.month.getFullYear(), this.month.getMonth(), day)); const again = el.querySelector(`[data-d="${day}"]`); if (again) again.focus(); }
      });
      this.render();
    }
    free(a, b) { for (let d = a; d < b; d = add(d, 1)) if (this.taken(d)) return false; return true; }
    pick(d) {
      if (!this.from || this.to || d <= this.from || !this.free(this.from, d)) {
        if (this.taken(d)) return;
        this.from = d; this.to = null; this.note = '';
      } else if (nightsBetween(this.from, d) < this.min) this.note = `The shortest stay is ${this.min} nights.`;
      else { this.to = d; this.note = ''; }
      this.render(); this.change({ from: this.from, to: this.to, nights: this.to ? nightsBetween(this.from, this.to) : 0, note: this.note });
    }
    render() {
      const y = this.month.getFullYear(), m = this.month.getMonth(), lead = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
      this.el.querySelector('strong').textContent = this.month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
      this.el.querySelector('[data-m="-1"]').disabled = this.month <= this.today;
      let h = '<i></i>'.repeat(lead);
      for (let n = 1; n <= days; n++) {
        const d = new Date(y, m, n), end = this.to && iso(d) === iso(this.to), start = this.from && iso(d) === iso(this.from), inside = this.to && d > this.from && d < this.to;
        const leaving = this.from && !this.to && d > this.from && this.free(this.from, d), off = d < this.today || (this.taken(d) && !leaving && !end);
        h += `<button type="button" data-d="${n}" class="${start ? 'start' : ''}${end ? 'end' : ''}${inside ? 'in' : ''}" ${off ? 'disabled' : ''} aria-pressed="${!!(start || end || inside)}" aria-label="${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}${off ? ', not available' : ''}">${n}</button>`;
      }
      this.el.querySelector('.cal-days').innerHTML = h;
    }
  }
  window.Stay = Stay;
})();
