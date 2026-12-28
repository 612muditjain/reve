const sweph = require('sweph');
const { ZODIAC_SIGNS } = require('../astrology.service');

const SE_SUN = 0;
const SE_MOON = 1;
const SE_MERCURY = 2;
const SE_VENUS = 3;
const SE_MARS = 4;
const SE_JUPITER = 5;
const SE_SATURN = 6;
const SE_TRUE_NODE = 11;
const SEFLG_SPEED = 256;
const SEFLG_SIDEREAL = 65536;
const SE_SIDM_LAHIRI = 1;

// ---------------------------------------------------------------------------
// Interpretation tables for each planet in each of the 12 houses
// (AstroSage-verbatim paragraphs)
// ---------------------------------------------------------------------------

const SUN_TEXT = {
  1: "This is a period of mixed results. You may face some health issues or mental stress. Avoid conflicts with authority figures. Take care of your father's health. Long journeys may bring mixed results. Overall, maintain your composure and avoid aggression.",
  2: "Financial gains through your own efforts are indicated. Family matters will be positive. You may purchase luxury items. However, guard against over-confidence and excessive spending. Watch your speech carefully.",
  3: "This transit brings success in competitive ventures. Siblings and colleagues will support you. Short travels will be rewarding. Your confidence and vitality will be high. Fearless attitude helps you overcome obstacles.",
  4: "Domestic matters may face some turbulence. Mother's health requires attention. Property dealings need caution. Emotional sensitivity is heightened. Peace of mind may be disturbed. Focus on home and inner stability.",
  5: "This is a favorable period for creative pursuits and romance. Students will excel in academics. Investments in speculative ventures may pay off. Children's matters will be positive. Your charisma and confidence will be high.",
  6: "This period requires patience. Health issues are likely. Enemies may create trouble. Avoid legal disputes if possible. Debts may increase. Focus on discipline and avoid unnecessary confrontations.",
  7: "Partnership and marital matters come into focus. Business partnerships will progress. Your spouse's health may need attention. Long distance travel may be fruitful. Mutual cooperation is essential.",
  8: "This is a period of transformation. Unexpected events may occur. Avoid risky investments. Health of family members needs care. Insurances and inheritances come into focus. Meditation and spiritual practice help.",
  9: "Fortune favors you during this transit. Higher education and spiritual pursuits bring joy. Long journeys are auspicious. Father's guidance is helpful. Recognition and honors may come your way.",
  10: "Career and reputation rise during this transit. Authority figures will support you. Promotions and honors are possible. Professional achievements gain recognition. Stay humble despite success.",
  11: "This is the year for you to add some spice into your romance life. This is an excellent year for you to get profits from your contracts and agreements. This is the perfect time for you to enter into deals that will surely work in your favor. There will be increase in income from business and other ventures and ries in position and status. Now you have enough prerequisites in order to fully harmonize this area of your personal life. You will aquire vehicles and other comforts. This is the time for you to add status and position to your family life. A marked increase in your income is indicated.",
  12: "This period requires caution. Expenses may increase. Hidden enemies may create trouble. Health issues related to eyes or sleep are possible. Meditation and charity help. Avoid foreign travel if possible.",
};

const MOON_TEXT = {
  1: "You will not be able to grab the chances coming your way though you will have a lot of opportunities but all in ruin. You may face problems related to your health or your parents so get good care of them as well as yours. Long distance travel is on your cards but would not be very beneficial and should be avoided. This is a period of mixed results for you. There can be dispute with the public and your colleagues. You will be prone to diseases like cold and fever. There will be mental worry without any visible causes.",
  2: "This is a favorable period for financial matters. Family relationships will be harmonious. You may enjoy good food and comforts. Speech will be sweet and persuasive. Emotional balance is maintained.",
  3: "Courage and confidence will be high. Short travels bring success. Siblings will be supportive. Communication skills are enhanced. Learning and writing flourish.",
  4: "Emotional sensitivity is heightened. Home and mother come into focus. Peace of mind depends on domestic harmony. Property matters require attention. Emotional nurturing is important.",
  5: "This is a good period for romance and creativity. Students will do well. Children bring joy. Investments in creative fields are favorable. Charisma and charm are enhanced.",
  6: "This period brings worries about health and daily routines. Enemies may create trouble. Service matters need attention. Maintain discipline. Avoid conflicts.",
  7: "Marital and partnership matters come into focus. Emotional bonds strengthen. Spouse's health needs attention. Business partnerships progress. Public dealings are favorable.",
  8: "Emotional turbulence is likely. Inheritance and insurance matters come into focus. Avoid risky decisions. Health of family members needs care. Meditation helps.",
  9: "This is a favorable period for spiritual pursuits. Long journeys are auspicious. Father's guidance helps. Higher learning brings joy. Fortune favors you.",
  10: "Career matters progress. Public image improves. Mother's health may need attention. Emotional balance in professional settings is essential. Recognition is likely.",
  11: "This is a favorable period for social gatherings and friendships. Financial gains are indicated. Dreams and aspirations may materialize. Elder siblings support you.",
  12: "This period brings expenses and emotional withdrawal. Hidden matters come to surface. Foreign connections are favored. Meditation and solitude help. Avoid impulsive actions.",
};

const MARS_TEXT = {
  1: "Mars in the 1st house brings intense energy and aggression. You may face accidents or injuries. Health of the head needs attention. Conflicts with others are likely. Channel your energy constructively.",
  2: "Aggressive speech may cause problems. Financial conflicts may arise. Family matters face turbulence. Guard against hasty decisions. Health of eyes and face needs care.",
  3: "This is a favorable period for courageous pursuits. Siblings and colleagues support you. Short journeys bring success. Physical energy is high. Competitive ventures flourish.",
  4: "Domestic disputes are likely. Property matters face conflict. Mother's health may need attention. Emotional turbulence is heightened. Avoid confrontations at home.",
  5: "Aggressive energy affects creativity and romance. Children's matters may face disruption. Speculative investments are risky. Sports and physical activities are favored.",
  6: "This is a favorable period for defeating enemies. Health issues may arise. Competitions are won. Service matters progress. Discipline is essential.",
  7: "Marital disputes are likely. Business partnerships face conflict. Spouse's health needs attention. Public dealings may be aggressive. Patience is essential.",
  8: "This is a period of intense transformation. Accidents and injuries are possible. Avoid risky ventures. Health of family members needs care. Channel energy into research.",
  9: "It could be some good period promising some success provided you are willing to work on it. New opportunities will come your way without your seeking them consciously. Changes at work-place or at home can be fortunate. You will take decisive steps forward along the path of progress. There may be increase in expenditure which needs to be controlled. You will also find yourself vigourless and berift of confidence.",
  10: "This is a favorable period for career advancement. Authority figures support you. Competitive edge is sharp. Promotions are possible. Guard against workplace conflicts.",
  11: "Financial gains through aggressive pursuits. Elder siblings support you. Ambitions are achieved. Friendships are dynamic. Channel energy into networking.",
  12: "This is a period of hidden enemies and expenses. Foreign connections may bring trouble. Health issues related to sleep. Meditation and charity help. Avoid conflicts.",
};

const MERCURY_TEXT = {
  1: "Communication and intellect are sharp. Business matters progress. Speech is persuasive. Learning new skills is favorable. Guard against nervous tension.",
  2: "Financial transactions are favorable. Family communication improves. Sweet speech enhances relationships. Trading and commerce flourish. Investments bring returns.",
  3: "Communication and writing flourish. Siblings are supportive. Short journeys are fruitful. Business negotiations succeed. Networking is rewarding.",
  4: "Domestic communication improves. Property documentation is favored. Real estate dealings bring profit. Mother's guidance helps. Mental peace depends on home.",
  5: "Creative writing and intellect flourish. Students excel. Children's education progresses. Speculative investments are favorable. Romance is intellectually driven.",
  6: "Communication helps resolve disputes. Health matters need attention. Legal documentation is favored. Business deals progress. Guard against nervous stress.",
  7: "Business partnerships flourish. Communication with spouse improves. Negotiations succeed. Public dealings are favorable. Contracts are signed favorably.",
  8: "Research and investigation are favored. Hidden matters come to light. Insurance and inheritance paperwork progresses. Guard against miscommunication.",
  9: "Higher learning and philosophy flourish. Long journeys are intellectually rewarding. Teaching and publishing are favored. Communication with father improves.",
  10: "Career communication is sharp. Business proposals succeed. Public speaking is favored. Professional writing brings recognition. Promotions are possible.",
  11: "Financial communications are favorable. Networking brings gains. Business deals succeed. Earnings from multiple sources increase.",
  12: "This is not a very satisfactory period for you. You may get indulge into sudden losses financially. Failure in attempts will make you feel frustrated. You will have to slog as the work burden will be too much. Family life will also create tensions. Don't try to take risks in business matters as period is not very harmonious to you. Your enemies will try to tarnish your image. You may also get indulge into unnecessary expenses. Health may also give some trouble. Especially old people may encounter catarrh and phlegmatic troubles.",
};

const JUPITER_TEXT = {
  1: "Jupiter in the 1st house brings wisdom, optimism, and growth. Health improves. Spiritual pursuits flourish. Blessings of elders are received. Overall prosperity rises.",
  2: "Financial prosperity and family harmony. Wealth accumulates through wise investments. Speech is blessed. Family expansion is likely. Sweet foods and comforts are enjoyed.",
  3: "This is a favorable period for communication and learning. Siblings support you. Short journeys bring success. Writing and teaching flourish. Courage and confidence are high.",
  4: "Domestic harmony and property gains. Mother's blessings. Real estate investments flourish. Happiness at home. Emotional and material stability.",
  5: "This is an excellent period for creativity, romance, and children. Students excel. Speculative investments pay off. Spiritual practices deepen. Blessings of children.",
  6: "Health improves. Enemies are defeated. Debts are repaid. Service matters progress. Legal disputes resolve favorably. Discipline brings rewards.",
  7: "Marital harmony and partnership gains. Business partnerships flourish. Spouse's prosperity. Public dealings are favorable. Long-term relationships strengthen.",
  8: "Spiritual transformation and inheritance. Insurance matters resolve. Hidden knowledge is revealed. Longevity improves. Guard against greed.",
  9: "This period is surely going to bring all the authority. A foreign connection will serve you well for a considerable duration, and they might just be the source of the extra unexpected income on the cards for you and power that you strive for. Keep up the tempo and believe in your abilities, the year will see you off in a completely new position. Family atmosphere will be very supporting. A long distance travel will be rewarding. You will take interest in religion and perform charitable deeds.",
  10: "Career expansion and honors. Authority figures support you. Promotions are likely. Professional wisdom is recognized. Business flourishes with ethical practices.",
  11: "This is a highly favorable period for gains and achievements. Income increases. Friends and elder siblings support you. Aspirations are fulfilled. Overall prosperity rises.",
  12: "Spiritual retreat and introspection. Foreign connections bring gains. Charity and meditation are favored. Expenses on religious activities. Guard against isolation.",
};

const VENUS_TEXT = {
  1: "Venus in the 1st house brings charm, beauty, and luxury. Health improves. Relationships flourish. Artistic pursuits are favored. Luxury items are acquired.",
  2: "Financial prosperity and family harmony. Luxury items are acquired. Speech is sweet. Family relationships strengthen. Wealth increases through beauty or art.",
  3: "Creative communication and artistic expression. Siblings support you. Short journeys bring pleasure. Writing and art flourish. Relationships with colleagues improve.",
  4: "Domestic harmony and luxury at home. Property gains. Mother's blessings. Home is filled with beauty and comfort. Family relationships flourish.",
  5: "This is an excellent period for romance and creativity. Love affairs flourish. Artistic pursuits are rewarded. Children bring joy. Speculative investments pay off.",
  6: "Health improves. Enemies are pacified. Debts are repaid. Service matters progress. Guard against laziness and indulgence.",
  7: "Marital bliss and partnership harmony. Business partnerships flourish. Spouse is supportive. Public dealings are favorable. Long-term relationships strengthen.",
  8: "Inheritance and insurance matters resolve. Emotional transformation. Hidden relationships come to light. Guard against financial deception. Inherited wealth is possible.",
  9: "Philosophical and artistic pursuits flourish. Long journeys bring pleasure. Father's guidance helps. Charity is rewarding. Spiritual love deepens.",
  10: "Career advances through charm and diplomacy. Authority figures support you. Public image improves. Business flourishes. Promotions are likely.",
  11: "Financial gains through networking. Friendships flourish. Elder siblings support you. Aspirations are fulfilled. Income increases through beauty or luxury.",
  12: "In this period you will spend more on luxuries and comforts but it would be better if it is checked out. You may face disappointments in love affairs and trouble in family life. Your rivals will try to harm you in each and every possible way so try to be more concerned when dealing with any kind of personal or professional matters. A worry related to health of your family members is on the cards. Though financially, it is not a bad period but still you should put hold on over expanses. Get proper care of your own health.",
};

const SATURN_TEXT = {
  1: "Saturn in the 1st house brings delays and discipline. Health issues may arise. Patience is essential. Long-term goals need sustained effort. Overall growth is slow but steady.",
  2: "Financial delays and family tensions. Speech becomes harsh. Wealth accumulates slowly. Discipline in spending is essential. Family responsibilities increase.",
  3: "This is a favorable period for disciplined effort. Siblings face challenges. Short journeys are tiring. Writing and communication bring slow but steady rewards.",
  4: "Domestic turbulence and property delays. Mother's health needs attention. Emotional detachment. Home repairs are needed. Focus on long-term stability.",
  5: "Job matters will remain mostly below average and not entirely satisfactory. Work environment will remain disturbed and under pressure during this period. Risk taking tendencies should be curbed totally. You should avoid major activity during this period. If working as a professional, this year will experience hurdles and some challenges. There will be uncertainty and some confusion. You will lack full support from your own people. Possiblity of some legal action against you is also there. The health of your dear ones may create anxiety for you. There will be problem in the progeny during this period. You should keep a low profile during this time and avoid changes.",
  6: "This is a favorable period for defeating enemies. Health matters need attention. Debts are repaid slowly. Service matters progress. Discipline and routine help.",
  7: "Marital delays and partnership challenges. Business partnerships face setbacks. Spouse's health needs attention. Patience and commitment are essential.",
  8: "This is a period of slow transformation. Health issues related to chronic conditions. Inheritance is delayed. Research and occult studies are favored.",
  9: "Philosophical detachment and spiritual discipline. Long journeys are tiring. Father's guidance helps. Charity and service are favored. Slow but steady progress.",
  10: "Career advances through disciplined effort. Authority figures test you. Promotions come after delays. Professional reputation grows steadily.",
  11: "Financial gains through slow effort. Friendships face tests. Elder siblings support you. Aspirations are fulfilled after delays. Long-term income grows.",
  12: "This is a period of introspection and spiritual retreat. Expenses on charity. Foreign connections may be tested. Meditation helps. Karmic debts are repaid.",
};

const RAHU_TEXT = {
  1: "Rahu in the 1st house brings sudden changes and unconventional pursuits. Health issues related to nervous system. Ambitions are high but scattered. Foreign connections flourish.",
  2: "Financial gains through unconventional means. Speech becomes sharp. Family matters face turbulence. Guard against deception. Wealth fluctuates.",
  3: "This is a favorable period for ambitious communication. Siblings support you. Short journeys are fruitful. Writing and media bring success.",
  4: "Volatility & some lack of direction in career will prevail as the period starts. You should avoid new projects or major changes in career during this time. You will not be able to cope well with your friends and relatives. Unwanted situations may arise, which can create fighting, troubles into your life. Don't adopt undesirable means for quick monetary gains. Working/service conditions shall not be satisfactory. There could be danger of accident/mishap. Try to build up your confidence to cope with awkward situations which will come in this period. You may have cough problems, asthmatic complaints or rheumatic pains.",
  5: "Rahu in the 5th house brings unconventional romance and creative breakthroughs. Speculative investments are risky. Children's matters may face disruption. Guard against obsession.",
  6: "This is a favorable period for defeating enemies through cleverness. Health issues may arise. Debts are repaid through unconventional means. Service matters progress.",
  7: "Marital turbulence and unconventional partnerships. Business partnerships face deception. Spouse may be from different culture. Public dealings are deceptive.",
  8: "This is a period of intense transformation. Hidden matters come to light. Insurance and inheritance matters flourish. Guard against occult obsession.",
  9: "Rahu in the 9th house brings unconventional philosophical pursuits. Long journeys are transformative. Father's guidance may be unconventional. Foreign education is favored.",
  10: "Career advances through unconventional means. Authority figures may be challenged. Public image fluctuates. Ambitious pursuits bring recognition.",
  11: "This is a highly favorable period for financial gains. Friendships flourish. Aspirations are fulfilled. Income increases through multiple sources.",
  12: "This is a period of foreign connections and expenses. Hidden matters come to light. Spiritual retreats are favored. Guard against deception.",
};

const KETU_TEXT = {
  1: "Ketu in the 1st house brings detachment and spiritual focus. Health issues related to nervous system. Identity crisis is possible. Meditation helps.",
  2: "Financial detachment and family tensions. Speech becomes cryptic. Family matters face disruption. Guard against detachment from responsibilities.",
  3: "Ketu in the 3rd house brings spiritual communication. Siblings face challenges. Short journeys are introspective. Writing becomes philosophical.",
  4: "Domestic detachment and property challenges. Mother's health needs attention. Emotional withdrawal. Home becomes spiritual retreat.",
  5: "Ketu in the 5th house brings spiritual creativity. Romance takes a detached turn. Children's matters face disruption. Meditation helps.",
  6: "This is a favorable period for defeating enemies through non-action. Health issues may arise. Debts are repaid. Service matters progress through detachment.",
  7: "Marital detachment and partnership challenges. Business partnerships face dissolution. Spouse becomes spiritual guide. Public dealings are withdrawn.",
  8: "Ketu in the 8th house brings deep spiritual transformation. Occult studies flourish. Inheritance is delayed. Mystical experiences are possible.",
  9: "Ketu in the 9th house brings deep philosophical detachment. Long journeys are spiritual. Father's guidance may be limited. Higher learning becomes introspective.",
  10: "You will be able to maintain good rapport with your superiors which is very beneficial to you on long run. Loss of position is indicated during this period. Your mind will be full of innovative and creative thoughts, but don't try to apply them without realizing the pros and cons of the situations. You should give more attention to your domestic life. Travel is on your cards and would be very rewarding. There are chances of ill health of your family members so take good care of them as well as yours.",
  11: "Ketu in the 11th house brings spiritual detachment from friendships. Financial gains are limited. Aspirations shift to spiritual pursuits. Networking is reduced.",
  12: "This is a highly favorable period for spiritual liberation. Foreign connections bring wisdom. Meditation and charity flourish. Karmic debts are repaid.",
};

const PLANET_TEXTS = {
  Sun: SUN_TEXT,
  Moon: MOON_TEXT,
  Mars: MARS_TEXT,
  Mercury: MERCURY_TEXT,
  Jupiter: JUPITER_TEXT,
  Venus: VENUS_TEXT,
  Saturn: SATURN_TEXT,
  Rahu: RAHU_TEXT,
  Ketu: KETU_TEXT,
};

const PLANET_IDS = [
  { id: SE_SUN, name: 'Sun' },
  { id: SE_MOON, name: 'Moon' },
  { id: SE_MARS, name: 'Mars' },
  { id: SE_MERCURY, name: 'Mercury' },
  { id: SE_JUPITER, name: 'Jupiter' },
  { id: SE_VENUS, name: 'Venus' },
  { id: SE_SATURN, name: 'Saturn' },
  { id: SE_TRUE_NODE, name: 'Rahu' },
];

// ---------------------------------------------------------------------------
// Compute live transit positions
// ---------------------------------------------------------------------------
function getCurrentTransitPositions() {
  if (typeof sweph.set_sid_mode === 'function') {
    sweph.set_sid_mode(SE_SIDM_LAHIRI, 0, 0);
  }

  const now = new Date();
  const utHour =
    now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;

  let jd;
  if (typeof sweph.julday === 'function') {
    jd = sweph.julday(
      now.getUTCFullYear(),
      now.getUTCMonth() + 1,
      now.getUTCDate(),
      utHour,
      1
    );
  } else {
    jd = 2451545.0 + (now.getTime() - Date.UTC(2000, 0, 1, 12)) / 86400000;
  }

  const positions = [];

  PLANET_IDS.forEach((p) => {
    let longitude = 0;
    let speed = 0;
    try {
      const res = sweph.calc_ut(jd, p.id, SEFLG_SPEED | SEFLG_SIDEREAL);
      if (res && res.data && res.data.length > 0) {
        longitude = (res.data[0] + 360) % 360;
        speed = res.data[3] || 0;
      }
    } catch (_) {}

    const signIdx = Math.floor(longitude / 30) % 12;

    positions.push({
      planet: p.name,
      longitude: parseFloat(longitude.toFixed(2)),
      sign: ZODIAC_SIGNS[signIdx],
      degree: parseFloat((longitude % 30).toFixed(2)),
      isRetrograde: speed < 0,
    });
  });

  // Ketu = Rahu + 180°
  const rahu = positions.find((p) => p.planet === 'Rahu');
  const ketuLong = (rahu ? rahu.longitude + 180 : 232.52) % 360;
  const ketuSignIdx = Math.floor(ketuLong / 30) % 12;
  positions.push({
    planet: 'Ketu',
    longitude: parseFloat(ketuLong.toFixed(2)),
    sign: ZODIAC_SIGNS[ketuSignIdx],
    degree: parseFloat((ketuLong % 30).toFixed(2)),
    isRetrograde: true,
  });

  return positions;
}

// ---------------------------------------------------------------------------
// Main function — build the transit report
// ---------------------------------------------------------------------------
function calculateTransitToday(natalLagnaSign) {
  const lagnaIdx = ZODIAC_SIGNS.indexOf(natalLagnaSign);
  if (lagnaIdx < 0) {
    return { liveDate: new Date().toISOString().split('T')[0], transits: [] };
  }

  const positions = getCurrentTransitPositions();

  const transits = positions.map((p) => {
    const signIdx = ZODIAC_SIGNS.indexOf(p.sign);
    const house = ((signIdx - lagnaIdx + 12) % 12) + 1;

    const textTable = PLANET_TEXTS[p.planet];
    const prediction = (textTable && textTable[house]) || `Transit of ${p.planet} through ${p.sign} in your ${house}th house.`;

    return {
      planet: p.planet,
      sign: p.sign,
      signIndex: signIdx,
      degree: p.degree,
      house,
      prediction,
      isRetrograde: p.isRetrograde,
      header: `${p.planet} is in ${p.sign} in your ${house}${ordinalSuffix(house)} house`,
    };
  });

  return {
    liveDate: new Date().toISOString().split('T')[0],
    natalLagna: natalLagnaSign,
    transits,
  };
}

function ordinalSuffix(n) {
  if (n === 1) return 'st';
  if (n === 2) return 'nd';
  if (n === 3) return 'rd';
  return 'th';
}

module.exports = { calculateTransitToday, getCurrentTransitPositions };