const fs = require('fs');
let c = fs.readFileSync('src/services/modules/doshas.module.js', 'utf8');
const startTag = '    detailedAnalysis: {';
const endTag = 'applicableCancellations: cancellations,';
const startIdx = c.indexOf(startTag);
const endIdx = c.indexOf(endTag);
if (startIdx !== -1 && endIdx !== -1) {
  const afterEnd = c.indexOf('},', endIdx);
  const rep = `    detailedAnalysis: {
      explanation:
        'Generally Manglik Dosha is considered from the position of Lagna and Moon in the birth chart.',
      placement: placementText,
      verdictSentence,
      explanation2:
        'Mangal Dosha is considered to create hurdles in the married life of a person. According to some, Mangal Dosha results in frequent illness or ultimately death of partner(s).',
      cancellationRule:
        'It is considered that if a manglik person marries to another manglik person then the manglik dosha gets cancelled and has no effect.',
      applicableCancellations: cancellations,
    },`;
  c = c.slice(0, startIdx) + rep + c.slice(afterEnd + 2);
  fs.writeFileSync('src/services/modules/doshas.module.js', c, 'utf8');
  console.log('Replaced successfully!');
} else {
  console.log('Indices not found:', startIdx, endIdx);
}

