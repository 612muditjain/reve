// const mongoose = require('mongoose');
// const TarotCard = require('../../models/TarotCard.model');
// const DailyTarotDraw = require('../../models/DailyTarotDraw.model');
// const User = require('../../models/User.model');

// // ============================================================
// // LIST CARDS
// // GET /api/v1/admin/tarot/cards
// // ============================================================
// const listCards = async (req, res, next) => {
//   try {
//     const { isActive, search = '', element } = req.query;

//     const filter = {};
//     if (isActive !== undefined) filter.isActive = isActive === 'true';
//     if (element) filter.element = element;
//     if (search && search.trim()) {
//       const regex = new RegExp(search.trim(), 'i');
//       filter.$or = [{ name: regex }, { hindiName: regex }, { keywords: regex }];
//     }

//     const cards = await TarotCard.find(filter)
//       .sort({ displayOrder: 1, id: 1 })
//       .lean();

//     res.json({ success: true, count: cards.length, data: cards });
//   } catch (error) {
//     next(error);
//   }
// };

// // ============================================================
// // GET SINGLE CARD
// // ============================================================
// const getCardById = async (req, res, next) => {
//   try {
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid card ID' });
//     }
//     const card = await TarotCard.findById(req.params.id).lean();
//     if (!card) return res.status(404).json({ success: false, message: 'Card not found' });
//     res.json({ success: true, data: card });
//   } catch (error) {
//     next(error);
//   }
// };

// // ============================================================
// // CREATE CARD (New)
// // POST /api/v1/admin/tarot/cards
// // ============================================================
// const createCard = async (req, res, next) => {
//   try {
//     const { 
//       name, hindiName, type, suit, element, keywords, symbol, 
//       meaning, insightText, advice, affirmation, rulingPlanet, 
//       zodiacSign, element2, luckyColor, luckyNumber, luckyTime, 
//       cosmicEnergyScore, displayOrder 
//     } = req.body;

//     if (!name || !meaning || !insightText || !advice) {
//       return res.status(400).json({ 
//         success: false, 
//         message: 'Missing required fields: name, meaning, insightText, advice' 
//       });
//     }

//     // Auto-assign the next available ID (e.g., if max is 22, new is 23)
//     const lastCard = await TarotCard.findOne().sort({ id: -1 });
//     const nextId = lastCard ? lastCard.id + 1 : 1;

//     const card = await TarotCard.create({
//       id: nextId,
//       name,
//       hindiName: hindiName || '',
//       type: type || 'Major Arcana',
//       suit: suit || 'Trumps',
//       element: element || 'Spirit',
//       keywords: keywords || [],
//       symbol: symbol || '',
//       meaning,
//       insightText,
//       advice,
//       affirmation: affirmation || '',
//       rulingPlanet: rulingPlanet || '',
//       zodiacSign: zodiacSign || '',
//       element2: element2 || '',
//       luckyColor: luckyColor || 'Golden',
//       luckyNumber: luckyNumber || 1,
//       luckyTime: luckyTime || 'Morning',
//       cosmicEnergyScore: cosmicEnergyScore || 90,
//       displayOrder: displayOrder || nextId,
//       isActive: true,
//       createdBy: req.admin._id,
//     });

//     if (req.audit) {
//       await req.audit('tarot.create_card', 'tarot_card', card._id, { cardId: card.id, name: card.name });
//     }

//     res.status(201).json({ success: true, message: 'Card created', data: card });
//   } catch (error) {
//     next(error);
//   }
// };

// // ============================================================
// // UPDATE CARD
// // PUT /api/v1/admin/tarot/cards/:id
// // ============================================================
// const updateCard = async (req, res, next) => {
//   try {
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid card ID' });
//     }

//     const card = await TarotCard.findById(req.params.id);
//     if (!card) return res.status(404).json({ success: false, message: 'Card not found' });

//     const allowedFields = [
//       'name', 'hindiName', 'type', 'suit', 'element',
//       'keywords', 'symbol', 'meaning', 'insightText', 'advice', 'affirmation',
//       'rulingPlanet', 'zodiacSign', 'element2',
//       'luckyColor', 'luckyNumber', 'luckyTime', 'cosmicEnergyScore',
//       'isActive', 'displayOrder',
//     ];

//     const changes = {};
//     for (const field of allowedFields) {
//       if (req.body[field] !== undefined) {
//         changes[field] = req.body[field];
//         card[field] = req.body[field];
//       }
//     }

//     if (Object.keys(changes).length === 0) {
//       return res.status(400).json({ success: false, message: 'No valid fields to update' });
//     }

//     card.updatedBy = req.admin._id;
//     await card.save();

//     if (req.audit) {
//       await req.audit('tarot.update_card', 'tarot_card', card._id, {
//         cardId: card.id,
//         cardName: card.name,
//         changedFields: Object.keys(changes),
//       });
//     }

//     res.json({ success: true, message: 'Card updated', data: card });
//   } catch (error) {
//     next(error);
//   }
// };

// // ============================================================
// // DELETE CARD (New)
// // DELETE /api/v1/admin/tarot/cards/:id
// // ============================================================
// const deleteCard = async (req, res, next) => {
//   try {
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid card ID' });
//     }

//     const card = await TarotCard.findByIdAndDelete(req.params.id);
//     if (!card) {
//       return res.status(404).json({ success: false, message: 'Card not found' });
//     }

//     if (req.audit) {
//       await req.audit('tarot.delete_card', 'tarot_card', card._id, { cardId: card.id, name: card.name });
//     }

//     res.json({ success: true, message: 'Card deleted permanently' });
//   } catch (error) {
//     next(error);
//   }
// };

// // ============================================================
// // TOGGLE ACTIVE
// // ============================================================
// const toggleCardActive = async (req, res, next) => {
//   try {
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid card ID' });
//     }
//     const card = await TarotCard.findById(req.params.id);
//     if (!card) return res.status(404).json({ success: false, message: 'Card not found' });

//     card.isActive = !card.isActive;
//     card.updatedBy = req.admin._id;
//     await card.save();

//     if (req.audit) {
//       await req.audit('tarot.toggle_card', 'tarot_card', card._id, { cardId: card.id, isActive: card.isActive });
//     }

//     res.json({ success: true, message: `Card ${card.isActive ? 'activated' : 'deactivated'}`, data: { _id: card._id, id: card.id, name: card.name, isActive: card.isActive } });
//   } catch (error) {
//     next(error);
//   }
// };

// // ============================================================
// // RESET TO DEFAULT
// // ============================================================
// const resetCardToDefault = async (req, res, next) => {
//   try {
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid card ID' });
//     }

//     const card = await TarotCard.findById(req.params.id);
//     if (!card) return res.status(404).json({ success: false, message: 'Card not found' });

//     const DEFAULT_DECK = require('../../utils/tarotSeedData');
//     const defaultCard = DEFAULT_DECK.find((c) => c.id === card.id);
//     if (!defaultCard) {
//       return res.status(404).json({ success: false, message: `No default for card id ${card.id}` });
//     }

//     Object.assign(card, defaultCard, {
//       isActive: true,
//       totalDraws: card.totalDraws,
//       totalPresented: card.totalPresented,
//       selectedCount: card.selectedCount,
//       updatedBy: req.admin._id,
//     });
//     await card.save();

//     if (req.audit) {
//       await req.audit('tarot.reset_card', 'tarot_card', card._id, { cardId: card.id, cardName: card.name });
//     }

//     res.json({ success: true, message: 'Card reset to default', data: card });
//   } catch (error) {
//     next(error);
//   }
// };

// // ============================================================
// // LIST DRAW HISTORY
// // ============================================================
// const listDraws = async (req, res, next) => {
//   try {
//     const { page = 1, limit = 20, userId, cardId, fromDate, toDate, search = '' } = req.query;

//     const pageNum = Math.max(1, parseInt(page, 10) || 1);
//     const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
//     const skip = (pageNum - 1) * limitNum;

//     const filter = {};
//     if (userId && mongoose.Types.ObjectId.isValid(userId)) filter.userId = userId;
//     if (cardId) filter['card.id'] = parseInt(cardId, 10);
//     if (fromDate || toDate) {
//       filter.date = {};
//       if (fromDate) filter.date.$gte = fromDate;
//       if (toDate) filter.date.$lte = toDate;
//     }
//     if (search && search.trim()) {
//       const regex = new RegExp(search.trim(), 'i');
//       filter.$or = [{ 'card.name': regex }, { date: regex }];
//     }

//     const [draws, total] = await Promise.all([
//       DailyTarotDraw.find(filter)
//         .sort({ date: -1, createdAt: -1 })
//         .skip(skip)
//         .limit(limitNum)
//         .populate('userId', 'name email astroId')
//         .lean(),
//       DailyTarotDraw.countDocuments(filter),
//     ]);

//     res.json({
//       success: true,
//       pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
//       count: draws.length,
//       data: draws,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // ============================================================
// // GET SINGLE DRAW
// // ============================================================
// const getDrawById = async (req, res, next) => {
//   try {
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid draw ID' });
//     }
//     const draw = await DailyTarotDraw.findById(req.params.id).populate('userId', 'name email astroId').lean();
//     if (!draw) return res.status(404).json({ success: false, message: 'Draw not found' });
//     res.json({ success: true, data: draw });
//   } catch (error) {
//     next(error);
//   }
// };

// // ============================================================
// // TAROT ANALYTICS DASHBOARD
// // ============================================================
// const getTarotAnalytics = async (req, res, next) => {
//   try {
//     const period = req.query.period || '30d';
//     const periodMap = { '1d': 1, '7d': 7, '30d': 30, '90d': 90, '180d': 180 };
//     const days = periodMap[period] || 30;
//     const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
//     const fromDateStr = fromDate.toISOString().split('T')[0];

//     const [
//       totalDraws, periodDraws, uniqueUsersTotal, uniqueUsersPeriod, todayDraws, totalCards, activeCards,
//     ] = await Promise.all([
//       DailyTarotDraw.countDocuments({}),
//       DailyTarotDraw.countDocuments({ date: { $gte: fromDateStr } }),
//       DailyTarotDraw.distinct('userId').then((a) => a.length),
//       DailyTarotDraw.distinct('userId', { date: { $gte: fromDateStr } }).then((a) => a.length),
//       DailyTarotDraw.countDocuments({ date: new Date().toISOString().split('T')[0] }),
//       TarotCard.countDocuments({}),
//       TarotCard.countDocuments({ isActive: true }),
//     ]);

//     const cardPopularity = await DailyTarotDraw.aggregate([
//       { $group: { _id: '$card.id', cardName: { $first: '$card.name' }, picks: { $sum: 1 } } },
//       { $sort: { picks: -1 } },
//       { $project: { cardId: '$_id', cardName: 1, picks: 1, _id: 0 } },
//     ]);

//     const elementDistribution = await DailyTarotDraw.aggregate([
//       { $group: { _id: '$card.element', count: { $sum: 1 } } },
//       { $project: { element: '$_id', count: 1, _id: 0 } },
//       { $sort: { count: -1 } },
//     ]);

//     const positionDistribution = await DailyTarotDraw.aggregate([
//       { $group: { _id: '$selectedPosition', count: { $sum: 1 } } },
//       { $project: { position: '$_id', count: 1, _id: 0 } },
//       { $sort: { position: 1 } },
//     ]);

//     const dailyTrend = await DailyTarotDraw.aggregate([
//       { $match: { date: { $gte: fromDateStr } } },
//       { $group: { _id: '$date', count: { $sum: 1 }, users: { $addToSet: '$userId' } } },
//       { $project: { date: '$_id', count: 1, uniqueUsers: { $size: '$users' }, _id: 0 } },
//       { $sort: { date: 1 } },
//     ]);

//     const topUsers = await DailyTarotDraw.aggregate([
//       { $group: { _id: '$userId', drawCount: { $sum: 1 } } },
//       { $sort: { drawCount: -1 } },
//       { $limit: 10 },
//       { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
//       { $project: { userId: '$_id', drawCount: 1, name: { $arrayElemAt: ['$user.name', 0] }, email: { $arrayElemAt: ['$user.email', 0] }, _id: 0 } },
//     ]);

//     res.json({
//       success: true,
//       period: { days, label: period },
//       data: {
//         totals: { totalDraws, periodDraws, todayDraws, uniqueUsersTotal, uniqueUsersPeriod, totalCards, activeCards },
//         cardPopularity,
//         elementDistribution,
//         positionDistribution,
//         dailyTrend,
//         topUsers,
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // ============================================================
// // BULK TOGGLE CARDS
// // ============================================================
// const bulkToggleCards = async (req, res, next) => {
//   try {
//     const { ids, isActive } = req.body;
//     if (!Array.isArray(ids) || ids.length === 0) {
//       return res.status(400).json({ success: false, message: 'ids array required' });
//     }
//     if (typeof isActive !== 'boolean') {
//       return res.status(400).json({ success: false, message: 'isActive (boolean) required' });
//     }

//     const validIds = ids.filter((id) => mongoose.Types.ObjectId.isValid(id));
//     if (validIds.length === 0) {
//       return res.status(400).json({ success: false, message: 'No valid IDs' });
//     }

//     const result = await TarotCard.updateMany({ _id: { $in: validIds } }, { $set: { isActive, updatedBy: req.admin._id } });

//     if (req.audit) {
//       await req.audit('tarot.bulk_toggle', 'tarot_card', null, { requested: ids.length, valid: validIds.length, modified: result.modifiedCount, isActive });
//     }

//     res.json({ success: true, message: `${result.modifiedCount} card(s) ${isActive ? 'activated' : 'deactivated'}`, data: { modified: result.modifiedCount, isActive } });
//   } catch (error) {
//     next(error);
//   }
// };

// module.exports = {
//   listCards,
//   getCardById,
//   createCard,
//   updateCard,
//   deleteCard,
//   toggleCardActive,
//   resetCardToDefault,
//   listDraws,
//   getDrawById,
//   getTarotAnalytics,
//   bulkToggleCards,
// };

// const mongoose = require('mongoose');
// const TarotCard = require('../../models/TarotCard.model');
// const DailyTarotDraw = require('../../models/DailyTarotDraw.model');
// const { clearDeckCache } = require('../../services/tarot.service');
// const { uploadBuffer, deleteImage } = require('../../services/cloudinary.service');
// const DEFAULT_DECK = require('../../utils/tarotSeedData');
// const TAROT_REVERSALS = require('../../utils/tarotReversals');
// const TAROT_CATEGORIES = require('../../utils/tarotCategories');

// // ════════════════════════════════════════════════════════════════════
// // CARDS — LIST
// // ════════════════════════════════════════════════════════════════════
// const listCards = async (req, res, next) => {
//   try {
//     const { isActive, search = '', element } = req.query;
//     const filter = {};
//     if (isActive !== undefined) filter.isActive = isActive === 'true';
//     if (element) filter.element = element;
//     if (search && search.trim()) {
//       const regex = new RegExp(search.trim(), 'i');
//       filter.$or = [{ name: regex }, { hindiName: regex }, { keywords: regex }];
//     }
//     const cards = await TarotCard.find(filter)
//       .sort({ displayOrder: 1, id: 1 })
//       .lean();
//     res.json({ success: true, count: cards.length, data: cards });
//   } catch (error) {
//     next(error);
//   }
// };

// // ════════════════════════════════════════════════════════════════════
// // CARDS — GET SINGLE
// // ════════════════════════════════════════════════════════════════════
// const getCardById = async (req, res, next) => {
//   try {
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid card ID' });
//     }
//     const card = await TarotCard.findById(req.params.id).lean();
//     if (!card) {
//       return res.status(404).json({ success: false, message: 'Card not found' });
//     }
//     res.json({ success: true, data: card });
//   } catch (error) {
//     next(error);
//   }
// };

// // ════════════════════════════════════════════════════════════════════
// // CARDS — CREATE
// // ════════════════════════════════════════════════════════════════════
// const createCard = async (req, res, next) => {
//   try {
//     const {
//       name, hindiName, type, suit, element, keywords, symbol,
//       meaning, insightText, advice, affirmation,
//       reversedMeaning, reversedInsightText, reversedAdvice, reversedAffirmation,
//       uprightCategories, reversedCategories,
//       rulingPlanet, zodiacSign, element2,
//       luckyColor, luckyNumber, luckyTime, cosmicEnergyScore,
//       displayOrder, imageUrl, backImageUrl,
//     } = req.body;

//     if (!name || !meaning || !insightText || !advice) {
//       return res.status(400).json({
//         success: false,
//         message: 'Missing required fields: name, meaning, insightText, advice',
//       });
//     }

//     const lastCard = await TarotCard.findOne().sort({ id: -1 });
//     const nextId = lastCard ? lastCard.id + 1 : 1;

//     const card = await TarotCard.create({
//       id: nextId,
//       name,
//       hindiName: hindiName || '',
//       type: type || 'Major Arcana',
//       suit: suit || 'Trumps',
//       element: element || 'Spirit',
//       keywords: keywords || [],
//       symbol: symbol || '',
//       meaning,
//       insightText,
//       advice,
//       affirmation: affirmation || '',
//       reversedMeaning: reversedMeaning || '',
//       reversedInsightText: reversedInsightText || '',
//       reversedAdvice: reversedAdvice || '',
//       reversedAffirmation: reversedAffirmation || '',
//       uprightCategories: uprightCategories || {},
//       reversedCategories: reversedCategories || {},
//       rulingPlanet: rulingPlanet || '',
//       zodiacSign: zodiacSign || '',
//       element2: element2 || '',
//       luckyColor: luckyColor || 'Golden',
//       luckyNumber: luckyNumber || 1,
//       luckyTime: luckyTime || 'Morning',
//       cosmicEnergyScore: cosmicEnergyScore || 90,
//       displayOrder: displayOrder || nextId,
//       imageUrl: imageUrl || '',
//       backImageUrl: backImageUrl || '',
//       isActive: true,
//       createdBy: req.admin._id,
//     });

//     clearDeckCache();

//     if (req.audit) {
//       await req.audit('tarot.create_card', 'tarot_card', card._id, {
//         cardId: card.id,
//         name: card.name,
//       });
//     }

//     res.status(201).json({ success: true, message: 'Card created', data: card });
//   } catch (error) {
//     next(error);
//   }
// };

// // ════════════════════════════════════════════════════════════════════
// // CARDS — UPDATE
// // ════════════════════════════════════════════════════════════════════
// const updateCard = async (req, res, next) => {
//   try {
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid card ID' });
//     }
//     const card = await TarotCard.findById(req.params.id);
//     if (!card) {
//       return res.status(404).json({ success: false, message: 'Card not found' });
//     }

//     const allowedFields = [
//       'name', 'hindiName', 'type', 'suit', 'element', 'keywords', 'symbol',
//       'meaning', 'insightText', 'advice', 'affirmation',
//       'reversedMeaning', 'reversedInsightText', 'reversedAdvice', 'reversedAffirmation',
//       'uprightCategories', 'reversedCategories',
//       'rulingPlanet', 'zodiacSign', 'element2',
//       'luckyColor', 'luckyNumber', 'luckyTime', 'cosmicEnergyScore',
//       'isActive', 'displayOrder', 'imageUrl', 'backImageUrl',
//     ];

//     const changes = {};
//     for (const field of allowedFields) {
//       if (req.body[field] !== undefined) {
//         changes[field] = req.body[field];
//         card[field] = req.body[field];
//       }
//     }

//     if (Object.keys(changes).length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: 'No valid fields to update',
//       });
//     }

//     card.updatedBy = req.admin._id;
//     await card.save();
//     clearDeckCache();

//     if (req.audit) {
//       await req.audit('tarot.update_card', 'tarot_card', card._id, {
//         cardId: card.id,
//         cardName: card.name,
//         changedFields: Object.keys(changes),
//       });
//     }

//     res.json({ success: true, message: 'Card updated', data: card });
//   } catch (error) {
//     next(error);
//   }
// };

// // ════════════════════════════════════════════════════════════════════
// // CARDS — DELETE
// // ════════════════════════════════════════════════════════════════════
// const deleteCard = async (req, res, next) => {
//   try {
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid card ID' });
//     }
//     const card = await TarotCard.findByIdAndDelete(req.params.id);
//     if (!card) {
//       return res.status(404).json({ success: false, message: 'Card not found' });
//     }

//     if (card.imageUrl) {
//       const pid = extractPublicId(card.imageUrl);
//       if (pid) await deleteImage(pid).catch(() => {});
//     }
//     if (card.backImageUrl) {
//       const pid = extractPublicId(card.backImageUrl);
//       if (pid) await deleteImage(pid).catch(() => {});
//     }

//     clearDeckCache();

//     if (req.audit) {
//       await req.audit('tarot.delete_card', 'tarot_card', card._id, {
//         cardId: card.id,
//         name: card.name,
//       });
//     }

//     res.json({ success: true, message: 'Card deleted permanently' });
//   } catch (error) {
//     next(error);
//   }
// };

// // ════════════════════════════════════════════════════════════════════
// // CARDS — TOGGLE ACTIVE
// // ════════════════════════════════════════════════════════════════════
// const toggleCardActive = async (req, res, next) => {
//   try {
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid card ID' });
//     }
//     const card = await TarotCard.findById(req.params.id);
//     if (!card) {
//       return res.status(404).json({ success: false, message: 'Card not found' });
//     }

//     card.isActive = !card.isActive;
//     card.updatedBy = req.admin._id;
//     await card.save();
//     clearDeckCache();

//     if (req.audit) {
//       await req.audit('tarot.toggle_card', 'tarot_card', card._id, {
//         cardId: card.id,
//         isActive: card.isActive,
//       });
//     }

//     res.json({
//       success: true,
//       message: `Card ${card.isActive ? 'activated' : 'deactivated'}`,
//       data: {
//         _id: card._id,
//         id: card.id,
//         name: card.name,
//         isActive: card.isActive,
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // ════════════════════════════════════════════════════════════════════
// // CARDS — RESET TO DEFAULT
// // ════════════════════════════════════════════════════════════════════
// const resetCardToDefault = async (req, res, next) => {
//   try {
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid card ID' });
//     }
//     const card = await TarotCard.findById(req.params.id);
//     if (!card) {
//       return res.status(404).json({ success: false, message: 'Card not found' });
//     }

//     const defaultCard = DEFAULT_DECK.find((c) => c.id === card.id);
//     if (!defaultCard) {
//       return res.status(404).json({
//         success: false,
//         message: `No default for card id ${card.id}`,
//       });
//     }

//     const reversal = TAROT_REVERSALS[card.id] || {};
//     const categories = TAROT_CATEGORIES[card.id] || {};

//     Object.assign(card, defaultCard, {
//       reversedMeaning: defaultCard.reversedMeaning || reversal.meaning || '',
//       reversedInsightText:
//         defaultCard.reversedInsightText || reversal.insightText || '',
//       reversedAdvice: defaultCard.reversedAdvice || reversal.advice || '',
//       reversedAffirmation:
//         defaultCard.reversedAffirmation || reversal.affirmation || '',
//       uprightCategories: defaultCard.uprightCategories || categories,
//       isActive: true,
//       updatedBy: req.admin._id,
//     });

//     await card.save();
//     clearDeckCache();

//     if (req.audit) {
//       await req.audit('tarot.reset_card', 'tarot_card', card._id, {
//         cardId: card.id,
//         cardName: card.name,
//       });
//     }

//     res.json({ success: true, message: 'Card reset to default', data: card });
//   } catch (error) {
//     next(error);
//   }
// };

// // ════════════════════════════════════════════════════════════════════
// // CARDS — BULK TOGGLE
// // ════════════════════════════════════════════════════════════════════
// const bulkToggleCards = async (req, res, next) => {
//   try {
//     const { ids, isActive } = req.body;
//     if (!Array.isArray(ids) || ids.length === 0) {
//       return res.status(400).json({ success: false, message: 'ids array required' });
//     }
//     if (typeof isActive !== 'boolean') {
//       return res.status(400).json({
//         success: false,
//         message: 'isActive (boolean) required',
//       });
//     }
//     const validIds = ids.filter((id) => mongoose.Types.ObjectId.isValid(id));
//     if (validIds.length === 0) {
//       return res.status(400).json({ success: false, message: 'No valid IDs' });
//     }
//     const result = await TarotCard.updateMany(
//       { _id: { $in: validIds } },
//       { $set: { isActive, updatedBy: req.admin._id } }
//     );
//     clearDeckCache();

//     if (req.audit) {
//       await req.audit('tarot.bulk_toggle', 'tarot_card', null, {
//         requested: ids.length,
//         valid: validIds.length,
//         modified: result.modifiedCount,
//         isActive,
//       });
//     }

//     res.json({
//       success: true,
//       message: `${result.modifiedCount} card(s) ${
//         isActive ? 'activated' : 'deactivated'
//       }`,
//       data: { modified: result.modifiedCount, isActive },
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // ════════════════════════════════════════════════════════════════════
// // IMAGES
// // ════════════════════════════════════════════════════════════════════
// const uploadCardImage = async (req, res, next) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({
//         success: false,
//         message: 'No image file provided. Use field name "image".',
//       });
//     }
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid card ID' });
//     }
//     const card = await TarotCard.findById(req.params.id);
//     if (!card) {
//       return res.status(404).json({ success: false, message: 'Card not found' });
//     }

//     if (card.imageUrl) {
//       const oldPid = extractPublicId(card.imageUrl);
//       if (oldPid) await deleteImage(oldPid).catch(() => {});
//     }

//     const result = await uploadBuffer(req.file.buffer, {
//       folder: 'yumantra/tarot/cards',
//       publicId: `card-${card.id}-${Date.now()}`,
//     });

//     card.imageUrl = result.url;
//     card.updatedBy = req.admin._id;
//     await card.save();
//     clearDeckCache();

//     if (req.audit) {
//       await req.audit('tarot.upload_card_image', 'tarot_card', card._id, {
//         cardId: card.id,
//         publicId: result.publicId,
//       });
//     }

//     res.json({
//       success: true,
//       message: 'Card image uploaded',
//       data: {
//         _id: card._id,
//         id: card.id,
//         name: card.name,
//         imageUrl: card.imageUrl,
//         publicId: result.publicId,
//         width: result.width,
//         height: result.height,
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// const uploadCardBackImage = async (req, res, next) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ success: false, message: 'No image file provided.' });
//     }
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid card ID' });
//     }
//     const card = await TarotCard.findById(req.params.id);
//     if (!card) {
//       return res.status(404).json({ success: false, message: 'Card not found' });
//     }

//     if (card.backImageUrl) {
//       const oldPid = extractPublicId(card.backImageUrl);
//       if (oldPid) await deleteImage(oldPid).catch(() => {});
//     }

//     const result = await uploadBuffer(req.file.buffer, {
//       folder: 'yumantra/tarot/back',
//       publicId: `back-${card.id}-${Date.now()}`,
//     });

//     card.backImageUrl = result.url;
//     card.updatedBy = req.admin._id;
//     await card.save();

//     if (req.audit) {
//       await req.audit('tarot.upload_card_back_image', 'tarot_card', card._id, {
//         cardId: card.id,
//         publicId: result.publicId,
//       });
//     }

//     res.json({
//       success: true,
//       message: 'Card back image uploaded',
//       data: {
//         _id: card._id,
//         id: card.id,
//         backImageUrl: card.backImageUrl,
//         publicId: result.publicId,
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// const removeCardImage = async (req, res, next) => {
//   try {
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid card ID' });
//     }
//     const card = await TarotCard.findById(req.params.id);
//     if (!card) {
//       return res.status(404).json({ success: false, message: 'Card not found' });
//     }

//     if (card.imageUrl) {
//       const pid = extractPublicId(card.imageUrl);
//       if (pid) await deleteImage(pid).catch(() => {});
//     }

//     card.imageUrl = '';
//     card.updatedBy = req.admin._id;
//     await card.save();
//     clearDeckCache();

//     if (req.audit) {
//       await req.audit('tarot.remove_card_image', 'tarot_card', card._id, {
//         cardId: card.id,
//       });
//     }

//     res.json({ success: true, message: 'Card image removed' });
//   } catch (error) {
//     next(error);
//   }
// };

// // ════════════════════════════════════════════════════════════════════
// // DRAWS — LIST
// // ════════════════════════════════════════════════════════════════════
// const listDraws = async (req, res, next) => {
//   try {
//     const {
//       page = 1,
//       limit = 20,
//       userId,
//       cardId,
//       fromDate,
//       toDate,
//       search = '',
//       category,
//       drawMode = 'triple',
//     } = req.query;

//     const pageNum = Math.max(1, parseInt(page, 10) || 1);
//     const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
//     const skip = (pageNum - 1) * limitNum;

//     const filter = {};
//     if (userId && mongoose.Types.ObjectId.isValid(userId)) filter.userId = userId;
//     if (category) filter.category = category;
//     if (drawMode) filter.drawMode = drawMode;
//     if (cardId) filter['cards.id'] = parseInt(cardId, 10);
//     if (fromDate || toDate) {
//       filter.date = {};
//       if (fromDate) filter.date.$gte = fromDate;
//       if (toDate) filter.date.$lte = toDate;
//     }
//     if (search && search.trim()) {
//       const regex = new RegExp(search.trim(), 'i');
//       filter.$or = [
//         { 'cards.name': regex },
//         { date: regex },
//       ];
//     }

//     const [draws, total] = await Promise.all([
//       DailyTarotDraw.find(filter)
//         .sort({ date: -1, createdAt: -1 })
//         .skip(skip)
//         .limit(limitNum)
//         .populate('userId', 'name email astroId')
//         .lean(),
//       DailyTarotDraw.countDocuments(filter),
//     ]);

//     res.json({
//       success: true,
//       pagination: {
//         page: pageNum,
//         limit: limitNum,
//         total,
//         totalPages: Math.ceil(total / limitNum),
//       },
//       count: draws.length,
//       data: draws,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // ════════════════════════════════════════════════════════════════════
// // DRAWS — GET SINGLE
// // ════════════════════════════════════════════════════════════════════
// const getDrawById = async (req, res, next) => {
//   try {
//     if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
//       return res.status(400).json({ success: false, message: 'Invalid draw ID' });
//     }
//     const draw = await DailyTarotDraw.findById(req.params.id)
//       .populate('userId', 'name email astroId')
//       .lean();
//     if (!draw) {
//       return res.status(404).json({ success: false, message: 'Draw not found' });
//     }
//     res.json({ success: true, data: draw });
//   } catch (error) {
//     next(error);
//   }
// };

// // ════════════════════════════════════════════════════════════════════
// // ANALYTICS
// // ════════════════════════════════════════════════════════════════════
// const getTarotAnalytics = async (req, res, next) => {
//   try {
//     const period = req.query.period || '30d';
//     const periodMap = { '1d': 1, '7d': 7, '30d': 30, '90d': 90, '180d': 180 };
//     const days = periodMap[period] || 30;
//     const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
//     const fromDateStr = fromDate.toISOString().split('T')[0];

//     // IST today
//     const todayParts = new Intl.DateTimeFormat('en-GB', {
//       timeZone: 'Asia/Kolkata',
//       year: 'numeric',
//       month: '2-digit',
//       day: '2-digit',
//     }).formatToParts(new Date());
//     const todayStr = `${todayParts.find((p) => p.type === 'year').value}-${
//       todayParts.find((p) => p.type === 'month').value
//     }-${todayParts.find((p) => p.type === 'day').value}`;

//     const [
//       totalDraws,
//       periodDraws,
//       uniqueUsersTotal,
//       uniqueUsersPeriod,
//       todayDraws,
//       totalCards,
//       activeCards,
//     ] = await Promise.all([
//       DailyTarotDraw.countDocuments({ drawMode: 'triple' }),
//       DailyTarotDraw.countDocuments({
//         drawMode: 'triple',
//         date: { $gte: fromDateStr },
//       }),
//       DailyTarotDraw.distinct('userId').then((a) => a.length),
//       DailyTarotDraw.distinct('userId', {
//         date: { $gte: fromDateStr },
//       }).then((a) => a.length),
//       DailyTarotDraw.countDocuments({ date: todayStr, drawMode: 'triple' }),
//       TarotCard.countDocuments({}),
//       TarotCard.countDocuments({ isActive: true }),
//     ]);

//     const cardPopularity = await DailyTarotDraw.aggregate([
//       { $match: { drawMode: 'triple' } },
//       { $unwind: '$cards' },
//       {
//         $group: {
//           _id: '$cards.id',
//           cardName: { $first: '$cards.name' },
//           picks: { $sum: 1 },
//         },
//       },
//       { $sort: { picks: -1 } },
//       { $limit: 22 },
//       { $project: { cardId: '$_id', cardName: 1, picks: 1, _id: 0 } },
//     ]);

//     const elementDistribution = await DailyTarotDraw.aggregate([
//       { $match: { drawMode: 'triple' } },
//       { $unwind: '$cards' },
//       { $group: { _id: '$cards.element', count: { $sum: 1 } } },
//       { $project: { element: '$_id', count: 1, _id: 0 } },
//       { $sort: { count: -1 } },
//     ]);

//     const orientationDistribution = await DailyTarotDraw.aggregate([
//       { $match: { drawMode: 'triple' } },
//       { $unwind: '$cards' },
//       { $group: { _id: '$cards.orientation', count: { $sum: 1 } } },
//       { $project: { orientation: '$_id', count: 1, _id: 0 } },
//     ]);

//     const categoryDistribution = await DailyTarotDraw.aggregate([
//       { $match: { drawMode: 'triple' } },
//       { $group: { _id: '$category', count: { $sum: 1 } } },
//       { $project: { category: '$_id', count: 1, _id: 0 } },
//       { $sort: { count: -1 } },
//     ]);

//     const dailyTrend = await DailyTarotDraw.aggregate([
//       { $match: { drawMode: 'triple', date: { $gte: fromDateStr } } },
//       {
//         $group: {
//           _id: '$date',
//           count: { $sum: 1 },
//           users: { $addToSet: '$userId' },
//         },
//       },
//       {
//         $project: {
//           date: '$_id',
//           count: 1,
//           uniqueUsers: { $size: '$users' },
//           _id: 0,
//         },
//       },
//       { $sort: { date: 1 } },
//     ]);

//     const topUsers = await DailyTarotDraw.aggregate([
//       { $match: { drawMode: 'triple' } },
//       { $group: { _id: '$userId', drawCount: { $sum: 1 } } },
//       { $sort: { drawCount: -1 } },
//       { $limit: 10 },
//       {
//         $lookup: {
//           from: 'users',
//           localField: '_id',
//           foreignField: '_id',
//           as: 'user',
//         },
//       },
//       {
//         $project: {
//           userId: '$_id',
//           drawCount: 1,
//           name: { $arrayElemAt: ['$user.name', 0] },
//           email: { $arrayElemAt: ['$user.email', 0] },
//           _id: 0,
//         },
//       },
//     ]);

//     res.json({
//       success: true,
//       period: { days, label: period },
//       data: {
//         totals: {
//           totalDraws,
//           periodDraws,
//           todayDraws,
//           uniqueUsersTotal,
//           uniqueUsersPeriod,
//           totalCards,
//           activeCards,
//         },
//         cardPopularity,
//         elementDistribution,
//         orientationDistribution,
//         categoryDistribution,
//         dailyTrend,
//         topUsers,
//         // ⚠️ REMOVED: journalStats
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // ════════════════════════════════════════════════════════════════════
// // HELPER
// // ════════════════════════════════════════════════════════════════════
// function extractPublicId(url) {
//   if (!url || !url.includes('cloudinary')) return null;
//   try {
//     const parts = url.split('/upload/');
//     if (parts.length !== 2) return null;
//     let rest = parts[1].replace(/^v\d+\//, '');
//     rest = rest.replace(/\.\w+$/, '');
//     return rest;
//   } catch {
//     return null;
//   }
// }

// module.exports = {
//   listCards,
//   getCardById,
//   createCard,
//   updateCard,
//   deleteCard,
//   toggleCardActive,
//   resetCardToDefault,
//   bulkToggleCards,
//   uploadCardImage,
//   uploadCardBackImage,
//   removeCardImage,
//   listDraws,
//   getDrawById,
//   getTarotAnalytics,
// };

const mongoose = require('mongoose');
const TarotCard = require('../../models/TarotCard.model');
const DailyTarotDraw = require('../../models/DailyTarotDraw.model');
const { clearDeckCache } = require('../../services/tarot.service');
const { uploadBuffer, deleteImage } = require('../../services/cloudinary.service');
const DEFAULT_DECK = require('../../utils/tarotSeedData');
const TAROT_REVERSALS = require('../../utils/tarotReversals');
const TAROT_CATEGORIES = require('../../utils/tarotCategories');

// ════════════════════════════════════════════════════════════════════
// CARDS — LIST
// ════════════════════════════════════════════════════════════════════
const listCards = async (req, res, next) => {
  try {
    const { isActive, search = '', element } = req.query;
    const filter = {};
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (element) filter.element = element;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { hindiName: regex }, { keywords: regex }];
    }
    const cards = await TarotCard.find(filter)
      .sort({ displayOrder: 1, id: 1 })
      .lean();
    res.json({ success: true, count: cards.length, data: cards });
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════════════
// CARDS — GET SINGLE
// ════════════════════════════════════════════════════════════════════
const getCardById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid card ID' });
    }
    const card = await TarotCard.findById(req.params.id).lean();
    if (!card) {
      return res.status(404).json({ success: false, message: 'Card not found' });
    }
    res.json({ success: true, data: card });
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════════════
// CARDS — CREATE
// ════════════════════════════════════════════════════════════════════
const createCard = async (req, res, next) => {
  try {
    const {
      name, hindiName, type, suit, element, keywords, symbol,
      meaning, insightText, advice, affirmation,
      reversedMeaning, reversedInsightText, reversedAdvice, reversedAffirmation,
      uprightCategories, reversedCategories,
      rulingPlanet, zodiacSign, element2,
      luckyColor, luckyNumber, luckyTime, cosmicEnergyScore,
      displayOrder, imageUrl, backImageUrl,
    } = req.body;

    if (!name || !meaning || !insightText || !advice) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, meaning, insightText, advice',
      });
    }

    const lastCard = await TarotCard.findOne().sort({ id: -1 });
    const nextId = lastCard ? lastCard.id + 1 : 1;

    const card = await TarotCard.create({
      id: nextId,
      name,
      hindiName: hindiName || '',
      type: type || 'Major Arcana',
      suit: suit || 'Trumps',
      element: element || 'Spirit',
      keywords: keywords || [],
      symbol: symbol || '',
      meaning,
      insightText,
      advice,
      affirmation: affirmation || '',
      reversedMeaning: reversedMeaning || '',
      reversedInsightText: reversedInsightText || '',
      reversedAdvice: reversedAdvice || '',
      reversedAffirmation: reversedAffirmation || '',
      uprightCategories: uprightCategories || {},
      reversedCategories: reversedCategories || {},
      rulingPlanet: rulingPlanet || '',
      zodiacSign: zodiacSign || '',
      element2: element2 || '',
      luckyColor: luckyColor || 'Golden',
      luckyNumber: luckyNumber || 1,
      luckyTime: luckyTime || 'Morning',
      cosmicEnergyScore: cosmicEnergyScore || 90,
      displayOrder: displayOrder || nextId,
      imageUrl: imageUrl || '',
      backImageUrl: backImageUrl || '',
      isActive: true,
      createdBy: req.admin._id,
    });

    clearDeckCache();

    if (req.audit) {
      await req.audit('tarot.create_card', 'tarot_card', card._id, {
        cardId: card.id,
        name: card.name,
      });
    }

    res.status(201).json({ success: true, message: 'Card created', data: card });
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════════════
// CARDS — UPDATE
// ════════════════════════════════════════════════════════════════════
const updateCard = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid card ID' });
    }
    const card = await TarotCard.findById(req.params.id);
    if (!card) {
      return res.status(404).json({ success: false, message: 'Card not found' });
    }

    const allowedFields = [
      'name', 'hindiName', 'type', 'suit', 'element', 'keywords', 'symbol',
      'meaning', 'insightText', 'advice', 'affirmation',
      'reversedMeaning', 'reversedInsightText', 'reversedAdvice', 'reversedAffirmation',
      'uprightCategories', 'reversedCategories',
      'rulingPlanet', 'zodiacSign', 'element2',
      'luckyColor', 'luckyNumber', 'luckyTime', 'cosmicEnergyScore',
      'isActive', 'displayOrder', 'imageUrl', 'backImageUrl',
    ];

    const changes = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        changes[field] = req.body[field];
        card[field] = req.body[field];
      }
    }

    if (Object.keys(changes).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update',
      });
    }

    card.updatedBy = req.admin._id;
    await card.save();
    clearDeckCache();

    if (req.audit) {
      await req.audit('tarot.update_card', 'tarot_card', card._id, {
        cardId: card.id,
        cardName: card.name,
        changedFields: Object.keys(changes),
      });
    }

    res.json({ success: true, message: 'Card updated', data: card });
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════════════
// CARDS — DELETE
// ════════════════════════════════════════════════════════════════════
const deleteCard = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid card ID' });
    }
    const card = await TarotCard.findByIdAndDelete(req.params.id);
    if (!card) {
      return res.status(404).json({ success: false, message: 'Card not found' });
    }

    if (card.imageUrl) {
      const pid = extractPublicId(card.imageUrl);
      if (pid) await deleteImage(pid).catch(() => {});
    }
    if (card.backImageUrl) {
      const pid = extractPublicId(card.backImageUrl);
      if (pid) await deleteImage(pid).catch(() => {});
    }

    clearDeckCache();

    if (req.audit) {
      await req.audit('tarot.delete_card', 'tarot_card', card._id, {
        cardId: card.id,
        name: card.name,
      });
    }

    res.json({ success: true, message: 'Card deleted permanently' });
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════════════
// CARDS — TOGGLE ACTIVE
// ════════════════════════════════════════════════════════════════════
const toggleCardActive = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid card ID' });
    }
    const card = await TarotCard.findById(req.params.id);
    if (!card) {
      return res.status(404).json({ success: false, message: 'Card not found' });
    }

    card.isActive = !card.isActive;
    card.updatedBy = req.admin._id;
    await card.save();
    clearDeckCache();

    if (req.audit) {
      await req.audit('tarot.toggle_card', 'tarot_card', card._id, {
        cardId: card.id,
        isActive: card.isActive,
      });
    }

    res.json({
      success: true,
      message: `Card ${card.isActive ? 'activated' : 'deactivated'}`,
      data: {
        _id: card._id,
        id: card.id,
        name: card.name,
        isActive: card.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════════════
// CARDS — RESET TO DEFAULT
// ════════════════════════════════════════════════════════════════════
const resetCardToDefault = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid card ID' });
    }
    const card = await TarotCard.findById(req.params.id);
    if (!card) {
      return res.status(404).json({ success: false, message: 'Card not found' });
    }

    const defaultCard = DEFAULT_DECK.find((c) => c.id === card.id);
    if (!defaultCard) {
      return res.status(404).json({
        success: false,
        message: `No default for card id ${card.id}`,
      });
    }

    const reversal = TAROT_REVERSALS[card.id] || {};
    const categories = TAROT_CATEGORIES[card.id] || {};

    Object.assign(card, defaultCard, {
      reversedMeaning: defaultCard.reversedMeaning || reversal.meaning || '',
      reversedInsightText:
        defaultCard.reversedInsightText || reversal.insightText || '',
      reversedAdvice: defaultCard.reversedAdvice || reversal.advice || '',
      reversedAffirmation:
        defaultCard.reversedAffirmation || reversal.affirmation || '',
      uprightCategories: defaultCard.uprightCategories || categories,
      isActive: true,
      updatedBy: req.admin._id,
    });

    await card.save();
    clearDeckCache();

    if (req.audit) {
      await req.audit('tarot.reset_card', 'tarot_card', card._id, {
        cardId: card.id,
        cardName: card.name,
      });
    }

    res.json({ success: true, message: 'Card reset to default', data: card });
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════════════
// CARDS — BULK TOGGLE
// ════════════════════════════════════════════════════════════════════
const bulkToggleCards = async (req, res, next) => {
  try {
    const { ids, isActive } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'ids array required' });
    }
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive (boolean) required',
      });
    }
    const validIds = ids.filter((id) => mongoose.Types.ObjectId.isValid(id));
    if (validIds.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid IDs' });
    }
    const result = await TarotCard.updateMany(
      { _id: { $in: validIds } },
      { $set: { isActive, updatedBy: req.admin._id } }
    );
    clearDeckCache();

    if (req.audit) {
      await req.audit('tarot.bulk_toggle', 'tarot_card', null, {
        requested: ids.length,
        valid: validIds.length,
        modified: result.modifiedCount,
        isActive,
      });
    }

    res.json({
      success: true,
      message: `${result.modifiedCount} card(s) ${
        isActive ? 'activated' : 'deactivated'
      }`,
      data: { modified: result.modifiedCount, isActive },
    });
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════════════
// IMAGES
// ════════════════════════════════════════════════════════════════════
const uploadCardImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided. Use field name "image".',
      });
    }
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid card ID' });
    }
    const card = await TarotCard.findById(req.params.id);
    if (!card) {
      return res.status(404).json({ success: false, message: 'Card not found' });
    }

    if (card.imageUrl) {
      const oldPid = extractPublicId(card.imageUrl);
      if (oldPid) await deleteImage(oldPid).catch(() => {});
    }

    const result = await uploadBuffer(req.file.buffer, {
      folder: 'yumantra/tarot/cards',
      publicId: `card-${card.id}-${Date.now()}`,
    });

    card.imageUrl = result.url;
    card.updatedBy = req.admin._id;
    await card.save();
    clearDeckCache();

    if (req.audit) {
      await req.audit('tarot.upload_card_image', 'tarot_card', card._id, {
        cardId: card.id,
        publicId: result.publicId,
      });
    }

    res.json({
      success: true,
      message: 'Card image uploaded',
      data: {
        _id: card._id,
        id: card.id,
        name: card.name,
        imageUrl: card.imageUrl,
        publicId: result.publicId,
        width: result.width,
        height: result.height,
      },
    });
  } catch (error) {
    next(error);
  }
};

const uploadCardBackImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided.' });
    }
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid card ID' });
    }
    const card = await TarotCard.findById(req.params.id);
    if (!card) {
      return res.status(404).json({ success: false, message: 'Card not found' });
    }

    if (card.backImageUrl) {
      const oldPid = extractPublicId(card.backImageUrl);
      if (oldPid) await deleteImage(oldPid).catch(() => {});
    }

    const result = await uploadBuffer(req.file.buffer, {
      folder: 'yumantra/tarot/back',
      publicId: `back-${card.id}-${Date.now()}`,
    });

    card.backImageUrl = result.url;
    card.updatedBy = req.admin._id;
    await card.save();

    if (req.audit) {
      await req.audit('tarot.upload_card_back_image', 'tarot_card', card._id, {
        cardId: card.id,
        publicId: result.publicId,
      });
    }

    res.json({
      success: true,
      message: 'Card back image uploaded',
      data: {
        _id: card._id,
        id: card.id,
        backImageUrl: card.backImageUrl,
        publicId: result.publicId,
      },
    });
  } catch (error) {
    next(error);
  }
};

const removeCardImage = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid card ID' });
    }
    const card = await TarotCard.findById(req.params.id);
    if (!card) {
      return res.status(404).json({ success: false, message: 'Card not found' });
    }

    if (card.imageUrl) {
      const pid = extractPublicId(card.imageUrl);
      if (pid) await deleteImage(pid).catch(() => {});
    }

    card.imageUrl = '';
    card.updatedBy = req.admin._id;
    await card.save();
    clearDeckCache();

    if (req.audit) {
      await req.audit('tarot.remove_card_image', 'tarot_card', card._id, {
        cardId: card.id,
      });
    }

    res.json({ success: true, message: 'Card image removed' });
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════════════
// DRAWS — LIST
// ════════════════════════════════════════════════════════════════════
const listDraws = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      userId,
      cardId,
      fromDate,
      toDate,
      search = '',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    // ✅ Only fully completed draws (3 cards present)
    // Partial-progress docs (revealedPositions < 3) are NOT shown.
    const filter = {
      drawMode: 'triple',
      'cards.2': { $exists: true },
    };
    if (userId && mongoose.Types.ObjectId.isValid(userId)) filter.userId = userId;
    if (cardId) filter['cards.id'] = parseInt(cardId, 10);
    if (fromDate || toDate) {
      filter.date = {};
      if (fromDate) filter.date.$gte = fromDate;
      if (toDate) filter.date.$lte = toDate;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ 'cards.name': regex }, { date: regex }];
    }

    const [draws, total] = await Promise.all([
      DailyTarotDraw.find(filter)
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate('userId', 'name email astroId')
        .lean(),
      DailyTarotDraw.countDocuments(filter),
    ]);

    res.json({
      success: true,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
      count: draws.length,
      data: draws.map((d) => ({
        _id: d._id,
        userId: d.userId,
        date: d.date,
        category: d.category || 'general',
        cards: d.cards || [],
        combinedReading: d.combinedReading || null,
        createdAt: d.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════════════
// DRAWS — GET SINGLE
// ════════════════════════════════════════════════════════════════════
const getDrawById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid draw ID' });
    }
    const draw = await DailyTarotDraw.findById(req.params.id)
      .populate('userId', 'name email astroId')
      .lean();
    if (!draw) {
      return res.status(404).json({ success: false, message: 'Draw not found' });
    }
    res.json({ success: true, data: draw });
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════════════
// ANALYTICS — NEW FLOW ONLY
// ════════════════════════════════════════════════════════════════════
const getTarotAnalytics = async (req, res, next) => {
  try {
    const period = req.query.period || '30d';
    const periodMap = { '1d': 1, '7d': 7, '30d': 30, '90d': 90, '180d': 180 };
    const days = periodMap[period] || 30;
    const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const fromDateStr = fromDate.toISOString().split('T')[0];

    // IST today
    const todayParts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const todayStr = `${todayParts.find((p) => p.type === 'year').value}-${
      todayParts.find((p) => p.type === 'month').value
    }-${todayParts.find((p) => p.type === 'day').value}`;

    // ✅ Only fully completed draws (3 cards) — excludes partial progress
    const tripleFilter = {
      drawMode: 'triple',
      'cards.2': { $exists: true },
    };

    const [
      totalDraws,
      periodDraws,
      uniqueUsersTotal,
      uniqueUsersPeriod,
      todayDraws,
      totalCards,
      activeCards,
    ] = await Promise.all([
      DailyTarotDraw.countDocuments(tripleFilter),
      DailyTarotDraw.countDocuments({
        ...tripleFilter,
        date: { $gte: fromDateStr },
      }),
      DailyTarotDraw.distinct('userId', tripleFilter).then((a) => a.length),
      DailyTarotDraw.distinct('userId', {
        ...tripleFilter,
        date: { $gte: fromDateStr },
      }).then((a) => a.length),
      DailyTarotDraw.countDocuments({ ...tripleFilter, date: todayStr }),
      TarotCard.countDocuments({}),
      TarotCard.countDocuments({ isActive: true }),
    ]);

    // ── Card popularity — unwind `cards` array ──────────────────
    const cardPopularity = await DailyTarotDraw.aggregate([
      { $match: tripleFilter },
      { $unwind: '$cards' },
      {
        $group: {
          _id: '$cards.id',
          cardName: { $first: '$cards.name' },
          cardNameHindi: { $first: '$cards.hindiName' },
          symbol: { $first: '$cards.symbol' },
          picks: { $sum: 1 },
        },
      },
      { $sort: { picks: -1 } },
      { $limit: 22 },
      {
        $project: {
          cardId: '$_id',
          cardName: 1,
          cardNameHindi: 1,
          symbol: 1,
          picks: 1,
          _id: 0,
        },
      },
    ]);

    // ── Element distribution ────────────────────────────────────
    const elementDistribution = await DailyTarotDraw.aggregate([
      { $match: tripleFilter },
      { $unwind: '$cards' },
      { $group: { _id: '$cards.element', count: { $sum: 1 } } },
      { $project: { element: '$_id', count: 1, _id: 0 } },
      { $sort: { count: -1 } },
    ]);

    // ── Orientation distribution (upright vs reversed) ──────────
    const orientationDistribution = await DailyTarotDraw.aggregate([
      { $match: tripleFilter },
      { $unwind: '$cards' },
      { $group: { _id: '$cards.orientation', count: { $sum: 1 } } },
      { $project: { orientation: '$_id', count: 1, _id: 0 } },
    ]);

    // ── Position distribution (0=Past, 1=Present, 2=Future) ────
    const positionDistribution = await DailyTarotDraw.aggregate([
      { $match: tripleFilter },
      { $unwind: '$cards' },
      { $group: { _id: '$cards.position', count: { $sum: 1 } } },
      { $project: { position: '$_id', count: 1, _id: 0 } },
      { $sort: { position: 1 } },
    ]);

    // ── Daily trend ─────────────────────────────────────────────
    const dailyTrend = await DailyTarotDraw.aggregate([
      {
        $match: {
          ...tripleFilter,
          date: { $gte: fromDateStr },
        },
      },
      {
        $group: {
          _id: '$date',
          count: { $sum: 1 },
          users: { $addToSet: '$userId' },
        },
      },
      {
        $project: {
          date: '$_id',
          count: 1,
          uniqueUsers: { $size: '$users' },
          _id: 0,
        },
      },
      { $sort: { date: 1 } },
    ]);

    // ── Top users ───────────────────────────────────────────────
    const topUsers = await DailyTarotDraw.aggregate([
      { $match: tripleFilter },
      { $group: { _id: '$userId', drawCount: { $sum: 1 } } },
      { $sort: { drawCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $project: {
          userId: '$_id',
          drawCount: 1,
          name: { $arrayElemAt: ['$user.name', 0] },
          email: { $arrayElemAt: ['$user.email', 0] },
          astroId: { $arrayElemAt: ['$user.astroId', 0] },
          _id: 0,
        },
      },
    ]);

    // ── Reversal rate (quality check for random orientation) ────
    const reversalRate = await DailyTarotDraw.aggregate([
      { $match: tripleFilter },
      { $unwind: '$cards' },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          reversed: {
            $sum: {
              $cond: [{ $eq: ['$cards.orientation', 'reversed'] }, 1, 0],
            },
          },
          upright: {
            $sum: {
              $cond: [{ $eq: ['$cards.orientation', 'upright'] }, 1, 0],
            },
          },
        },
      },
    ]);

    res.json({
      success: true,
      period: { days, label: period },
      data: {
        totals: {
          totalDraws,
          periodDraws,
          todayDraws,
          uniqueUsersTotal,
          uniqueUsersPeriod,
          totalCards,
          activeCards,
        },
        cardPopularity,
        elementDistribution,
        orientationDistribution,
        positionDistribution,
        dailyTrend,
        topUsers,
        reversalStats: reversalRate[0] || {
          total: 0,
          reversed: 0,
          upright: 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ════════════════════════════════════════════════════════════════════
// HELPER
// ════════════════════════════════════════════════════════════════════
function extractPublicId(url) {
  if (!url || !url.includes('cloudinary')) return null;
  try {
    const parts = url.split('/upload/');
    if (parts.length !== 2) return null;
    let rest = parts[1].replace(/^v\d+\//, '');
    rest = rest.replace(/\.\w+$/, '');
    return rest;
  } catch {
    return null;
  }
}

module.exports = {
  listCards,
  getCardById,
  createCard,
  updateCard,
  deleteCard,
  toggleCardActive,
  resetCardToDefault,
  bulkToggleCards,
  uploadCardImage,
  uploadCardBackImage,
  removeCardImage,
  listDraws,
  getDrawById,
  getTarotAnalytics,
};