const HTTP_STATUS = require('../utils/httpStatus');
const asyncHandler = require('../utils/asyncHandler');
const { getStatistics } = require('../services/adminService');
const logger = require('../utils/logger');

const getStats = asyncHandler(async (req, res) => {
  logger.info({ user: req.user }, 'Admin stats requested');
  try {
    const stats = await getStatistics();
    logger.info('Stats calculated successfully');
    res.json(stats);
  } catch (error) {
    logger.error({ err: error }, 'Error calculating stats');
    throw error;
  }
});

module.exports = { getStats };

