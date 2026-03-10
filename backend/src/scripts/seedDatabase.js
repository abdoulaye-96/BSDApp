require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Resource = require('../models/Resource');
const Training = require('../models/Training');
const JobOffer = require('../models/JobOffer');
const { connectDatabase } = require('../config/database');
const logger = require('../utils/logger');

async function seed() {
  await connectDatabase();

  if (process.env.SEED_ALLOW_CLEAR === 'true') {
    await Promise.all([User.deleteMany({}), Resource.deleteMany({}), Training.deleteMany({}), JobOffer.deleteMany({})]);
    logger.info('Collections cleared');
  }

  const passwordHash = await bcrypt.hash('Password123!', 10);
  const mainUser = await User.create({
    email: 'learner@example.com',
    passwordHash,
    profile: { fullName: 'Learner Demo' },
  });

  await Resource.create({
    title: 'Guide React Moderne',
    description: 'Bonnes pratiques pour construire des SPA scalables',
    type: 'article',
    createdBy: mainUser.id,
    tags: ['react', 'architecture'],
    url: 'https://example.com/react-guide',
  });

  const training = await Training.create({
    title: 'Bootcamp Node.js',
    description: 'Développement API REST avec Express',
    category: 'backend',
    level: 'intermediate',
    instructors: [mainUser.id],
    sessions: [{ title: 'Live 1', startDate: new Date(), endDate: new Date() }],
    tags: ['node', 'express'],
  });

  await JobOffer.create({
    title: 'Développeur Fullstack',
    company: 'TechCorp',
    location: 'Remote',
    description: 'Travail sur des produits éducatifs',
    tags: ['react', 'node'],
    postedBy: mainUser.id,
  });

  logger.info({ user: mainUser.email, training: training.title }, 'Seed complete');
  await mongoose.connection.close();
}

seed().catch((error) => {
  logger.error({ err: error }, 'Seed failed');
  process.exit(1);
});

