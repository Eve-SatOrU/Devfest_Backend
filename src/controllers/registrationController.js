const { validationResult } = require('express-validator');
const RegistrationService = require('../services/RegistrationService');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const logger = require('../utils/logger');

exports.register = catchAsync(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn('Registration validation failed', {
      errors: errors.array(),
      ip: req.ip
    });
    throw new AppError('Validation failed', 400, errors.array());
  }

  const clientIp = req.ip;
  const registration = await RegistrationService.register(req.body, clientIp);

  res.status(201).json({
    success: true,
    message: 'Registration successful! Confirmation email has been sent.',
    data: { registration }
  });
});

exports.getAllRegistrations = catchAsync(async (req, res) => {
  const result = await RegistrationService.getAllRegistrations(req.query);

  res.status(200).json({
    success: true,
    data: result
  });
});
