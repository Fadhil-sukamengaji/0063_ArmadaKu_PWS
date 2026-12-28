const maintenanceRepository = require('../repositories/maintenanceRepository');

const createHttpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const getAllMaintenances = (q) => maintenanceRepository.findAll(q);

const getMaintenanceById = async (id) => {
  const log = await maintenanceRepository.findById(id);
  if (!log) throw createHttpError(404, 'Riwayat perawatan tidak ditemukan');
  return log;
};

const createMaintenance = (data) => maintenanceRepository.create(data);

const updateMaintenance = async (id, data) => {
  const updated = await maintenanceRepository.update(id, data);
  if (!updated) throw createHttpError(404, 'Riwayat perawatan tidak ditemukan');
  return updated;
};

const deleteMaintenance = async (id) => {
  const deleted = await maintenanceRepository.remove(id);
  if (!deleted) throw createHttpError(404, 'Riwayat perawatan tidak ditemukan');
};

module.exports = {
  getAllMaintenances,
  getMaintenanceById,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
};