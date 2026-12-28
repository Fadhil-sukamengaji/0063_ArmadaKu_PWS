# ArmadaKu REST API (UCP - Pengembangan Web Service)

Backend RESTful API untuk manajemen armada bus **ArmadaKu**, dikembangkan ulang dari proyek Pengembangan Aplikasi Mobile (PAM) menjadi arsitektur *layered* berbasis **Node.js, Express.js, dan PostgreSQL (Supabase)** sesuai standar asesmen UCP 2 (CPL05: CPMK 3, CPMK 4, dan CPMK 5).

## Link Penting (Deployment & Dokumentasi)

- **Production URL (Vercel):** https://0063-armada-ku-pws.vercel.app
- **Swagger UI (Online):** https://0063-armada-ku-pws.vercel.app/api-docs
- **Repository GitHub:** https://github.com/Fadhil-sukamengaji/0063_ArmadaKu_PWS

## Fitur Utama

- **Layered Architecture:** Pemisahan tanggung jawab kode menjadi `routes` → `controllers` → `services` → `repositories`.
- **Database PostgreSQL (Supabase):** Skema relasional (`users`, `refresh_tokens`, `buses`, `assignments`, `maintenance_logs`) lengkap dengan tipe ENUM dan constraint foreign key.
- **Validasi & Error Handling:** Validasi input terpusat menggunakan **Joi** dan **global error handling middleware** dengan format JSON response yang seragam.
- **Keamanan API (CPMK 4):**
  - Hash password menggunakan **bcryptjs**.
  - Autentikasi **JWT** (Access Token 2 jam & Refresh Token 7 hari).
  - **Token Rotation & Revocation** melalui tabel `refresh_tokens` di PostgreSQL.
  - **Role-Based Access Control (RBAC)** untuk peran `ADMIN` dan `DRIVER`.
  - **Rate Limiting** menggunakan `express-rate-limit` (100 request / 15 menit per IP).
- **Automated Testing (CPMK 5):** Unit & integration test menggunakan **Jest** dan **Supertest** (14/14 test pass).
- **Dokumentasi API:** Tersedia **Swagger UI** (OpenAPI 3.0) secara online di `/api-docs` serta **Postman Collection** di `docs/ArmadaKu_API.postman_collection.json`.

## Struktur Folder

```text
0063_API_ArmadaKu/
├── config/          # Konfigurasi koneksi pool PostgreSQL (lokal & Supabase)
├── controllers/     # Penanganan HTTP request & response envelope
├── database/        # schema.sql dan seed.sql (PostgreSQL)
├── docs/            # swagger.js (OpenAPI 3.0) & Postman Collection (.json)
├── middleware/      # Auth JWT/RBAC, validasi Joi, dan global error handler
├── repositories/    # Query SQL ke PostgreSQL
├── routes/          # Definisi endpoint & middleware
├── services/        # Logika bisnis, hashing, JWT, dan otorisasi
├── tests/           # Integration test (Jest + Supertest)
├── .env.example
├── package.json
├── server.js
└── vercel.json      # Konfigurasi deployment serverless Vercel
