const maintenanceService = require('../services/maintenanceService');

const getAll = async (req, res, next) => {
  try {
    const data = await maintenanceService.getAllMaintenances(req.query.q);
    res.json({
      success: true,
      message: 'Data perawatan berhasil diambil',
      data,
    });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const data = await maintenanceService.getMaintenanceById(req.params.id);
    res.json({
      success: true,
      message: 'Detail perawatan ditemukan',
      data,
    });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const data = await maintenanceService.createMaintenance(req.body);
    res.status(201).json({
      success: true,
      message: 'Riwayat perawatan berhasil ditambahkan',
      data,
    });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const data = await maintenanceService.updateMaintenance(req.params.id, req.body);
    res.json({
      success: true,
      message: 'Riwayat perawatan berhasil diperbarui',
      data,
    });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await maintenanceService.deleteMaintenance(req.params.id);
    res.json({
      success: true,
      message: 'Riwayat perawatan berhasil dihapus',
      data: null,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };