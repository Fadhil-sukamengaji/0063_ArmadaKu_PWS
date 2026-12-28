const assignmentRepository = require('../repositories/assignmentRepository');

const createHttpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const getAllAssignments = (currentUser, q) => {
  const driverId = currentUser.role !== 'ADMIN' ? currentUser.id : null;
  return assignmentRepository.findAll({ driverId, q });
};

const getAssignmentById = async (currentUser, id) => {
  const assignment = await assignmentRepository.findById(id);
  if (!assignment) throw createHttpError(404, 'Penugasan tidak ditemukan');
  if (currentUser.role !== 'ADMIN' && assignment.driver_id !== currentUser.id) {
    throw createHttpError(403, 'Akses ditolak');
  }
  return assignment;
};

const createAssignment = (data) => assignmentRepository.create(data);

const updateAssignment = async (id, data) => {
  const updated = await assignmentRepository.update(id, data);
  if (!updated) throw createHttpError(404, 'Penugasan tidak ditemukan');
  return updated;
};

const updateAssignmentStatus = async (currentUser, id, status_tugas) => {
  const assignment = await assignmentRepository.findById(id);
  if (!assignment) throw createHttpError(404, 'Penugasan tidak ditemukan');
  if (currentUser.role !== 'ADMIN' && assignment.driver_id !== currentUser.id) {
    throw createHttpError(403, 'Anda hanya dapat mengubah status tugas milik sendiri');
  }
  return assignmentRepository.updateStatus(id, status_tugas);
};

const deleteAssignment = async (id) => {
  const deleted = await assignmentRepository.remove(id);
  if (!deleted) throw createHttpError(404, 'Penugasan tidak ditemukan');
};

module.exports = {
  getAllAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  updateAssignmentStatus,
  deleteAssignment,
};