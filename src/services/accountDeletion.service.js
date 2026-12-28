const User = require('../models/User.model');
const VedicReport = require('../models/VedicReport.model');
const Report = require('../models/Report.model');
const Question = require('../models/Question.model');
const DailyTarotDraw = require('../models/DailyTarotDraw.model');
const TarotShuffle = require('../models/TarotShuffle.model');
const Order = require('../models/Order.model');
const Notification = require('../models/Notification.model');
const UserActivity = require('../models/UserActivity.model');
const UserSession = require('../models/UserSession.model');
const UserAnalyticsSummary = require('../models/UserAnalyticsSummary.model');

const RETENTION_MODELS = [
  [VedicReport, 'userId'],
  [Report, 'userId'],
  [Question, 'user'],
  [DailyTarotDraw, 'userId'],
  [TarotShuffle, 'userId'],
  [Order, 'userId'],
  [Notification, 'userId'],
  [UserActivity, 'userId'],
  [UserSession, 'userId'],
  [UserAnalyticsSummary, 'userId'],
];

async function permanentlyDeleteUser(userId) {
  await Promise.all(
    RETENTION_MODELS.map(([Model, field]) => Model.deleteMany({ [field]: userId }))
  );
  await User.deleteOne({ _id: userId, accountDeletionStatus: 'deleting' });
}

async function deleteAccountsPastGracePeriod() {
  const now = new Date();
  const dueAccounts = await User.find({
    accountDeletionScheduledAt: { $lte: now },
    accountDeletionStatus: { $in: ['pending', 'deleting'] },
  })
    .select('_id')
    .limit(100)
    .lean();

  let deletedCount = 0;
  for (const account of dueAccounts) {
    const claimedAccount = await User.findOneAndUpdate(
      {
        _id: account._id,
        accountDeletionScheduledAt: { $lte: now },
        accountDeletionStatus: { $in: ['pending', 'deleting'] },
      },
      { $set: { accountDeletionStatus: 'deleting' } },
      { new: true }
    )
      .select('_id')
      .lean();

    if (!claimedAccount) continue;

    try {
      await permanentlyDeleteUser(claimedAccount._id);
      deletedCount += 1;
    } catch (error) {
      console.error(
        `[AccountDeletion] Cleanup failed for account ${claimedAccount._id}:`,
        error
      );
    }
  }

  return deletedCount;
}

module.exports = { deleteAccountsPastGracePeriod };
