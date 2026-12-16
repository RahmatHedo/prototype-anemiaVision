const pool = require('../db/pool');
const { minumOut } = require('../db/mappers');
const { STATUS_MINUM } = require('../constants/roles');

const SELECT = `SELECT m.*, u.nama AS nama_siswi, p.jumlah_tablet
  FROM minum_obat m
  JOIN siswi s ON s.id = m.siswi_id
  JOIN users u ON u.id = s.user_id
  LEFT JOIN pemberian_obat p ON p.id = m.pemberian_id`;

const sendById = async (id, user, res) => {
  const [rows] = await pool.execute(`${SELECT} WHERE m.id = ?`, [id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: `Catatan minum obat ${id} tidak ditemukan` });
  }
  if (!user) {
    return res.status(401).json({ error: 'Autentikasi wajib' });
  }
  if (user.role === 'siswi' && rows[0].siswi_id !== user.siswiId) {
    return res.status(403).json({ error: 'Anda hanya dapat melihat data sendiri' });
  }
  return res.json({ minum: minumOut(rows[0]) });
};

const findById = async (req, res) => sendById(req.params.id, req.user, res);

const find = async (req, res) => {
  const clauses = [];
  const params = [];
  if (req.user.role === 'siswi') {
    clauses.push('s.user_id = ?');
    params.push(req.user.id);
  }
  [['siswiId', 'm.siswi_id'], ['status', 'm.status'], ['pemberianId', 'm.pemberian_id']].forEach(
    ([key, column]) => {
      if (req.query[key] !== undefined && req.query[key] !== '') {
        clauses.push(`${column} = ?`);
        params.push(req.query[key]);
      }
    }
  );
  const where = clauses.length ? ` WHERE ${clauses.join(' AND ')}` : '';
  const [rows] = await pool.execute(
    `${SELECT}${where} ORDER BY m.tanggal_minum DESC, m.id DESC`,
    params
  );
  return res.json({ minum: rows.map(minumOut) });
};

const add = async (req, res) => {
  const b = req.body || {};
  const siswiId = req.user.role === 'siswi' ? req.user.siswiId : Number(b.siswiId || b.siswi_id);
  const status = String(b.status || 'diminum');

  if (!siswiId) {
    return res.status(400).json({ error: 'Siswi tidak ditemukan' });
  }
  if (!STATUS_MINUM.includes(status)) {
    return res.status(400).json({ error: 'Status minum obat tidak valid' });
  }
  if (!b.tanggalMinum && !b.tanggal_minum) {
    return res.status(400).json({ error: 'Tanggal minum wajib diisi' });
  }

  const pemberianId = b.pemberianId || b.pemberian_id || null;
  if (pemberianId) {
    const [rows] = await pool.execute(
      'SELECT id FROM pemberian_obat WHERE id = ? AND siswi_id = ?',
      [pemberianId, siswiId]
    );
    if (rows.length === 0) {
      return res.status(400).json({ error: 'Sumber pemberian obat tidak valid' });
    }
  }

  const [result] = await pool.execute(
    `INSERT INTO minum_obat (siswi_id, pemberian_id, tanggal_minum, status, catatan)
     VALUES (?, ?, ?, ?, ?)`,
    [
      siswiId,
      pemberianId,
      b.tanggalMinum || b.tanggal_minum,
      status,
      b.catatan ? String(b.catatan) : null,
    ]
  );
  return sendById(result.insertId, req.user, res);
};

const update = async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM minum_obat WHERE id = ?', [req.params.id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: `Catatan minum obat ${req.params.id} tidak ditemukan` });
  }
  if (req.user.role === 'siswi' && rows[0].siswi_id !== req.user.siswiId) {
    return res.status(403).json({ error: 'Anda hanya dapat mengubah data sendiri' });
  }

  const b = req.body || {};
  const current = rows[0];
  const field = (key, fallback) =>
    Object.prototype.hasOwnProperty.call(b, key) ? b[key] : fallback;
  const status = String(field('status', current.status));
  if (!STATUS_MINUM.includes(status)) {
    return res.status(400).json({ error: 'Status minum obat tidak valid' });
  }

  await pool.execute(
    `UPDATE minum_obat SET tanggal_minum = ?, status = ?, catatan = ? WHERE id = ?`,
    [field('tanggalMinum', current.tanggal_minum), status, field('catatan', current.catatan), req.params.id]
  );
  return sendById(req.params.id, req.user, res);
};

const remove = async (req, res) => {
  const [result] = await pool.execute('DELETE FROM minum_obat WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: `Catatan minum obat ${req.params.id} tidak ditemukan` });
  }
  return res.json({ deleted: true, id: Number(req.params.id) });
};

module.exports = { find, findById, add, update, delete: remove };
