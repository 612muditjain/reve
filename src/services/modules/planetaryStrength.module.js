const { getSignLord } = require('./avakahada.module');

const SEVEN_PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

// ============================================================================
// NATURAL RELATIONSHIPS (Naisargika Maitri)
// ============================================================================
const NATURAL_RELATIONS = {
  Sun: { friends: ['Moon', 'Mars', 'Jupiter'], neutrals: ['Mercury'], enemies: ['Venus', 'Saturn'] },
  Moon: { friends: ['Sun', 'Mercury'], neutrals: ['Mars', 'Jupiter', 'Venus', 'Saturn'], enemies: [] },
  Mars: { friends: ['Sun', 'Moon', 'Jupiter'], neutrals: ['Venus', 'Saturn'], enemies: ['Mercury'] },
  Mercury: { friends: ['Sun', 'Venus'], neutrals: ['Mars', 'Jupiter', 'Saturn'], enemies: ['Moon'] },
  Jupiter: { friends: ['Sun', 'Moon', 'Mars'], neutrals: ['Saturn'], enemies: ['Mercury', 'Venus'] },
  Venus: { friends: ['Mercury', 'Saturn'], neutrals: ['Mars', 'Jupiter'], enemies: ['Sun', 'Moon'] },
  Saturn: { friends: ['Mercury', 'Venus'], neutrals: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars'] },
};

const SIGN_LORDS = {
  Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon',
  Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars',
  Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter',
};

const OWN_SIGNS = {
  Sun: ['Leo'], Moon: ['Cancer'], Mars: ['Aries', 'Scorpio'],
  Mercury: ['Gemini', 'Virgo'], Jupiter: ['Sagittarius', 'Pisces'],
  Venus: ['Taurus', 'Libra'], Saturn: ['Capricorn', 'Aquarius'],
};

const EXALTATION = {
  Sun: 'Aries', Moon: 'Taurus', Mars: 'Capricorn', Mercury: 'Virgo',
  Jupiter: 'Cancer', Venus: 'Pisces', Saturn: 'Libra',
  Rahu: 'Taurus', Ketu: 'Scorpio',
};

const DEBILITATION = {
  Sun: 'Libra', Moon: 'Scorpio', Mars: 'Cancer', Mercury: 'Pisces',
  Jupiter: 'Capricorn', Venus: 'Virgo', Saturn: 'Aries',
  Rahu: 'Scorpio', Ketu: 'Taurus',
};

const NODE_RELATIONS = {
  Rahu: { friends: ['Venus', 'Saturn', 'Mercury'], neutrals: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars'] },
  Ketu: { friends: ['Mars', 'Venus', 'Saturn'], neutrals: ['Mercury', 'Jupiter'], enemies: ['Sun', 'Moon'] },
};

// ============================================================================
// HOUSE LORD MATRIX — which houses does planet X rule for a given Lagna?
// ============================================================================
const LAGNA_HOUSE_LORDS = {
  Aries:       { Sun: [], Moon: [], Mars: [1, 8], Mercury: [3, 6], Jupiter: [9, 12], Venus: [2, 7], Saturn: [10, 11] },
  Taurus:      { Sun: [], Moon: [], Mars: [7, 12], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] },
  Gemini:      { Sun: [], Moon: [], Mars: [6, 11], Mercury: [1, 4], Jupiter: [7, 10], Venus: [5, 12], Saturn: [8, 9] },
  Cancer:      { Sun: [], Moon: [1], Mars: [5, 10], Mercury: [3, 12], Jupiter: [6, 9], Venus: [4, 11], Saturn: [7, 8] },
  Leo:         { Sun: [1], Moon: [], Mars: [4, 9], Mercury: [2, 11], Jupiter: [5, 8], Venus: [3, 10], Saturn: [6, 7] },
  Virgo:       { Sun: [], Moon: [], Mars: [3, 8], Mercury: [1, 10], Jupiter: [4, 7], Venus: [2, 9], Saturn: [5, 6] },
  Libra:       { Sun: [], Moon: [], Mars: [2, 7], Mercury: [9, 12], Jupiter: [3, 6], Venus: [1, 8], Saturn: [4, 5] },
  Scorpio:     { Sun: [], Moon: [], Mars: [1, 6], Mercury: [8, 11], Jupiter: [2, 5], Venus: [7, 12], Saturn: [3, 4] },
  Sagittarius: { Sun: [], Moon: [], Mars: [5, 12], Mercury: [7, 10], Jupiter: [1, 4], Venus: [6, 11], Saturn: [2, 3] },
  Capricorn:   { Sun: [], Moon: [], Mars: [4, 11], Mercury: [6, 9], Jupiter: [3, 12], Venus: [5, 10], Saturn: [1, 2] },
  Aquarius:    { Sun: [], Moon: [], Mars: [3, 10], Mercury: [5, 8], Jupiter: [2, 11], Venus: [4, 9], Saturn: [1, 12] },
  Pisces:      { Sun: [], Moon: [], Mars: [2, 9], Mercury: [4, 7], Jupiter: [1, 10], Venus: [3, 8], Saturn: [11, 12] },
};

function getHousesRuledBy(planet, lagnaSign) {
  const map = LAGNA_HOUSE_LORDS[lagnaSign];
  if (!map || !map[planet]) return [];
  return map[planet];
}

// ============================================================================
// SIGN RELATIONSHIP
// ============================================================================
function getSignRelationship(planet, sign) {
  if (EXALTATION[planet] === sign) return 'Exalted';
  const ownSigns = OWN_SIGNS[planet];
  if (ownSigns && ownSigns.includes(sign)) return 'Own';
  if (DEBILITATION[planet] === sign) return 'Debilitated';

  const signLord = SIGN_LORDS[sign];
  if (!signLord) return 'Neutral';

  const rel = NATURAL_RELATIONS[planet] || NODE_RELATIONS[planet];
  if (!rel) return 'Neutral';

  if (rel.friends.includes(signLord)) return 'Friendly';
  if (rel.enemies.includes(signLord)) return 'Enemy';
  return 'Neutral';
}

function getDignityLabel(signRelationship) {
  switch (signRelationship) {
    case 'Exalted':     return 'Exalted (Ucca - Peak Power)';
    case 'Own':         return 'Own Sign (Swa - Home Sign)';
    case 'Debilitated': return 'Debilitated (Nicha - Low Power)';
    case 'Friendly':    return 'Friendly Sign (Mitra)';
    case 'Enemy':       return 'Enemy Sign (Shatru)';
    case 'Neutral':
    default:            return 'Neutral Sign (Sama)';
  }
}

// ============================================================================
// ASPECTS — Vedic graha drishti
//
//   All planets: 7th aspect (opposite house)
//   Mars:        + 4th, 8th
//   Jupiter:     + 5th, 9th
//   Saturn:      + 3rd, 10th
//   Rahu / Ketu: + 5th, 9th (per many traditions)
// ============================================================================
const ASPECT_RULES = {
  Sun:     [7],
  Moon:    [7],
  Mercury: [7],
  Venus:   [7],
  Mars:    [4, 7, 8],
  Jupiter: [5, 7, 9],
  Saturn:  [3, 7, 10],
  Rahu:    [5, 7, 9],
  Ketu:    [5, 7, 9],
};

function calculateAspects(planetaryPositions) {
  // Build house -> planets map for reverse aspect lookup
  const houseToPlanets = {};
  planetaryPositions.forEach((p) => {
    if (!houseToPlanets[p.house]) houseToPlanets[p.house] = [];
    houseToPlanets[p.house].push(p.planet);
  });

  const aspectsMap = {};   // planet -> [houses it aspects]
  const aspectedByMap = {}; // planet -> [planets aspecting it]

  planetaryPositions.forEach((p) => {
    const rules = ASPECT_RULES[p.planet] || [7];
    const targetHouses = rules
      .map((offset) => ((p.house - 1 + offset) % 12) + 1)
      .filter((h) => h !== p.house);
    aspectsMap[p.planet] = targetHouses;
  });

  // Compute reverse aspects
  planetaryPositions.forEach((target) => {
    const list = [];
    planetaryPositions.forEach((source) => {
      if (source.planet === target.planet) return;
      const targetHouses = aspectsMap[source.planet] || [];
      if (targetHouses.includes(target.house)) {
        list.push(source.planet);
      }
    });
    aspectedByMap[target.planet] = list;
  });

  return { aspectsMap, aspectedByMap };
}

// ============================================================================
// INTERPRETATION TABLE — 108 entries (planet × house)
// AstroSage-style long-form paragraphs
// ============================================================================
const PLANET_INTERPRETATIONS = {
  Sun: {
    1: "Your Sun is posited in the ascendant. You will be self-confident, ambitious, and possess a commanding personality. You will have robust health, a strong will, and a natural inclination toward leadership. You may be egoistic but also magnanimous. Your father will play an influential role in your life. You will enjoy power and recognition from an early age.",
    2: "Sun in the second house indicates wealth through personal effort and government favors. Your speech will be authoritative. Family life will be stable. You may face eye troubles occasionally. You should avoid arrogance in financial matters. Your earnings will grow steadily after the age of 25.",
    3: "Sun in the third house makes you brave, energetic, and skilled in communication. You will have supportive siblings. Short travels will be frequent and fruitful. You will be a self-made person with strong determination. However, you may have occasional conflicts with brothers.",
    4: "Sun in the fourth house brings attachment to home, mother, and native place. You may experience some disturbance in domestic peace. Property matters may involve disputes. Your mother's health needs attention. You will be a dutiful son and take interest in ancestral matters.",
    5: "Sun in the fifth house grants creative intelligence, leadership in education, and blessings of children. You will excel in speculation and investments. Your charisma will attract many. You may become a teacher, advisor, or mentor. Your children will bring you pride.",
    6: "Sun in the sixth house indicates victory over enemies through sheer willpower. You will be disciplined and hardworking. Health issues related to digestion and eyes may arise. Debts may trouble, but you will overcome them. Service-oriented careers suit you best.",
    7: "Sun in the seventh house focuses life on partnerships and marriage. Your spouse will be strong-willed. Business partnerships will flourish, though ego clashes are possible. You will have public dealings. Long-distance travel may be frequent. Mutual respect is essential.",
    8: "Sun in the eighth house brings interest in occult, research, and hidden matters. Inheritance may be delayed. Your father's health may concern you. You will have a long life but face unexpected transformations. Avoid risky ventures and speculation.",
    9: "The present position of Sun indicates long distance journeys. You will believe in charity. You will have lot of attachment with the family, but you may not have harmonious relations with your father. You have an exceptional leadership quality. Even though you would be married, but you will spend your life like an ascetic. You will be person with lots of morality inbuilt. You may become cruel by nature, to some extent. Although, you will be able to become happy by getting accustomed. You will also enjoy riding or buying various vehicles. You may also have many servants. You will find interest in astrology or occult science. Along with this you will feel interested toward law or the institutions related to it. As soon as you turn 21 years of age, your problems would start diminishing gradually. You will get respect in the field you are working. The position of Sun will help you in education field and you will get higher education. Also, the present position of Sun indicates a favorable foreign journey. However, you may also feel a bit worried due to your sons.",
    10: "Sun in the tenth house brings strong career, government favor, and public recognition. You will hold an authoritative position. Your reputation will be pristine. You will be respected by superiors and subordinates alike. Career growth accelerates after age 22.",
    11: "Sun in the eleventh house grants abundant wealth through multiple sources. Friends and elder siblings will be supportive. You will achieve your ambitions through persistent hard work. Your income will grow significantly after age 28.",
    12: "Sun in the twelfth house indicates expenses, foreign connections, and spiritual leanings. You may face losses through hidden enemies. Meditation and charity will protect you. Your father's health may need attention.",
  },
  Moon: {
    1: "Moon in the first house makes you sensitive, imaginative, and emotionally expressive. You will have a calm and attractive personality. Your mother's influence will be strong. You may be moody at times. You will enjoy mental peace and popularity.",
    2: "Moon in the second house brings wealth through trade and family business. Your speech will be sweet and persuasive. Family life will be harmonious. Your mother will be a source of prosperity. Emotional balance supports financial growth.",
    3: "Moon in the third house gives skilled communication, supportive siblings, and frequent travel. Your mind will be active and curious. You will excel in writing, media, or commerce. Emotional bonds with brothers and sisters will be strong.",
    4: "Moon in the fourth house is a powerful placement. You will have deep attachment to mother, home, and native place. Domestic happiness will prevail. Property gains are indicated. Your emotional stability depends on your home environment.",
    5: "Moon in the fifth house grants creativity, romantic nature, and blessings of children. You will excel in education and speculative pursuits. Your intuition will be strong. Love life will be active. Mother's health may concern you.",
    6: "Moon in the sixth house indicates mental stress, worry, and possible maternal health issues. You will face enemies but overcome them through patience. Digestive issues may arise. Service-oriented work will suit you. Avoid negative thinking.",
    7: "Moon in the seventh house brings emotional attachment to spouse. Marriage will be happy but spouse's health may need attention. Business partnerships will flourish. Your emotional balance depends on relational harmony.",
    8: "The presence of Moon in eighth house is not considered much favorable. Hence, you may have to face some unwanted results for your efforts. However, the Moon present give good results also; thus, resulting in profit in your business. You are a person who values self respect. You may also get wealth by means of marriage. But this condition may make you a over spoken person. You may find interest in erotic things. Obstacles also come in your work. You may have to face sufferings, due to some restrictions. You may see people here and there, saying that you are a person full of jealousy. You may not have harmonious relations with mother, or she may fall ill. There is fear of troubles created by your enemies. You may have problems in eyes or other physical problems. You may have to face problems of swelling or problems in lungs. You may have fear of diseases related to water throughout your life. Also, you may suffer from psychic problems, tension, cold or cough. If you will not practice patience, you may have problems of disinterest and urinal troubles.",
    9: "Moon in the ninth house brings fortune, religious inclination, and mother's blessings. Long journeys will be beneficial. You will be philosophical and charitable. Your mother's guidance will shape your destiny.",
    10: "Moon in the tenth house grants career success through public dealings. You will be popular and respected. Your mother's guidance will help your career. Emotional intelligence will be your greatest asset.",
    11: "Moon in the eleventh house brings many friends, social gains, and fulfillment of desires. Elder siblings will support you. Income will grow through networking. Emotional satisfaction comes from social connections.",
    12: "Moon in the twelfth house indicates expenses, foreign connections, and spiritual withdrawal. Mental peace may be disturbed. Meditation will restore balance. Your mother's health may need attention.",
  },
  Mars: {
    1: "Mars in the first house makes you energetic, courageous, and impulsive. You will be a natural leader but may face injuries. Controlling anger is essential. You will have a strong physique and fearless attitude.",
    2: "Mars in the second house brings wealth through personal effort but also harsh speech. Family disputes may arise. You will earn through courage and enterprise. Avoid impulsive financial decisions.",
    3: "Mars in the third house grants bravery, supportive siblings, and success in competition. You will excel in sports, military, or engineering. Short travels will be frequent and rewarding. Your determination is unmatched.",
    4: "Mars in the fourth house may disturb domestic peace. Property disputes are possible. Your mother's health needs attention. Emotional turbulence may arise. Channel your energy into constructive activities.",
    5: "Mars in the fifth house gives creative energy, competitive spirit, and strong will in education. Children's matters may face disruption. Avoid speculative investments. Sports and physical activities will flourish.",
    6: "Mars in the sixth house is a powerful placement for defeating enemies. You will win competitions and legal battles. Health issues may arise but you will recover quickly. Discipline and courage define your path.",
    7: "Mars in the seventh house may cause marital turbulence. Your spouse will be strong-willed. Business partnerships face friction. Patience and respect are essential. You may be dominating in relationships.",
    8: "Mars in the eighth house brings long life but accident-proneness. Inheritance gains are possible. Interest in occult and research will develop. Avoid risky activities. Perform Mars remedies.",
    9: "The Mars posited here may make you proudy, to some extent. You may have anger in you more than usual, but the present position of Mars will make you a leader or a higher official. However, this position of Mars gives you results as per your hard work. Sometimes it makes you jealous by nature. Hence, it is advised to become a person with self-respect not to become proudy. There is also a possibility that you may have to face tough phase in life, due to your father. Your younger brother and father may have harsh and shrewd nature. You may also have to face some legal issues in life. The long distance and foreign land journeys may not be favorable for you. You may not have large number of friends, but you will be considered very important in your friends circle. You will achieve great success in life, but you may get it after the age of 27 years. The number of brothers may be more. You may be a brave person. You should avoid selling gold, especially the one lying at your home. Try to be spiritually religious, as far as possible.",
    10: "Mars in the tenth house brings career success through courage and leadership. You will hold a powerful position. Authority figures will favor you. Competitive edge is sharp. Promotions come through bold action.",
    11: "Mars in the eleventh house grants wealth through enterprise and supportive friends. Ambitions will be achieved through courage. Elder siblings will be helpful. Channel energy into networking and business.",
    12: "Mars in the twelfth house indicates expenses, foreign connections, and hidden enemies. Health issues related to sleep may arise. Meditation and charity will help. Avoid unnecessary conflicts.",
  },
  Mercury: {
    1: "Mercury in the first house grants intelligence, eloquence, and adaptability. You will be a skilled communicator and quick learner. Business acumen will be strong. Guard against nervous tension and over-thinking.",
    2: "Mercury in the second house brings wealth through trade, communication, and intellect. Your speech will be sweet and persuasive. Family harmony will prevail. Investments will yield returns. Business negotiations succeed.",
    3: "Mercury in the third house grants skilled communication, supportive siblings, and success in business. You will excel in writing, media, and commerce. Frequent short travels will bring opportunities.",
    4: "Mercury in the fourth house brings education, property gains, and mother's guidance. Domestic communication will be harmonious. Real estate dealings will profit. Mental peace depends on home stability.",
    5: "Mercury in the fifth house grants intelligent children, creative writing, and success in education. Speculative investments will be favorable. Romance will be intellectually driven. Your wit will attract many.",
    6: "Mercury in the sixth house helps defeat enemies through intellect. Legal documentation will succeed. Health issues related to nerves may arise. Avoid excessive mental work. Service matters progress well.",
    7: "Mercury in the seventh house grants happy marriage and successful business partnerships. Negotiations will succeed. Communication with spouse will be excellent. Public dealings will be favorable.",
    8: "Mercury in the eighth house brings interest in occult, research, and hidden knowledge. Financial losses may occur through deception. Insurance and inheritance paperwork will progress. Avoid risky investments.",
    9: "Mercury in the ninth house grants fortune, religious learning, and father's blessings. Long journeys will be intellectually rewarding. Teaching and publishing will flourish. Communication with father improves.",
    10: "The Mercury posited in tenth house, is appreciated by experts. Due to the present position of Mercury you become a person who favors justice and ethics. You will be patient and a sweet-spoken person. You are a reasonable, skilful and a truthful person. You will have patience and modesty. You are an intelligent and a soft-spoken person, along with this you have the ability to speak according to the situation. You are person who believes in doing good and noble deeds. You are a social person. You will get glory and respect. Also, you are a very well-behaved person. You are accepted by all and have an eminent personality. You will also own many vehicles. You will be a wealthy person and will accumulate different types of capital. Since, you will be wealthy person, you will enjoy your life with fun and enjoyment. You will be able to accumulate wealth by help of Government or you may get posted at some higher position. You will pay regards to your parents and teachers. At the age of 28 years, you may face some eye related problems. You should always try to do good deeds in life and should work to keep them the same way. You may make earnings by means of poetry, architecture, writing, conciliator or through cooperative work. The work initiated by you, will give you success from starting. You will gain profit and glory by means of business.",
    11: "Mercury in the eleventh house grants abundant wealth through multiple sources. Friends and elder siblings support you. Networking brings gains. Business deals succeed. Income increases through intellect.",
    12: "Mercury in the twelfth house indicates expenses, foreign connections, and hidden losses. Speech may become misleading. Meditation and charity help. Avoid deception in financial matters.",
  },
  Jupiter: {
    1: "Jupiter in the first house grants wisdom, optimism, and blessings of elders. You will be religious, respected, and prosperous. Health improves. Teachers and gurus shape your destiny. Spiritual pursuits flourish.",
    2: "Jupiter in the second house brings wealth, family harmony, and sweet speech. You will be generous and family-oriented. Wealth accumulates through wise investments. Blessings of ancestors support you.",
    3: "Jupiter in the third house grants wisdom in communication, supportive siblings, and success in teaching. Short journeys bring prosperity. Writing and teaching flourish. Courage is balanced by wisdom.",
    4: "Jupiter in the fourth house brings domestic happiness, property gains, and mother's blessings. You will be attached to home and traditions. Real estate investments flourish. Emotional and material stability prevail.",
    5: "Jupiter in the fifth house is a powerful placement. Children, creativity, education, and romance all flourish. Speculative investments pay off. Spiritual practices deepen. Blessings of gurus guide you.",
    6: "Jupiter in the sixth house helps defeat enemies, repay debts, and win legal battles. Health improves. Service matters progress. Discipline brings rewards. Guard against overconfidence.",
    7: "Jupiter in the seventh house grants happy marriage and successful partnerships. Your spouse will be wise and prosperous. Business partnerships flourish. Public dealings are favorable.",
    8: "Jupiter in the eighth house brings interest in occult, inheritance, and spiritual transformation. Insurance matters resolve. Hidden knowledge is revealed. Longevity improves. Guard against greed.",
    9: "The Jupiter posited in ninth house makes you religious by nature and you like speaking truth. You are a noble, good thinker, and a respectable person. You will have firm faith in deities, Brahmins and your teachers. You will believe in doing charity. You are a person who carry forward the tradition of your family. Also, you will be a devotee, Yogi, will have knowledge of scriptures, will be intelligent, also. You are a calm, ethical and a person with high thoughts. You will have knowledge of all scriptures and arts, will keep fasts and will worship all gods. You will have interest in pilgrimage and religious work. You will be brave, glorious, reputed, well placed, fortunate and will have saint like nature. You may organize a big sacrificial event for the deities, at the age of 35 years. You will spend good time in your own home. You may become a part of judicial system and a writer. You may also be a minister, politician or a head of some department. You will make earnings through legal work, clerical work, religious work, through scriptures or may be through migration related work. You will be close to and loved by the rulers or Government. You will have the same glory as the rulers have. You will have so many brother, friends and servants. But, you should avoid leaving any work in middle and avoid laziness.",
    10: "Jupiter in the tenth house grants career expansion, honors, and government favors. You will hold a respected position. Authority figures support you. Professional wisdom is recognized. Ethical conduct brings lasting success.",
    11: "Jupiter in the eleventh house is highly favorable. Income increases, aspirations are fulfilled, and friends support you. Elder siblings bring joy. Overall prosperity rises. Long-term goals are achieved.",
    12: "Jupiter in the twelfth house brings spiritual retreat, foreign gains, and charitable work. Expenses on religious activities. Meditation is favored. Guard against isolation. Moksha is favored.",
  },
  Venus: {
    1: "Venus in the first house grants charm, beauty, and artistic talent. You will be attractive and well-mannered. Luxury items will be acquired. Relationships flourish. Health improves. Married life brings joy.",
    2: "Venus in the second house brings wealth through arts, luxury goods, and relationships. Family life will be harmonious. Speech will be sweet. Luxury items are acquired. Financial growth is steady.",
    3: "Venus in the third house grants artistic communication and supportive siblings. Short travels bring pleasure. Writing and art flourish. Relationships with colleagues improve. Creative pursuits succeed.",
    4: "Venus in the fourth house brings luxury at home, property gains, and mother's blessings. Domestic happiness prevails. Home is filled with beauty and comfort. Family relationships flourish.",
    5: "Venus in the fifth house is excellent for romance, creativity, and children. Love affairs flourish. Artistic pursuits are rewarded. Speculative investments pay off. Charisma is heightened.",
    6: "Venus in the sixth house helps defeat enemies and repay debts. Health issues related to indulgence may arise. Service matters progress. Guard against laziness. Focus on health and avoid conflicts.",
    7: "Venus in the seventh house grants marital bliss and successful partnerships. Your spouse will be attractive and supportive. Business partnerships flourish. Long-term relationships strengthen.",
    8: "Venus in the eighth house brings financial gains through inheritance, insurance, or spouse. Hidden relationships may come to light. Guard against deception in love. Emotional transformation occurs.",
    9: "Venus in the ninth house grants fortune, artistic pursuits, and father's blessings. Long journeys bring pleasure. Charity is rewarding. Spiritual love deepens. Higher learning flourishes.",
    10: "Venus in the tenth house brings career success through charm, diplomacy, and creativity. Public image improves. Authority figures favor you. Business flourishes. Promotions come through relationships.",
    11: "The Venus posited here will give you various favorable results. You will have beautiful personality and will remain healthy. You are very well mannered and generous. You may have interest in singing and dancing. You and your family likes listening music. You are a generous and an ethical person. You are person with the best of qualities, joyous nature and likes speaking truth. You always believe in doing right things. You behave in a religious and proper manner. You are knowledgeable and a firm devotee of God. You will become famous due to your wittiness. You will own many vehicles. Your home will be flourished with everything. You will gain constant wealth and it will keep on increasing. You may become a jeweler, writer or will get favors from royal people, earn wealth from females. You will also get profit from the business of construction or after getting married.",
    12: "Venus in the twelfth house indicates expenses on luxury and comfort. Foreign connections bring gains. Guard against excessive indulgence. Meditation and spiritual practice help. Charitable deeds bring peace.",
  },
  Saturn: {
    1: "Saturn in the first house brings discipline, delays, and long-term growth. You will be hardworking and patient. Health issues related to bones may arise. Respect elders. Avoid alcohol and non-vegetarian food.",
    2: "Saturn in the second house indicates slow but steady wealth accumulation. Family responsibilities increase. Speech may be harsh. Financial discipline is essential. Long-term investments succeed.",
    3: "Saturn in the third house grants disciplined effort, supportive siblings (after initial friction), and steady communication gains. Short travels may be tiring. Writing brings slow rewards.",
    4: "Saturn in the fourth house may delay domestic happiness and property gains. Mother's health needs attention. Emotional detachment may arise. Focus on long-term stability. Home repairs may be needed.",
    5: "Saturn in the fifth house may delay children or creative pursuits. Education faces obstacles. Speculative investments are unfavorable. Discipline and patience bring eventual success. Spiritual practices help.",
    6: "Saturn in the sixth house helps defeat enemies through patience. Debts are repaid slowly. Service matters progress. Health needs attention. Discipline brings rewards. Legal matters resolve in your favor.",
    7: "Saturn in the seventh house may delay marriage or bring a mature spouse. Business partnerships face tests. Patience and commitment are essential. Long-term relationships strengthen over time.",
    8: "Saturn in the eighth house brings long life but delays in inheritance. Father's health may concern you. Brothers may become adversaries. Interest in occult and research develops. Patience brings eventual gains.",
    9: "Saturn in the ninth house brings disciplined philosophical pursuit and fortune after initial delays. Father's guidance may be delayed. Long journeys are tiring but rewarding. Charity brings peace. Spiritual growth is slow but steady.",
    10: "Saturn in the tenth house brings career success through disciplined effort. Authority figures test you. Promotions come after delays. Professional reputation grows steadily. Long-term career is stable.",
    11: "Saturn in the eleventh house brings wealth through slow effort and networking. Friendships face tests. Elder siblings support you. Aspirations are fulfilled after delays. Long-term income grows.",
    12: "Saturn in the twelfth house brings expenses on charity and spiritual pursuits. Foreign connections may be tested. Meditation helps. Karmic debts are repaid. Long-term spiritual growth is favored.",
  },
  Rahu: {
    1: "Rahu in the first house brings ambition, unconventional success, and possibly nervous health issues. You will be self-dependent and bold. Foreign connections bring gains. Guard against deception and alcohol.",
    2: "Rahu in the second house brings financial fluctuations and family turbulence. Speech may be sharp. Guard against dishonest means. Wealth comes through unconventional sources. Family harmony needs effort.",
    3: "Rahu in the third house grants courage, supportive siblings, and success in business. You will be ambitious and independent. Short travels bring gains. Guard against conflict with siblings.",
    4: "Rahu in the fourth house may disturb domestic peace and mother's health. Property disputes are possible. Emotional turbulence may arise. Meditation and Vastu remedies help. Guard against property fraud.",
    5: "Rahu in the fifth house may disrupt children's matters and education. Speculative investments are risky. Romance may be unconventional. Focus on learning and avoid gambling. Meditation helps.",
    6: "Rahu in the sixth house helps defeat enemies through cleverness. Debts are repaid. Service matters progress. Health issues related to nerves may arise. Legal battles resolve favorably.",
    7: "The Rahu posited here gives you bad results usually. But, you get some good results also, hence, you will not accept anyone's dependency and will believe in becoming self-dependent. Your work style will consist of smart work. You will either get married early or very late. You will have a good life partner and you both will have love in your relation. You perform smoothly in your work area. Due to the good effects, your business also goes well. But, due to the malefic effects of Rahu, you may have a shorter height. Even though you will do good work, you may be taken wrong by the people. You may become short tempered and quarrelsome. Also, you may turn into a proudy and dissatisfied person. Your nature may become violent, to some extent. You may involve in a company or relation of bad people. Due to this bad company, you may try to harm good people. You should avoid being greedy and unnecessary travelling. Be religious, as much as possible. Since, you do not get a life partner as per the expectation, you both may have some differences or your life partner may become ill. Overall, your married life may not be so good.",
    8: "Rahu in the eighth house brings interest in occult, research, and hidden knowledge. Financial gains through inheritance possible. Guard against deception. Insurance matters resolve. Avoid risky investments.",
    9: "Rahu in the ninth house brings unconventional fortune and philosophical pursuits. Father's guidance may be unusual. Long journeys bring transformations. Foreign education is favored. Guard against religious extremism.",
    10: "Rahu in the tenth house brings career success through unconventional means. Public image fluctuates. Ambitions bring recognition. Authority figures may test you. Guard against unethical shortcuts.",
    11: "Rahu in the eleventh house is highly favorable for financial gains. Friendships flourish. Aspirations are fulfilled. Multiple income sources open up. Elder siblings support you.",
    12: "Rahu in the twelfth house brings foreign connections, expenses, and spiritual transformation. Hidden matters surface. Meditation and charity help. Guard against deception and addictions.",
  },
  Ketu: {
    1: "The Ketu posited here does not give much favorable results. You get a little amount of good results. You are a person who believes in hard work and this may make you wealthy also. You will get support from friends and family, which will make you happy. But, due to bad effects of Ketu you may become playful or coward, by nature. You think of running away from any situation, even if the problem is small. You become anxious and worried, due to fear. The planet Ketu develops worries in you. You may become a bit psychic or may have more of mental distress. You may become involved in a bad company, and may believe in speaking lies, also. You may not find much interest in studies and there may be some obstacles in your education. However, you may have to regret for the carelessenes shown in education. Your siblings may give you some sufferings, but you will bear them. There are chances that your brothers and friends may have to face troubles or you may have some arguments with them. Your life partner may undergo some problems. You may be worried because of your life partner or children. You will have fear of some evil natured people. You are advised to stay in a company of good people. You may have some gastric problems or may be some pain in stomach is also possible.",
    2: "Ketu in the second house brings detachment from family wealth. Speech may be cryptic. Guard against dishonesty. Financial fluctuations occur. Family harmony needs effort. Spiritual detachment from wealth is favored.",
    3: "Ketu in the third house brings spiritual communication and philosophical writing. Siblings face challenges. Short journeys are introspective. Guard against conflict with brothers.",
    4: "Ketu in the fourth house brings domestic detachment and property challenges. Mother's health needs attention. Emotional withdrawal occurs. Meditation brings peace. Home becomes a spiritual retreat.",
    5: "Ketu in the fifth house brings spiritual creativity and detachment from romance. Children's matters may face disruption. Education faces obstacles. Meditation helps. Focus on spiritual learning.",
    6: "Ketu in the sixth house helps defeat enemies through detachment. Debts are repaid. Service matters progress. Health issues related to stomach may arise. Discipline brings victory.",
    7: "Ketu in the seventh house may cause marital detachment or a spiritual spouse. Business partnerships face dissolution. Public dealings are withdrawn. Guard against deception in relationships.",
    8: "Ketu in the eighth house brings deep spiritual transformation and occult interest. Occult studies flourish. Inheritance is delayed. Mystical experiences occur. Longevity improves.",
    9: "Ketu in the ninth house brings philosophical detachment and spiritual wisdom. Father's guidance may be limited. Higher learning becomes introspective. Long journeys bring spiritual transformation.",
    10: "Ketu in the tenth house brings career detachment or spiritual career. Recognition comes through unconventional means. Guard against loss of position. Family life needs attention. Travel is favored.",
    11: "Ketu in the eleventh house brings spiritual detachment from friendships and material gains. Income is limited but steady. Aspirations shift to spiritual pursuits. Guard against false friends.",
    12: "Ketu in the twelfth house is highly favorable for spiritual liberation. Foreign connections bring wisdom. Meditation and charity flourish. Karmic debts are repaid. Moksha is favored.",
  },
};

// ============================================================================
// Header generator — AstroSage-style one-liner
//   "Your Sun is in Cancer sign which is a Friendly sign for Sun. Sun is lord
//    of 10th house and situated in 9th house. Sun aspects 3rd house and
//    aspected by Ketu."
// ============================================================================
function ordinal(n) {
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}

function buildHeader(planet, sign, house, signRelationship, housesRuled, aspects, aspectedBy) {
  const parts = [];

  parts.push(
    `Your ${planet} is in ${sign} sign which is a ${signRelationship} sign for ${planet}.`
  );

  if (housesRuled.length === 0) {
    parts.push(`${planet} is lord of no house and situated in ${ordinal(house)} house.`);
  } else if (housesRuled.length === 1) {
    parts.push(`${planet} is lord of ${ordinal(housesRuled[0])} house and situated in ${ordinal(house)} house.`);
  } else {
    const lordList = housesRuled.map(ordinal).join(', ');
    parts.push(`${planet} is lord of ${lordList} house and situated in ${ordinal(house)} house.`);
  }

  const aspectList = aspects.length > 0
    ? aspects.map(ordinal).join(', ') + ' house'
    : '';
  const aspectedByList = aspectedBy.length > 0 ? aspectedBy.join(',') : '';

  if (aspectList && aspectedByList) {
    parts.push(`${planet} aspects ${aspectList} and aspected by ${aspectedByList}.`);
  } else if (aspectList) {
    parts.push(`${planet} aspects ${aspectList} and aspected by .`);
  } else if (aspectedByList) {
    parts.push(`${planet} aspects and aspected by ${aspectedByList}.`);
  }

  return parts.join(' ');
}

// ============================================================================
// PANCHADHA MAITRI (5-fold relationship table) — unchanged
// ============================================================================
function calculatePanchadhaMaitri(planetaryPositions) {
  const houseMap = {};
  planetaryPositions.forEach((p) => {
    houseMap[p.planet] = p.house || 1;
  });

  const permanentTable = {};
  const temporalTable = {};
  const fiveFoldTable = {};

  SEVEN_PLANETS.forEach((p1) => {
    permanentTable[p1] = {};
    temporalTable[p1] = {};
    fiveFoldTable[p1] = {};

    SEVEN_PLANETS.forEach((p2) => {
      if (p1 === p2) {
        permanentTable[p1][p2] = '---';
        temporalTable[p1][p2] = '---';
        fiveFoldTable[p1][p2] = '---';
        return;
      }

      const nat = NATURAL_RELATIONS[p1];
      let perm = 'Neutral';
      if (nat.friends.includes(p2)) perm = 'Friend';
      else if (nat.enemies.includes(p2)) perm = 'Enemy';
      permanentTable[p1][p2] = perm;

      const h1 = houseMap[p1] || 1;
      const h2 = houseMap[p2] || 1;
      const dist = ((h2 - h1 + 12) % 12) + 1;
      const isTempFriend = [2, 3, 4, 10, 11, 12].includes(dist);
      const temp = isTempFriend ? 'Friend' : 'Enemy';
      temporalTable[p1][p2] = temp;

      let five = 'Neutral';
      if (perm === 'Friend' && temp === 'Friend') five = 'Intimat';
      else if (perm === 'Friend' && temp === 'Enemy') five = 'Neutral';
      else if (perm === 'Neutral' && temp === 'Friend') five = 'Friend';
      else if (perm === 'Neutral' && temp === 'Enemy') five = 'Enemy';
      else if (perm === 'Enemy' && temp === 'Friend') five = 'Neutral';
      else if (perm === 'Enemy' && temp === 'Enemy') five = 'Bitter';

      fiveFoldTable[p1][p2] = five;
    });
  });

  return { permanentTable, temporalTable, fiveFoldTable };
}

// ============================================================================
// PLANETARY CONSIDERATIONS — full version with interpretation + aspects
// ============================================================================
function calculatePlanetaryConsiderations(planetaryPositions, lagnaSign = 'Aries') {
  const sun = planetaryPositions.find((s) => s.planet === 'Sun');
  const sunLong = sun ? sun.longitude : 0;

  // Precompute aspects map for all planets
  const { aspectsMap, aspectedByMap } = calculateAspects(planetaryPositions);

  return planetaryPositions.map((p) => {
    const signRelationship = getSignRelationship(p.planet, p.sign);
    const dignityStatus = getDignityLabel(signRelationship);
    const housesRuled = getHousesRuledBy(p.planet, lagnaSign);

    const aspects = aspectsMap[p.planet] || [];
    const aspectedBy = aspectedByMap[p.planet] || [];

    const orb = Math.abs((p.longitude || 0) - sunLong);
    const isCombust =
      p.planet !== 'Sun' &&
      !['Rahu', 'Ketu', 'Uranus', 'Neptune', 'Pluto'].includes(p.planet) &&
      (orb < 6 || orb > 354);

    const interpretationTable = PLANET_INTERPRETATIONS[p.planet];
    const interpretation = (interpretationTable && interpretationTable[p.house]) ||
      `Interpretation for ${p.planet} in ${ordinal(p.house)} house is not available.`;

    const header = buildHeader(
      p.planet, p.sign, p.house, signRelationship,
      housesRuled, aspects, aspectedBy
    );

    return {
      planet: p.planet,
      sign: p.sign,
      degree: `${p.degree}°`,
      house: p.house,
      signRelationship,
      dignityStatus,
      housesRuled,                              // e.g. [10] for Sun in Scorpio Lagna
      aspects,                                  // e.g. [3] houses it aspects
      aspectedBy,                               // e.g. ["Ketu"]
      header,                                   // AstroSage-style one-liner
      interpretation,                           // long-form paragraph
      isRetrograde: p.isRetrograde || p.planet === 'Rahu' || p.planet === 'Ketu',
      isCombust,
    };
  });
}

module.exports = {
  calculatePlanetaryConsiderations,
  calculatePanchadhaMaitri,
  getSignRelationship,
  getDignityLabel,
  getHousesRuledBy,
  calculateAspects,
  SEVEN_PLANETS,
  NATURAL_RELATIONS,
  SIGN_LORDS,
  OWN_SIGNS,
  EXALTATION,
  DEBILITATION,
  LAGNA_HOUSE_LORDS,
  PLANET_INTERPRETATIONS,
};