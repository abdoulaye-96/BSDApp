const cron = require('node-cron');
const { syncAllProviders } = require('../services/externalSyncService');
const logger = require('../utils/logger');

cron.schedule('0 * * * *', async () => {
  logger.info('Starting hourly external sync job');
  await syncAllProviders();
});

module.exports = {};

