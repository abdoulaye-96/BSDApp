const express = require('express');
const { celebrate, Joi, Segments } = require('celebrate');
const trainingController = require('../controllers/trainingController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Routes accessibles à tous
router.get('/', trainingController.getTrainings);
router.get('/:id', trainingController.getTraining);

// Route d'inscription (authentifiés)
router.post(
  '/:trainingId/enroll',
  authenticate,
  celebrate({
    [Segments.PARAMS]: Joi.object({
      trainingId: Joi.string().required(),
    }),
  }),
  trainingController.postEnrollment
);

// Routes CRUD : réservées aux admins uniquement
router.post(
  '/',
  authenticate,
  authorize('admin'),
  celebrate({
    [Segments.BODY]: Joi.object({
      title: Joi.string().required(),
      description: Joi.string().allow(''),
      category: Joi.string().allow(''),
      level: Joi.string().valid('beginner', 'intermediate', 'advanced'),
      tags: Joi.array().items(Joi.string()),
      capacity: Joi.number().integer().min(1),
      isPublished: Joi.boolean(),
      sessions: Joi.array().items(
        Joi.object({
          title: Joi.string(),
          startDate: Joi.date(),
          endDate: Joi.date(),
          location: Joi.string().allow(''),
        })
      ),
      instructors: Joi.array().items(Joi.string()),
    }),
  }),
  trainingController.postTraining
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  celebrate({
    [Segments.PARAMS]: Joi.object({
      id: Joi.string().required(),
    }),
    [Segments.BODY]: Joi.object({
      title: Joi.string(),
      description: Joi.string().allow(''),
      category: Joi.string().allow(''),
      level: Joi.string().valid('beginner', 'intermediate', 'advanced'),
      tags: Joi.array().items(Joi.string()),
      capacity: Joi.number().integer().min(1),
      isPublished: Joi.boolean(),
      sessions: Joi.array().items(
        Joi.object({
          title: Joi.string(),
          startDate: Joi.date(),
          endDate: Joi.date(),
          location: Joi.string().allow(''),
        })
      ),
      instructors: Joi.array().items(Joi.string()),
    }),
  }),
  trainingController.putTraining
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  celebrate({
    [Segments.PARAMS]: Joi.object({
      id: Joi.string().required(),
    }),
  }),
  trainingController.deleteTraining
);

module.exports = router;

