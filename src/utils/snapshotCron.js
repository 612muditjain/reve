const cron = require('node-cron');
const { computeSnapshotForDate } = require('../services/analyticsAggregator.service');

// Every day at 2:00 AM (server time)
cron.schedule('0 2 * * *', async () => {
  try {
    console.log('[SnapshotCron] Computing yesterday\'s snapshot...');
    const snapshot = await computeSnapshotForDate();
    console.log(`[SnapshotCron] ✅ Snapshot computed for ${snapshot.date}`);
  } catch (err) {
    console.error('[SnapshotCron] ❌ Failed:', err.message);
  }
}, {
  scheduled: true,
  timezone: 'Asia/Kolkata',
});

console.log('[SnapshotCron] Cron scheduled — daily 2:00 AM IST');