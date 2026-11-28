const jwt = require('jsonwebtoken');
const config = require('../config');
const pool = require('../db/pool');
const { userOut } = require('../db/mappers');

const toUser = userOut;

const authenticate = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Authorization bearer token wajib diisi' });
  }

  let payload;
  try {
    payload = jwt.verify(token, config.jwt.secret);
  } catch {
    return res.status(401).json({ error: 'Token tidak valid atau sudah kedaluwarsa' });
  }

  try {
    const [rows] = await pool.execute(
      `SELECT u.id, u.nama, u.email, u.role, u.is_active, u.created_at,
              s.id AS siswi_id, k.id AS kader_id
       FROM users u
       LEFT JOIN siswi s ON s.user_id = u.id
       LEFT JOIN kader k ON k.user_id = u.id
       WHERE u.id = ?`,
      [payload.sub]
    );
    if (rows.length === 0 || !rows[0].is_active) {
      return res.status(401).json({ error: 'Akun tidak ditemukan atau nonaktif' });
    }
    req.user = toUser(rows[0]);
    return next();
  } catch (error) {
    return next(error);
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Autentikasi wajib' });
  }
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Anda tidak memiliki akses untuk aksi ini' });
  }
  return next();
};

module.exports = { authenticate, requireRole, toUser };
