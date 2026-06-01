const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    error = { message: `Resource not found with id ${err.value}`, statusCode: 404 };
  }
  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    error = { message: `${field} already exists`, statusCode: 400 };
  }
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(e => e.message).join(', ');
    error = { message, statusCode: 400 };
  }

  const statusCode = error.statusCode || 500;
  console.error(`❌ ${req.method} ${req.originalUrl} → ${statusCode}: ${error.message}`);
  res.status(statusCode).json({ success: false, message: error.message || 'Server Error' });
};

module.exports = errorHandler;
