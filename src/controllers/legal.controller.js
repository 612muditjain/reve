// Stateless Legal Documents Controller (No MongoDB)
const LEGAL_DOCS = [
  {
    type: 'privacy-policy',
    title: 'Privacy Policy',
    lastUpdated: '2026-12-28T00:00:00.000Z',
    content:
      'Yumantra respects your privacy. All your personal birth details (name, date of birth, time of birth, and place of birth) are stored locally on your device only. We do not store your personal data in any backend database, and we do not require login or account creation. Uninstalling the app or clearing app data permanently removes all locally stored details.',
  },
  {
    type: 'terms-and-conditions',
    title: 'Terms & Conditions',
    lastUpdated: '2026-12-28T00:00:00.000Z',
    content:
      'Yumantra provides Vedic astrology, Kundli, Panchang, Numerology, Tarot, and Palmistry insights free of cost for informational and personal guidance purposes. Calculations are powered by astronomical ephemeris data. By using this app, you acknowledge that all readings are for guidance only.',
  },
];

const listPublishedLegalDocuments = async (req, res) => {
  return res.json({ success: true, data: LEGAL_DOCS });
};

const getPublishedLegalDocument = async (req, res) => {
  const doc = LEGAL_DOCS.find((d) => d.type === req.params.type);
  if (!doc) {
    return res.status(404).json({
      success: false,
      message: 'Published legal document not found.',
    });
  }
  return res.json({ success: true, data: doc });
};

module.exports = {
  listPublishedLegalDocuments,
  getPublishedLegalDocument,
};
