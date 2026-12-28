const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  let message = err.message || 'Internal Server Error';

  // Mongoose Validation Error (Missing or Invalid Schema Fields)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const missingFields = Object.keys(err.errors);
    message = `Validation Error: Missing or invalid field(s): ${missingFields.join(', ')}.`;
  }

  // Mongoose Duplicate Key Error (e.g. Duplicate Email)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate Entry: An account with this ${field} already exists.`;
  }

  // Mongoose Cast Error (Invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid format for field: ${err.path}`;
  }

  // JSON Web Token Error
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token. Please log in again.';
  }

  // Token Expired Error
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please log in again.';
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  });
};

module.exports = { errorHandler };
