require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
const { connectDatabase } = require('../src/config/database');
const logger = require('../src/utils/logger');

const ADMIN_EMAIL = 'seneabdoulaye124@gmail.com';
const ADMIN_PASSWORD = 'Passer123';

async function createAdmin() {
  try {
    await connectDatabase();

    // Vérifier si l'admin existe déjà
    const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });
    if (existingAdmin) {
      if (existingAdmin.role === 'admin') {
        logger.info('Admin user already exists');
        await mongoose.connection.close();
        return;
      } else {
        // Mettre à jour le rôle si l'utilisateur existe mais n'est pas admin
        existingAdmin.role = 'admin';
        await existingAdmin.save();
        logger.info('User updated to admin role');
        await mongoose.connection.close();
        return;
      }
    }

    // Créer l'admin
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    const admin = await User.create({
      email: ADMIN_EMAIL,
      passwordHash,
      role: 'admin',
      isActive: true,
    });

    logger.info({ email: admin.email }, 'Admin user created successfully');
    await mongoose.connection.close();
  } catch (error) {
    logger.error({ err: error }, 'Error creating admin user');
    await mongoose.connection.close();
    process.exit(1);
  }
}

// Exécuter le script
createAdmin();

