require('dotenv').config();
const app = require('./app');
const db = require('./models');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await db.sequelize.authenticate();
    logger.info('Database connection established successfully.');

    if (process.env.NODE_ENV !== 'production') {
      await db.sequelize.sync({ alter: true });
      logger.info('Database synchronized successfully.');
    }

    const server = app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Health check: http://localhost:${PORT}/health`);
    });

    const shutdown = async (signal) => {
      logger.info(`${signal} received`);
      server.close(async () => {
        try {
          await db.sequelize.close();
          logger.info('Database connection closed');
          process.exit(0);
        } catch (error) {
          logger.error('Error during shutdown:', error);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    
    process.on('unhandledRejection', (err) => {
      logger.error('Unhandled Rejection:', err);
      shutdown('unhandledRejection');
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

