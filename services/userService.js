const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/userRepository');

const createHttpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const getAllUsers = async (currentUser, q) => {
  if (currentUser.role !== 'ADMIN') {
    const profile = await userRepository.findById(currentUser.id);
    return profile ? [profile] : [];
  }
  return userRepository.findAll(q);
};

const getUserById = async (currentUser, id) => {
  if (currentUser.role !== 'ADMIN' && Number(id) !== currentUser.id) {
    throw createHttpError(403, 'Akses ditolak');
  }
  const user = await userRepository.findById(id);
  if (!user) throw createHttpError(404, 'Pengguna tidak ditemukan');
  return user;
};

const createUser = async ({ nama_lengkap, email, password, no_telepon, role }) => {
  const password_hash = await bcrypt.hash(password, 10);
  const userRole = role === 'ADMIN' ? 'ADMIN' : 'DRIVER';
  return userRepository.create({ nama_lengkap, email, password_hash, no_telepon, role: userRole });
};

const updateUser = async (currentUser, id, payload) => {
  const targetId = Number(id);
  if (currentUser.role !== 'ADMIN' && targetId !== currentUser.id) {
    throw createHttpError(403, 'Akses ditolak');
  }
  const roleToUpdate = currentUser.role === 'ADMIN' ? payload.role : undefined;
  const updated = await userRepository.update(targetId, {
    nama_lengkap: payload.nama_lengkap,
    no_telepon: payload.no_telepon,
    role: roleToUpdate,
  });
  if (!updated) throw createHttpError(404, 'Pengguna tidak ditemukan');
  return updated;
};

const deleteUser = async (id) => {
  const deleted = await userRepository.remove(id);
  if (!deleted) throw createHttpError(404, 'Pengguna tidak ditemukan');
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser };