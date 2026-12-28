const assignmentService = require('../services/assignmentService');

const getAll = async (req, res, next) => {
  try {
    const data = await assignmentService.getAllAssignments(req.user, req.query.q);
    res.json({
      success: true,
      message: 'Data penugasan berhasil diambil',
      data,
    });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const data = await assignmentService.getAssignmentById(req.user, req.params.id);
    res.json({
      success: true,
      message: 'Detail penugasan ditemukan',
      data,
    });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const data = await assignmentService.createAssignment(req.body);
    res.status(201).json({
      success: true,
      message: 'Penugasan berhasil dibuat',
      data,
    });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const data = await assignmentService.updateAssignment(req.params.id, req.body);
    res.json({
      success: true,
      message: 'Penugasan berhasil diperbarui',
      data,
    });
  } catch (err) {
    next(err);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const data = await assignmentService.updateAssignmentStatus(
      req.user,
      req.params.id,
      req.body.status_tugas
    );
    res.json({
      success: true,
      message: 'Status penugasan diperbarui',
      data,
    });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await assignmentService.deleteAssignment(req.params.id);
    res.json({
      success: true,
      message: 'Penugasan berhasil dihapus',
      data: null,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, updateStatus, remove };