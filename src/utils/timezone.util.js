'use strict';

/**
 * Resolve timezone input to numeric offset in hours.
 * Accepts:
 *   - Numeric string: "5.5", "-4", "0"
 *   - IANA name: "Asia/Kolkata", "America/New_York"
 *   - undefined/null → returns null
 */
function resolveTimezoneOffset(tzInput, referenceDate = new Date()) {
    if (tzInput == null || tzInput === '') return null;

    // Numeric?
    const asNum = parseFloat(tzInput);
    if (!isNaN(asNum) && String(asNum) === String(parseFloat(tzInput))) {
        // Validate range: -12 to +14
        if (asNum >= -12 && asNum <= 14) return asNum;
    }

    // IANA name → compute offset for referenceDate
    try {
        const dtf = new Intl.DateTimeFormat('en-US', {
            timeZone: String(tzInput),
            timeZoneName: 'shortOffset',
        });
        const parts = dtf.formatToParts(referenceDate);
        const tzPart = parts.find((p) => p.type === 'timeZoneName');
        if (!tzPart) return null;
        const m = tzPart.value.match(/GMT([+-])(\d+)(?::(\d+))?/);
        if (!m) {
            // Could be "GMT" (UTC+0) without sign
            if (/^GMT$/.test(tzPart.value)) return 0;
            return null;
        }
        const sign = m[1] === '-' ? -1 : 1;
        const hours = parseInt(m[2], 10);
        const mins = m[3] ? parseInt(m[3], 10) : 0;
        return sign * (hours + mins / 60);
    } catch (_) {
        return null;
    }
}

module.exports = { resolveTimezoneOffset };