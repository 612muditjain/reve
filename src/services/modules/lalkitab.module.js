const { ZODIAC_SIGNS } = require('../astrology.service');

// ============================================================================
// LAL KITAB NATURE TABLE
// ============================================================================
const LK_NATURE = {
  Sun: 'Benefic',
  Moon: 'Malefic',
  Mars: 'Benefic',
  Mercury: 'Malefic',
  Jupiter: 'Benefic',
  Venus: 'Benefic',
  Saturn: 'Benefic',
  Rahu: 'Malefic',
  Ketu: 'Benefic',
};

// ============================================================================
// LAL KITAB OWN SIGN TABLE
// Rahu and Ketu DO NOT own any sign in Lal Kitab.
// ============================================================================
const LK_OWN_SIGN = {
  Sun: 4,             // Leo
  Moon: 3,            // Cancer
  Mars: [0, 7],       // Aries, Scorpio
  Mercury: [2, 5],    // Gemini, Virgo
  Jupiter: [8, 11],   // Sagittarius, Pisces
  Venus: [1, 6],      // Taurus, Libra
  Saturn: [9, 10],    // Capricorn, Aquarius
};

// ============================================================================
// LAL KITAB DASHA — Fixed 9-planet sequence, 35-year total cycle
// ============================================================================
const LK_DASHA_SEQUENCE = [
  { planet: 'Saturn', years: 6 },
  { planet: 'Rahu', years: 6 },
  { planet: 'Ketu', years: 3 },
  { planet: 'Jupiter', years: 6 },
  { planet: 'Sun', years: 2 },
  { planet: 'Moon', years: 1 },
  { planet: 'Venus', years: 3 },
  { planet: 'Mars', years: 6 },
  { planet: 'Mercury', years: 2 },
];

const LK_ANTARDASHA_DIVISIONS = {
  Saturn: ['Rahu', 'Mercury', 'Saturn'],
  Rahu: ['Mars', 'Ketu', 'Rahu'],
  Ketu: ['Saturn', 'Rahu', 'Ketu'],
  Jupiter: ['Ketu', 'Jupiter', 'Sun'],
  Sun: ['Sun', 'Moon', 'Mars'],
  Moon: ['Jupiter', 'Sun', 'Moon'],
  Venus: ['Mars', 'Sun', 'Moon'],
  Mars: ['Mars', 'Saturn', 'Venus'],
  Mercury: ['Moon', 'Mars', 'Jupiter'],
};

function pad2(n) { return String(n).padStart(2, '0'); }
function fmtDate(date) {
  return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
}
function addYears(date, years) {
  const d = new Date(date.getTime());
  d.setFullYear(d.getFullYear() + years);
  return d;
}
function addMonths(date, months) {
  const d = new Date(date.getTime());
  d.setMonth(d.getMonth() + Math.round(months));
  return d;
}

// ============================================================================
// LAL KITAB DASHA CALCULATOR
// ============================================================================
function calculateLalKitabDasha(dobDate) {
  if (!dobDate) return null;
  const startDate = new Date(dobDate.getTime());
  if (isNaN(startDate.getTime())) return null;

  const cycles = [];
  let cursor = new Date(startDate.getTime());
  const now = new Date();

  for (let cycle = 0; cycle < 5; cycle++) {
    for (let i = 0; i < LK_DASHA_SEQUENCE.length; i++) {
      const md = LK_DASHA_SEQUENCE[i];
      const mdStart = new Date(cursor.getTime());
      const mdEnd = addYears(mdStart, md.years);

      const subPlanets = LK_ANTARDASHA_DIVISIONS[md.planet] || [];
      const subPeriods = [];
      const subSpanMonths = (md.years * 12) / 3;

      for (let s = 0; s < 3; s++) {
        const subEnd = addMonths(mdStart, subSpanMonths * (s + 1));
        subPeriods.push({
          planet: subPlanets[s] || md.planet,
          date: fmtDate(subEnd),
        });
      }

      cycles.push({
        planet: md.planet,
        years: md.years,
        fromDate: fmtDate(mdStart),
        toDate: fmtDate(mdEnd),
        fromDateISO: mdStart.toISOString().split('T')[0],
        toDateISO: mdEnd.toISOString().split('T')[0],
        isCurrent: now >= mdStart && now < mdEnd,
        subPeriods,
      });

      cursor = mdEnd;
    }
  }

  return {
    cycleYears: 35,
    startDate: fmtDate(startDate),
    cycles,
  };
}

// ============================================================================
// LAL KITAB PREDICTIONS TABLE (planet × Lagna-house, not natural house)
// ============================================================================
const LK_PREDICTIONS = {
  Sun: {
    1: "The native will be intelligent, wealthy, will have children, and will be famous. He will be a source of pride for his family. He will be generous with his wealth and will earn respect in society.",
    2: "The native may face financial ups and downs. Family matters will be problematic. Eye troubles are possible. The native should avoid excessive pride and should respect his father.",
    3: "The native will be strong and courageous. Brothers will be supportive. The native will earn through his own efforts and will be a skilled administrator. He will have long life.",
    4: "The native will have ancestral property and a happy home. Mother's health may be a concern. The native will be attached to his native place and will be a dutiful son.",
    5: "The native will have children, will be wealthy, and will enjoy creative pursuits. The native may face problems through speculative investments. He should focus on education and stability.",
    6: "The native will be victorious over enemies but will face health issues. Debts may trouble. The native should avoid disputes and litigation. He should take care of his health.",
    7: "The native's spouse will be a source of strength. Business partnerships will flourish. The native will be wealthy and respected. However, he must respect his spouse and avoid dominating.",
    8: "The native's father's health will be a concern. The native may face financial losses. He should avoid risky speculations. He should perform remedies for the Sun and respect elders.",
    9: "If benefic: Native will be lucky, good natured, will have good family life, and will always help others. If Mercury is in 5th house, native will have fortune after 34 years. If malefic: Native will be evil and troubled by brothers. Disfavour from government and loss of reputation.",
    10: "The native will have a good career and will earn respect. He will hold a high government position. He will be successful in his profession and will be honored by superiors.",
    11: "The native will earn abundant wealth through multiple sources. Friends and elder siblings will be supportive. The native will be ambitious and will achieve his goals through hard work.",
    12: "The native will spend heavily and may face losses. Foreign travel may not be fruitful. The native should avoid unnecessary expenses and should focus on spiritual pursuits.",
  },
  Moon: {
    1: "The native will be handsome and of a calm nature. He will be sensitive and emotional. The native will have issues with his mother's health. He should respect his mother and avoid mental stress.",
    2: "The native will earn through trade and business. Family life will be happy. Mother's blessings will bring wealth. The native should avoid dishonest means of earning.",
    3: "The native will have supportive brothers and will be skilled in communication. The native will travel frequently. He should avoid conflicts with siblings.",
    4: "The native will have happiness from mother and home. He will be fond of travel and will enjoy property. The native should avoid excessive emotional attachment.",
    5: "The native will have children and will be creative. Education will be good. The native should avoid speculation and gambling. Mother's health needs attention.",
    6: "The native's mother may face health issues. The native will face mental stress and enemies. He should perform remedies for the Moon and avoid disputes.",
    7: "The native's marriage will be happy but the spouse's health may be a concern. The native will have good business prospects. He should respect his spouse.",
    8: "This house belongs to Mars and Saturn. The Moon here affects the education of the native adversely, but if education goes well the native's mother's life will be shortened and very often such a native loses both - education and the mother. However, the evil effects of the Moon in the 7th house will be mitigated if Jupiter and Saturn be placed in the 2nd house. The 7th Moon often deprives the native of parental properties. If there is a well or pond adjacent to the parental property of the native, he/she will receive adverse results of the Moon all through life.",
    9: "The native will be fortunate and religious. Mother's blessings will bring prosperity. Long journeys will be beneficial. The native should respect his mother.",
    10: "The native will have a good career and will earn respect. Mother's guidance will help. The native should avoid arrogance and should respect elders.",
    11: "The native will have many friends and will earn through multiple sources. Elder siblings will support. The native should avoid false friends.",
    12: "The native will face mental stress and may face losses. Mother's health needs care. The native should avoid negative thinking and should focus on meditation.",
  },
  Mars: {
    1: "The native will be energetic, courageous, and wealthy. He will be a leader. He may face injuries or accidents. The native should control his anger and should respect his mother.",
    2: "The native will earn through his own efforts. Family life may face some turbulence. The native should avoid harsh speech and should be careful with finances.",
    3: "The native will be brave and will have supportive brothers. He will earn through courage. The native should avoid conflict with siblings.",
    4: "The native will have property and a happy home. He will be attached to his mother. The native should avoid disputes over ancestral property.",
    5: "The native will have children and will be creative. He may face issues with children's health. The native should avoid speculation and gambling.",
    6: "The native will defeat his enemies. He will be successful in litigation. However, he may face health issues. The native should avoid unnecessary conflicts.",
    7: "The native's marriage may face turbulence. He may be dominating in relationships. The native should respect his spouse and should avoid anger.",
    8: "The native will have a long life but may face accidents. He may gain through inheritance. The native should avoid risky activities and should perform remedies for Mars.",
    9: "This house belongs to Jupiter, a friend of Mars. Mars placed in this house will prove good in every manner to the native by virtue of the help and blessings of the elders. Brother's wife proves very fortunate for him. Generally, he/she will have as many brothers as father had. Living with brothers in a joint family will enhance all round happiness. The native will gain a highly prestigious administrative post upto the 28th year of age. He/She may earn large profits in the trade of goods associated with warfare.",
    10: "The native will have a successful career and will earn respect. He will be a leader in his profession. The native should avoid conflicts with superiors.",
    11: "The native will earn through multiple sources and will have supportive friends. He will be ambitious. The native should avoid shortcuts in his career.",
    12: "The native will face expenses and losses. He should avoid foreign travel. The native should perform remedies for Mars and should focus on spiritual growth.",
  },
  Mercury: {
    1: "The native will be intelligent and eloquent. He will be skilled in trade and business. The native should avoid over-thinking and should take care of his health.",
    2: "The native will earn through trade and communication. He will be wealthy. The native should avoid dishonest means and should respect his family.",
    3: "The native will be skilled in communication and will have supportive brothers. He will be successful in business. The native should avoid conflicts with siblings.",
    4: "The native will be educated and will have a happy home. Mother's guidance will help. The native should avoid excessive mental stress.",
    5: "The native will have intelligent children and will be skilled in education. He will be successful in speculation. The native should avoid gambling and should focus on learning.",
    6: "The native will defeat his enemies through intellect. He may face health issues related to nerves. The native should avoid excessive mental work.",
    7: "The native's marriage will be happy. Business partnerships will flourish. The native should respect his spouse and should avoid deception.",
    8: "The native will be interested in occult and research. He may face financial losses. The native should avoid risky investments and should focus on steady earnings.",
    9: "The native will be fortunate and religious. Father's blessings will bring prosperity. Long journeys will be beneficial. The native should respect his father and teachers.",
    10: "Mercury in the 10th house provides favour from the government. Gives good sources of livelihood. He manages to get his work done in every way. The business of such a native flourishes in a shermukhi house, but residency in such a house gives very bad result and can be disastrous.",
    11: "The native will earn abundant wealth through multiple sources. Friends and elder siblings will be supportive. The native will be successful in trade and commerce.",
    12: "The native will spend heavily and may face losses. Foreign travel may not be fruitful. The native should avoid unnecessary expenses and should focus on spiritual pursuits.",
  },
  Jupiter: {
    1: "The native will be wise, wealthy, and respected. He will be religious and will have children. The native should respect his teachers and elders.",
    2: "The native will be wealthy and will have a happy family. He will be generous. The native should avoid excessive spending and should respect his family.",
    3: "The native will be skilled in communication and will have supportive brothers. He will be successful in teaching and writing. The native should avoid conflicts with siblings.",
    4: "The native will have property and a happy home. Mother's blessings will bring prosperity. The native should respect his mother and should avoid disputes over property.",
    5: "The native will have children and will be creative. He will be successful in education and speculation. The native should avoid gambling and should focus on learning.",
    6: "The native will defeat his enemies. He will be successful in litigation. The native should avoid unnecessary conflicts and should focus on health.",
    7: "The native's marriage will be happy. Business partnerships will flourish. The native should respect his spouse and should avoid arrogance.",
    8: "The native will be interested in occult and spirituality. He may face financial losses. The native should avoid risky investments and should focus on steady earnings.",
    9: "9th house is especially influenced by Jupiter. So the native will be famous, rich and will be born in a rich family. The native will be true to his words and will have long life and have good children. In case Jupiter is malefic the native will have none of these qualities and will be atheistic. If the native has any planet inimical to Jupiter in the 1st, 5th and 4th house then Jupiter will give bad results.",
    10: "The native will have a successful career and will earn respect. He will be a leader in his profession. The native should avoid conflicts with superiors and should respect his father.",
    11: "The native will earn abundant wealth through multiple sources. Friends and elder siblings will be supportive. The native will be successful in all his endeavors.",
    12: "The native will spend heavily on religious and charitable activities. Foreign travel may be beneficial. The native should avoid unnecessary expenses and should focus on spiritual growth.",
  },
  Venus: {
    1: "The native will be handsome, charming, and wealthy. He will be fond of luxury and comfort. The native should avoid excessive indulgence and should respect his spouse.",
    2: "The native will earn through luxury goods and arts. He will have a happy family. The native should avoid excessive spending and should respect his family.",
    3: "The native will be skilled in communication and will have supportive brothers. He will be successful in arts and business. The native should avoid conflicts with siblings.",
    4: "The native will have luxury at home and a happy family. Mother's blessings will bring prosperity. The native should avoid excessive indulgence in comfort.",
    5: "The native will have children and will be creative. He will be successful in love and romance. The native should avoid gambling and should focus on education.",
    6: "The native will defeat his enemies but may face health issues. He should avoid excessive indulgence. The native should focus on health and should avoid conflicts.",
    7: "The native's marriage will be happy and prosperous. Business partnerships will flourish. The native should respect his spouse and should avoid infidelity.",
    8: "The native may face financial losses and marital issues. He should avoid risky investments. The native should focus on steady earnings and should respect his spouse.",
    9: "The native will be fortunate and religious. Father's blessings will bring prosperity. Long journeys will be beneficial. The native should respect his father and teachers.",
    10: "The native will have a successful career and will earn respect. He will be creative in his profession. The native should avoid arrogance and should respect his superiors.",
    11: "Venus in this house is influenced by Saturn and Jupiter, because this house belongs to Jupiter and Saturn. This house is aspected by 3rd house which is influenced by Mars and Mercury. Native's spouse, through his/her brothers, will prove very beneficial.",
    12: "The native will spend heavily on luxury and comfort. Foreign travel may be beneficial. The native should avoid excessive indulgence and should focus on spiritual growth.",
  },
  Saturn: {
    1: "The native will be hardworking and disciplined but may face delays in life. He should perform remedies for Saturn and should respect elders. The native should avoid alcohol and non-vegetarian food.",
    2: "The native will earn through hard work but may face financial delays. He should avoid dishonest means. The native should respect his family and should take care of his health.",
    3: "The native will be hardworking but may face conflicts with brothers. He should avoid disputes with siblings. The native should focus on steady earnings.",
    4: "The native may face delays in property matters. Mother's health may be a concern. The native should perform remedies for Saturn and should respect his mother.",
    5: "The native may face delays in having children. He should avoid gambling and speculation. The native should perform remedies for Saturn and should focus on education.",
    6: "The native will defeat his enemies through patience and hard work. He should avoid unnecessary conflicts. The native should take care of his health.",
    7: "The native's marriage may face delays. He should avoid conflicts with his spouse. The native should perform remedies for Saturn and should respect his spouse.",
    8: "In 8th house no planet is considered auspicious. The native has a long life, but his father's life span is short and native's brothers turn out to be his foes. This house is considered headquarter of Saturn, but it will give bad result if Mercury, Rahu and Ketu are malefic in the native's horoscope.",
    9: "The native will be fortunate and religious. Father's blessings will bring prosperity. Long journeys will be beneficial. The native should respect his father and teachers.",
    10: "The native will have a successful career but may face delays. He will be respected for his discipline. The native should avoid arrogance and should respect his superiors.",
    11: "The native will earn abundant wealth through hard work and patience. Friends and elder siblings will be supportive. The native will be successful in all his endeavors.",
    12: "The native will spend heavily on charity and spiritual pursuits. Foreign travel may be beneficial. The native should avoid unnecessary expenses and should focus on spiritual growth.",
  },
  Rahu: {
    1: "The native will be ambitious and will achieve success through unconventional means. He may face health issues related to nerves. The native should avoid alcohol and non-vegetarian food.",
    2: "The native may face financial fluctuations. Family life may be turbulent. The native should avoid dishonest means and should respect his family.",
    3: "The native will be courageous and will have supportive brothers. He will be successful in business. The native should avoid conflicts with siblings.",
    4: "The native may face issues related to property and mother. He should avoid disputes over property. The native should perform remedies for Rahu and should respect his mother.",
    5: "The native may face issues related to children. He should avoid gambling and speculation. The native should perform remedies for Rahu and should focus on education.",
    6: "The native will defeat his enemies through cleverness. He should avoid unnecessary conflicts. The native should take care of his health.",
    7: "Native will be rich, but spouse would suffer. He/She would be victorious over enemies. If the marriage takes place before twenty one years, it would be inauspicious. He/She would have good relations with the government. But if engages in business connected with Rahu, like electrical equipments, then native will have losses. Native would suffer from headache and if Mercury, Venus or Ketu is in 11th house, then sister, spouse or son would destroy the native.",
    8: "The native will be interested in occult and research. He may face financial losses. The native should avoid risky investments and should focus on steady earnings.",
    9: "The native will be fortunate but may face issues with father. He should respect his father and teachers. Long journeys may not always be beneficial.",
    10: "The native will have a successful career through unconventional means. He will be respected for his skills. The native should avoid arrogance and should respect his superiors.",
    11: "The native will earn abundant wealth through multiple sources. Friends and elder siblings will be supportive. The native will be successful in all his endeavors.",
    12: "The native will spend heavily on foreign travel and luxury. He should avoid unnecessary expenses. The native should focus on spiritual growth and should perform remedies for Rahu.",
  },
  Ketu: {
    1: "If Ketu is auspicious or benefic in this house, the native will be laborious, rich and happy, but will always be concerned and troubled because of progeny. He/she may fear frequent transfers or travels, but ultimately it would always be postponed. Whenever Ketu comes in 1st house in Varsha Kundli there may be birth of a son or nephew. There may also be a long journey. The native with Ketu in 1st house will always be beneficial for father and/or guru and causes exaltation of Sun. If ketu in 1st house is malefic, the native would suffer from headache. Native's spouse would have health problems and would have worries concerning kids. If 2nd and 7th houses are empty then Mercury and Venus would also give bad results. There would be travels, transfers with no gain. If Saturn is malefic it would destroy father and guru. If Sun is in 7th or 8th house then after the birth of a grandson the health would suffer. No alms should be given in morning and evening.",
    2: "The native will be detached from family and wealth. He should avoid dishonesty. The native should perform remedies for Ketu and should respect his family.",
    3: "The native will be skilled in communication but may face conflicts with brothers. He should avoid disputes with siblings. The native should focus on steady earnings.",
    4: "The native may face issues related to property and mother. He should avoid disputes over property. The native should perform remedies for Ketu and should respect his mother.",
    5: "The native may face issues related to children. He should avoid gambling and speculation. The native should perform remedies for Ketu and should focus on education.",
    6: "The native will defeat his enemies through cleverness. He should avoid unnecessary conflicts. The native should take care of his health.",
    7: "The native's marriage may face turbulence. He should avoid conflicts with his spouse. The native should perform remedies for Ketu and should respect his spouse.",
    8: "The native will be interested in occult and spirituality. He may face financial losses. The native should avoid risky investments and should focus on steady earnings.",
    9: "The native will be fortunate but may face issues with father. He should respect his father and teachers. Long journeys may not always be beneficial.",
    10: "The native will have a successful career through unconventional means. He will be respected for his skills. The native should avoid arrogance and should respect his superiors.",
    11: "The native will earn through multiple sources but may face detachment from friends. The native should avoid false friends and should focus on steady earnings.",
    12: "The native will spend heavily on charity and spiritual pursuits. He should avoid unnecessary expenses. The native should focus on spiritual growth and should perform remedies for Ketu.",
  },
};

// ============================================================================
// LAL KITAB REMEDIES TABLE (planet × Lagna-house)
// ============================================================================
const LK_REMEDIES = {
  Sun: {
    1: ["Respect your father and take his blessings daily.", "Offer water to the Sun every morning (Arghya).", "Avoid ego and arrogance in daily life."],
    2: ["Donate wheat and jaggery on Sundays.", "Respect your family and avoid harsh speech.", "Take care of your eyes and get regular checkups."],
    3: ["Respect your brothers and avoid conflicts with them.", "Donate red lentils on Tuesdays.", "Worship Lord Hanuman on Tuesdays."],
    4: ["Respect your mother and take her blessings.", "Donate wheat and rice on Sundays.", "Keep your home clean and clutter-free."],
    5: ["Respect your children and take care of their education.", "Donate wheat and jaggery on Sundays.", "Avoid gambling and speculative investments."],
    6: ["Worship Lord Hanuman on Tuesdays.", "Donate red lentils and jaggery.", "Take care of your health and avoid disputes."],
    7: ["Respect your spouse and avoid dominating them.", "Donate wheat on Sundays.", "Keep a copper coin in your wallet."],
    8: ["Respect your father and take his blessings.", "Donate wheat and jaggery on Sundays.", "Perform remedies for the Sun and respect elders."],
    9: ["Never accept articles of silver as gifts or donation. Donate silver articles frequently.", "Ancestral pots and utensils of brass must be used and not sold.", "Avoid extreme anger and extreme softness."],
    10: ["Respect your superiors and government officials.", "Donate wheat on Sundays.", "Wear a ruby or a Sun yantra."],
    11: ["Donate wheat and jaggery on Sundays.", "Respect your elder siblings.", "Keep a copper coin in your wallet for financial protection."],
    12: ["Donate wheat and jaggery on Sundays.", "Avoid unnecessary expenses.", "Perform meditation and spiritual practices."],
  },
  Moon: {
    1: ["Respect your mother and take her blessings daily.", "Donate rice and milk on Mondays.", "Wear a pearl or a Moon yantra."],
    2: ["Donate rice and milk on Mondays.", "Respect your family and avoid harsh speech.", "Take care of your mother's health."],
    3: ["Donate rice and milk on Mondays.", "Respect your brothers and avoid conflicts.", "Worship Lord Shiva on Mondays."],
    4: ["Respect your mother and take her blessings daily.", "Donate rice and milk on Mondays.", "Keep a silver item in your home."],
    5: ["Respect your mother and take her blessings.", "Donate rice and milk on Mondays.", "Avoid gambling and speculative investments."],
    6: ["Respect your mother and take care of her health.", "Donate rice and milk on Mondays.", "Worship Lord Shiva on Mondays."],
    7: ["Respect your spouse and avoid conflicts.", "Donate rice and milk on Mondays.", "Wear a pearl or a Moon yantra."],
    8: ["Avoid gambling and flirting.", "Perform Shraddha ceremony for your ancestors.", "Do not build any house after covering a well with roof.", "Obtain blessings of the old men and children by touching their feet.", "Bring water from the well or water tap situated within the boundaries of a cremation ground and place it within your house. It will ward off all the evils generated by the Moon in the 7th house.", "Offer gram and pulse in places of worship."],
    9: ["Respect your mother and take her blessings daily.", "Donate rice and milk on Mondays.", "Worship Lord Shiva on Mondays."],
    10: ["Respect your mother and take her blessings.", "Donate rice and milk on Mondays.", "Wear a pearl or a Moon yantra."],
    11: ["Donate rice and milk on Mondays.", "Respect your elder siblings.", "Keep a silver item in your wallet."],
    12: ["Donate rice and milk on Mondays.", "Avoid negative thinking and mental stress.", "Perform meditation and spiritual practices."],
  },
  Mars: {
    1: ["Respect your mother and take her blessings.", "Donate red lentils on Tuesdays.", "Worship Lord Hanuman on Tuesdays."],
    2: ["Donate red lentils and jaggery on Tuesdays.", "Respect your family and avoid harsh speech.", "Take care of your health."],
    3: ["Respect your brothers and avoid conflicts.", "Donate red lentils on Tuesdays.", "Worship Lord Hanuman on Tuesdays."],
    4: ["Respect your mother and take her blessings.", "Donate red lentils on Tuesdays.", "Avoid disputes over ancestral property."],
    5: ["Respect your children and take care of their education.", "Donate red lentils on Tuesdays.", "Avoid gambling and speculative investments."],
    6: ["Worship Lord Hanuman on Tuesdays.", "Donate red lentils and jaggery.", "Take care of your health and avoid conflicts."],
    7: ["Respect your spouse and avoid dominating them.", "Donate red lentils on Tuesdays.", "Wear a red coral or a Mars yantra."],
    8: ["Worship Lord Hanuman on Tuesdays.", "Donate red lentils and jaggery.", "Avoid risky activities and perform remedies for Mars."],
    9: ["Obedience to elder brother.", "Render services to your Bhabhi i.e., brother's wife.", "Do not become an atheist and follow your traditional customs and rituals.", "Offer rice, milk and jaggery at religious places of worship."],
    10: ["Respect your superiors and government officials.", "Donate red lentils on Tuesdays.", "Wear a red coral or a Mars yantra."],
    11: ["Donate red lentils on Tuesdays.", "Respect your elder siblings.", "Avoid shortcuts in your career."],
    12: ["Donate red lentils on Tuesdays.", "Avoid unnecessary expenses.", "Perform meditation and spiritual practices."],
  },
  Mercury: {
    1: ["Respect your teachers and take their blessings.", "Donate green moong dal on Wednesdays.", "Wear an emerald or a Mercury yantra."],
    2: ["Donate green moong dal on Wednesdays.", "Respect your family and avoid dishonest means.", "Take care of your health."],
    3: ["Respect your brothers and avoid conflicts.", "Donate green moong dal on Wednesdays.", "Worship Lord Vishnu on Wednesdays."],
    4: ["Respect your mother and take her blessings.", "Donate green moong dal on Wednesdays.", "Keep your home clean and clutter-free."],
    5: ["Respect your children and take care of their education.", "Donate green moong dal on Wednesdays.", "Avoid gambling and speculative investments."],
    6: ["Worship Lord Vishnu on Wednesdays.", "Donate green moong dal.", "Take care of your health and avoid conflicts."],
    7: ["Respect your spouse and avoid deception.", "Donate green moong dal on Wednesdays.", "Wear an emerald or a Mercury yantra."],
    8: ["Worship Lord Vishnu on Wednesdays.", "Donate green moong dal.", "Avoid risky investments and focus on steady earnings."],
    9: ["Respect your father and teachers.", "Donate green moong dal on Wednesdays.", "Worship Lord Vishnu on Wednesdays."],
    10: ["Consumption of eggs, meat and liquor are strictly prohibited.", "Offer rice and milk in religious places."],
    11: ["Donate green moong dal on Wednesdays.", "Respect your elder siblings.", "Avoid false friends."],
    12: ["Donate green moong dal on Wednesdays.", "Avoid unnecessary expenses.", "Perform meditation and spiritual practices."],
  },
  Jupiter: {
    1: ["Respect your teachers and elders.", "Donate yellow chana dal and turmeric on Thursdays.", "Wear a yellow sapphire or a Jupiter yantra."],
    2: ["Donate yellow chana dal and turmeric on Thursdays.", "Respect your family and avoid excessive spending.", "Take care of your health."],
    3: ["Respect your brothers and avoid conflicts.", "Donate yellow chana dal on Thursdays.", "Worship Lord Vishnu on Thursdays."],
    4: ["Respect your mother and take her blessings.", "Donate yellow chana dal on Thursdays.", "Keep your home clean and clutter-free."],
    5: ["Respect your children and take care of their education.", "Donate yellow chana dal on Thursdays.", "Avoid gambling and speculative investments."],
    6: ["Worship Lord Vishnu on Thursdays.", "Donate yellow chana dal.", "Take care of your health and avoid conflicts."],
    7: ["Respect your spouse and avoid arrogance.", "Donate yellow chana dal on Thursdays.", "Wear a yellow sapphire or a Jupiter yantra."],
    8: ["Worship Lord Vishnu on Thursdays.", "Donate yellow chana dal.", "Avoid risky investments and focus on steady earnings."],
    9: ["One should go to temple everyday.", "Abstain from drinking alcohol.", "Offer rice to running water."],
    10: ["Respect your superiors and government officials.", "Donate yellow chana dal on Thursdays.", "Wear a yellow sapphire or a Jupiter yantra."],
    11: ["Donate yellow chana dal on Thursdays.", "Respect your elder siblings.", "Worship Lord Vishnu on Thursdays."],
    12: ["Donate yellow chana dal on Thursdays.", "Avoid unnecessary expenses.", "Perform meditation and spiritual practices."],
  },
  Venus: {
    1: ["Respect your spouse and avoid excessive indulgence.", "Donate white sweets and rice on Fridays.", "Wear a diamond or a Venus yantra."],
    2: ["Donate white sweets and rice on Fridays.", "Respect your family and avoid excessive spending.", "Take care of your health."],
    3: ["Respect your brothers and avoid conflicts.", "Donate white sweets on Fridays.", "Worship Goddess Lakshmi on Fridays."],
    4: ["Respect your mother and take her blessings.", "Donate white sweets on Fridays.", "Keep your home clean and clutter-free."],
    5: ["Respect your children and take care of their education.", "Donate white sweets on Fridays.", "Avoid gambling and speculative investments."],
    6: ["Worship Goddess Lakshmi on Fridays.", "Donate white sweets.", "Take care of your health and avoid conflicts."],
    7: ["Respect your spouse and avoid infidelity.", "Donate white sweets on Fridays.", "Wear a diamond or a Venus yantra."],
    8: ["Worship Goddess Lakshmi on Fridays.", "Donate white sweets.", "Avoid risky investments and focus on steady earnings."],
    9: ["Respect your father and teachers.", "Donate white sweets on Fridays.", "Worship Goddess Lakshmi on Fridays."],
    10: ["Respect your superiors and government officials.", "Donate white sweets on Fridays.", "Wear a diamond or a Venus yantra."],
    11: ["Remedies of Mercury will be useful.", "Oil to be given on Saturday.", "The native usually suffers from low sperm count in semen. Native should drink milk in which hot piece of gold has been dipped."],
    12: ["Donate white sweets on Fridays.", "Avoid unnecessary expenses.", "Perform meditation and spiritual practices."],
  },
  Saturn: {
    1: ["Respect your elders and take their blessings.", "Donate black sesame seeds and mustard oil on Saturdays.", "Wear an iron ring or a Saturn yantra."],
    2: ["Donate black sesame seeds and mustard oil on Saturdays.", "Respect your family and avoid dishonest means.", "Take care of your health."],
    3: ["Respect your brothers and avoid conflicts.", "Donate black sesame seeds on Saturdays.", "Worship Lord Shani on Saturdays."],
    4: ["Respect your mother and take her blessings.", "Donate black sesame seeds on Saturdays.", "Keep your home clean and clutter-free."],
    5: ["Respect your children and take care of their education.", "Donate black sesame seeds on Saturdays.", "Avoid gambling and speculative investments."],
    6: ["Worship Lord Shani on Saturdays.", "Donate black sesame seeds and mustard oil.", "Take care of your health and avoid conflicts."],
    7: ["Respect your spouse and avoid conflicts.", "Donate black sesame seeds on Saturdays.", "Wear an iron ring or a Saturn yantra."],
    8: ["Keeping a square piece of silver.", "Putting milk in water and sitting on a stone or wood while taking bath."],
    9: ["Respect your father and teachers.", "Donate black sesame seeds on Saturdays.", "Worship Lord Shani on Saturdays."],
    10: ["Respect your superiors and government officials.", "Donate black sesame seeds on Saturdays.", "Wear an iron ring or a Saturn yantra."],
    11: ["Donate black sesame seeds on Saturdays.", "Respect your elder siblings.", "Worship Lord Shani on Saturdays."],
    12: ["Donate black sesame seeds on Saturdays.", "Avoid unnecessary expenses.", "Perform meditation and spiritual practices."],
  },
  Rahu: {
    1: ["Avoid alcohol and non-vegetarian food.", "Donate black gram and mustard oil on Saturdays.", "Wear a Rahu yantra."],
    2: ["Donate black gram on Saturdays.", "Respect your family and avoid dishonest means.", "Take care of your health."],
    3: ["Respect your brothers and avoid conflicts.", "Donate black gram on Saturdays.", "Worship Lord Bhairav on Saturdays."],
    4: ["Respect your mother and take her blessings.", "Donate black gram on Saturdays.", "Keep your home clean and clutter-free."],
    5: ["Respect your children and take care of their education.", "Donate black gram on Saturdays.", "Avoid gambling and speculative investments."],
    6: ["Worship Lord Bhairav on Saturdays.", "Donate black gram and mustard oil.", "Take care of your health and avoid conflicts."],
    7: ["Never marry before 21st year of age.", "Offer six coconuts in river."],
    8: ["Worship Lord Bhairav on Saturdays.", "Donate black gram.", "Avoid risky investments and focus on steady earnings."],
    9: ["Respect your father and teachers.", "Donate black gram on Saturdays.", "Worship Lord Bhairav on Saturdays."],
    10: ["Respect your superiors and government officials.", "Donate black gram on Saturdays.", "Wear a Rahu yantra."],
    11: ["Donate black gram on Saturdays.", "Respect your elder siblings.", "Avoid false friends."],
    12: ["Donate black gram on Saturdays.", "Avoid unnecessary expenses.", "Perform meditation and spiritual practices."],
  },
  Ketu: {
    1: ["Feed jaggery (gur) to monkeys.", "Apply saffron as Tilak.", "If offspring is troubled then donate a black and white blanket to temple."],
    2: ["Donate a black and white blanket to temple.", "Respect your family and avoid dishonest means.", "Take care of your health."],
    3: ["Respect your brothers and avoid conflicts.", "Donate a black and white blanket to temple.", "Worship Lord Ganesha on Tuesdays."],
    4: ["Respect your mother and take her blessings.", "Donate a black and white blanket to temple.", "Keep your home clean and clutter-free."],
    5: ["Respect your children and take care of their education.", "Donate a black and white blanket to temple.", "Avoid gambling and speculative investments."],
    6: ["Worship Lord Ganesha on Tuesdays.", "Donate a black and white blanket to temple.", "Take care of your health and avoid conflicts."],
    7: ["Respect your spouse and avoid conflicts.", "Donate a black and white blanket to temple.", "Wear a Ketu yantra."],
    8: ["Worship Lord Ganesha on Tuesdays.", "Donate a black and white blanket to temple.", "Avoid risky investments and focus on steady earnings."],
    9: ["Respect your father and teachers.", "Donate a black and white blanket to temple.", "Worship Lord Ganesha on Tuesdays."],
    10: ["Respect your superiors and government officials.", "Donate a black and white blanket to temple.", "Wear a Ketu yantra."],
    11: ["Donate a black and white blanket to temple.", "Respect your elder siblings.", "Avoid false friends."],
    12: ["Donate a black and white blanket to temple.", "Avoid unnecessary expenses.", "Perform meditation and spiritual practices."],
  },
};

// ============================================================================
// MAIN CALCULATOR — AstroSage-compatible Lal Kitab Report
//
// AstroSage convention (verified against Sarvik Mathur chart):
//   - "house"  = Lagna-based house (regular Vedic chart house)
//   - "sign"   = ZODIAC_SIGNS[house - 1]  (natural-zodiac sign of that house)
//   - Soya / Kismat Jaganewala / Benefic-Malefic = based on real sidereal sign
// ============================================================================
function calculateLalKitabReport(planetaryPositions, lagnaSign = 'Scorpio', dobDate = null) {
  const lkRows = planetaryPositions
    .filter((p) =>
      ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'].includes(p.planet)
    )
    .map((p) => {
      const pSignIdx = ZODIAC_SIGNS.indexOf(p.sign);

      // ✅ AstroSage convention: use Lagna-based house from calculateKundli
      const lkHouse = p.house;                             // 1..12 (Lagna-based)
      const lkSign = ZODIAC_SIGNS[(lkHouse - 1) % 12];     // natural-zodiac sign of that house

      // Own-sign detection for Kismat Jaganewala (uses REAL sidereal sign)
      let ownSigns = LK_OWN_SIGN[p.planet];
      let isKismat = false;
      if (ownSigns !== undefined) {
        if (!Array.isArray(ownSigns)) ownSigns = [ownSigns];
        isKismat = ownSigns.includes(pSignIdx);
      }
      if (p.planet === 'Rahu' || p.planet === 'Ketu') {
        isKismat = false;
      }

      // Soya (Sleeping)
      const isNode = p.planet === 'Rahu' || p.planet === 'Ketu';
      const isSoya = !isNode && !isKismat;

      const nature = LK_NATURE[p.planet] || 'Malefic';

      const prediction = (LK_PREDICTIONS[p.planet] && LK_PREDICTIONS[p.planet][lkHouse]) ||
        `Lal Kitab interpretation for ${p.planet} in house ${lkHouse} is not available.`;
      const remedies = (LK_REMEDIES[p.planet] && LK_REMEDIES[p.planet][lkHouse]) || [];

      return {
        planet: p.planet,
        sign: lkSign,                    // AstroSage display sign
        realSign: p.sign,                // actual sidereal sign
        house: lkHouse,                  // Lagna-based house
        isSoya: isSoya ? 'Yes' : 'No',
        isKismatJaganewala: isKismat ? 'Yes' : 'No',
        nature,
        prediction,
        remedies,
      };
    });

  // Sleeping houses = houses (1-12) with no planet occupying them
  const occupiedHouses = new Set(lkRows.map((r) => r.house));
  const sleepingHouses = [];
  for (let h = 1; h <= 12; h++) {
    if (!occupiedHouses.has(h)) sleepingHouses.push(h);
  }

  // Aggregated remedies list
  const aggregatedRemedies = [];
  lkRows.forEach((r) => {
    r.remedies.forEach((rem) => {
      if (!aggregatedRemedies.includes(rem)) aggregatedRemedies.push(rem);
    });
  });

  const dasha = dobDate ? calculateLalKitabDasha(dobDate) : null;

  return {
    engine: 'Lal Kitab (AstroSage-compatible) — Lagna-house indexing',
    sleepingHouses,
    farmaanRows: lkRows.map((r) => ({
      planet: r.planet,
      sign: r.sign,
      realSign: r.realSign,
      house: r.house,
      isSoya: r.isSoya,
      isKismatJaganewala: r.isKismatJaganewala,
      nature: r.nature,
    })),
    planetWiseDetails: lkRows.map((r) => ({
      planet: r.planet,
      sign: r.sign,
      realSign: r.realSign,
      house: r.house,
      prediction: r.prediction,
      remedies: r.remedies,
    })),
    remedies: aggregatedRemedies.slice(0, 20),
    lalKitabDasha: dasha,
  };
}

module.exports = {
  calculateLalKitabReport,
  calculateLalKitabDasha,
  LK_NATURE,
  LK_OWN_SIGN,
  LK_PREDICTIONS,
  LK_REMEDIES,
};