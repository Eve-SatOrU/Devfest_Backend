'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('registrations', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      
      fullName: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      email: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      phone: {
        type: Sequelize.STRING(20),
        allowNull: false
      },
      
      majorStudy: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      academicYear: {
        type: Sequelize.ENUM(
          '1st year', 
          '2nd year', 
          '3rd year', 
          '4th year', 
          '5th year', 
          'graduate student', 
          'professional'
        ),
        allowNull: false
      },
      
      subjectInterests: {
        type: Sequelize.JSON,
        allowNull: false,
        defaultValue: []
      },
      
      status: {
        type: Sequelize.ENUM('pending', 'confirmed', 'cancelled'),
        defaultValue: 'pending'
      },
      registrationHash: {
        type: Sequelize.STRING,
        allowNull: true,
        unique: true
      },
      submissionIp: {
        type: Sequelize.INET,
        allowNull: true
      },
      
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });

    await queryInterface.addIndex('registrations', ['email']);
    await queryInterface.addIndex('registrations', ['status']);
    await queryInterface.addIndex('registrations', ['academicYear']);
    await queryInterface.addIndex('registrations', ['createdAt']);
    await queryInterface.addIndex('registrations', ['registrationHash']);
    await queryInterface.addIndex('registrations', ['deletedAt']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('registrations');
  }
};
