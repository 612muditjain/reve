const sweph = require('sweph');
const { ZODIAC_SIGNS } = require('../astrology.service');

const SE_SATURN = 6;
const SEFLG_SPEED = 256;
const SEFLG_SIDEREAL = 65536;
const SE_SIDM_LAHIRI = 1;

// AstroSage reports dates in IST (Asia/Kolkata, UTC+5:30).
// If your users are global, thread this in as a parameter.
const DEFAULT_TZ_OFFSET_HOURS = 5.5;

/**
 * Compute Saturn's sidereal longitude at a given Julian Day.
 */
function saturnLongitudeAtJD(jd) {
  try {
    const res = sweph.calc_ut(jd, SE_SATURN, SEFLG_SPEED | SEFLG_SIDEREAL);
    if (res && res.data && res.data.length > 0) {
      return {
        longitude: (res.data[0] + 360) % 360,
        speed: res.data[3] || 0,
      };
    }
  } catch (_) {}
  return null;
}

/**
 * Binary-search the exact JD where Saturn's longitude equals `targetLongitude`.
 * `loJD` and `hiJD` must bracket the crossing.
 */
function findCrossingJD(loJD, hiJD, targetLongitude) {
  function diffFromTarget(jd) {
    const s = saturnLongitudeAtJD(jd);
    if (!s) return null;
    return ((s.longitude - targetLongitude + 540) % 360) - 180;
  }

  let lo = loJD;
  let hi = hiJD;
  const loDiff = diffFromTarget(lo);
  const hiDiff = diffFromTarget(hi);

  if (loDiff === null || hiDiff === null) return null;
  if (loDiff * hiDiff > 0) return null;

  for (let iter = 0; iter < 60; iter++) {
    const mid = (lo + hi) / 2;
    const midDiff = diffFromTarget(mid);
    if (midDiff === null) return null;
    if (Math.abs(midDiff) < 1e-6) return mid;
    if (loDiff * midDiff <= 0) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return (lo + hi) / 2;
}

/**
 * Convert a Julian Day to a JavaScript Date, shifted by the given
 * timezone offset (hours). The resulting Date's UTC accessors give the
 * local date/time in that timezone.
 */
function jdToDateInTimezone(jd, tzOffsetHours) {
  // JD 2440587.5 = 1970-01-01T00:00:00 UTC
  const ms = (jd - 2440587.5) * 86400000;
  return new Date(ms + tzOffsetHours * 3600 * 1000);
}

/**
 * Compute Saturn's sign-transition segments between startYear and endYear.
 * Uses exact ingress moments (binary search) for maximum precision.
 *
 * @param {number} startYear
 * @param {number} endYear
 * @param {number} [tzOffsetHours] — timezone offset for date reporting
 */
function getSaturnTransitSegments(startYear, endYear, tzOffsetHours = DEFAULT_TZ_OFFSET_HOURS) {
  if (typeof sweph.set_sid_mode === 'function') {
    sweph.set_sid_mode(SE_SIDM_LAHIRI, 0, 0);
  }

  const jdStart =
    typeof sweph.julday === 'function'
      ? sweph.julday(startYear, 1, 1, 0, 1)
      : 2451545.0 + (startYear - 2000) * 365.25;

  const jdEnd =
    typeof sweph.julday === 'function'
      ? sweph.julday(endYear, 12, 31, 23, 1)
      : 2451545.0 + (endYear - 2000) * 365.25;

  const stepDays = 5;
  const segments = [];

  let prevJD = jdStart;
  let prev = saturnLongitudeAtJD(prevJD);
  if (!prev) return [];

  let currentSignIdx = Math.floor(prev.longitude / 30) % 12;
  let segmentStartJD = jdStart;

  let jd = jdStart + stepDays;
  while (jd <= jdEnd) {
    const cur = saturnLongitudeAtJD(jd);
    if (!cur) {
      jd += stepDays;
      continue;
    }
    const curSignIdx = Math.floor(cur.longitude / 30) % 12;

    if (curSignIdx !== currentSignIdx) {
      const crossingTarget =
        curSignIdx > currentSignIdx || (currentSignIdx === 11 && curSignIdx === 0)
          ? curSignIdx * 30
          : currentSignIdx * 30;

      const crossingJD = findCrossingJD(prevJD, jd, crossingTarget);

      if (crossingJD !== null) {
        segments.push({
          signIndex: currentSignIdx,
          sign: ZODIAC_SIGNS[currentSignIdx],
          startJD: segmentStartJD,
          endJD: crossingJD,
        });
        currentSignIdx = curSignIdx;
        segmentStartJD = crossingJD;
      } else {
        segments.push({
          signIndex: currentSignIdx,
          sign: ZODIAC_SIGNS[currentSignIdx],
          startJD: segmentStartJD,
          endJD: prevJD,
        });
        currentSignIdx = curSignIdx;
        segmentStartJD = prevJD;
      }
    }

    prevJD = jd;
    prev = cur;
    jd += stepDays;
  }

  segments.push({
    signIndex: currentSignIdx,
    sign: ZODIAC_SIGNS[currentSignIdx],
    startJD: segmentStartJD,
    endJD: jdEnd,
  });

  return segments.map((seg) => ({
    signIndex: seg.signIndex,
    sign: seg.sign,
    startDate: jdToDateInTimezone(seg.startJD, tzOffsetHours),
    endDate: jdToDateInTimezone(seg.endJD, tzOffsetHours),
  }));
}

module.exports = { getSaturnTransitSegments };