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
        summary: 'Login pengguna dan dapatkan JWT access & refresh token',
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
  },
};

module.exports = swaggerSpec;