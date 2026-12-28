const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'ArmadaKu REST API',
    version: '2.0.0',
    description:
      'Dokumentasi RESTful API ArmadaKu untuk manajemen armada bus, penugasan supir, dan riwayat perawatan (PostgreSQL, JWT, RBAC, Rate Limiting).',
  },
  servers: [
    {
      url: 'https://0063-armada-ku-pws.vercel.app',
      description: 'Production Server (Vercel)',
    },
    {
      url: 'http://localhost:3000',
      description: 'Local Development Server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    // ================= AUTH =================
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Registrasi pengguna baru',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nama_lengkap', 'email', 'password', 'no_telepon'],
                properties: {
                  nama_lengkap: { type: 'string', example: 'Budi Driver' },
                  email: { type: 'string', example: 'budi@armadaku.id' },
                  password: { type: 'string', example: 'Password123!' },
                  no_telepon: { type: 'string', example: '081234567890' },
                  role: { type: 'string', enum: ['ADMIN', 'DRIVER'], example: 'DRIVER' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Registrasi berhasil' },
          400: { description: 'Validasi input gagal' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login dan dapatkan JWT access & refresh token',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'admin@armadaku.id' },
                  password: { type: 'string', example: 'Password123!' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Login berhasil' },
          401: { description: 'Email atau password salah' },
        },
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Perbarui access token menggunakan refresh token',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refreshToken'],
                properties: {
                  refreshToken: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Token berhasil diperbarui' },
          401: { description: 'Refresh token tidak valid atau sudah dicabut' },
        },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout dan cabut (revoke) refresh token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  refreshToken: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Logout berhasil' },
          401: { description: 'Token tidak valid' },
        },
      },
    },

    // ================= USERS =================
    '/api/users': {
      get: {
        tags: ['Users'],
        summary: 'Ambil daftar user (ADMIN: semua, DRIVER: profil sendiri)',
        responses: {
          200: { description: 'Berhasil mengambil data user' },
          401: { description: 'Unauthorized' },
        },
      },
      post: {
        tags: ['Users'],
        summary: 'Tambah user baru (ADMIN only)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nama_lengkap', 'email', 'password', 'role'],
                properties: {
                  nama_lengkap: { type: 'string', example: 'Andi Supir' },
                  email: { type: 'string', example: 'andi@armadaku.id' },
                  password: { type: 'string', example: 'Password123!' },
                  no_telepon: { type: 'string', example: '081298765432' },
                  role: { type: 'string', enum: ['ADMIN', 'DRIVER'], example: 'DRIVER' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'User berhasil dibuat' },
          403: { description: 'Forbidden (bukan ADMIN)' },
        },
      },
    },
    '/api/users/{id}': {
      get: {
        tags: ['Users'],
        summary: 'Detail user berdasarkan ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Detail user ditemukan' },
          404: { description: 'User tidak ditemukan' },
        },
      },
      put: {
        tags: ['Users'],
        summary: 'Perbarui data user',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  nama_lengkap: { type: 'string', example: 'Andi Update' },
                  no_telepon: { type: 'string', example: '081200001111' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Data user diperbarui' } },
      },
      delete: {
        tags: ['Users'],
        summary: 'Hapus user (ADMIN only)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'User berhasil dihapus' },
          403: { description: 'Forbidden' },
        },
      },
    },

    // ================= BUSES =================
    '/api/buses': {
      get: {
        tags: ['Buses'],
        summary: 'Ambil daftar & cari armada bus',
        parameters: [{ name: 'q', in: 'query', required: false, schema: { type: 'string' }, description: 'Kata kunci nomor plat / merk' }],
        responses: { 200: { description: 'Daftar armada bus' } },
      },
      post: {
        tags: ['Buses'],
        summary: 'Tambah armada bus baru (ADMIN only)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nomor_plat', 'merk_karoseri', 'kapasitas_kursi'],
                properties: {
                  nomor_plat: { type: 'string', example: 'AB 7110 YK' },
                  merk_karoseri: { type: 'string', example: 'Hino RM280 - Jetbus 5' },
                  kapasitas_kursi: { type: 'integer', example: 48 },
                  status_bus: { type: 'string', enum: ['Tersedia', 'Beroperasi', 'Perawatan'], example: 'Tersedia' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Bus berhasil ditambahkan' },
          403: { description: 'Forbidden (bukan ADMIN)' },
        },
      },
    },
    '/api/buses/{id}': {
      get: {
        tags: ['Buses'],
        summary: 'Detail armada bus',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Detail bus ditemukan' },
          404: { description: 'Bus tidak ditemukan' },
        },
      },
      put: {
        tags: ['Buses'],
        summary: 'Perbarui data armada bus (ADMIN only)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  nomor_plat: { type: 'string', example: 'AB 7110 YK' },
                  merk_karoseri: { type: 'string', example: 'Hino RM280 - Jetbus 5 MHD' },
                  kapasitas_kursi: { type: 'integer', example: 50 },
                  status_bus: { type: 'string', enum: ['Tersedia', 'Beroperasi', 'Perawatan'], example: 'Beroperasi' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Bus berhasil diperbarui' } },
      },
      delete: {
        tags: ['Buses'],
        summary: 'Hapus armada bus (ADMIN only)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Bus berhasil dihapus' } },
      },
    },

    // ================= ASSIGNMENTS =================
    '/api/assignments': {
      get: {
        tags: ['Assignments'],
        summary: 'Ambil daftar penugasan (ADMIN: semua, DRIVER: milik sendiri)',
        responses: { 200: { description: 'Daftar penugasan' } },
      },
      post: {
        tags: ['Assignments'],
        summary: 'Buat penugasan baru (ADMIN only)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['bus_id', 'driver_id', 'rute_asal', 'rute_tujuan', 'tanggal_berangkat'],
                properties: {
                  bus_id: { type: 'integer', example: 1 },
                  driver_id: { type: 'integer', example: 2 },
                  rute_asal: { type: 'string', example: 'Yogyakarta (Giwangan)' },
                  rute_tujuan: { type: 'string', example: 'Semarang (Terboyo)' },
                  tanggal_berangkat: { type: 'string', format: 'date', example: '2026-12-28' },
                  catatan_tugas: { type: 'string', example: 'Cek kelengkapan surat jalan.' },
                  status_tugas: { type: 'string', enum: ['Terjadwal', 'Berjalan', 'Selesai', 'Dibatalkan'], example: 'Terjadwal' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Penugasan berhasil dibuat' } },
      },
    },
    '/api/assignments/{id}': {
      get: {
        tags: ['Assignments'],
        summary: 'Detail penugasan',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Detail penugasan' } },
      },
      put: {
        tags: ['Assignments'],
        summary: 'Perbarui penugasan (ADMIN only)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Penugasan diperbarui' } },
      },
      delete: {
        tags: ['Assignments'],
        summary: 'Hapus penugasan (ADMIN only)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Penugasan dihapus' } },
      },
    },
    '/api/assignments/{id}/status': {
      patch: {
        tags: ['Assignments'],
        summary: 'Ubah status tugas',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status_tugas'],
                properties: {
                  status_tugas: { type: 'string', enum: ['Terjadwal', 'Berjalan', 'Selesai', 'Dibatalkan'], example: 'Berjalan' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Status tugas berhasil diubah' } },
      },
    },

    // ================= MAINTENANCES =================
    '/api/maintenances': {
      get: {
        tags: ['Maintenances'],
        summary: 'Ambil daftar riwayat perawatan bus',
        responses: { 200: { description: 'Daftar perawatan' } },
      },
      post: {
        tags: ['Maintenances'],
        summary: 'Tambah riwayat perawatan baru (ADMIN only)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['bus_id', 'tanggal_servis', 'jenis_perawatan'],
                properties: {
                  bus_id: { type: 'integer', example: 1 },
                  tanggal_servis: { type: 'string', format: 'date', example: '2026-12-29' },
                  jenis_perawatan: { type: 'string', example: 'Ganti Oli & Filter' },
                  keterangan_teknis: { type: 'string', example: 'Servis rutin 10.000 km' },
                  odometer_km: { type: 'integer', example: 105000 },
                  status_servis: { type: 'string', enum: ['Dijadwalkan', 'Sedang Dikerjakan', 'Selesai'], example: 'Dijadwalkan' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Riwayat perawatan ditambahkan' } },
      },
    },
    '/api/maintenances/{id}': {
      get: {
        tags: ['Maintenances'],
        summary: 'Detail riwayat perawatan',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Detail perawatan' } },
      },
      put: {
        tags: ['Maintenances'],
        summary: 'Perbarui riwayat perawatan (ADMIN only)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Riwayat perawatan diperbarui' } },
      },
      delete: {
        tags: ['Maintenances'],
        summary: 'Hapus riwayat perawatan (ADMIN only)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Riwayat perawatan dihapus' } },
      },
    },
  },
};

module.exports = swaggerSpec;