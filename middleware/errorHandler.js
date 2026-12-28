const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Terjadi kesalahan pada server';

  if (process.env.NODE_ENV !== 'test') {
    console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err.message);
  }

  // Handle PostgreSQL error codes
  if (err.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'Data duplikat sudah terdaftar',
      data: null,
    });
  }
  if (err.code === '23503') {
    return res.status(409).json({
      success: false,
      message: 'Data tidak dapat diubah/dihapus karena masih berelasi dengan data lain',
      data: null,
    });
  }

  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
  });
};

module.exports = errorHandler;