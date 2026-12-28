const userService = require('../services/userService');

const getAll = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers(req.user, req.query.q);
    res.json({
      success: true,
      message: req.user.role === 'ADMIN' ? 'Daftar pengguna berhasil diambil' : 'Profil pengguna diambil',
      data: users,
    });
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.user, req.params.id);
    res.json({
      success: true,
      message: 'Detail pengguna ditemukan',
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const user = await userService.createUser(req.body);
    res.status(201).json({
      success: true,
      message: 'Pengguna berhasil ditambahkan',
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const user = await userService.updateUser(req.user, req.params.id, req.body);
    res.json({
      success: true,
      message: 'Data pengguna berhasil diperbarui',
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await userService.deleteUser(req.params.id);
    res.json({
      success: true,
      message: 'Pengguna berhasil dihapus',
      data: null,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };