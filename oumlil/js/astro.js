/*
 * Sun and moon maths for the camp's exact position.
 * Low-precision formulas from "Astronomical Algorithms" (Jean Meeus), good to a few minutes.
 */
const Astro = (() => {
  const RAD = Math.PI / 180, DAY = 864e5, J2000 = 2451545;
  const OBLIQUITY = RAD * 23.4397;
  const toDays = ms => ms / DAY + 2440587.5 - J2000;

  const equatorial = (l, b) => ({
    ra: Math.atan2(Math.sin(l) * Math.cos(OBLIQUITY) - Math.tan(b) * Math.sin(OBLIQUITY), Math.cos(l)),
    dec: Math.asin(Math.sin(b) * Math.cos(OBLIQUITY) + Math.cos(b) * Math.sin(OBLIQUITY) * Math.sin(l))
  });

  function sun(d) {
    const m = RAD * (357.5291 + 0.98560028 * d);
    const centre = RAD * (1.9148 * Math.sin(m) + 0.02 * Math.sin(2 * m) + 0.0003 * Math.sin(3 * m));
    return equatorial(m + centre + RAD * 102.9372 + Math.PI, 0);
  }

  function moon(d) {
    const L = RAD * (218.316 + 13.176396 * d), M = RAD * (134.963 + 13.064993 * d), F = RAD * (93.272 + 13.22935 * d);
    const c = equatorial(L + RAD * 6.289 * Math.sin(M), RAD * 5.128 * Math.sin(F));
    c.dist = 385001 - 20905 * Math.cos(M);
    return c;
  }

  function altitude(body, d) {
    const theta = RAD * (280.16 + 360.9856235 * d) + RAD * CAMP.lon - body.ra;
    const phi = RAD * CAMP.lat;
    return Math.asin(Math.sin(phi) * Math.sin(body.dec) + Math.cos(phi) * Math.cos(body.dec) * Math.cos(theta)) / RAD;
  }

  /** Lit fraction (0..1) and phase (0 new, 0.5 full, 1 new again). */
  function moonPhase(ms) {
    const d = toDays(ms), s = sun(d), m = moon(d), sunDist = 149598000;
    const phi = Math.acos(Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra));
    const inc = Math.atan2(sunDist * Math.sin(phi), m.dist - sunDist * Math.cos(phi));
    const angle = Math.atan2(Math.cos(s.dec) * Math.sin(s.ra - m.ra),
      Math.sin(s.dec) * Math.cos(m.dec) - Math.cos(s.dec) * Math.sin(m.dec) * Math.cos(s.ra - m.ra));
    return { lit: (1 + Math.cos(inc)) / 2, phase: 0.5 + 0.5 * inc * (angle < 0 ? -1 : 1) / Math.PI };
  }

  /** Facts for the night that starts on the given local date. */
  function night(date) {
    const noon = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12);
    const STEP = 5 * 60e3;
    let sunset = null, sunrise = null, dark = 0, prev = null;
    for (let t = noon; t < noon + DAY; t += STEP) {
      const d = toDays(t), sunAlt = altitude(sun(d), d);
      if (prev !== null) {
        const cross = t - STEP * (sunAlt + 0.833) / (sunAlt - prev);
        if (prev > -0.833 && sunAlt <= -0.833) sunset = cross;
        if (prev < -0.833 && sunAlt >= -0.833) sunrise = cross;
      }
      prev = sunAlt;
      // "Dark" means past nautical twilight with the moon below the horizon.
      if (sunAlt < -12 && altitude(moon(d), d) < 0) dark += STEP;
    }
    return { sunset, sunrise, darkHours: dark / 36e5, ...moonPhase(noon + 11 * 36e5) };
  }

  const clock = ms => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: CAMP.timeZone }).format(ms);

  return { night, clock, moonPhase };
})();
