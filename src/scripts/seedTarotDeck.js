const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/db');
const TarotCard = require('../models/TarotCard.model');
const DEFAULT_DECK = require('../utils/tarotSeedData');
const TAROT_REVERSALS = require('../utils/tarotReversals');
const TAROT_CATEGORIES = require('../utils/tarotCategories');

async function seed() {
  await connectDB();

  let inserted = 0;
  let updated = 0;
  let skipped = 0;

  for (const card of DEFAULT_DECK) {
    const reversal = TAROT_REVERSALS[card.id] || {};
    const categories = TAROT_CATEGORIES[card.id] || {};

    const fullCard = {
      ...card,
      reversedMeaning: card.reversedMeaning || reversal.meaning || '',
      reversedInsightText:
        card.reversedInsightText || reversal.insightText || '',
      reversedAdvice: card.reversedAdvice || reversal.advice || '',
      reversedAffirmation:
        card.reversedAffirmation || reversal.affirmation || '',
      uprightCategories: card.uprightCategories || categories,
      reversedCategories: card.reversedCategories || {},
    };

    const exists = await TarotCard.findOne({ id: card.id });
    if (exists) {
      // Update missing fields only
      let needsUpdate = false;
      if (!exists.reversedMeaning && fullCard.reversedMeaning) needsUpdate = true;
      if (!exists.reversedInsightText && fullCard.reversedInsightText) needsUpdate = true;
      if (!exists.reversedAdvice && fullCard.reversedAdvice) needsUpdate = true;
      if (
        (!exists.uprightCategories || Object.keys(exists.uprightCategories).length === 0) &&
        Object.keys(fullCard.uprightCategories).length > 0
      ) {
        needsUpdate = true;
      }

      if (needsUpdate) {
        await TarotCard.updateOne(
          { id: card.id },
          {
            $set: {
              reversedMeaning: fullCard.reversedMeaning,
              reversedInsightText: fullCard.reversedInsightText,
              reversedAdvice: fullCard.reversedAdvice,
              reversedAffirmation: fullCard.reversedAffirmation,
              uprightCategories: fullCard.uprightCategories,
              reversedCategories: fullCard.reversedCategories,
              imageUrl: exists.imageUrl || fullCard.imageUrl || '',
            },
          }
        );
        updated++;
      } else {
        skipped++;
      }
      continue;
    }

    await TarotCard.create(fullCard);
    inserted++;
  }

  console.log(`\n✅ Tarot deck seeded:`);
  console.log(`   Inserted: ${inserted}`);
  console.log(`   Updated (added reversals/categories): ${updated}`);
  console.log(`   Skipped (fully complete): ${skipped}`);
  console.log(`   Total: ${DEFAULT_DECK.length}`);

  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});