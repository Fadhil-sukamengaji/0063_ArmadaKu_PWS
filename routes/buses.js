const express = require('express');
const Joi = require('joi');
const busController = require('../controllers/busController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

const busSchema = Joi.object({
  nomor_plat: Joi.string().max(20).required(),
  merk_karoseri: Joi.string().max(100).required(),
  kapasitas_kursi: Joi.number().integer().min(1).required(),
  status_bus: Joi.string().valid('Tersedia', 'Beroperasi', 'Servis').optional(),
});

router.get('/', verifyToken, busController.getAll);
router.get('/:id', verifyToken, busController.getById);
router.post('/', verifyToken, requireAdmin, validate(busSchema), busController.create);
router.put('/:id', verifyToken, requireAdmin, validate(busSchema), busController.update);
router.delete('/:id', verifyToken, requireAdmin, busController.remove);

module.exports = router;