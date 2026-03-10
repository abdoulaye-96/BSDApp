const express = require('express');
const { celebrate, Joi, Segments } = require('celebrate');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/register',
  celebrate({
    [Segments.BODY]: Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().min(8).required(),
      profile: Joi.object().optional(),
    }),
  }),
  authController.register
);

router.post(
  '/login',
  celebrate({
    [Segments.BODY]: Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().required(),
    }),
  }),
  authController.login
);

router.post(
  '/refresh',
  celebrate({
    [Segments.BODY]: Joi.object({
      refreshToken: Joi.string().required(),
    }),
  }),
  authController.refresh
);

router.get('/me', authenticate, authController.me);

module.exports = router;

