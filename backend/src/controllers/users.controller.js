const bcrypt = require('bcryptjs');
const pool = require('../db/pool');
const { userOut } = require('../db/mappers');
const { ROLES } = require('../constants/roles');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USER_SELECT = `SELECT u.id, u.nama, u.email, u.role, u.is_active, u.created_at,
  s.id AS siswi_id, k.id AS kader_id
  FROM users u
  LEFT JOIN siswi s ON s.user_id = u.id
  LEFT JOIN kader k ON k.user_id = u.id`;

const notFound = (res, id) => res.status(404).json({ error: `Akun ${id} tidak ditemukan` });
const field = (body, key, fallback) =>
  Object.prototype.hasOwnProperty.call(body, key) ? body[key] : fallback;

const find = async (req, res) => {
  const role = req.query.role ? String(req.query.role) : null;
  const [rows] = role
    ? await pool.execute(`${USER_SELECT} WHERE u.role = ? ORDER BY u.id`, [role])
    : await pool.query(`${USER_SELECT} ORDER BY u.id`);
  return res.json({ users: rows.map(userOut) });
};

const findById = async (req, res) => {
  const [rows] = await pool.execute(`${USER_SELECT} WHERE u.id = ?`, [req.params.id]);
  if (rows.length === 0) return notFound(res, req.params.id);
  return res.json({ user: userOut(rows[0]) });
};

const add = async (req, res) => {
  const b = req.body || {};
  const nama = String(b.nama || '').trim();
  const email = String(b.email || '').trim().toLowerCase();
  const role = String(b.role || '');
  const password = String(b.password || '');

  if (!nama || !ROLES.includes(role)) {
    return res.status(400).json({ error: 'Nama dan role yang valid wajib diisi' });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: 'Format email tidak valid' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Kata sandi minimal 6 karakter' });
  }

  const [exists] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
  if (exists.length > 0) {
    return res.status(409).json({ error: 'Email sudah terdaftar' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.execute(
      `INSERT INTO users (nama, email, password, role, is_active) VALUES (?, ?, ?, ?, ?)`,
      [nama, email, await bcrypt.hash(password, 10), role, field(b, 'isActive', true) ? 1 : 0]
    );
    const userId = result.insertId;

    if (role === 'siswi') {
      await connection.execute(
        `INSERT INTO siswi (user_id, nis, tanggal_lahir, no_hp) VALUES (?, ?, ?, ?)`,
        [
          userId,
          String(b.nis || '').trim() || `S${String(userId).padStart(4, '0')}`,
          b.tanggalLahir || null,
          b.noHp ? String(b.noHp).trim() : null,
        ]
      );
    }
    if (role === 'kader') {
      await connection.execute(`INSERT INTO kader (user_id, no_hp) VALUES (?, ?)`, [
        userId,
        b.noHp ? String(b.noHp).trim() : null,
      ]);
    }

    await connection.commit();
    const [rows] = await connection.execute(`${USER_SELECT} WHERE u.id = ?`, [userId]);
    return res.status(201).json({ user: userOut(rows[0]) });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const update = async (req, res) => {
  const id = req.params.id;
  const [found] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
  if (found.length === 0) return notFound(res, id);

  const b = req.body || {};
  const current = found[0];
  const nama = String(field(b, 'nama', current.nama)).trim();
  const email = String(field(b, 'email', current.email)).trim().toLowerCase();
  if (!nama || !EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: 'Nama dan email yang valid wajib diisi' });
  }

  const [duplicates] = await pool.execute('SELECT id FROM users WHERE email = ? AND id <> ?', [
    email,
    id,
  ]);
  if (duplicates.length > 0) {
    return res.status(409).json({ error: 'Email sudah terdaftar' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const password = b.password
      ? await bcrypt.hash(String(b.password), 10)
      : current.password;
    await connection.execute(
      `UPDATE users SET nama = ?, email = ?, password = ?, is_active = ? WHERE id = ?`,
      [nama, email, password, field(b, 'isActive', current.is_active) ? 1 : 0, id]
    );

    if (current.role === 'siswi') {
      const [profile] = await connection.execute('SELECT * FROM siswi WHERE user_id = ?', [id]);
      if (profile.length > 0) {
        await connection.execute(
          `UPDATE siswi SET nis = ?, tanggal_lahir = ?, no_hp = ? WHERE user_id = ?`,
          [
            field(b, 'nis', profile[0].nis) ?? profile[0].nis,
            field(b, 'tanggalLahir', profile[0].tanggal_lahir),
            field(b, 'noHp', profile[0].no_hp),
            id,
          ]
        );
      }
    }
    if (current.role === 'kader') {
      const [profile] = await connection.execute('SELECT * FROM kader WHERE user_id = ?', [id]);
      if (profile.length > 0) {
        await connection.execute(`UPDATE kader SET no_hp = ? WHERE user_id = ?`, [
          field(b, 'noHp', profile[0].no_hp),
          id,
        ]);
      }
    }

    await connection.commit();
    const [rows] = await connection.execute(`${USER_SELECT} WHERE u.id = ?`, [id]);
    return res.json({ user: userOut(rows[0]) });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const resetPassword = async (req, res) => {
  const password = String((req.body || {}).password || '');
  if (password.length < 6) {
    return res.status(400).json({ error: 'Kata sandi minimal 6 karakter' });
  }
  const [result] = await pool.execute('UPDATE users SET password = ? WHERE id = ?', [
    await bcrypt.hash(password, 10),
    req.params.id,
  ]);
  if (result.affectedRows === 0) return notFound(res, req.params.id);
  return res.json({ updated: true, id: Number(req.params.id) });
};

const remove = async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) {
    return res.status(400).json({ error: 'Tidak dapat menghapus akun sendiri' });
  }
  const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [id]);
  if (result.affectedRows === 0) return notFound(res, id);
  return res.json({ deleted: true, id });
};

module.exports = { find, findById, add, update, resetPassword, delete: remove };
