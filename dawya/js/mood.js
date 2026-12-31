/* The colour of the light at a given sun height: the room, the sky outside, the lamps. */
window.Mood = function (s, facing) {
  function mix(a, b, t) { t = Math.max(0, Math.min(1, t)); return a.map(function (x, i) { return x + (b[i] - x) * t; }); }
  function ramp(x, stops) { for (var i = 1; i < stops.length; i++) if (x <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], (x - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])); return stops[stops.length - 1][1]; }
  var a = s.alt, R = Math.PI / 180, d = (s.az - facing) * R, up = Math.max(0, Math.min(1, (a + .5) / 4));
  // room axes: V out of the window, U to the right of someone looking out
  var sun = [Math.sin(d) * Math.cos(a * R), Math.sin(a * R), Math.cos(d) * Math.cos(a * R)];
  var into = Math.max(0, sun[2]);
  var amb = ramp(a, [[-14, [.018, .028, .06]], [-7, [.045, .07, .14]], [-1, [.15, .17, .27]], [5, [.3, .33, .43]], [12, [.41, .47, .58]], [20, [.66, .71, .8]], [40, [.78, .82, .89]]]);
  var warm = ramp(a, [[0, [1, .4, .12]], [5, [1, .64, .24]], [12, [1, .8, .42]], [30, [1, .82, .54]], [70, [1, .87, .66]]]);
  var k = 2.5 * up * Math.min(1, .55 + a / 30), b = into * up * (.13 + .13 * Math.max(0, Math.min(1, (a - 12) / 10)));
  return {
    sun: sun, sunC: warm.map(function (x) { return x * k; }), amb: amb.map(function (x, i) { return x + warm[i] * b; }),
    sky: ramp(a, [[-14, [.012, .022, .06]], [-7, [.04, .08, .2]], [-1, [.24, .3, .55]], [6, [.62, .74, 1]], [20, [.72, .92, 1.22]]]),
    haze: ramp(a, [[-14, [.014, .022, .05]], [-7, [.09, .09, .17]], [-2, [.62, .3, .24]], [2, [1, .55, .3]], [8, [1, .82, .62]], [20, [.95, 1, 1.08]]]),
    lamp: Math.max(0, Math.min(1, (1 - a) / 7)) * .95, night: Math.max(0, Math.min(1, (-1 - a) / 7))
  };
};
