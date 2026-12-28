const request = require('supertest');
const app = require('../server');
const db = require('../config/db');

let adminToken;
let driverToken;
let adminRefreshToken;
let createdBusId;
let createdMaintenanceId;

describe('ArmadaKu REST API Integration Tests', () => {
  afterAll(async () => {
    await db.end();
  });

  // 1. Health Check & 404
  test('GET / returns API running status', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('GET /api/unknown returns 404', async () => {
    const res = await request(app).get('/api/unknown');
    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });

  // 2. Authentication & Validation Error
  test('POST /api/auth/login fails with wrong password (401)', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@armadaku.id',
      password: 'PasswordSalah123',
    });
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/login fails with invalid payload (400)', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'bukan-email',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Validasi input gagal');
  });

  test('POST /api/auth/login succeeds for ADMIN', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@armadaku.id',
      password: 'Password123!',
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).toBeDefined();

    adminToken = res.body.data.accessToken;
    adminRefreshToken = res.body.data.refreshToken;
  });

  test('POST /api/auth/login succeeds for DRIVER', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'driver1@armadaku.id',
      password: 'Password123!',
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    driverToken = res.body.data.accessToken;
  });

  // 3. Protected Endpoint & RBAC
  test('GET /api/buses fails without token (401)', async () => {
    const res = await request(app).get('/api/buses');
    expect(res.statusCode).toBe(401);
  });

  test('POST /api/buses forbidden for DRIVER (403)', async () => {
    const res = await request(app)
      .post('/api/buses')
      .set('Authorization', `Bearer ${driverToken}`)
      .send({
        nomor_plat: 'AB 9999 XX',
        merk_karoseri: 'Test Bus',
        kapasitas_kursi: 40,
      });
    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  // 4. CRUD Buses (ADMIN)
  test('POST /api/buses creates a new bus (201)', async () => {
    const res = await request(app)
      .post('/api/buses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        nomor_plat: 'AB 8888 TS',
        merk_karoseri: 'Hino RK8 - Jest Test',
        kapasitas_kursi: 42,
        status_bus: 'Tersedia',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    createdBusId = res.body.data.id;
  });

  test('GET /api/buses/:id returns created bus (200)', async () => {
    const res = await request(app)
      .get(`/api/buses/${createdBusId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.nomor_plat).toBe('AB 8888 TS');
  });

  // 5. CRUD Maintenances (memastikan bug copy-paste sudah beres)
  test('POST /api/maintenances creates maintenance log (201)', async () => {
    const res = await request(app)
      .post('/api/maintenances')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        bus_id: createdBusId,
        tanggal_servis: '2026-12-26',
        jenis_perawatan: 'Cek Rem Test',
        keterangan_teknis: 'Testing Jest',
        odometer_km: 50000,
        status_servis: 'Dijadwalkan',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    createdMaintenanceId = res.body.data.id;
  });

  test('DELETE /api/maintenances/:id deletes test log (200)', async () => {
    const res = await request(app)
      .delete(`/api/maintenances/${createdMaintenanceId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
  });

  test('DELETE /api/buses/:id deletes test bus (200)', async () => {
    const res = await request(app)
      .delete(`/api/buses/${createdBusId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
  });

  // 6. Refresh Token Revocation
  test('POST /api/auth/logout revokes refresh token', async () => {
    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ refreshToken: adminRefreshToken });
    expect(logoutRes.statusCode).toBe(200);

    const refreshRes = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: adminRefreshToken });
    expect(refreshRes.statusCode).toBe(401);
  });
});