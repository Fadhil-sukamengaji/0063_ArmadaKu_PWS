const express = require('express');
const Joi = require('joi');
const assignmentController = require('../controllers/assignmentController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

const assignmentSchema = Joi.object({
  bus_id: Joi.number().integer().required(),
  driver_id: Joi.number().integer().required(),
  rute_asal: Joi.string().max(100).required(),
  rute_tujuan: Joi.string().max(100).required(),
  tanggal_berangkat: Joi.date().iso().required(),
  catatan_tugas: Joi.string().allow(null, '').optional(),
  status_tugas: Joi.string().valid('Terjadwal', 'Berjalan', 'Selesai', 'Dibatalkan').optional(),
});

const statusSchema = Joi.object({
  status_tugas: Joi.string().valid('Terjadwal', 'Berjalan', 'Selesai', 'Dibatalkan').required(),
});

router.get('/', verifyToken, assignmentController.getAll);
router.get('/:id', verifyToken, assignmentController.getById);
router.post('/', verifyToken, requireAdmin, validate(assignmentSchema), assignmentController.create);
router.put('/:id', verifyToken, requireAdmin, validate(assignmentSchema), assignmentController.update);
router.patch('/:id/status', verifyToken, validate(statusSchema), assignmentController.updateStatus);
router.delete('/:id', verifyToken, requireAdmin, assignmentController.remove);

module.exports = router;