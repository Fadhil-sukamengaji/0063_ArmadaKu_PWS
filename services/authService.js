const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authRepository = require('../repositories/authRepository');

const createHttpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const generateTokens = (user) => {
  const payload = { id: user.id, email: user.email, role: user.role };
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '2h' });
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

const register = async ({ nama_lengkap, email, password, no_telepon, role }) => {
  const existing = await authRepository.findUserByEmail(email);
  if (existing) {
    throw createHttpError(409, 'Email sudah terdaftar');
  }

  const password_hash = await bcrypt.hash(password, 10);
  const userRole = role === 'ADMIN' ? 'ADMIN' : 'DRIVER';

  return authRepository.createUser({
    nama_lengkap,
    email,
    password_hash,
    no_telepon,
    role: userRole,
  });
};

const login = async ({ email, password }) => {
  const user = await authRepository.findUserByEmail(email);
  if (!user) {
    throw createHttpError(401, 'Email atau password salah');
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    throw createHttpError(401, 'Email atau password salah');
  }

  const tokens = generateTokens(user);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await authRepository.saveRefreshToken({
    user_id: user.id,
    token: tokens.refreshToken,
    expires_at: expiresAt,
  });

  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    user: {
      id: user.id,
      nama_lengkap: user.nama_lengkap,
      email: user.email,
      no_telepon: user.no_telepon,
      role: user.role,
    },
  };
};

const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw createHttpError(401, 'Refresh token diperlukan');
  }

  const stored = await authRepository.findRefreshToken(refreshToken);
  if (!stored || stored.revoked || new Date(stored.expires_at) < new Date()) {
    throw createHttpError(401, 'Refresh token tidak valid atau sudah dicabut');
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch (err) {
    throw createHttpError(401, 'Refresh token kedaluwarsa');
  }

  // Rotasi token: cabut token lama lalu simpan token baru
  await authRepository.revokeRefreshToken(refreshToken);

  const tokens = generateTokens({ id: decoded.id, email: decoded.email, role: decoded.role });
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await authRepository.saveRefreshToken({
    user_id: decoded.id,
    token: tokens.refreshToken,
    expires_at: expiresAt,
  });

  return tokens;
};

const logout = async (userId, refreshToken) => {
  if (refreshToken) {
    await authRepository.revokeRefreshToken(refreshToken);
  } else {
    await authRepository.revokeAllUserTokens(userId);
  }
};

module.exports = { register, login, refresh, logout };