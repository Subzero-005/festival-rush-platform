const { Sequelize } = require('sequelize');
const logger = require('../utils/logger');

const sequelize = new Sequelize(
  process.env.MYSQL_DATABASE || 'festival_rush',
  process.env.MYSQL_USER || 'festival_user',
  process.env.MYSQL_PASSWORD || 'festival_pass',
  {
    host: process.env.MYSQL_HOST || 'localhost',
    port: parseInt(process.env.MYSQL_PORT) || 3306,
    dialect: 'mysql',
    logging: (msg) => logger.debug(msg),
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      timestamps: true,
      underscored: false,
    },
  }
);

const connectMySQL = async () => {
  try {
    await sequelize.authenticate();
    logger.info('MySQL connection established successfully.');
    // Sync models (use migrate in production)
    await sequelize.sync({ alter: process.env.NODE_ENV !== 'production' });
    logger.info('MySQL models synchronized.');
  } catch (error) {
    logger.error('Unable to connect to MySQL:', error.message);
    // Graceful degradation in development
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

module.exports = { sequelize, connectMySQL };
