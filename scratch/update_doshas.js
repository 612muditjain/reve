const fs = require('fs');

const filePath = 'src/services/modules/doshas.module.js';
let content = fs.readFileSync(filePath, 'utf8');

const oldCode = `  const hasCancellation = cancellations.length > 0;
  const isManglik = isManglikRaw && !hasCancellation;

  const ORDINAL = {
    1: 'First', 2: 'Second', 3: 'Third', 4: 'Fourth', 5: 'Fifth',
    6: 'Sixth', 7: 'Seventh', 8: 'Eighth', 9: 'Ninth', 10: 'Tenth',
    11: 'Eleventh', 12: 'Twelfth',
  };

  // ══════════════════════════════════════════════════════════════════════
  // VERDICT SENTENCE — clear & unambiguous
  // ══════════════════════════════════════════════════════════════════════
  let verdictSentence;
  if (isManglik) {
    // Final verdict = Manglik
    if (isManglikFromLagna && isManglikFromMoon) {
      verdictSentence = \`Manglik Dosha IS PRESENT. Mars is in the \${ORDINAL[houseFromLagna]} house from Lagna and the \${ORDINAL[houseFromMoon]} house from Moon. No cancellation rules apply.\`;
    } else if (isManglikFromLagna) {
      verdictSentence = \`Manglik Dosha IS PRESENT (from Lagna). Mars is in the \${ORDINAL[houseFromLagna]} house from Lagna. In the Moon chart it falls in the \${ORDINAL[houseFromMoon]} house, which is not a dosha house. No cancellation rules apply.\`;
    } else {
      verdictSentence = \`Manglik Dosha IS PRESENT (from Moon). Mars is in the \${ORDINAL[houseFromMoon]} house from Moon. In the Lagna chart it falls in the \${ORDINAL[houseFromLagna]} house, which is not a dosha house. No cancellation rules apply.\`;
    }
  } else if (isManglikRaw && hasCancellation) {
    // Raw dosha exists but fully cancelled → final = NOT Manglik
    verdictSentence = \`You are NOT Manglik. Mars falls in the \${ORDINAL[houseFromLagna]} house from Lagna and the \${ORDINAL[houseFromMoon]} house from Moon, which would technically form Manglik Dosha — however, \${cancellations.length} classical cancellation rule\${cancellations.length > 1 ? 's' : ''} fully neutralise\${cancellations.length > 1 ? '' : 's'} it. \${cancellations.join(' ')}\`;
  } else {
    // No dosha at all
    verdictSentence = \`You are NOT Manglik. Mars is in the \${ORDINAL[houseFromLagna]} house from Lagna and the \${ORDINAL[houseFromMoon]} house from Moon — neither position forms Manglik Dosha.\`;
  }

  // ══════════════════════════════════════════════════════════════════════
  // SHORT REPORT — what the UI shows first
  // ══════════════════════════════════════════════════════════════════════
  let report;
  if (isManglik) {
    report = \`Manglik Dosha is PRESENT. Mars is in house \${houseFromLagna} from Lagna and house \${houseFromMoon} from Moon.\`;
  } else if (isManglikRaw && hasCancellation) {
    report = \`You are NOT Manglik. Manglik Dosha would technically apply (Mars in house \${houseFromLagna} from Lagna, house \${houseFromMoon} from Moon), but it is fully CANCELLED. Primary cancellation: \${cancellations[0]}\`;
  } else {
    report = \`You are NOT Manglik. Mars is favorably placed in house \${houseFromLagna} from Lagna and house \${houseFromMoon} from Moon.\`;
  }

  // ══════════════════════════════════════════════════════════════════════
  // REMEDIES — only show when actually needed
  // ══════════════════════════════════════════════════════════════════════
  const remediesIntro = isManglik
    ? 'Some remedies are recommended since Manglik Dosha is active.'
    : isManglikRaw && hasCancellation
      ? 'No remedies are needed — the Manglik Dosha is fully cancelled by classical rules.'
      : 'No remedies are needed — there is no Manglik Dosha in your chart.';`;

const newCode = `  const hasCancellation = cancellations.length > 0;
  // AstroSage standard: Manglik is considered present if Mars occupies 1, 4, 7, 8, 12 from Lagna or Moon
  const isManglik = isManglikRaw;

  const ORDINAL = {
    1: 'First', 2: 'Second', 3: 'Third', 4: 'Fourth', 5: 'Fifth',
    6: 'Sixth', 7: 'Seventh', 8: 'Eighth', 9: 'Ninth', 10: 'Tenth',
    11: 'Eleventh', 12: 'Twelfth',
  };

  // ══════════════════════════════════════════════════════════════════════
  // VERDICT SENTENCE — AstroSage compatible
  // ══════════════════════════════════════════════════════════════════════
  let verdictSentence;
  if (isManglikFromLagna && isManglikFromMoon) {
    verdictSentence = 'Hence Mangal Dosha is present in Lagna Chart and in Moon Chart.';
  } else if (isManglikFromLagna) {
    verdictSentence = 'Hence Mangal Dosha is present in Lagna Chart but not in Moon Chart.';
  } else if (isManglikFromMoon) {
    verdictSentence = 'Hence Mangal Dosha is present in Moon Chart but not in Lagna Chart.';
  } else {
    verdictSentence = 'Hence Mangal Dosha is not present in Lagna Chart and not in Moon Chart.';
  }

  // ══════════════════════════════════════════════════════════════════════
  // REPORT — AstroSage Page 10 verbatim formatting
  // ══════════════════════════════════════════════════════════════════════
  const placementText = \`In the birth chart, Mangal is placed in \${ORDINAL[houseFromLagna]} house from Lagna, while in the Moon chart Mangal is placed in \${ORDINAL[houseFromMoon]} house.\`;

  let report;
  if (isManglikRaw) {
    report = \`Generally Manglik Dosha is considered from the position of Lagna and Moon in the birth chart.\\n\\n\${placementText}\\n\\n\${verdictSentence}\\n\\nMangal Dosha is considered to create hurdles in the married life of a person. According to some, Mangal Dosha results in frequent illness or ultimately death of partner(s).\\n\\nIt is considered that if a manglik person marries to another manglik person then the manglik dosha gets cancelled and has no effect.\`;
  } else {
    report = \`Generally Manglik Dosha is considered from the position of Lagna and Moon in the birth chart.\\n\\n\${placementText}\\n\\n\${verdictSentence}\\n\\nYour Horoscope is free from Manglik Dosha.\`;
  }

  // ══════════════════════════════════════════════════════════════════════
  // REMEDIES — AstroSage Page 10 verbatim formatting
  // ══════════════════════════════════════════════════════════════════════
  const remediesIntro = isManglikRaw
    ? 'Some Remedies (in case Mangal Dosha is present)'
    : 'No remedies are needed — your horoscope is free from Manglik Dosha.';`;

// Normalize line endings
const normalizedContent = content.replace(/\\r\\n/g, '\\n');
const normalizedOld = oldCode.replace(/\\r\\n/g, '\\n');
const normalizedNew = newCode.replace(/\\r\\n/g, '\\n');

if (!normalizedContent.includes(normalizedOld)) {
  console.error('Target not found in content');
  process.exit(1);
}

const updated = normalizedContent.replace(normalizedOld, normalizedNew).replace(/\\n/g, '\\r\\n');
fs.writeFileSync(filePath, updated, 'utf8');
console.log('doshas.module.js successfully updated!');

