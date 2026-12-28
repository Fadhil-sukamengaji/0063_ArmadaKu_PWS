const db = require('../config/db');

const findAll = async ({ driverId, q }) => {
  let query = `
    SELECT a.*, b.nomor_plat, b.merk_karoseri, u.nama_lengkap AS nama_driver
    FROM assignments a
    JOIN buses b ON a.bus_id = b.id
    JOIN users u ON a.driver_id = u.id
  `;
  const conditions = [];
  const params = [];

  if (driverId) {
    params.push(driverId);
    conditions.push(`a.driver_id = $${params.length}`);
  }
  if (q) {
    params.push(`%${q}%`);
    const idx = params.length;
    conditions.push(
      `(a.rute_asal ILIKE $${idx} OR a.rute_tujuan ILIKE $${idx} OR b.nomor_plat ILIKE $${idx} OR u.nama_lengkap ILIKE $${idx} OR a.status_tugas::text ILIKE $${idx})`
    );
  }
  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  query += ' ORDER BY a.tanggal_berangkat DESC, a.id DESC';

  const { rows } = await db.query(query, params);
  return rows;
};

const findById = async (id) => {
  const { rows } = await db.query(
    `SELECT a.*, b.nomor_plat, b.merk_karoseri, u.nama_lengkap AS nama_driver
     FROM assignments a
     JOIN buses b ON a.bus_id = b.id
     JOIN users u ON a.driver_id = u.id
     WHERE a.id = $1`,
    [id]
  );
  return rows[0] || null;
};

const create = async ({ bus_id, driver_id, rute_asal, rute_tujuan, tanggal_berangkat, catatan_tugas, status_tugas }) => {
  const { rows } = await db.query(
    `INSERT INTO assignments (bus_id, driver_id, rute_asal, rute_tujuan, tanggal_berangkat, catatan_tugas, status_tugas)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [bus_id, driver_id, rute_asal, rute_tujuan, tanggal_berangkat, catatan_tugas || null, status_tugas || 'Terjadwal']
  );
  return rows[0];
};

const update = async (id, { bus_id, driver_id, rute_asal, rute_tujuan, tanggal_berangkat, catatan_tugas, status_tugas }) => {
  const { rows } = await db.query(
    `UPDATE assignments
     SET bus_id = $1, driver_id = $2, rute_asal = $3, rute_tujuan = $4, tanggal_berangkat = $5, catatan_tugas = $6, status_tugas = $7
     WHERE id = $8
     RETURNING *`,
    [bus_id, driver_id, rute_asal, rute_tujuan, tanggal_berangkat, catatan_tugas || null, status_tugas, id]
  );
  return rows[0] || null;
};

const updateStatus = async (id, status_tugas) => {
  const { rows } = await db.query(
    `UPDATE assignments SET status_tugas = $1 WHERE id = $2 RETURNING id, status_tugas`,
    [status_tugas, id]
  );
  return rows[0] || null;
};

const remove = async (id) => {
  const { rowCount } = await db.query('DELETE FROM assignments WHERE id = $1', [id]);
  return rowCount > 0;
};

module.exports = { findAll, findById, create, update, updateStatus, remove };