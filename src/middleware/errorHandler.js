const logger = require('../utils/logger');
const AppError = require('../utils/AppError');

const handleSequelizeValidationError = (err) => {
  const errors = err.errors.map(error => ({
    field: error.path,
    message: error.message
  }));
  return new AppError('Validation failed', 400, errors);
};

const handleSequelizeUniqueConstraintError = (err) => {
  const field = err.errors[0].path;
  let message = 'Duplicate entry detected.';
  
  if (field === 'email') {
    message = 'Email already registered for this event.';
  }
  
  return new AppError(message, 400);
};

const handleSequelizeDatabaseError = (err) => {
  logger.error('Database error:', err);
  return new AppError('Database operation failed', 500);
};

const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    success: false,
    error: err,
    message: err.message,
    stack: err.stack,
    details: err.details
  });
};

const sendErrorProd = (err, res) => {
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      details: err.details
    });
  } else {
    logger.error('ERROR 💥', err);
    res.status(500).json({
      success: false,
      message: 'Something went wrong! Please try again later.'
    });
  }
};

module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res);
  } else {
    let error = { ...err };
    error.message = err.message;

    if (err.name === 'SequelizeValidationError') {
      error = handleSequelizeValidationError(error);
    } else if (err.name === 'SequelizeUniqueConstraintError') {
      error = handleSequelizeUniqueConstraintError(error);
    } else if (err.name === 'SequelizeDatabaseError') {
      error = handleSequelizeDatabaseError(error);
    }

    sendErrorProd(error, res);
  }
};
