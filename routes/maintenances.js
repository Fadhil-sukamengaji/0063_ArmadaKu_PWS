const express = require('express');
const Joi = require('joi');
const maintenanceController = require('../controllers/maintenanceController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

const maintenanceSchema = Joi.object({
  bus_id: Joi.number().integer().required(),
  tanggal_servis: Joi.date().iso().required(),
  jenis_perawatan: Joi.string().max(100).required(),
  keterangan_teknis: Joi.string().allow(null, '').optional(),
  odometer_km: Joi.number().integer().min(0).required(),
  status_servis: Joi.string().valid('Dijadwalkan', 'Proses', 'Selesai').optional(),
});

router.get('/', verifyToken, maintenanceController.getAll);
router.get('/:id', verifyToken, maintenanceController.getById);
router.post('/', verifyToken, requireAdmin, validate(maintenanceSchema), maintenanceController.create);
router.put('/:id', verifyToken, requireAdmin, validate(maintenanceSchema), maintenanceController.update);
router.delete('/:id', verifyToken, requireAdmin, maintenanceController.remove);

module.exports = router;