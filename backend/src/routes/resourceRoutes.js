const express = require('express');
const { celebrate, Joi, Segments } = require('celebrate');
const resourceController = require('../controllers/resourceController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Route GET : accessible à tous (learners et admins)
router.get('/', resourceController.getResources);
router.get('/:id', resourceController.getResource);

// Routes CRUD : réservées aux admins uniquement
router.post(
  '/',
  authenticate,
  authorize('admin'),
  celebrate({
    [Segments.BODY]: Joi.object({
      title: Joi.string().required(),
      description: Joi.string().allow(''),
      type: Joi.string().valid('article', 'video', 'course', 'podcast', 'book', 'pdf'),
      tags: Joi.array().items(Joi.string()),
      url: Joi.string().uri().required(),
      imageUrl: Joi.string().uri().allow(''),
      authors: Joi.array().items(Joi.string()),
      publisher: Joi.string().allow(''),
      publishedDate: Joi.string().allow(''),
      isbn: Joi.string().allow(''),
    }),
  }),
  resourceController.postResource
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
      type: Joi.string().valid('article', 'video', 'course', 'podcast', 'book', 'pdf'),
      tags: Joi.array().items(Joi.string()),
      url: Joi.string().uri(),
      imageUrl: Joi.string().uri().allow(''),
      authors: Joi.array().items(Joi.string()),
      publisher: Joi.string().allow(''),
      publishedDate: Joi.string().allow(''),
      isbn: Joi.string().allow(''),
    }),
  }),
  resourceController.putResource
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
  resourceController.deleteResource
);

module.exports = router;

