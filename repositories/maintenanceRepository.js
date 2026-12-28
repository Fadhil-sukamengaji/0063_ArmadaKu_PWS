const db = require('../config/db');

const findAll = async (q) => {
  let query = `
    SELECT m.*, b.nomor_plat, b.merk_karoseri
    FROM maintenance_logs m
    JOIN buses b ON m.bus_id = b.id
  `;
  const params = [];
  if (q) {
    query += ` WHERE b.nomor_plat ILIKE $1 OR m.jenis_perawatan ILIKE $1 OR m.status_servis::text ILIKE $1`;
    params.push(`%${q}%`);
  }
  query += ' ORDER BY m.tanggal_servis DESC, m.id DESC';
  const { rows } = await db.query(query, params);
  return rows;
};

const findById = async (id) => {
  const { rows } = await db.query(
    `SELECT m.*, b.nomor_plat, b.merk_karoseri
     FROM maintenance_logs m
     JOIN buses b ON m.bus_id = b.id
     WHERE m.id = $1`,
    [id]
  );
  return rows[0] || null;
};

const create = async ({ bus_id, tanggal_servis, jenis_perawatan, keterangan_teknis, odometer_km, status_servis }) => {
  const { rows } = await db.query(
    `INSERT INTO maintenance_logs (bus_id, tanggal_servis, jenis_perawatan, keterangan_teknis, odometer_km, status_servis)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [bus_id, tanggal_servis, jenis_perawatan, keterangan_teknis || null, odometer_km, status_servis || 'Dijadwalkan']
  );
  return rows[0];
};

const update = async (id, { bus_id, tanggal_servis, jenis_perawatan, keterangan_teknis, odometer_km, status_servis }) => {
  const { rows } = await db.query(
    `UPDATE maintenance_logs
     SET bus_id = $1, tanggal_servis = $2, jenis_perawatan = $3, keterangan_teknis = $4, odometer_km = $5, status_servis = $6
     WHERE id = $7
     RETURNING *`,
    [bus_id, tanggal_servis, jenis_perawatan, keterangan_teknis || null, odometer_km, status_servis, id]
  );
  return rows[0] || null;
};

const remove = async (id) => {
  const { rowCount } = await db.query('DELETE FROM maintenance_logs WHERE id = $1', [id]);
  return rowCount > 0;
};

module.exports = { findAll, findById, create, update, remove };