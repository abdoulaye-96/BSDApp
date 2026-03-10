const mongoose = require('mongoose');
const logger = require('../utils/logger');

let isConnected = false;

async function connectDatabase() {
  if (isConnected) return;

  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bsdapp';

  mongoose.set('strictQuery', true);

  await mongoose.connect(mongoUri, {
    dbName: process.env.MONGO_DB || 'bsdapp',
  });

  isConnected = true;
  logger.info('MongoDB connected');
}

module.exports = { connectDatabase };

