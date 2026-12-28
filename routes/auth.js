const express = require('express');
const Joi = require('joi');
const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

const registerSchema = Joi.object({
  nama_lengkap: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().max(100).required(),
  password: Joi.string().min(8).required(),
  no_telepon: Joi.string().max(20).required(),
  role: Joi.string().valid('ADMIN', 'DRIVER').optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const refreshSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/refresh', validate(refreshSchema), authController.refresh);
router.post('/logout', verifyToken, authController.logout);

module.exports = router;