// Stateless Activity Controller (No MongoDB)
exports.startSession = async (req, res) => {
  res.json({ success: true, sessionId: `local_${Date.now()}` });
};

exports.endSession = async (req, res) => {
  res.json({ success: true });
};

exports.logActivity = async (req, res) => {
  res.json({ success: true });
};

exports.getMyActivity = async (req, res) => {
  res.json({ success: true, data: [] });
};
