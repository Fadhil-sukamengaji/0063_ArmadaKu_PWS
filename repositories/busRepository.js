const db = require('../config/db');

const findAll = async (q) => {
  let query = 'SELECT * FROM buses';
  const params = [];
  if (q) {
    query += ' WHERE nomor_plat ILIKE $1 OR merk_karoseri ILIKE $1 OR status_bus::text ILIKE $1';
    params.push(`%${q}%`);
  }
  query += ' ORDER BY id DESC';
  const { rows } = await db.query(query, params);
  return rows;
};

const findById = async (id) => {
  const { rows } = await db.query('SELECT * FROM buses WHERE id = $1', [id]);
  return rows[0] || null;
};

const create = async ({ nomor_plat, merk_karoseri, kapasitas_kursi, status_bus }) => {
  const { rows } = await db.query(
    `INSERT INTO buses (nomor_plat, merk_karoseri, kapasitas_kursi, status_bus)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [nomor_plat, merk_karoseri, kapasitas_kursi, status_bus || 'Tersedia']
  );
  return rows[0];
};

const update = async (id, { nomor_plat, merk_karoseri, kapasitas_kursi, status_bus }) => {
  const { rows } = await db.query(
    `UPDATE buses
     SET nomor_plat = $1, merk_karoseri = $2, kapasitas_kursi = $3, status_bus = $4
     WHERE id = $5
     RETURNING *`,
    [nomor_plat, merk_karoseri, kapasitas_kursi, status_bus, id]
  );
  return rows[0] || null;
};

const remove = async (id) => {
  const { rowCount } = await db.query('DELETE FROM buses WHERE id = $1', [id]);
  return rowCount > 0;
};

module.exports = { findAll, findById, create, update, remove };