const express = require('express');
const Joi = require('joi');
const userController = require('../controllers/userController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

const createUserSchema = Joi.object({
  nama_lengkap: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().max(100).required(),
  password: Joi.string().min(8).required(),
  no_telepon: Joi.string().max(20).required(),
  role: Joi.string().valid('ADMIN', 'DRIVER').optional(),
});

const updateUserSchema = Joi.object({
  nama_lengkap: Joi.string().min(2).max(100).required(),
  no_telepon: Joi.string().max(20).required(),
  role: Joi.string().valid('ADMIN', 'DRIVER').optional(),
});

router.get('/', verifyToken, userController.getAll);
router.get('/:id', verifyToken, userController.getById);
router.post('/', verifyToken, requireAdmin, validate(createUserSchema), userController.create);
router.put('/:id', verifyToken, validate(updateUserSchema), userController.update);
router.delete('/:id', verifyToken, requireAdmin, userController.remove);

module.exports = router;