'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up(queryInterface, Sequelize) {
    const events = [
      {
        id: uuidv4(),
        title: 'Tech Conference 2024',
        description: 'Join us for the biggest tech conference of the year featuring industry leaders, innovative workshops, and networking opportunities.',
        eventDate: new Date('2024-12-15T09:00:00Z'),
        location: 'San Francisco Convention Center',
        maxCapacity: 500,
        currentRegistrations: 0,
        price: 299.99,
        isActive: true,
        registrationDeadline: new Date('2024-12-10T23:59:59Z'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        title: 'Web Development Workshop',
        description: 'Hands-on workshop covering modern web development technologies including React, Node.js, and cloud deployment.',
        eventDate: new Date('2024-11-20T10:00:00Z'),
        location: 'Online Event',
        maxCapacity: 100,
        currentRegistrations: 0,
        price: 79.99,
        isActive: true,
        registrationDeadline: new Date('2024-11-18T23:59:59Z'),
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        title: 'Startup Networking Meetup',
        description: 'Connect with fellow entrepreneurs, investors, and industry professionals in this exclusive networking event.',
        eventDate: new Date('2024-11-30T18:00:00Z'),
        location: 'New York Startup Hub',
        maxCapacity: 150,
        currentRegistrations: 0,
        price: 0.00,
        isActive: true,
        registrationDeadline: new Date('2024-11-28T23:59:59Z'),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    await queryInterface.bulkInsert('events', events);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('events', null, {});
  }
};
