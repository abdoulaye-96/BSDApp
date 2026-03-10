const express = require('express');
const { celebrate, Joi, Segments } = require('celebrate');
const jobController = require('../controllers/jobController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Routes accessibles à tous
router.get('/', jobController.getJobOffers);
router.get('/:id', jobController.getJob);

// Route de candidature (authentifiés)
router.post(
  '/:jobId/apply',
  authenticate,
  celebrate({
    [Segments.PARAMS]: Joi.object({ jobId: Joi.string().required() }),
    [Segments.BODY]: Joi.object({
      cvUrl: Joi.string().uri().required(),
      coverLetter: Joi.string().allow(''),
    }),
  }),
  jobController.postJobApplication
);

// Routes CRUD : réservées aux admins uniquement
router.post(
  '/',
  authenticate,
  authorize('admin'),
  celebrate({
    [Segments.BODY]: Joi.object({
      title: Joi.string().required(),
      company: Joi.string().required(),
      location: Joi.string().allow(''),
      description: Joi.string().allow(''),
      contractType: Joi.string().valid('full-time', 'part-time', 'contract', 'internship'),
      salaryRange: Joi.object({
        min: Joi.number().allow(null),
        max: Joi.number().allow(null),
        currency: Joi.string().default('USD'),
      }).allow(null),
      requirements: Joi.array().items(Joi.string()),
      tags: Joi.array().items(Joi.string()),
      isActive: Joi.boolean().default(true),
    }),
  }),
  jobController.postJob
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  celebrate({
    [Segments.PARAMS]: Joi.object({ id: Joi.string().required() }),
    [Segments.BODY]: Joi.object({
      title: Joi.string(),
      company: Joi.string(),
      location: Joi.string().allow(''),
      description: Joi.string().allow(''),
      contractType: Joi.string().valid('full-time', 'part-time', 'contract', 'internship'),
      salaryRange: Joi.object({
        min: Joi.number().allow(null),
        max: Joi.number().allow(null),
        currency: Joi.string(),
      }).allow(null),
      requirements: Joi.array().items(Joi.string()),
      tags: Joi.array().items(Joi.string()),
      isActive: Joi.boolean(),
    }).min(1),
  }),
  jobController.putJob
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  celebrate({
    [Segments.PARAMS]: Joi.object({ id: Joi.string().required() }),
  }),
  jobController.deleteJob
);

module.exports = router;

