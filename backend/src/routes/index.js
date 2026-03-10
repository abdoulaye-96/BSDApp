const express = require('express');
const authRoutes = require('./authRoutes');
const resourceRoutes = require('./resourceRoutes');
const trainingRoutes = require('./trainingRoutes');
const jobRoutes = require('./jobRoutes');
const adminRoutes = require('./adminRoutes');

const router = express.Router();

// Health check and root endpoint
router.get('/', (req, res) => {
  res.json({
    message: 'BSD App API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      auth: '/api/v1/auth',
      resources: '/api/v1/resources',
      trainings: '/api/v1/trainings',
      jobs: '/api/v1/jobs',
    },
  });
});

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/resources', resourceRoutes);
router.use('/trainings', trainingRoutes);
router.use('/jobs', jobRoutes);
router.use('/admin', adminRoutes);

module.exports = router;

