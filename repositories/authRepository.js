const db = require('../config/db');

const findUserByEmail = async (email) => {
  const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email]);
  return rows[0] || null;
};

const createUser = async ({ nama_lengkap, email, password_hash, no_telepon, role }) => {
  const { rows } = await db.query(
    `INSERT INTO users (nama_lengkap, email, password_hash, no_telepon, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, nama_lengkap, email, no_telepon, role, created_at`,
    [nama_lengkap, email, password_hash, no_telepon, role]
  );
  return rows[0];
};

const saveRefreshToken = async ({ user_id, token, expires_at }) => {
  await db.query(
    `INSERT INTO refresh_tokens (user_id, token, expires_at)
     VALUES ($1, $2, $3)`,
    [user_id, token, expires_at]
  );
};

const findRefreshToken = async (token) => {
  const { rows } = await db.query(
    `SELECT * FROM refresh_tokens WHERE token = $1`,
    [token]
  );
  return rows[0] || null;
};

const revokeRefreshToken = async (token) => {
  await db.query(
    `UPDATE refresh_tokens SET revoked = TRUE WHERE token = $1`,
    [token]
  );
};

const revokeAllUserTokens = async (user_id) => {
  await db.query(
    `UPDATE refresh_tokens SET revoked = TRUE WHERE user_id = $1`,
    [user_id]
  );
};

module.exports = {
  findUserByEmail,
  createUser,
  saveRefreshToken,
  findRefreshToken,
  revokeRefreshToken,
  revokeAllUserTokens,
};