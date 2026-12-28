const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const busRoutes = require('./routes/buses');
const assignmentRoutes = require('./routes/assignments');
const maintenanceRoutes = require('./routes/maintenances');
const errorHandler = require('./middleware/errorHandler');

const swaggerSpec = require('./docs/swagger');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Rate Limiting (CPMK 4)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 100, // maks 100 request per IP per 15 menit
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Terlalu banyak request, silakan coba lagi nanti',
    data: null,
  },
});

app.get('/api-docs.json', (req, res) => {
  res.json(swaggerSpec);
});

app.get('/api-docs', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>ArmadaKu REST API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.onload = () => {
      SwaggerUIBundle({
        url: '/api-docs.json',
        dom_id: '#swagger-ui',
        deepLinking: true,
        presets: [SwaggerUIBundle.presets.apis, SwaggerUIBundle.SwaggerUIStandalonePreset],
      });
    };
  </script>
</body>
</html>`);
});

app.use('/api', apiLimiter);

app.get('/', (req, res) => {
  res.json({ success: true, message: 'ArmadaKu REST API v2.0 (PostgreSQL) is running', data: null });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/buses', busRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/maintenances', maintenanceRoutes);

// 404 Handler untuk route yang tidak ditemukan
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
    data: null,
  });
});

// Global Error Handler (CPMK 3)
app.use(errorHandler);

// Hanya jalankan listen jika bukan di-import oleh Jest/Supertest
if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server ArmadaKu berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;