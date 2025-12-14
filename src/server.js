/**
 * Server Entry Point
 * Start the Express server
 */

const app = require('./app');
const { PORT, NODE_ENV, APP_NAME } = require('./config/constants');
const logger = require('./utils/logger');

app.listen(PORT, () => {
  logger.success(`${APP_NAME} server is running`);
  logger.info(`Environment: ${NODE_ENV}`);
  logger.info(`Port: ${PORT}`);
  logger.info(`URL: http://localhost:${PORT}`);
});
