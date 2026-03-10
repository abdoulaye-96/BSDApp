require('dotenv').config();
const http = require('http');
const app = require('./app');
const { connectDatabase } = require('./config/database');
const logger = require('./utils/logger');

require('./jobs/externalSyncJob');

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  try {
    await connectDatabase();
    
    // Créer l'admin par défaut si nécessaire
    try {
      const User = require('./models/User');
      const bcrypt = require('bcryptjs');
      const ADMIN_EMAIL = 'seneabdoulaye124@gmail.com';
      const ADMIN_PASSWORD = 'Passer123';
      
      const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });
      if (!existingAdmin) {
        const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
        await User.create({
          email: ADMIN_EMAIL,
          passwordHash,
          role: 'admin',
          isActive: true,
        });
        logger.info({ email: ADMIN_EMAIL }, 'Default admin user created');
      } else if (existingAdmin.role !== 'admin') {
        existingAdmin.role = 'admin';
        await existingAdmin.save();
        logger.info({ email: ADMIN_EMAIL }, 'User updated to admin role');
      }
    } catch (error) {
      logger.warn({ err: error }, 'Could not create default admin (non-fatal)');
    }
    
    const server = http.createServer(app);

    server.listen(PORT, () => {
      logger.info({ port: PORT }, 'API server listening');
    });

    process.on('SIGTERM', () => shutdown(server, 'SIGTERM'));
    process.on('SIGINT', () => shutdown(server, 'SIGINT'));
  } catch (error) {
    logger.error({ err: error }, 'Fatal error during bootstrap');
    process.exit(1);
  }
}

function shutdown(server, signal) {
  logger.info({ signal }, 'Graceful shutdown initiated');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
}

bootstrap();
