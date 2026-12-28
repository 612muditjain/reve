const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/db');
const PricingPlan = require('../models/PricingPlan.model');

const DEFAULT_PLANS = require('./pricingSeedData');

async function seed() {
  await connectDB();

  let upserted = 0;
  const activeKeys = DEFAULT_PLANS.map((p) => p.key);

  for (const plan of DEFAULT_PLANS) {
    await PricingPlan.findOneAndUpdate(
      { key: plan.key },
      { $set: { ...plan, isActive: true } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    upserted++;
  }

  // Remove legacy UI theme fields from all documents in DB
  await PricingPlan.updateMany(
    {},
    { $unset: { themeColor: '', gradientFrom: '', gradientTo: '', badge: '', badgeColor: '' } }
  );
  console.log('   Removed legacy theme fields (themeColor, gradientFrom, gradientTo, badge, badgeColor)');

  // Deactivate any old plans not in activeKeys (e.g. legacy essential, elite, ultimate)
  const deactivated = await PricingPlan.updateMany(
    { key: { $nin: activeKeys } },
    { $set: { isActive: false } }
  );

  console.log(`\n✅ Pricing plans successfully seeded & updated:`);
  console.log(`   Upserted active plans: ${upserted}`);
  console.log(`   Deactivated legacy plans: ${deactivated.modifiedCount}`);
  console.log(`   Plans: ${activeKeys.join(', ')}`);

  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});