/* Where the sun is, and when it reaches a window. Morocco keeps UTC+0 all year since 20 September 2026. */
window.Sun = (function () {
  var R = Math.PI / 180, S = window.AGENCE.sun;
  var DAYS = { hiver: 355, printemps: 80, ete: 172 };
  // day of the year, clock hour -> azimuth from north, clockwise, and height, in degrees
  function at(day, hour) {
    var g = 2 * Math.PI / 365 * (day - 1 + (hour - 12) / 24);
    var eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
    var d = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
    var h = ((hour - S.utc) * 60 + eq + 4 * S.lon) / 4 - 180, la = S.lat * R;
    var alt = Math.asin(Math.sin(la) * Math.sin(d) + Math.cos(la) * Math.cos(d) * Math.cos(h * R));
    var az = Math.atan2(-Math.cos(d) * Math.sin(h * R), Math.sin(d) * Math.cos(la) - Math.cos(d) * Math.sin(la) * Math.cos(h * R));
    return { az: (az / R + 360) % 360, alt: alt / R };
  }
  function off(a, b) { return Math.abs((a - b + 540) % 360 - 180); }
  // sunlit stretches [from, to] in hours for a list of windows {facing, low}: low = height of what stands opposite, in degrees
  function hours(windows, day) {
    var out = [], open = null, step = 1 / 12;
    for (var t = 5; t <= 21; t += step) {
      var s = at(day, t), lit = windows.some(function (w) { return s.alt > Math.max(w.low || 0, 2) && off(s.az, w.facing) < 80; });
      if (lit && open === null) open = t;
      if (!lit && open !== null) { out.push([open, t]); open = null; }
    }
    return out;
  }
  function edge(day) { var a = 0, b = 0; for (var t = 3; t < 22; t += 1 / 60) { var u = at(day, t).alt > -.83; if (u && !a) a = t; if (u) b = t; } return [a, b]; }
  return { at: at, hours: hours, edge: edge, DAYS: DAYS, sum: function (l) { return l.reduce(function (n, x) { return n + x[1] - x[0]; }, 0); } };
})();
