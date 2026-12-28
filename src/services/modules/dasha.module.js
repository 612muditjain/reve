// ---------------------------------------------------------------------------
// Vimshottari + Yogini Dasha engine — AstroSage-compatible
// ---------------------------------------------------------------------------

const PLANET_LORDS = [
  'Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury',
];

const DASHA_PERIODS = {
  Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7,
  Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17,
};

const ABBREV = {
  Ketu: 'KET', Venus: 'VEN', Sun: 'SUN', Moon: 'MON', Mars: 'MAR',
  Rahu: 'RAH', Jupiter: 'JUP', Saturn: 'SAT', Mercury: 'MER',
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function formatDateShort(date) {
  if (!(date instanceof Date) || isNaN(date)) return '00/00/00';
  const d = date.getDate();
  const m = date.getMonth() + 1;
  const y = date.getFullYear() % 100;
  return `${d}/ ${m}/${y < 10 ? '0' + y : y}`;
}

function formatDateFull(date) {
  if (!(date instanceof Date) || isNaN(date)) return '00/00/0000';
  const d = date.getDate().toString().padStart(2, '0');
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

function addCalendarYMD(date, years, months, days) {
  const d = new Date(date.getTime());
  d.setFullYear(d.getFullYear() + years);
  d.setMonth(d.getMonth() + months);
  d.setDate(d.getDate() + days);
  return d;
}

function subtractCalendarYMD(date, years, months, days) {
  const d = new Date(date.getTime());
  d.setFullYear(d.getFullYear() - years);
  d.setMonth(d.getMonth() - months);
  d.setDate(d.getDate() - days);
  return d;
}

function addCalendarYears(date, years) {
  const d = new Date(date.getTime());
  d.setFullYear(d.getFullYear() + years);
  return d;
}

function addDays(date, days) {
  return new Date(date.getTime() + Math.round(days) * MS_PER_DAY);
}

function decimalYearsToYMD(decimalYears) {
  const y = Math.floor(decimalYears);
  const remMonths = (decimalYears - y) * 12;
  const m = Math.floor(remMonths);
  const fractionalDays = (remMonths - m) * 30;
  const d = Math.round(fractionalDays);
  return { y, m, d };
}

// ---------------------------------------------------------------------------
// Vimshottari Dasha
// ---------------------------------------------------------------------------
function calculateVimshottariDashaTimeline(moonLongitude, dobDate = new Date()) {
  const nakDegreeLength = 360 / 27;
  const nakIdx = Math.floor(moonLongitude / nakDegreeLength) % 27;
  const lordIdx = nakIdx % 9;
  const birthLord = PLANET_LORDS[lordIdx];

  const degreeInNak = moonLongitude % nakDegreeLength;
  const fractionElapsed = degreeInNak / nakDegreeLength;
  const fractionLeft = 1 - fractionElapsed;
  const totalYears = DASHA_PERIODS[birthLord];
  const remainingYears = totalYears * fractionLeft;
  const elapsedYears = totalYears - remainingYears;

  const balDisplay = decimalYearsToYMD(remainingYears);
  const balanceStr = `${ABBREV[birthLord]} ${balDisplay.y} Y ${balDisplay.m} M ${balDisplay.d} D`;

  const elapsedBeforeBirthDays = elapsedYears * 365.25;

  const timeline = [];
  let currentDate = new Date(dobDate.getTime());

  for (let i = 0; i < 9; i++) {
    const lord = PLANET_LORDS[(lordIdx + i) % 9];
    let startDate, endDate, durationInYears;

    if (i === 0) {
      durationInYears = remainingYears;
      startDate = new Date(currentDate.getTime());
      endDate = addDays(startDate, Math.round(remainingYears * 365.25) + 1);
    } else {
      durationInYears = DASHA_PERIODS[lord];
      startDate = new Date(currentDate.getTime());
      endDate = addDays(startDate, Math.round(durationInYears * 365.25));
    }

    const antardashas = [];
    const adDates = [];
    let cumulativeYears = 0;

    for (let j = 0; j < 9; j++) {
      const adLord = PLANET_LORDS[(lordIdx + i + j) % 9];
      cumulativeYears += durationInYears * (DASHA_PERIODS[adLord] / 120.0);

      let adEndDate;
      if (j === 8) {
        adEndDate = new Date(endDate.getTime());
      } else if (i === 0) {
        const cumulativeDaysFromTrueStart = cumulativeYears * 365.25;
        const daysFromBirth = cumulativeDaysFromTrueStart - elapsedBeforeBirthDays;
        adEndDate = addDays(dobDate, Math.round(daysFromBirth));
      } else {
        const cumulativeDays = cumulativeYears * 365.25;
        adEndDate = addDays(startDate, Math.round(cumulativeDays));
      }

      const adStartDate =
        j === 0
          ? (i === 0 ? new Date(dobDate.getTime()) : new Date(startDate.getTime()))
          : new Date(adDates[j - 1].end.getTime());

      adDates.push({ start: adStartDate, end: adEndDate });
    }

    for (let j = 0; j < 9; j++) {
      const adLord = PLANET_LORDS[(lordIdx + i + j) % 9];
      const { start: adStartDate, end: adEndDate } = adDates[j];

      if (i === 0 && adEndDate < dobDate) {
        antardashas.push({
          lord: ABBREV[adLord],
          fullName: adLord,
          startDate: '00/00/00',
          endDate: '00/00/00',
          startDateFull: '00/00/0000',
          endDateFull: '00/00/0000',
        });
      } else {
        let startStr = formatDateShort(adStartDate);
        let startFull = formatDateFull(adStartDate);
        if (i === 0 && adStartDate < dobDate) {
          startStr = '00/00/00';
          startFull = '00/00/0000';
        }
        antardashas.push({
          lord: ABBREV[adLord],
          fullName: adLord,
          startDate: startStr,
          endDate: formatDateShort(adEndDate),
          startDateFull: startFull,
          endDateFull: formatDateFull(adEndDate),
        });
      }
    }

    const now = new Date();
    const isCurrent = now >= startDate && now <= endDate;

    timeline.push({
      lord: ABBREV[lord],
      fullName: lord,
      totalYears: DASHA_PERIODS[lord],
      durationYears: parseFloat(durationInYears.toFixed(2)),
      startDate: formatDateShort(startDate),
      endDate: formatDateShort(endDate),
      startDateFull: formatDateFull(startDate),
      endDateFull: formatDateFull(endDate),
      isCurrent,
      antardashas,
    });

    currentDate = endDate;
  }

  const now = new Date();
  const parseFull = (s) => {
    if (s === '00/00/0000') return new Date(NaN);
    const [d, m, y] = s.split('/').map(Number);
    return new Date(y, m - 1, d);
  };

  let currentMaha =
    timeline.find((t) => {
      try {
        return now >= parseFull(t.startDateFull) && now <= parseFull(t.endDateFull);
      } catch { return false; }
    }) || timeline[0];

  let currentAntar =
    currentMaha?.antardashas?.find((a) => {
      try {
        if (a.endDateFull === '00/00/0000') return false;
        return now >= parseFull(a.startDateFull) && now <= parseFull(a.endDateFull);
      } catch { return false; }
    }) || currentMaha?.antardashas?.[0];

  return {
    birthLord: ABBREV[birthLord],
    balanceOfDasha: balanceStr,
    current: {
      mahadasha: currentMaha?.fullName || 'Jupiter',
      antardasha: currentAntar?.fullName || 'Saturn',
      pratyantardasha: 'Mercury',
    },
    timeline,
    cycles: timeline,
  };
}

// ---------------------------------------------------------------------------
// Yogini Dasha — AstroSage-compatible
//
// AstroSage uses two anchors:
//   • MD anchor  = birth − elapsed − 1 day            → MD boundaries
//   • Sub anchor = MD anchor − 1 month − 2 days       → sub-periods
//
// Sub-periods are computed as sub_anchor + cumulative_YMD from the start
// of the MD. The last sub-period of each MD is snapped to the MD end.
// ---------------------------------------------------------------------------
function calculateYoginiDasha(moonLongitude, dobDate = new Date()) {
  const YOGINIS = [
    { name: 'Mangala', code: 'Ma', planet: 'Moon', years: 1 },
    { name: 'Pingala', code: 'Pi', planet: 'Sun', years: 2 },
    { name: 'Dhanya', code: 'Dh', planet: 'Jupiter', years: 3 },
    { name: 'Bhramari', code: 'Br', planet: 'Mars', years: 4 },
    { name: 'Bhadrika', code: 'Ba', planet: 'Mercury', years: 5 },
    { name: 'Ulka', code: 'Ul', planet: 'Saturn', years: 6 },
    { name: 'Siddha', code: 'Si', planet: 'Venus', years: 7 },
    { name: 'Sankata', code: 'Sn', planet: 'Rahu', years: 8 },
  ];

  const nakDegreeLength = 360 / 27;
  const nakIdx0 = Math.floor(moonLongitude / nakDegreeLength) % 27;
  const nak1Based = nakIdx0 + 1;
  const yoginiBirthIdx = (((nak1Based + 3 - 1) % 8) + 8) % 8;

  const degreeInNak = moonLongitude % nakDegreeLength;
  const fractionElapsed = degreeInNak / nakDegreeLength;

  const birthYoginiYears = YOGINIS[yoginiBirthIdx].years;
  const elapsedYears = birthYoginiYears * fractionElapsed;

  // MD anchor
  const elapsedYMD = decimalYearsToYMD(elapsedYears);
  const mdAnchor = subtractCalendarYMD(
    dobDate,
    elapsedYMD.y,
    elapsedYMD.m,
    elapsedYMD.d + 1
  );

  // Sub-period anchor = MD anchor − 1 month − 2 days
  const subAnchor = new Date(mdAnchor.getTime());
  subAnchor.setMonth(subAnchor.getMonth() - 1);
  subAnchor.setDate(subAnchor.getDate() - 2);

  const cycles = [];
  let curMdStart = new Date(mdAnchor.getTime());
  let curSubAnchor = new Date(subAnchor.getTime());

  for (let c = 0; c < 12; c++) {
    const yIdx = (yoginiBirthIdx + c) % 8;
    const yObj = YOGINIS[yIdx];
    const mdStartDate = new Date(curMdStart.getTime());
    const mdEndDate = addCalendarYears(mdStartDate, yObj.years);

    const subs = [];
    let cumulativeYears = 0;

    for (let s = 0; s < 8; s++) {
      const subIdx = (yIdx + s) % 8;
      const subObj = YOGINIS[subIdx];
      cumulativeYears += (yObj.years * subObj.years) / 36.0;

      let subEnd;
      if (s === 7) {
        // Snap last sub-period to MD end
        subEnd = new Date(mdEndDate.getTime());
      } else {
        const cumYMD = decimalYearsToYMD(cumulativeYears);
        subEnd = addCalendarYMD(curSubAnchor, cumYMD.y, cumYMD.m, cumYMD.d);
      }

      subs.push({
        name: subObj.code,
        fullName: subObj.name,
        date: formatDateShort(subEnd),
      });
    }

    cycles.push({
      name: yObj.name,
      code: yObj.code,
      years: yObj.years,
      fromDate: formatDateShort(mdStartDate),
      toDate: formatDateShort(mdEndDate),
      subPeriods: subs,
    });

    curMdStart = mdEndDate;
    // Advance sub anchor by the same number of years
    curSubAnchor.setFullYear(curSubAnchor.getFullYear() + yObj.years);
  }

  return {
    cycleYears: 36,
    birthYogini: YOGINIS[yoginiBirthIdx].name,
    cycles,
  };
}

module.exports = {
  calculateVimshottariDashaTimeline,
  calculateYoginiDasha,
  PLANET_LORDS,
  DASHA_PERIODS,
  formatDateShort,
  formatDateFull,
  addCalendarYears,
  addCalendarYMD,
  subtractCalendarYMD,
  decimalYearsToYMD,
};