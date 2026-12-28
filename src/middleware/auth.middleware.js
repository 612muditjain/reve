// Stateless, Token-Free Middleware (No JWT, No MongoDB)
const protect = (req, res, next) => next();
const optionalProtect = (req, res, next) => next();
const requireCompletedProfile = (req, res, next) => next();
const attachUserIfPresent = (req, res, next) => next();

module.exports = {
  protect,
  optionalProtect,
  requireCompletedProfile,
  attachUserIfPresent,
};
