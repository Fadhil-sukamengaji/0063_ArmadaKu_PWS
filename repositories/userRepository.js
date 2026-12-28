const db = require('../config/db');

const findAll = async (q) => {
  let query = 'SELECT id, nama_lengkap, email, no_telepon, role, created_at FROM users';
  const params = [];
  if (q) {
    query += ' WHERE nama_lengkap ILIKE $1 OR email ILIKE $1 OR role::text ILIKE $1';
    params.push(`%${q}%`);
  }
  query += ' ORDER BY id DESC';
  const { rows } = await db.query(query, params);
  return rows;
};

const findById = async (id) => {
  const { rows } = await db.query(
    'SELECT id, nama_lengkap, email, no_telepon, role, created_at FROM users WHERE id = $1',
    [id]
  );
  return rows[0] || null;
};

const create = async ({ nama_lengkap, email, password_hash, no_telepon, role }) => {
  const { rows } = await db.query(
    `INSERT INTO users (nama_lengkap, email, password_hash, no_telepon, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, nama_lengkap, email, no_telepon, role, created_at`,
    [nama_lengkap, email, password_hash, no_telepon, role]
  );
  return rows[0];
};

const update = async (id, { nama_lengkap, no_telepon, role }) => {
  if (role) {
    const { rows } = await db.query(
      `UPDATE users SET nama_lengkap = $1, no_telepon = $2, role = $3
       WHERE id = $4
       RETURNING id, nama_lengkap, email, no_telepon, role, created_at`,
      [nama_lengkap, no_telepon, role, id]
    );
    return rows[0] || null;
  }
  const { rows } = await db.query(
    `UPDATE users SET nama_lengkap = $1, no_telepon = $2
     WHERE id = $3
     RETURNING id, nama_lengkap, email, no_telepon, role, created_at`,
    [nama_lengkap, no_telepon, id]
  );
  return rows[0] || null;
};

const remove = async (id) => {
  const { rowCount } = await db.query('DELETE FROM users WHERE id = $1', [id]);
  return rowCount > 0;
};

module.exports = { findAll, findById, create, update, remove };