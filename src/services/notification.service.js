const User = require('../models/User.model');
const Notification = require('../models/Notification.model');
const { getFirebaseMessaging } = require('../config/firebase');

const MAX_MULTICAST_TOKENS = 500;
const INVALID_TOKEN_CODES = new Set([
  'messaging/invalid-registration-token',
  'messaging/registration-token-not-registered',
]);

async function sendNotificationToAllUsers(notification, data = {}) {
  const users = await User.find({
    fcmToken: { $type: 'string', $ne: '' },
  })
    .select('+fcmToken')
    .lean();

  const tokens = [...new Set(users.map((user) => user.fcmToken).filter(Boolean))];
  if (tokens.length === 0) {
    return { successCount: 0, failureCount: 0, targetedCount: 0 };
  }

  const messaging = getFirebaseMessaging();
  const invalidTokens = [];
  let successCount = 0;
  let failureCount = 0;
  const usersByToken = new Map();
  users.forEach((user) => {
    if (!usersByToken.has(user.fcmToken)) {
      usersByToken.set(user.fcmToken, []);
    }
    usersByToken.get(user.fcmToken).push(user._id);
  });

  for (let start = 0; start < tokens.length; start += MAX_MULTICAST_TOKENS) {
    const batch = tokens.slice(start, start + MAX_MULTICAST_TOKENS);
    const response = await messaging.sendEachForMulticast({
      notification,
      ...(Object.keys(data).length > 0 ? { data } : {}),
      tokens: batch,
    });

    successCount += response.successCount;
    failureCount += response.failureCount;
    const deliveredNotifications = [];
    response.responses.forEach((result, index) => {
      if (result.success) {
        (usersByToken.get(batch[index]) || []).forEach((userId) => {
          deliveredNotifications.push({
            userId,
            ...notification,
            data,
          });
        });
      } else if (INVALID_TOKEN_CODES.has(result.error?.code)) {
        invalidTokens.push(batch[index]);
      }
    });
    if (deliveredNotifications.length > 0) {
      await Notification.insertMany(deliveredNotifications);
    }
  }

  if (invalidTokens.length > 0) {
    await User.updateMany(
      { fcmToken: { $in: invalidTokens } },
      { $unset: { fcmToken: 1 } }
    );
  }

  return { successCount, failureCount, targetedCount: tokens.length };
}

async function sendMorningPanchangNotification() {
  const notification = {
    title: 'Aaj ka Panchang',
    body: 'Aaj ka Panchang aur shubh muhurat dekhne ke liye tap karein.',
  };
  const result = await sendNotificationToAllUsers(notification, {
    type: 'daily_panchang',
    screen: 'panchang',
  });

  if (result.targetedCount === 0) {
    console.log('[Notifications] No registered FCM tokens; skipping daily Panchang notification.');
    return result;
  }

  console.log(
    `[Notifications] Daily Panchang sent: ${result.successCount} succeeded, ${result.failureCount} failed.`
  );
  return result;
}

module.exports = {
  sendNotificationToAllUsers,
  sendMorningPanchangNotification,
};
