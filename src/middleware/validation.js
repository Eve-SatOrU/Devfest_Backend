const { body, query } = require('express-validator');

exports.validateRegistration = [
  body('fullName')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters')
    .matches(/^[a-zA-ZÀ-ÿ\s]+$/)
    .withMessage('Full name can only contain letters and spaces')
    .customSanitizer((value) => {
      return value.replace(/\s+/g, ' ').trim(); 
    }),
    
  body('email')
    .isEmail()
    .normalizeEmail({
      gmail_remove_dots: false,
      outlookdotcom_remove_subaddress: false
    })
    .isLength({ min: 5, max: 254 })
    .withMessage('Please provide a valid email address'),
    
  body('phone')
    .matches(/^[\+]?[\d\s\-()]{10,20}$/)
    .withMessage('Please provide a valid phone number (10-20 digits)')
    .customSanitizer((value) => {
      return value.replace(/\s+/g, '');
    }),
    
  body('majorStudy')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Major study must be between 2 and 100 characters')
    .escape(),
    
  body('academicYear')
    .isIn(['1st year', '2nd year', '3rd year', '4th year', '5th year', 'graduate student', 'professional'])
    .withMessage('Please select a valid academic year'),
    
  body('subjectInterests')
    .custom((value) => {
      let interests;
      
      if (typeof value === 'string') {
        try {
          interests = JSON.parse(value);
        } catch (e) {
          throw new Error('Subject interests must be valid JSON array');
        }
      } else if (Array.isArray(value)) {
        interests = value;
      } else {
        throw new Error('Subject interests must be an array');
      }
      
      if (!Array.isArray(interests) || interests.length === 0) {
        throw new Error('At least one subject interest must be selected');
      }
      
      if (interests.length > 5) {
        throw new Error('Maximum 5 subject interests allowed');
      }
      
      const validInterests = [
        'cloud computing', 'ai', 'web dev', 'mobile dev', 'data science',
        'cs', 'devops', 'blockchain', 'iot', 'game dev', 'ui ux', 'other'
      ];
      
      const invalidInterests = interests.filter(interest => 
        !validInterests.includes(interest.toLowerCase())
      );
      
      if (invalidInterests.length > 0) {
        throw new Error(`Invalid subject interests: ${invalidInterests.join(', ')}`);
      }
      
      return true;
    })
];

exports.validateQuery = [
  query('page')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Page must be a positive integer (max 1000)'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('search')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Search term too long')
    .escape(),
  query('academicYear')
    .optional()
    .isIn(['1st year', '2nd year', '3rd year', '4th year', '5th year', 'graduate student', 'professional'])
    .withMessage('Invalid academic year filter'),
  query('status')
    .optional()
    .isIn(['pending', 'confirmed', 'cancelled'])
    .withMessage('Invalid status filter')
];
