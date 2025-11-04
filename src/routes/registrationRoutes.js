const express = require('express');
const registrationController = require('../controllers/registrationController');
const { validateRegistration, validateQuery } = require('../middleware/validation');
const { registrationLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.post('/register', 
  registrationLimiter,
  validateRegistration, 
  registrationController.register
);


router.get('/registrations', 
  validateQuery,
  registrationController.getAllRegistrations
);

module.exports = router;
