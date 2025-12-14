/**
 * Logger Utility
 * Simple logging utility for the application
 */

const getTimestamp = () => {
  return new Date().toISOString();
};

const log = (message, type = 'INFO') => {
  console.log(`[${getTimestamp()}] [${type}] ${message}`);
};

const info = (message) => log(message, 'INFO');
const error = (message) => log(message, 'ERROR');
const warning = (message) => log(message, 'WARNING');
const success = (message) => log(message, 'SUCCESS');

module.exports = {
  log,
  info,
  error,
  warning,
  success,
  getTimestamp,
};
