const express = require('express');
const registrationRoutes = require('./registrationRoutes');

const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Devefest Registration API',
    version: '1.0.0',
    endpoints: {
      register: 'POST /api/register'
    }
  });
});

router.use('/', registrationRoutes);

module.exports = router;
