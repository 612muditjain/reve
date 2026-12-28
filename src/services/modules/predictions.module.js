const { ZODIAC_SIGNS } = require('../astrology.service');

// ============================================================================
// ASCENDANT DATA — health / personality / appearance for all 12 Lagnas
// ============================================================================
const ASCENDANT_DATA = {
  Aries: {
    health: 'Aries rules the head, brain, face, and cranium. Prone to migraines, head injuries, inflammatory conditions, and sharp fevers. Active lifestyle and hydration preserve longevity.',
    personality: 'Aries Ascendant natives are courageous pioneers, spirited, ambitious, and confident. They possess boundless initiative, despise waiting, and conquer leadership challenges directly.',
    appearance: 'Lean, athletic build with medium height. Prominent forehead, sharp piercing gaze, swift stride, and distinct ruddy vitality.',
  },
  Taurus: {
    health: 'Taurus rules the neck, throat, vocal cords, thyroid, and tonsils. Prone to throat infections, stiff neck, and glandular imbalances. Balanced nutrition and vocal care are essential.',
    personality: 'Taurus Ascendant natives are steadfast, reliable, practical, and grounded. They value enduring beauty, financial stability, and trustworthy friendships.',
    appearance: 'Sturdy, well-proportioned frame with broad shoulders, calm attractive eyes, graceful neck, and an aura of serene nobility.',
  },
  Gemini: {
    health: 'Gemini rules the shoulders, arms, hands, nervous system, and bronchial tubes. Prone to nervous tension, respiratory sensitivity, and mental fatigue. Meditation restores vigor.',
    personality: 'Gemini Ascendant natives are intellectually brilliant, communicative, witty, and versatile. Quick problem-solvers who thrive across multimedia, commerce, and learning.',
    appearance: 'Tall or medium slender stature, expressive animated hands, sparkling observant eyes, and quick youthful mannerisms.',
  },
  Cancer: {
    health: 'Cancer rules the chest, breasts, stomach, and digestive mucosa. Prone to digestive sensitivities, emotional gastritis, and water retention. Peaceful dining environments are vital.',
    personality: 'Cancer Ascendant natives are profoundly empathetic, imaginative, protective, and tenaciously loyal. They intuitively grasp public psychology and cherish domestic sanctity.',
    appearance: 'Round or oval countenance with soft gentle features, luminous expressive eyes, medium height, and a warm welcoming aura.',
  },
  Leo: {
    health: 'Leo rules the heart, spine, back, and aorta. Prone to cardiovascular strain, postural tension, and stress-related fatigue. Regular aerobic exercise supports peak vitality.',
    personality: 'Leo Ascendant natives are regal, magnetic, noble, and born leaders. They lead with generosity, inspire unwavering loyalty, and demand excellence from themselves and others.',
    appearance: 'Commanding presence with dignified posture, broad shoulders, striking mane-like hair, radiant eyes, and an authoritative stride.',
  },
  Virgo: {
    health: 'Virgo rules the abdomen, intestines, spleen, and nervous system. Prone to digestive issues, food allergies, and nervous stress. Wholesome organic nutrition is paramount.',
    personality: 'Virgo Ascendant natives are analytical, meticulous, duty-oriented, and intellectually rigorous. Masters of detail, systematic problem-solving, and quality assurance.',
    appearance: 'Neat, graceful carriage with refined facial lines, thoughtful observant gaze, clean aesthetic, and an understated aura of intellect.',
  },
  Libra: {
    health: 'Libra rules the kidneys, lower back, adrenal glands, and lumbar spine. Prone to renal sensitivity, lower back stiffness, and dehydration. Abundant pure water intake is required.',
    personality: 'Libra Ascendant natives are diplomatic, charming, harmonious, and deeply devoted to justice and aesthetic elegance. Exceptional negotiators and coalition builders.',
    appearance: 'Symmetrical balanced physique, pleasant disarming smile, warm refined eyes, well-proportioned features, and natural elegance.',
  },
  Scorpio: {
    health: 'Scorpio rules the reproductive organs, excretory system, nose, and nasal bones. Prone to urinary ailments, stones, liver/kidney sluggishness, and piles. High water intake is necessary.',
    personality: 'Scorpio Ascendant natives are intense, focused, penetrating, and fiercely loyal. Unyielding willpower enables total triumph against monumental odds.',
    appearance: 'Sturdy, magnetic build with wide shoulders, penetrating hypnotic eyes, square resolute jaw, clear-cut features, and an aura of deep quiet authority.',
  },
  Sagittarius: {
    health: 'Sagittarius rules the hips, thighs, sciatic nerve, and liver. Prone to sciatic inflammation, sports injuries, and liver congestion. Outdoor physical pursuits preserve health.',
    personality: 'Sagittarius Ascendant natives are philosophical, visionary, optimistic, and ardent truth-seekers. Driven by higher ethics, spiritual quest, and universal exploration.',
    appearance: 'Tall or well-proportioned athletic posture, open cheerful expression, bright clear eyes, high forehead, and an enthusiastic gait.',
  },
  Capricorn: {
    health: 'Capricorn rules the skeletal system, knees, joints, teeth, and skin. Prone to rheumatic complaints, knee stiffness, and dry skin. Calcium and joint mobility practices are essential.',
    personality: 'Capricorn Ascendant natives are disciplined, ambitious, patient, and pragmatically strategic. Architects of enduring empires who scale heights steadily.',
    appearance: 'Lean, wiry, durable constitution with prominent bone structure, solemn contemplative gaze, dignified reserve, and ageless grace.',
  },
  Aquarius: {
    health: 'Aquarius rules the calves, ankles, shins, and cardiovascular circulation. Prone to ankle sprains, circulatory sluggishness, and varicose veins. Gentle daily stretching helps.',
    personality: 'Aquarius Ascendant natives are visionary, humanitarian, intellectual innovators. Unconventional problem-solvers committed to social progress and scientific elevation.',
    appearance: 'Pleasant, distinctive carriage with friendly candid eyes, well-defined features, open demeanor, and an unmistakable progressive magnetism.',
  },
  Pisces: {
    health: 'Pisces rules the feet, toes, lymphatic system, and immune fluids. Prone to lymphatic stagnation, foot fatigue, and emotional sensitivities. Foot reflexology and grounding help.',
    personality: 'Pisces Ascendant natives are mystical, empathetic, compassionate, and deeply intuitive. Natural healers, visionaries, and imaginative creative masters.',
    appearance: 'Soft, graceful presence with dreamy soulful eyes, delicate expressive hands and feet, fluid movements, and a serene soothing aura.',
  },
};

// ============================================================================
// NAKSHATRA DATA — all 27 nakshatras
// ============================================================================
const NAKSHATRA_DATA = {
  Ashwini: {
    prediction: "Ashwini natives are blessed with the energy of the celestial horse, symbolising swift action and pioneering spirit. You are naturally dynamic, enthusiastic, and quick to initiate. You possess an innate healing touch and a strong desire to help others. Your mind is adventurous and constantly seeks fresh challenges. You thrive on movement, travel, and rapid decision-making. Your independence is legendary, and you refuse to be tied down by convention. Leadership comes naturally, and you are often the first to volunteer for difficult tasks. Your physical vitality is exceptional, granting you resilience and stamina. You heal quickly from illness and setbacks and possess a magnetic aura that attracts companions and allies.",
    education: "You will achieve success in education through swift learning and natural curiosity. Excels in medicine, surgery, emergency response, veterinary science, sports, defence services, engineering, and entrepreneurship. Rapid intellectual comprehension allows you to master complex subjects quickly. You may change fields of study but always emerge with practical expertise.",
    family: "Family life is active and lively. You protect your loved ones fiercely and take on the role of family guardian. Siblings are supportive and often rely on your quick solutions. Marriage brings a partner who matches your energy and independent spirit. After age 28, domestic life becomes more harmonious and settled.",
  },
  Bharani: {
    prediction: "Bharani natives carry the weight of transformation, symbolised by the bearer of the yoni or the divine womb. You are resolute, artistic, and enduring. Life challenges you to birth new creations through disciplined effort. You possess deep passion and creative intensity that expresses itself in art, relationships, and spiritual practice. Your willpower is extraordinary, and once you commit to a goal, nothing can dissuade you. You experience life through deep emotional currents and rarely take things lightly. Your sense of justice is profound, and you act as a pillar of support for those in need. You harbour secrets and understand the mysteries of birth, death, and rebirth.",
    education: "Education is a path of deep immersion. Flourish in creative arts, publishing, judiciary, healthcare, luxury trade, teaching, and administrative leadership. Your memory is strong, and you study subjects thoroughly rather than superficially. Your artistic talent may become a source of income later in life.",
    family: "Family matters are treated with sacred seriousness. You maintain traditions, honour ancestors, and support relatives through crucial milestones. Marriage is a karmic bond, often bringing substantial transformation. Children become a source of pride and joy.",
  },
  Krittika: {
    prediction: "Krittika natives are fiery, sharp, and purifying, symbolised by the razor or the flame that cuts through illusion. You have a piercing intellect and are unafraid to speak truth to power. You are naturally disciplined and self-critical, always seeking to improve. Your honesty sometimes seems blunt, but it is rooted in a strong ethical code. You have remarkable stamina and can endure long campaigns of effort. Leadership is thrust upon you because of your clarity and determination. Your appetite for life is strong, and you pursue goals with an intensity that few can match. You burn away the impurity of situations and people around you, often leaving them transformed.",
    education: "You excel in technical, surgical, culinary, and leadership fields. Flourish in engineering, defence, administration, journalism, surgery, and criticism. Your sharp memory and critical thinking make you a natural in analytical subjects.",
    family: "Family bonds are strong, though your direct speech may create occasional friction. Parents play a decisive role in your upbringing. After marriage, you become the decisive anchor of the household. Children inherit your strength of character.",
  },
  Rohini: {
    prediction: "Rohini natives are luminous, artistic, and magnetic, symbolised by the red cow or the favourite of the Moon. You possess extraordinary charm, sensuality, and a natural taste for the finest things in life. Your personality radiates warmth and attractiveness, drawing others effortlessly. You are creative, fertile, and full of growth potential. Material abundance flows to you, but you must guard against excessive attachment to pleasure. Your sense of beauty is refined, and you may pursue careers in art, music, fashion, or luxury. You are deeply emotional and form strong bonds with loved ones. Your loyalty is unshakeable once trust is established.",
    education: "You are a dedicated learner who absorbs knowledge through beauty and pleasure. Flourish in arts, design, music, fashion, botany, cosmetics, hospitality, and finance. Teachers admire your aesthetic sensibility.",
    family: "You bring material and emotional abundance to your family. Parents provide a luxurious or stable foundation. Marriage is harmonious, though you may be possessive of your partner. Children are beautiful and artistic.",
  },
  Mrigashira: {
    prediction: "If there has to be a word for you, it will be 'a researcher' because you have a curious nature. You are always stay ready to find new things about spirituality, psychology, and emotions. Your one motive is to increase the knowledge and experience. You have a sharp mind and understand many subjects altogether. Your nature is polite, courteous, cheerful, friendly, and enthusiastic. Your mind and brains stays active all the time and new thoughts keep on coming to your mind. It gives you peace of mind to meet people and help them. You cherish living a simple life following the doctrines. Also, your thoughts are fair and unbiased. You are exceptionally intelligent in communicating and carry the skills of a wonderful singer & poet. Additionally, you are nowhere lesser than anyone when it comes on satire and humor. You usually avoid arguments, disagreements, and debates. It makes people believe that you are sheepish, which is not true. The truth is that you want to cherish the best of your life and don't give any importance to the useless things. You believe that love and support are the basis of success and happiness. Logics are very important to you; that is why you analyze everything quite deeply. You have a strong faith on your beliefs and thoughts. When it comes on others, you behave nicely and expect the same from them. But unfortunately, it doesn't happen. You must stay alert while dealing with friends, partners, and relatives because you are quite prone to cheating. There is an exclusive skill of leadership in you. You try to begin all the new tasks and fix all the problems.",
    education: "You will get good education and also tell people that how and where they should use their money. But, it will be difficult for yourself to keep a control on your expenditure. At times, you will find yourself engulfed in the financial problems. You may prove to be a good singer, musician, artist, poet, linguist, romantic novelist, writer, or thinker. Certains fields may become the source of your daily bread and butter such as the construction of house, road, or bridge; making of instruments and appliances; various works related to the textile or clothing industry; fashion designing; pet care or selling things related to the pets; tourism department; any work related to research; physics, astronomy, or astrology teaching and training work; clerk; lecturer; correspondent; surgeon; service in army or police; driver; civil, electronic, mechanical, or electronics engineering.",
    family: "Usually, your married life will be good, but health related problems to spouse are possible. In order to cherish the best of married life, you must not act adamant and suspicious in behavior. Positivity will prevail gradually in your familial life. If husband-wife learn to ignore the weaknesses of each other, you both will prove to be a fabulous couple like Shiva-Parvati. Till the age of 32, you may have to face challenges in life. After that, things will start settling. Till the age of 33 to 50, time will be very much favorable and successful for you.",
  },
  Ardra: {
    prediction: "Ardra natives are storm-bringers, symbolised by the teardrop or the diamond that cuts through illusion. You experience life with intensity, moving through emotional storms towards clarity. Your intellect is sharp, penetrating, and unafraid of difficult truths. You may experience periods of sorrow that ultimately serve as vehicles for growth. You are naturally curious about the darker side of existence and often drawn to research, occult, or psychology.",
    education: "Flourish in research, psychology, physics, information technology, forensic science, and foreign languages. Your ability to work through complexity makes you invaluable in investigative fields.",
    family: "Family life may have periods of turbulence that ultimately strengthen bonds. You seek a partner who can handle your emotional intensity. Your relationships mature slowly but become deep and unshakeable.",
  },
  Punarvasu: {
    prediction: "Punarvasu natives are returners of the light, symbolised by the quiver of arrows or the renewed bow. You embody optimism, generosity, and philosophical wisdom. You recover quickly from setbacks and always see opportunity in adversity. Your nurturing nature makes you a natural teacher, healer, and advisor. You are generous with your resources and time, inspiring loyalty in friends and family.",
    education: "Excels in education, philosophy, spiritual studies, publishing, and travel writing. You retain and disseminate knowledge with elegance, often becoming the go-to expert in your field.",
    family: "Family life is characterised by warmth and philosophical exchange. You are the glue that binds extended family together, offering sage advice in times of crisis.",
  },
  Pushya: {
    prediction: "Pushya natives are the most nourishing of all, symbolised by the cow's udder or the lotus. You are protective, compassionate, and deeply rooted in tradition. Your generosity knows no bounds, and you find fulfilment in serving others. You have a natural aptitude for teaching, healing, and spiritual leadership. Your character is humble and your work ethic exceptional.",
    education: "Flourish in teaching, healthcare, nutrition, agriculture, charitable work, and religious ministry. Your methodical approach and empathy make you a beloved teacher and guide.",
    family: "Family is your sacred centre. You maintain traditions and create a nurturing home environment. Your children flourish under your patient care.",
  },
  Ashlesha: {
    prediction: "Ashlesha natives are the coiled serpent, symbolised by the entwined embrace. You possess hypnotic charm, penetrating insight, and unusual intuition. You can read people's hidden motivations instantly and are rarely deceived. Your intelligence is cunning and your speech persuasive. You have extraordinary self-control and can wait patiently for the right moment to strike.",
    education: "Excels in psychology, psychiatry, detective work, occult studies, diplomacy, and strategic business. Your ability to read between the lines makes you invaluable in negotiation.",
    family: "Family bonds are intense and sometimes complex. You are fiercely protective of your inner circle, though your methods of control can be subtle. Marriage requires transparency to thrive.",
  },
  Magha: {
    prediction: "Magha natives are the royal throne, symbolised by the lion's mane or the palanquin. You carry the blessings of ancestors and often rise to positions of authority. You are naturally regal, generous, and dignified. Pride is both your strength and your challenge. You value tradition, legacy, and the honour of your lineage.",
    education: "Flourish in government service, law, politics, management, history, and heritage preservation. You are drawn to subjects that connect you with your ancestral roots.",
    family: "Family heritage and traditions are sacred to you. You are the natural head of your family, guiding younger generations with wisdom and authority.",
  },
  'Purva Phalguni': {
    prediction: "Purva Phalguni natives are the front legs of the marriage bed, symbolised by the playful couple or the hammock. You possess magnetic charm, artistic flair, and a love of pleasure. You are naturally romantic, generous with affection, and skilled at creating beauty in your surroundings. Luxury and comfort are important to you.",
    education: "Flourish in arts, entertainment, fashion, hospitality, beauty, and relationship counselling. Your creative instincts are sharp and your aesthetic sense refined.",
    family: "Family life is harmonious and artistic. You create a beautiful home and enjoy entertaining. Marriage brings a partner who shares your love of pleasure and refinement.",
  },
  'Uttara Phalguni': {
    prediction: "Uttara Phalguni natives are the back legs of the marriage bed, symbolised by the patron or the generous benefactor. You are loyal, dependable, and quietly powerful. Your generosity is legendary, and you derive fulfilment from uplifting others. You have a natural aptitude for leadership and humanitarian work.",
    education: "Flourish in social work, philanthropy, administration, teaching, and humanitarian leadership. You are drawn to causes larger than yourself.",
    family: "Family is your sanctuary and support. You provide steadfast loyalty and material security. Marriage brings a partner who is your equal in generosity and commitment.",
  },
  Hasta: {
    prediction: "Hasta natives are the hand, symbolised by the deft craftsman or the healing touch. You possess extraordinary manual skill, craftsmanship, and practical intelligence. Your hands are your fortune, whether in art, healing, or business. You are clever, resourceful, and skilled at turning ideas into tangible results.",
    education: "Flourish in handicrafts, surgery, art, engineering, astrology, palmistry, and healing professions. Your manual dexterity is your greatest asset.",
    family: "Family bonds are warm and practical. You express love through helpful actions and useful gifts. Marriage is harmonious when you share creative pursuits.",
  },
  Chitra: {
    prediction: "Chitra natives are the bright jewel, symbolised by the shining gem or the architect's vision. You possess extraordinary beauty, charisma, and creative vision. You are drawn to design, architecture, and any field that combines aesthetics with function. Your imagination is vivid and your taste impeccable.",
    education: "Flourish in architecture, design, jewellery, fashion, interior decoration, and artistic crafts. Your eye for beauty and detail is unmatched.",
    family: "You create a visually beautiful home and are drawn to aesthetic partners. Family life is refined and full of creative expression.",
  },
  Swati: {
    prediction: "Swati natives are the independent one, symbolised by the young shoot swaying in the wind. You are self-reliant, flexible, and possessed of sharp business instinct. You adapt gracefully to circumstances while maintaining your independence. Your diplomatic skills are exceptional.",
    education: "Flourish in business, trade, diplomacy, foreign relations, law, and marketing. Your flexible intellect absorbs and adapts complex information quickly.",
    family: "Family life requires balance between your independence and emotional bonds. You seek a partner who respects your autonomy. Children benefit from your diplomatic guidance.",
  },
  Vishakha: {
    prediction: "Vishakha natives are the forked branch, symbolised by the triumphal arch or the lightning bolt. You are goal-oriented, ambitious, and capable of intense focus. You do not rest until objectives are achieved. Your determination is legendary and you often succeed where others have failed.",
    education: "Excels in law, politics, research, engineering, and any field requiring relentless pursuit of goals. Your tenacity makes you an unstoppable force.",
    family: "Family life is purposeful and driven. You set high standards for your loved ones. Marriage works best when your partner shares your ambition.",
  },
  Anuradha: {
    prediction: "Anuradha natives are the follower of the divine, symbolised by the lotus or the staff of victory. You possess balanced devotion, friendly nature, and capacity for deep friendship. You are a natural team player and inspire loyalty in others through genuine warmth.",
    education: "Flourish in organisational leadership, team management, diplomacy, and humanitarian fields. Your ability to work with others is your greatest asset.",
    family: "Family life is characterised by warmth, devotion, and shared goals. You inspire loyalty in your partner and children through unfailing support.",
  },
  Jyeshtha: {
    prediction: "Jyeshtha natives are the eldest, symbolised by the coiled snake or the protective umbrella. You carry authority and responsibility from a young age. You are courageous, protective, and capable of extraordinary feats when defending others. Your seniority is earned through achievement rather than age.",
    education: "Excels in administration, defence, law enforcement, politics, and any role requiring courage and responsibility. You naturally rise to the top of your chosen field.",
    family: "Family relies on your protective strength. You often become the patriarch or matriarch. Marriage brings responsibility and honour.",
  },
  Mula: {
    prediction: "Mula natives are the root, symbolised by the tied bunch of roots or the lion's tail. You are investigative, spiritual, and willing to dig deep for truth. You may experience dramatic beginnings and endings in life. Your spiritual quest often leads to profound realisations.",
    education: "Flourish in research, philosophy, occult studies, forensic science, and spiritual teaching. Your penetrating intellect uncovers hidden truths.",
    family: "Family ties may be tested by your unconventional path. You seek depth rather than surface harmony. Marriage is a karmic alliance.",
  },
  'Purva Ashadha': {
    prediction: "Purva Ashadha natives are the invincible one, symbolised by the winnowing fan or the elephant tusk. You are naturally optimistic, philosophical, and convincing. Your presence is commanding and your words carry weight. You champion truth and cannot be defeated in debate.",
    education: "Excels in law, philosophy, education, journalism, and any field requiring persuasive communication. You are a natural orator and champion of justice.",
    family: "Family life is intellectually rich and morally principled. You are the moral compass of your household, guiding with wisdom and fairness.",
  },
  'Uttara Ashadha': {
    prediction: "Uttara Ashadha natives are the universal one, symbolised by the elephant tusk or the victorious flag. You possess quiet strength, enduring patience, and long-term vision. Your victories come through steady persistence rather than flashy brilliance.",
    education: "Flourish in administration, government service, law, strategic planning, and any field requiring long-term vision. Your patience wins enduring battles.",
    family: "Family life is stable and principled. You lead by example and build lasting legacy for your descendants. Marriage is enduring and honoured.",
  },
  Shravana: {
    prediction: "Shravana natives are the listener, symbolised by the ear or the three footprints that connect. You are an avid learner, deeply connected to knowledge and tradition. Your ability to listen and understand makes you an exceptional advisor, teacher, and counsellor.",
    education: "Flourish in teaching, counselling, translation, journalism, and any field that connects people and ideas. You are a bridge between generations and cultures.",
    family: "Family life is characterised by devotion, connection, and mutual respect. You are the listening ear for your loved ones and often their guide.",
  },
  Dhanishta: {
    prediction: "Dhanishta natives are the wealthiest, symbolised by the drum or the flute. You possess musical talent, material prosperity, and rhythmic sensibility. Wealth flows to you naturally, and your charitable nature ensures you share it generously.",
    education: "Flourish in music, performing arts, finance, real estate, and any field that combines rhythm with wealth creation.",
    family: "Family is a source of both wealth and joy. You create material abundance for your loved ones and celebrate with music and festivity.",
  },
  Shatabhisha: {
    prediction: "Shatabhisha natives are the hundred physicians, symbolised by the empty circle or the hidden gem. You are healers, researchers, and unconventional thinkers. Your mind operates on a plane that few can follow, and you often possess prophetic or healing abilities.",
    education: "Excels in medicine, astronomy, astrology, science, and any field that requires radical innovation. You heal what others cannot diagnose.",
    family: "Family life may be unusual or unconventional. You seek a partner who understands your visionary spirit. Solitude is important to your well-being.",
  },
  'Purva Bhadrapada': {
    prediction: "Purva Bhadrapada natives are the front of the funeral cot, symbolised by the two-faced man or the burning pyre. You are intense, transformative, and driven by philosophical idealism. You experience life on multiple planes simultaneously and often act as an agent of profound change.",
    education: "Flourish in philosophy, occult studies, psychology, spiritual teaching, and any field requiring deep transformation.",
    family: "Family life may include periods of upheaval and renewal. Your relationships are deep and karmically significant.",
  },
  'Uttara Bhadrapada': {
    prediction: "Uttara Bhadrapada natives are the back of the funeral cot, symbolised by the serpent of the deep or the twins. You are wise, compassionate, and profoundly grounded. Your wisdom emerges from deep experience and inner contemplation. You provide stability for those around you.",
    education: "Excels in spiritual teaching, counselling, philosophy, social work, and any field requiring depth of wisdom.",
    family: "Family life is stable, wise, and protective. You are the elder who holds the family together across generations.",
  },
  Revati: {
    prediction: "Revati natives are the wealthy, symbolised by the drum or the fish that guides. You are compassionate, protective, and possess extraordinary capacity for nurturing. You guide souls on their path and are often sought for your gentle wisdom.",
    education: "Flourish in counselling, teaching, healthcare, animal welfare, and any field involving care for the vulnerable.",
    family: "Family life is nurturing and inclusive. You adopt stray animals and people alike, creating a warm protective nest for all.",
  },
};

// ============================================================================
// LIFE PREDICTION FULL — for all 12 Lagnas with 10 fields each
// ============================================================================
const LIFE_PREDICTION_FULL = {
  Aries: {
    character: 'You are a natural pioneer with a bold, spirited personality. You lead from the front and prefer action to deliberation. You possess an instinct for competition and thrive in environments that reward courage. Your character is direct and honest, sometimes to a fault. You do not suffer fools gladly and can be impatient with those who cannot keep pace. Your sense of self is strong, and you rarely doubt your own abilities. However, you must guard against arrogance and the tendency to dominate others. Your greatest strength is your capacity for rapid, decisive action in moments of crisis.',
    happiness: 'Happiness comes to you through achievement, adventure, and independence. You are at your most content when pursuing a challenging goal. Domestic tranquillity can feel stifling to you at times, and you need periods of solitude or travel to recharge. Learning to appreciate stillness is a lifelong lesson.',
    lifestyle: 'You prefer a fast-paced lifestyle with plenty of physical activity. You thrive on challenges, whether in career, sport, or personal growth. Rest does not come naturally to you, but it is essential for your long-term vitality.',
    career: 'You are a born leader and do best in positions of authority. You excel when your work has clear goals and tangible outcomes. You resist bureaucracy and micromanagement. Careers in leadership, entrepreneurship, emergency services, or competitive fields suit you best.',
    occupation: 'Military officer, surgeon, athlete, entrepreneur, police officer, engineer, or any role requiring rapid decision-making under pressure.',
    health: 'Your constitution is robust but prone to sudden inflammation, fever, or injury due to your high activity level. The head is your vulnerable area. Adequate rest, hydration, and controlled physical activity preserve your health.',
    hobbies: 'You enjoy physically demanding activities such as competitive sports, martial arts, or adventure travel. You may also take up rally driving, mountaineering, or any pursuit that tests your courage.',
    love: 'You love passionately and expect loyalty in return. Your directness can be either refreshing or overwhelming to partners. You need a companion who respects your independence and matches your energy. Once committed, you are steadfast.',
    finance: 'You are bold with money and willing to take calculated risks. Your entrepreneurial instinct often pays off, but impulsive spending can erode your wealth. Developing patience and consulting advisors improves your financial longevity.',
    education: 'You learn best through action and hands-on experience. Traditional academic settings bore you, but you excel in competitive programs, technical training, or military academies.',
  },
  Taurus: {
    character: 'You are patient, steady, and gifted with uncommon common sense. You possess a strong aesthetic sensibility and a deep appreciation for the finer things in life. You are not easily swayed by others and prefer to take your time before making decisions. Once committed, you are unshakeable. Your loyalty is legendary, and you build enduring relationships based on trust and shared values. You value security, beauty, and comfort. Your challenge is a tendency toward stubbornness and resistance to necessary change.',
    happiness: 'You find happiness through stability, sensory pleasure, and enduring relationships. A comfortable home, good food, and loving companionship are the pillars of your contentment. Learning to embrace change without losing your core values is your path to deeper peace.',
    lifestyle: 'You prefer a slow, gracious, and aesthetically pleasing lifestyle. You appreciate fine cuisine, art, music, and natural beauty. You build your home into a sanctuary. You do not rush through life and prefer to savour each moment.',
    career: 'You flourish in professions requiring patience, reliability, and aesthetic sensibility. Financial matters come naturally to you. You are a steady worker who builds lasting value. Career advancement is gradual but secure.',
    occupation: 'Banker, financier, real estate investor, restaurateur, artist, musician, jeweller, farmer, or luxury goods merchant.',
    health: 'Your health is generally strong, but you are prone to throat, thyroid, and weight-related issues. A balanced diet and regular moderate exercise keep you in peak condition. Avoid excess rich food and sedentary habits.',
    hobbies: 'You enjoy cooking, gardening, music, and collecting beautiful objects. You may also take up pottery, sculpture, or any craft that involves physical materials.',
    love: 'You are deeply loyal and seek a long-term, secure partnership. You express love through physical affection, material generosity, and unflagging presence. You do not rush into relationships and need time to trust.',
    finance: 'You are naturally gifted in financial matters. You save carefully and invest in tangible assets. Real estate, precious metals, and blue-chip investments suit you. You avoid speculation and prefer to build wealth slowly.',
    education: 'You prefer structured, practical learning over abstract theory. You excel in business, finance, arts, and earth sciences. Your methodical approach ensures deep mastery of subjects.',
  },
  Gemini: {
    character: 'You are intellectually brilliant, curious, and endlessly communicative. Your mind operates at exceptional speed, and you can juggle multiple topics simultaneously. You are socially gifted and can converse with anyone on any subject. Your versatility is both a strength and a weakness: you may spread your energy too thin and struggle to commit to one path. You are playful, witty, and youthful in spirit throughout your life.',
    happiness: 'You find happiness through variety, mental stimulation, and social connection. Routine bores you and can lead to anxiety. Travel, learning, and stimulating conversation are sources of joy. You benefit from regular periods of quiet mental reset.',
    lifestyle: 'You prefer a varied, intellectually rich lifestyle with plenty of social contact. Your home may be more of a launching pad than a refuge. You are constantly in motion, whether physically or mentally.',
    career: 'You excel in careers requiring communication, versatility, and rapid adaptation. Writing, teaching, journalism, marketing, and digital media are natural fit. You can thrive in multiple careers simultaneously.',
    occupation: 'Journalist, writer, teacher, marketing executive, translator, broadcaster, or any role requiring verbal dexterity and intellectual agility.',
    health: 'Your health is generally good, but your nervous system is your weak point. You are prone to anxiety, insomnia, and respiratory complaints. Regular meditation, breathing exercises, and adequate sleep are essential.',
    hobbies: 'Reading, writing, debating, travel, language learning, and any pursuit that expands your mind. You may also enjoy board games, puzzles, and crosswords.',
    love: 'You need intellectual partnership as much as romantic love. Boredom is fatal to your relationships. You seek a companion who challenges your mind and shares your curiosity. Loyalty is possible when your mental needs are met.',
    finance: 'Your finances fluctuate due to your varied interests and tendency to invest in new ideas. Multiple income streams suit you. You should avoid long-term financial commitments without careful consideration.',
    education: 'You learn rapidly and broadly. You excel in interdisciplinary studies, languages, and communications. Your challenge is depth: you must learn to go deeper into subjects rather than skimming the surface.',
  },
  Cancer: {
    character: 'You are deeply empathetic, intuitive, and protective. Your emotional intelligence is extraordinary, and you can sense what others feel before they speak. You value family, tradition, and emotional security above all. Your memory is long, sometimes holding onto past hurts longer than is healthy. You are naturally nurturing and often become the emotional anchor for friends and family. Your intuition is your greatest gift.',
    happiness: 'Happiness comes to you through emotional security, family harmony, and domestic peace. You feel best when surrounded by loved ones and familiar comforts. Travel and unfamiliar environments can cause anxiety. Building a warm, safe home is central to your well-being.',
    lifestyle: 'You prefer a domestic, family-centred lifestyle. Your home is your castle, and you invest considerable time and energy in making it beautiful and welcoming. You enjoy cooking, entertaining, and nurturing your loved ones.',
    career: 'You flourish in careers requiring empathy, intuition, and caregiving. You are naturally suited to professions that involve nurturing others or preserving traditions. You work best in supportive environments.',
    occupation: 'Nurse, teacher, counsellor, chef, real estate agent, historian, or any role that involves care for others.',
    health: 'Your digestive system is sensitive, and emotional stress manifests physically in your stomach. You are prone to water retention and emotional eating. Regular exercise and emotional self-care are vital.',
    hobbies: 'Cooking, gardening, genealogy, caring for pets, and any activity involving home and family. You may also enjoy creative writing or journaling.',
    love: 'You love deeply and loyally. Once you commit, you give your whole heart. You need a partner who values emotional intimacy and is willing to build a home together. You can be overly protective of those you love.',
    finance: 'You are cautious with money and prefer to save for the future. Property investment suits you. You are generous with family but frugal with outsiders. Your financial security is tied to your emotional security.',
    education: 'You learn best in supportive, nurturing environments. You excel in psychology, humanities, nursing, and culinary arts. Your strong memory serves you well in academic pursuits.',
  },
  Leo: {
    character: 'You are regal, generous, and possessed of natural authority. You are destined for positions of leadership and recognition. Your presence is commanding, and you inspire loyalty in those around you. You have a warm, generous heart and give freely to those you love. Your pride is both your strength and your vulnerability. You need recognition and appreciation to function at your best.',
    happiness: 'Happiness comes to you through recognition, creative expression, and the appreciation of others. You thrive when you are at the centre of attention, and you derive deep joy from inspiring and leading others. Learning to share the spotlight is your path to deeper fulfilment.',
    lifestyle: 'You prefer a luxurious, elegant lifestyle with plenty of social engagement. You enjoy being seen at the best places and wearing the finest clothes. Your home is designed to impress and entertain.',
    career: 'You excel in careers requiring leadership, creativity, and public visibility. Management, entertainment, politics, and creative direction are natural fit. You are not content to work behind the scenes.',
    occupation: 'Executive, actor, politician, creative director, teacher, or any role that puts you in the public eye.',
    health: 'Your cardiovascular system is your weak point. You are prone to heart conditions, back problems, and stress-related issues. Regular aerobic exercise and stress management are essential.',
    hobbies: 'Performing, sports, chess, and any activity that showcases your talents. You may also enjoy collecting art, luxury watches, or vintage cars.',
    love: 'You love grandly and loyally. You need a partner who appreciates your generosity and respects your authority. You can be jealous and possessive, but you are equally capable of deep devotion.',
    finance: 'You attract wealth but also spend freely on luxury and entertainment. Your generosity can be financially draining. Learning to balance generosity with prudent financial planning is important.',
    education: 'You excel in leadership studies, creative arts, and public speaking. You learn best in environments that recognise and reward your talents.',
  },
  Virgo: {
    character: 'You are analytical, meticulous, and gifted with exceptional discrimination. You see patterns and details that others miss. Your standards are high, and you often hold yourself to an exacting code. You are modest and self-effacing, preferring to let your work speak for itself. Your critical faculty can be turned inward as self-criticism, which is your greatest challenge.',
    happiness: 'Happiness comes to you through order, usefulness, and self-improvement. You derive satisfaction from solving problems and helping others. You are most content when your life is well-organised and your work is meaningful.',
    lifestyle: 'You prefer a structured, health-conscious lifestyle. You value cleanliness, order, and efficiency. Your home is meticulously organised, and you invest in quality over quantity.',
    career: 'You flourish in careers requiring analysis, precision, and service. Healthcare, editing, accounting, research, and quality control are natural fit. You work best with clear standards and measurable outcomes.',
    occupation: 'Doctor, editor, accountant, researcher, nutritionist, or any role requiring analytical precision.',
    health: 'Your digestive system and nervous system are your weak points. You are prone to anxiety, IBS, and stress-related disorders. A disciplined diet, meditation, and regular exercise preserve your health.',
    hobbies: 'Reading, crafts, volunteering, and any pursuit requiring precision. You may enjoy cooking, gardening, or playing musical instruments.',
    love: 'You express love through practical service and loyal devotion. You may struggle to verbalise feelings but your actions speak for themselves. You need a partner who appreciates your quiet support.',
    finance: 'You are cautious and methodical with money. You save carefully, invest conservatively, and avoid speculation. Your financial success comes through patient accumulation.',
    education: 'You excel in analytical subjects such as mathematics, science, and statistics. Your meticulous study habits produce thorough mastery of subjects.',
  },
  Libra: {
    character: 'You are diplomatic, charming, and deeply devoted to justice and harmony. You have a natural sense of aesthetics and an eye for beauty in all its forms. You are a gifted negotiator and can find common ground in almost any dispute. Your greatest strength is your ability to see all sides of an issue. Your greatest challenge is indecisiveness, as you struggle to commit when multiple options appear equally valid.',
    happiness: 'Happiness comes to you through harmonious relationships, aesthetic beauty, and social engagement. You are most content when your life is balanced and your relationships are peaceful. You dislike conflict and will go to great lengths to avoid it.',
    lifestyle: 'You prefer an elegant, refined lifestyle with plenty of social engagement. You value beauty in your surroundings, whether in architecture, art, music, or fashion. Your home is a reflection of your aesthetic sensibility.',
    career: 'You excel in careers requiring diplomacy, aesthetics, and relationship management. Law, arts, fashion, diplomacy, and public relations are natural fit. You work best in collaborative environments.',
    occupation: 'Lawyer, diplomat, artist, fashion designer, mediator, or any role requiring tact and aesthetic sensibility.',
    health: 'Your kidneys and lower back are your weak points. You are prone to dehydration, lower back pain, and adrenal fatigue. Adequate water intake and regular exercise preserve your health.',
    hobbies: 'Music, art, fashion, social events, and any activity that involves beauty and human connection. You may also enjoy interior design or collecting art.',
    love: 'You are naturally romantic and seek a harmonious partnership. You value equality and mutual respect in relationships. You are an attentive and caring partner but may struggle with indecision when choosing a mate.',
    finance: 'You value quality over quantity and are willing to pay for beauty. Your finances are generally stable, but you may spend too freely on luxury items. Careful budgeting and long-term investment help secure your future.',
    education: 'You excel in humanities, law, arts, and social sciences. You are a natural debater and can master complex arguments quickly.',
  },
  Scorpio: {
    character: 'You have a certain amount of philosophy in your character but it lies dormant a good deal of the time. You are large-hearted and sincere, though a trifle blunt. You are somewhat proud and people who ponder to your vanity become your best friends. You have high ideals which cannot be realised. When they fail, you allow yourself to be considerably dejected. There is a streak of restlessness in you, which causes you to cast aside an ideal before it has had sufficient time to mature. Consequently, you do not attain the success in life, nor the happiness and comfort, that your qualities merit. You know how to express your opinions in public and you have a neat gift for being humorous. It follows that you are credited by your friends as being jolly good company. Certainly you are entertaining. Your friends by the way, have considerable influence on you and it is highly necessary that you should chose them wisely and deliberately. Your greatest failing is that you are versatile and that your energies are directed into too many channels. Concentrate on fewer branches of work and pleasure, and you will greatly benefit by the change.',
    happiness: 'You will often meet with disappointments and expect more, for you tend to worry so much that the very things you are afraid of usually happen. Very shy, you have great difficulty in communicating feelings and emotions. If you will clear your head of all worldly matters for a small period each day and sit in meditation, you will feel much peace and realise that things are not as bad as they seem.',
    lifestyle: 'You are motivated to enhance your sex life. If other factors make you feel that material possessions are a requirement, you are motivated to gain much money. Whatever your goals, however, sex is the motivating factor. Recognise this, and rather than fight it, use it to best advantage.',
    career: 'You are authoritative and stubborn in your business life. You must be the leader than the follower. Try to look at problems objectively, and do not make decisions just because your are obstinate, as this could be your biggest bottleneck to achieving job happiness and success.',
    occupation: 'Your inherent push and go are very useful acquirements. Whilst others are debating, you are acting, and it is the early bird that gets the worm. You should cast away all thought of taking up a profession or occupation that requires polish and gentleness. You are far too practical to bother about surface qualities. They irritate you. You are a person of action and prefer rough and ready efficiency to anything else. You could play the part of an explorer admirably, both in real life and on the films. You would be far better as a surgeon than as finance consultant. At any job where skill in making things was needed, you would succeed. Engineering may be cited as such a job. There are many occupations at sea which would suit you extraordinarily well. As an aviator, you would display the requisite pluck and daring. There are endless fields for your energies in work connected with land. Not only would you make an excellent farmer, but you would do equally well as a surveyor, a mining engineer and a prospector.',
    health: 'You have a good constitution. You possess a considerable amount of vitality and it will be preserved well into old age, if you take plenty of outdoor exercise. But, this can be easily overdone. Should you exceed a reasonable amount, trouble will manifest itself in the breathing apparatus and will lead to bronchial diseases. You are liable to attacks of sciatica and rheumatism after 45 years of age. It will be difficult to assign a reason for these attacks, but manifestly they are due to exposing yourself too frequently to the night air.',
    hobbies: 'You will take up many hobbies. You will become very much wrapped-up in them. Then, suddenly you will lose patience and cast them aside. Another will be chosen and it will suffer the same fate in due course. You will proceed through life in this manner. On the whole, your hobbies will afford you considerable pleasure. You will learn much from them, seeing that you will sample so many.',
    love: 'You drift into matrimony almost as a matter of course. Very frequently, there is no courtship, so much as a friendship. Generally, you will not write love letters and the less romance comes into the affair the better. But do not conclude that you view marriage in a detached light. Far from it, once you marry, you do it with the full intention of marking the union as harmonious as is humanly possible and this ideal is not cast aside even after the lapse of a few years.',
    finance: 'You are not likely to be lucky with partners in business. You will be more likely to be architect of your own fortune than receive much help from others. But, there is no reason for you not to eventually succeed and even become wealthy. In matter of finance, your quick-witted clever brain will give you great opportunities. At times your are likely to be very rich and at other times the reverse. When you have money you will be extravagant, when without it you can adapt yourself to the lowliest sphere. In fact, the greatest danger is that you are by nature too adoptable to others as well as to conditions. If you made the effort to hold your nature in check, you would easily become a success in whatever enterprise, industry or work you became associated with.',
    education: 'You tend to keep wandering in various places, which is why the idea of studying for a prolonged duration will not be entertained by you. But , it can give birth to negative circumstances in your educational life. Once you gain victory over your lethargic nature, you will perform well in your studies. You have a morbid curiosity about unfamiliar things. Your imagination skills will grant you considerable amount of success in your respective subjects. On the other hand, you should try to boost your concentration power so that you do not fleet in the world of imagination while studying. If you work hard enough, no power in this universe can stop you from being successful.',
  },
  Sagittarius: {
    character: 'You are philosophically inclined, visionary, and blessed with eternal optimism. You see the big picture and are unafraid to pursue distant horizons. Your honesty is refreshing but can be blunt. You value freedom above all else and resist constraint in any form. Your spiritual quest is central to your identity. You are a natural teacher and traveller.',
    happiness: 'Happiness comes to you through exploration, learning, and spiritual growth. You are most content when pursuing a higher purpose. Domestic life can feel confining at times, and you need regular periods of travel and adventure.',
    lifestyle: 'You prefer an active, adventurous lifestyle with plenty of travel and philosophical engagement. You are not attached to material comfort and can adapt to any environment.',
    career: 'You excel in careers requiring vision, teaching, and long-range planning. Education, law, publishing, travel, and spiritual leadership are natural fit. You are not content with routine work.',
    occupation: 'Teacher, professor, lawyer, publisher, spiritual guide, or any role that combines learning and travel.',
    health: 'Your hips, thighs, and liver are your weak points. You are prone to sciatica, sports injuries, and liver congestion. Regular exercise and moderation in food and drink preserve your health.',
    hobbies: 'Travel, philosophy, sports, and any activity that expands your horizons. You may also enjoy archery, horse riding, or trekking.',
    love: 'You need a partner who values freedom as much as you do. You are not possessive and expect the same from your mate. Intellectual companionship is essential to your happiness in love.',
    finance: 'Your finances are generally stable but fluctuate with your adventures. You are generous to a fault and may give away more than you can afford. Careful financial planning helps secure your future.',
    education: 'You are a lifelong learner and excel in philosophy, law, and higher education. Your broad perspective makes you a natural teacher and researcher.',
  },
  Capricorn: {
    character: 'You are disciplined, ambitious, and gifted with unusual patience. You build your life one solid stone at a time. Your standards are high, and you are willing to sacrifice short-term pleasure for long-term achievement. You are pragmatic and unemotional in your approach to problems. Your reputation is your most valuable asset, and you guard it fiercely.',
    happiness: 'Happiness comes to you through achievement, respect, and financial security. You are most content when you are building something enduring. You may need to work consciously on allowing yourself joy and play.',
    lifestyle: 'You prefer a simple, disciplined lifestyle with clear priorities. You are not ostentatious but value quality and durability. Your home is orderly and functional rather than decorative.',
    career: 'You excel in careers requiring long-term planning, discipline, and authority. Business, government, engineering, and finance are natural fit. You rise to the top through patience and merit.',
    occupation: 'Executive, government official, engineer, banker, or any role that requires discipline and long-term vision.',
    health: 'Your knees, bones, joints, and skin are your weak points. You are prone to arthritis, rheumatism, and dental problems. Regular exercise, calcium intake, and adequate rest preserve your health.',
    hobbies: 'Hiking, collecting, chess, and any activity requiring patience and strategy. You may also enjoy gardening or building things with your hands.',
    love: 'You are slow to trust but deeply loyal once committed. You show love through dependable action rather than romantic gestures. You need a partner who shares your long-term vision.',
    finance: 'You are naturally gifted with money and build wealth steadily. You save aggressively and invest in tangible assets. Your financial discipline is a model for others.',
    education: 'You excel in structured, goal-oriented studies. Business, engineering, and science suit you best. You learn best when you can see the practical application of knowledge.',
  },
  Aquarius: {
    character: 'You are visionary, humanitarian, and gifted with original thinking. You see the future before it arrives and often find yourself at odds with conventional wisdom. You are friendly to all but intimate with few. Your intellectual independence is your greatest strength. You are not motivated by tradition or authority but by your own inner convictions.',
    happiness: 'Happiness comes to you through intellectual freedom, social contribution, and innovation. You are most content when working on causes larger than yourself. You need mental space and cannot thrive in confining environments.',
    lifestyle: 'You prefer an unconventional, intellectually rich lifestyle. You are not attached to luxury but value freedom and flexibility. Your home may be a hub of ideas and social engagement.',
    career: 'You excel in careers requiring innovation, technology, and humanitarian vision. Science, IT, social work, and invention are natural fit. You work best when given freedom and intellectual challenges.',
    occupation: 'Scientist, engineer, inventor, social worker, or any role that pushes the boundaries of what is possible.',
    health: 'Your calves, ankles, and circulatory system are your weak points. You are prone to circulation issues, varicose veins, and nervous disorders. Regular exercise and stress management preserve your health.',
    hobbies: 'Technology, science, social causes, astrology, and any activity that expands your mind. You may also enjoy ham radio, programming, or group discussion.',
    love: 'You need intellectual companionship and emotional space in love. You are not possessive but expect the same from your partner. You seek a mate who is also your friend.',
    finance: 'Your finances are unpredictable but generally adequate. You are not materialistic but understand the value of money. Multiple income streams and technology investments suit you.',
    education: 'You excel in science, technology, and social studies. Your original thinking often puts you ahead of your peers. You learn best through exploration and experimentation.',
  },
  Pisces: {
    character: 'You are compassionate, artistic, and deeply intuitive. You feel the emotions of others as if they were your own, and this empathy is both your gift and your burden. You are drawn to the mystical and the transcendent. Your imagination is boundless, and you may excel in any creative or spiritual pursuit. Your challenge is maintaining boundaries and not losing yourself in the needs of others.',
    happiness: 'Happiness comes to you through creative expression, spiritual practice, and service to others. You are most content when you are connected to something larger than yourself. You need regular solitude to replenish your inner reserves.',
    lifestyle: 'You prefer a gentle, contemplative lifestyle with plenty of creative and spiritual activity. You are not materialistic and can be content with very little. Your home may be a sanctuary of peace and beauty.',
    career: 'You excel in careers requiring creativity, empathy, and intuition. Arts, healing, spirituality, and service are natural fit. You work best when your work aligns with your higher purpose.',
    occupation: 'Artist, musician, healer, priest, counsellor, or any role that involves compassion and creativity.',
    health: 'Your feet, lymphatic system, and immune system are your weak points. You are prone to foot problems, lymphatic stagnation, and lowered immunity. Regular exercise, adequate sleep, and stress management preserve your health.',
    hobbies: 'Music, art, meditation, poetry, and any activity that connects you to the transcendent. You may also enjoy volunteering or working with the less fortunate.',
    love: 'You love unconditionally and selflessly. You are a romantic at heart and see the best in your partner. You need a partner who will protect your sensitivity and appreciate your depth.',
    finance: 'Your finances may fluctuate due to your focus on higher pursuits. You are not materialistic but understand the value of security. Following your intuition in financial matters often works.',
    education: 'You excel in arts, philosophy, spirituality, and healing sciences. Your intuitive grasp of subjects is deep and lasting. You learn best in supportive environments.',
  },
};

// ============================================================================
// KP (KRISHNAMURTI PADHDHATI) MODULE
// AstroSage-compatible: Nakshatra Lord, Sub Lord, Sub-Sub Lord
// Uses KP New ayanamsa longitudes (passed by caller) + Placidus cusps
// ============================================================================

const KP_LORDS = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
const KP_YEARS = [7, 20, 6, 10, 7, 18, 16, 19, 17];
const NAKSHATRA_SPAN = 360.0 / 27.0;

function kpLordIdx(i) {
  return ((i % 9) + 9) % 9;
}

/**
 * Nakshatra lord index (0-8) for a longitude.
 */
function getNakshatraLordIndex(long) {
  return kpLordIdx(Math.floor(long / NAKSHATRA_SPAN) % 9);
}

/**
 * Sub lord index — 2nd level Vimshottari nesting within nakshatra.
 */
function getSubLordIndex(long) {
  const nakLordIdx = getNakshatraLordIndex(long);
  const degInNak = long % NAKSHATRA_SPAN;
  let accumulated = 0;
  for (let i = 0; i < 9; i++) {
    const subIdx = kpLordIdx(nakLordIdx + i);
    const subSpan = (NAKSHATRA_SPAN * KP_YEARS[subIdx]) / 120.0;
    if (degInNak >= accumulated && degInNak < accumulated + subSpan) {
      return subIdx;
    }
    accumulated += subSpan;
  }
  return 0;
}

/**
 * Sub-Sub lord index — 3rd level Vimshottari nesting within sub.
 */
function getSubSubLordIndex(long) {
  const subLordIdx = getSubLordIndex(long);
  const nakLordIdx = getNakshatraLordIndex(long);
  const degInNak = long % NAKSHATRA_SPAN;

  // Find sub-lord's start offset within nakshatra
  let accumulated = 0;
  let subStartOffset = 0;
  let subSpan = 0;
  for (let i = 0; i < 9; i++) {
    const subIdx = kpLordIdx(nakLordIdx + i);
    const span = (NAKSHATRA_SPAN * KP_YEARS[subIdx]) / 120.0;
    if (subIdx === subLordIdx && degInNak >= accumulated && degInNak < accumulated + span) {
      subStartOffset = accumulated;
      subSpan = span;
      break;
    }
    accumulated += span;
  }

  // Within sub-lord's span, divide into 9 Vimshottari sub-sub lords
  const degInSub = degInNak - subStartOffset;
  let acc = 0;
  for (let i = 0; i < 9; i++) {
    const ssIdx = kpLordIdx(subLordIdx + i);
    const ssSpan = (subSpan * KP_YEARS[ssIdx]) / 120.0;
    if (degInSub >= acc && degInSub < acc + ssSpan) {
      return ssIdx;
    }
    acc += ssSpan;
  }
  return 0;
}

function kpAbbrev(idx) {
  return KP_LORDS[idx].substring(0, 3).toUpperCase();
}

function fmtKPDegree(long) {
  const norm = ((long % 360) + 360) % 360;
  const d = Math.floor(norm);
  const mFloat = (norm - d) * 60;
  const m = Math.floor(mFloat);
  const s = Math.round((mFloat - m) * 60);
  return `${String(d).padStart(3, '0')}-${String(m).padStart(2, '0')}-${String(s).padStart(2, '0')}`;
}

/**
 * Calculate KP positions (cusps + planets) with:
 *   - Placidus cusps (KP New ayanamsa)
 *   - Nakshatra Lord, Sub Lord, Sub-Sub Lord
 *
 * @param {Array}  planetaryPositions - KP-sidereal positions from calculateKPKundli
 * @param {Number} lagnaLongitude     - KP-sidereal Lagna longitude
 * @param {Array}  kpPlacidusCusps    - 12 KP Placidus cusp longitudes
 */
function calculateKPPositions(planetaryPositions, lagnaLongitude, kpPlacidusCusps = null) {
  let cuspLongitudes;
  if (
    kpPlacidusCusps &&
    kpPlacidusCusps.length === 12 &&
    kpPlacidusCusps.every((c) => typeof c === 'number' && !isNaN(c))
  ) {
    cuspLongitudes = kpPlacidusCusps;
  } else {
    cuspLongitudes = Array.from(
      { length: 12 },
      (_, i) => (((lagnaLongitude + i * 30) % 360) + 360) % 360
    );
  }

  const cusps = cuspLongitudes.map((cuspLong, i) => {
    const sIdx = Math.floor(cuspLong / 30) % 12;
    return {
      cusp: i + 1,
      degree: fmtKPDegree(cuspLong),
      rash: ZODIAC_SIGNS[sIdx].substring(0, 3).toUpperCase(),
      nak: kpAbbrev(getNakshatraLordIndex(cuspLong)),
      sub: kpAbbrev(getSubLordIndex(cuspLong)),
      ss: kpAbbrev(getSubSubLordIndex(cuspLong)),
    };
  });

  const planetsKP = planetaryPositions
    .filter((p) =>
      ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu', 'Uranus', 'Neptune', 'Pluto'].includes(p.planet)
    )
    .map((p) => {
      const long = p.longitude || 0;
      const sIdx = Math.floor(long / 30) % 12;
      return {
        planet: p.planet,
        degree: fmtKPDegree(long),
        rash: ZODIAC_SIGNS[sIdx].substring(0, 3).toUpperCase(),
        nak: kpAbbrev(getNakshatraLordIndex(long)),
        sub: kpAbbrev(getSubLordIndex(long)),
        ss: kpAbbrev(getSubSubLordIndex(long)),
      };
    });

  return { cusps, planetsKP };
}

// ============================================================================
// LIFE PREDICTIONS GENERATOR
// ============================================================================
function generateDynamicLifePredictions(baseKundli) {
  const lagna = baseKundli.lagna || 'Scorpio';
  const moonSign = baseKundli.moonSign || 'Gemini';
  const nakshatra = baseKundli.nakshatra || 'Mrigashira';
  const pada = baseKundli.pada || 4;

  const asc = ASCENDANT_DATA[lagna] || ASCENDANT_DATA.Scorpio;
  const nak = NAKSHATRA_DATA[nakshatra] || NAKSHATRA_DATA.Mrigashira;
  const lifePred = LIFE_PREDICTION_FULL[lagna] || LIFE_PREDICTION_FULL.Scorpio;

  return {
    ascendant: {
      sign: lagna,
      health: asc.health,
      personality: asc.personality,
      appearance: asc.appearance,
    },
    nakshatraPhal: {
      nakshatra,
      pada,
      prediction: nak.prediction,
      education: nak.education,
      family: nak.family,
    },
    lifePredictions: {
      character: lifePred.character,
      happiness: lifePred.happiness,
      lifestyle: lifePred.lifestyle,
      career: lifePred.career,
      occupation: lifePred.occupation,
      health: lifePred.health,
      hobbies: lifePred.hobbies,
      love: lifePred.love,
      finance: lifePred.finance,
      education: lifePred.education,
    },
  };
}

// ============================================================================
// EXPORTS
// ============================================================================
module.exports = {
  calculateKPPositions,
  generateDynamicLifePredictions,
  ASCENDANT_DATA,
  NAKSHATRA_DATA,
  LIFE_PREDICTION_FULL,
  getSubLordIndex,
  getSubSubLordIndex,
  getNakshatraLordIndex,
  KP_LORDS,
  KP_YEARS,
};