// Stateless Notification Controller (No MongoDB)
async function getNotifications(req, res) {
  return res.json({
    success: true,
    data: [],
    pagination: {
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 0,
    },
  });
}

async function sendNotification(req, res) {
  return res.json({
    success: true,
    message: 'Notifications are handled locally on device.',
    data: { targetedCount: 0, successCount: 0 },
  });
}

module.exports = {
  getNotifications,
  sendNotification,
};
