const bcrypt = require('bcryptjs');
const pool = require('../db/pool');
const { userOut } = require('../db/mappers');
const { signToken } = require('../utils/token');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const register = async (req, res) => {
  const b = req.body || {};
  const nama = String(b.nama || b.name || '').trim();
  const email = String(b.email || '').trim().toLowerCase();
  const password = String(b.password || '');

  if (!nama || !EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: 'Nama dan email yang valid wajib diisi' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Kata sandi minimal 6 karakter' });
  }

  const [exists] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
  if (exists.length > 0) {
    return res.status(409).json({ error: 'Email sudah terdaftar' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.execute(
      `INSERT INTO users (nama, email, password, role, is_active) VALUES (?, ?, ?, 'siswi', 1)`,
      [nama, email, passwordHash]
    );
    await connection.execute(
      `INSERT INTO siswi (user_id, nis, tanggal_lahir, no_hp) VALUES (?, ?, ?, ?)`,
      [
        result.insertId,
        String(b.nis || '').trim() || `S${String(result.insertId).padStart(4, '0')}`,
        b.tanggalLahir || null,
        b.noHp ? String(b.noHp).trim() : null,
      ]
    );
    await connection.commit();

    const [rows] = await connection.execute(
      `SELECT u.id, u.nama, u.email, u.role, u.is_active, u.created_at, s.id AS siswi_id
       FROM users u LEFT JOIN siswi s ON s.user_id = u.id WHERE u.id = ?`,
      [result.insertId]
    );
    const user = userOut(rows[0]);
    return res.status(201).json({ token: signToken(user), user });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const login = async (req, res) => {
  const b = req.body || {};
  const email = String(b.email || '').trim().toLowerCase();
  const password = String(b.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Email dan kata sandi wajib diisi' });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: 'Format email tidak valid' });
  }

  const [rows] = await pool.execute(
    `SELECT u.id, u.nama, u.email, u.password, u.role, u.is_active, u.created_at,
            s.id AS siswi_id, k.id AS kader_id
     FROM users u
     LEFT JOIN siswi s ON s.user_id = u.id
     LEFT JOIN kader k ON k.user_id = u.id
     WHERE u.email = ?`,
    [email]
  );
  const row = rows[0];
  const invalid = () => res.status(401).json({ error: 'Email atau kata sandi salah' });

  if (!row || !row.is_active) return invalid();
  const validPassword = await bcrypt.compare(password, row.password);
  if (!validPassword) return invalid();

  const user = userOut(row);
  return res.json({ token: signToken(user), user });
};

const PROFILE_SELECT = `SELECT u.id, u.nama, u.email, u.role, u.is_active, u.created_at,
  s.id AS siswi_id, s.nis, s.tanggal_lahir, s.no_hp,
  k.id AS kader_id, k.no_hp AS kader_no_hp
  FROM users u
  LEFT JOIN siswi s ON s.user_id = u.id
  LEFT JOIN kader k ON k.user_id = u.id`;

const formatUser = (row) => ({
  ...userOut(row),
  nis: row.nis || null,
  tanggalLahir: row.tanggal_lahir || null,
  noHp: row.no_hp || row.kader_no_hp || null,
});

const me = async (req, res) => {
  const [rows] = await pool.execute(`${PROFILE_SELECT} WHERE u.id = ?`, [req.user.id]);
  return res.json({ user: formatUser(rows[0]) });
};

const updateProfile = async (req, res) => {
  const b = req.body || {};
  const current = req.user;
  const nama = String(b.nama ?? current.nama).trim();
  const email = String(b.email ?? current.email).trim().toLowerCase();

  if (!nama || !EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: 'Nama dan email yang valid wajib diisi' });
  }
  const [duplicates] = await pool.execute('SELECT id FROM users WHERE email = ? AND id <> ?', [
    email,
    current.id,
  ]);
  if (duplicates.length > 0) {
    return res.status(409).json({ error: 'Email sudah terdaftar' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const password = b.password
      ? await bcrypt.hash(String(b.password), 10)
      : null;
    await connection.execute(
      `UPDATE users SET nama = ?, email = ?${password ? ', password = ?' : ''} WHERE id = ?`,
      password ? [nama, email, password, current.id] : [nama, email, current.id]
    );

    if (current.role === 'siswi' && current.siswiId) {
      const [profile] = await connection.execute('SELECT * FROM siswi WHERE id = ?', [
        current.siswiId,
      ]);
      if (profile.length > 0) {
        await connection.execute(
          `UPDATE siswi SET nis = ?, tanggal_lahir = ?, no_hp = ? WHERE id = ?`,
          [
            b.nis ?? profile[0].nis,
            b.tanggalLahir !== undefined ? b.tanggalLahir || null : profile[0].tanggal_lahir,
            b.noHp !== undefined ? b.noHp || null : profile[0].no_hp,
            current.siswiId,
          ]
        );
      }
    }
    if (current.role === 'kader' && current.kaderId) {
      const [profile] = await connection.execute('SELECT * FROM kader WHERE id = ?', [
        current.kaderId,
      ]);
      if (profile.length > 0) {
        await connection.execute(
          `UPDATE kader SET no_hp = ? WHERE id = ?`,
          [b.noHp !== undefined ? b.noHp || null : profile[0].no_hp, current.kaderId]
        );
      }
    }

    await connection.commit();
    const [rows] = await connection.execute(`${PROFILE_SELECT} WHERE u.id = ?`, [current.id]);
    return res.json({ user: formatUser(rows[0]) });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = { register, login, me, updateProfile };
