const busRepository = require('../repositories/busRepository');

const createHttpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const getAllBuses = (q) => busRepository.findAll(q);

const getBusById = async (id) => {
  const bus = await busRepository.findById(id);
  if (!bus) throw createHttpError(404, 'Bus tidak ditemukan');
  return bus;
};

const createBus = (data) => busRepository.create(data);

const updateBus = async (id, data) => {
  const updated = await busRepository.update(id, data);
  if (!updated) throw createHttpError(404, 'Bus tidak ditemukan');
  return updated;
};

const deleteBus = async (id) => {
  const deleted = await busRepository.remove(id);
  if (!deleted) throw createHttpError(404, 'Bus tidak ditemukan');
};

module.exports = { getAllBuses, getBusById, createBus, updateBus, deleteBus };