const busService = require('../services/busService');

const getAll = async (req, res, next) => {
  try {
    const buses = await busService.getAllBuses(req.query.q);
    res.json({
      success: true,
      message: 'Data bus berhasil diambil',
      data: buses,
    });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const bus = await busService.getBusById(req.params.id);
    res.json({
      success: true,
      message: 'Detail bus ditemukan',
      data: bus,
    });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const bus = await busService.createBus(req.body);
    res.status(201).json({
      success: true,
      message: 'Armada bus berhasil ditambahkan',
      data: bus,
    });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const bus = await busService.updateBus(req.params.id, req.body);
    res.json({
      success: true,
      message: 'Data bus berhasil diperbarui',
      data: bus,
    });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await busService.deleteBus(req.params.id);
    res.json({
      success: true,
      message: 'Armada bus berhasil dihapus',
      data: null,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };