CREATE DATABASE IF NOT EXISTS db_armadaku CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE db_armadaku;

-- 1. Tabel users
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    nama_lengkap VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    no_telepon VARCHAR(20) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'DRIVER' CHECK (role IN ('ADMIN', 'DRIVER')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabel refresh_tokens (untuk JWT Refresh & Revocation)
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabel buses
CREATE TABLE IF NOT EXISTS buses (
    id SERIAL PRIMARY KEY,
    nomor_plat VARCHAR(20) NOT NULL UNIQUE,
    merk_karoseri VARCHAR(100) NOT NULL,
    kapasitas_kursi INT NOT NULL,
    status_bus VARCHAR(20) NOT NULL DEFAULT 'Tersedia' CHECK (status_bus IN ('Tersedia', 'Beroperasi', 'Perawatan', 'Servis')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tabel assignments
CREATE TABLE IF NOT EXISTS assignments (
    id SERIAL PRIMARY KEY,
    bus_id INT NOT NULL REFERENCES buses(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    driver_id INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    rute_asal VARCHAR(100) NOT NULL,
    rute_tujuan VARCHAR(100) NOT NULL,
    tanggal_berangkat DATE NOT NULL,
    catatan_tugas TEXT,
    status_tugas VARCHAR(20) NOT NULL DEFAULT 'Terjadwal' CHECK (status_tugas IN ('Terjadwal', 'Berjalan', 'Selesai', 'Dibatalkan')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabel maintenance_logs
CREATE TABLE IF NOT EXISTS maintenance_logs (
    id SERIAL PRIMARY KEY,
    bus_id INT NOT NULL REFERENCES buses(id) ON DELETE CASCADE ON UPDATE CASCADE,
    tanggal_servis DATE NOT NULL,
    jenis_perawatan VARCHAR(100) NOT NULL,
    keterangan_teknis TEXT,
    odometer_km INT NOT NULL DEFAULT 0,
    status_servis VARCHAR(30) NOT NULL DEFAULT 'Dijadwalkan' CHECK (status_servis IN ('Dijadwalkan', 'Sedang Dikerjakan', 'Proses', 'Selesai')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);