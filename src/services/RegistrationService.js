const db = require('../models');
const AppError = require('../utils/AppError');
const emailService = require('./EmailService');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

const { Registration } = db;

class RegistrationService {
  
  static async register(registrationData, clientIp = null) {
    const transaction = await db.sequelize.transaction();
    
    try {
      // Check for duplicate email
      const existingRegistration = await Registration.findOne({
        where: { email: registrationData.email },
        transaction
      });
      
      if (existingRegistration) {
        throw new AppError('Email already registered for this event', 400);
      }

      // Add IP address for security tracking
      if (clientIp) {
        registrationData.submissionIp = clientIp;
      }

      if (registrationData.subjectInterests && typeof registrationData.subjectInterests === 'string') {
        try {
          registrationData.subjectInterests = JSON.parse(registrationData.subjectInterests);
        } catch (e) {
          throw new AppError('Invalid subject interests format', 400);
        }
      }

      // Create registration
      const registration = await Registration.create(registrationData, { transaction });
      
      await transaction.commit();

      logger.info('Registration created successfully', {
        registrationId: registration.id,
        email: registration.email,
        academicYear: registration.academicYear
      });

      // Send confirmation email
      emailService.sendConfirmationEmail(registration).catch(err => {
        logger.error('Failed to send confirmation email:', err);
      });

      return registration.getPublicData();
      
    } catch (error) {
      await transaction.rollback();
      logger.error('Registration failed:', error);
      throw error;
    }
  }


  static async getAllRegistrations(query = {}) {
    const {
      page = 1,
      limit = 50,
      search,
      academicYear,
      status = 'pending'
    } = query;

    const offset = (page - 1) * limit;
    const where = {};

    // Search functionality
    if (search) {
      where[Op.or] = [
        { fullName: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { majorStudy: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // Filters
    if (status) where.status = status;
    if (academicYear) where.academicYear = academicYear;

    try {
      const { count, rows: registrations } = await Registration.findAndCountAll({
        where,
        order: [['createdAt', 'DESC']],
        limit: Math.min(parseInt(limit), 100), // Cap at 100
        offset: parseInt(offset),
        attributes: { exclude: ['submissionIp', 'registrationHash'] } // Hide sensitive data
      });

      return {
        registrations: registrations.map(reg => reg.getPublicData()),
        totalPages: Math.ceil(count / limit),
        currentPage: parseInt(page),
        total: count,
        hasNext: page * limit < count,
        hasPrev: page > 1
      };
      
    } catch (error) {
      logger.error('Failed to get registrations:', error);
      throw new AppError('Failed to retrieve registrations', 500);
    }
  }
}

module.exports = RegistrationService;
