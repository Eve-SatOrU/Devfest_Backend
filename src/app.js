const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const xss = require('xss-clean');
const hpp = require('hpp');

const rateLimiter = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');
const routes = require('./routes');

const app = express();

app.set('trust proxy', 1);

app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      objectSrc: ["'none'"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ 
  limit: '1mb',
  strict: true
}));
app.use(express.urlencoded({ 
  extended: false, 
  limit: '1mb' 
}));

app.use(xss());
app.use(hpp());
app.use(compression());

app.use(rateLimiter);

// Request logging with IP sanitization
app.use((req, res, next) => {
  const clientIp = req.ip.replace(/^.*:/, ''); // Remove IPv6 prefix if present
  logger.info(`${req.method} ${req.path}`, {
    ip: clientIp,
    userAgent: req.get('User-Agent')?.substring(0, 200) // Limit user agent logging
  });
  next();
});

app.get('/health', async (req, res) => {
  try {
    const db = require('./models');
    await db.sequelize.authenticate();
    res.status(200).json({ 
      status: 'OK', 
      timestamp: new Date().toISOString(),
      database: 'connected'
    });
  } catch (error) {
    logger.error('Health check failed:', error);
    res.status(503).json({ 
      status: 'ERROR', 
      timestamp: new Date().toISOString(),
      database: 'disconnected'
    });
  }
});

app.use('/api', routes);

app.all('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

app.use(errorHandler);

module.exports = app;

