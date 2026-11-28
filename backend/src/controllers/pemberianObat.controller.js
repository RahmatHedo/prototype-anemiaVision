const pool = require('../db/pool');
const { pemberianOut } = require('../db/mappers');

const SELECT = `SELECT p.*, u.nama AS nama_siswi, uk.nama AS nama_kader, ss.nomor_sesi
  FROM pemberian_obat p
  JOIN siswi s ON s.id = p.siswi_id
  JOIN users u ON u.id = s.user_id
  JOIN kader k ON k.id = p.kader_id
  JOIN users uk ON uk.id = k.user_id
  JOIN sesi_skrining ss ON ss.id = p.sesi_id`;

const findById = async (req, res) => {
  const [rows] = await pool.execute(`${SELECT} WHERE p.id = ?`, [req.params.id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: `Pemberian obat ${req.params.id} tidak ditemukan` });
  }
  return res.json({ pemberian: pemberianOut(rows[0]) });
};

const find = async (req, res) => {
  const clauses = [];
  const params = [];
  if (req.user.role === 'siswi') {
    clauses.push('s.user_id = ?');
    params.push(req.user.id);
  }
  [['siswiId', 'p.siswi_id'], ['kaderId', 'p.kader_id'], ['sesiId', 'p.sesi_id']].forEach(
    ([key, column]) => {
      if (req.query[key] !== undefined && req.query[key] !== '') {
        clauses.push(`${column} = ?`);
        params.push(req.query[key]);
      }
    }
  );
  const where = clauses.length ? ` WHERE ${clauses.join(' AND ')}` : '';
  const [rows] = await pool.execute(
    `${SELECT}${where} ORDER BY p.tanggal_diberikan DESC, p.id DESC`,
    params
  );
  return res.json({ pemberian: rows.map(pemberianOut) });
};

const add = async (req, res) => {
  const b = req.body || {};
  const siswiId = Number(b.siswiId || b.siswi_id);
  const sesiId = Number(b.sesiId || b.sesi_id);
  const kaderId = req.user.role === 'kader' ? req.user.kaderId : Number(b.kaderId || b.kader_id);
  const jumlahTablet = Number(b.jumlahTablet ?? b.jumlah_tablet ?? 1);

  if (!siswiId || !sesiId || !kaderId || !Number.isFinite(jumlahTablet) || jumlahTablet <= 0) {
    return res.status(400).json({ error: 'Siswi, sesi, kader, dan jumlah tablet wajib diisi' });
  }
  if (!b.tanggalDiberikan && !b.tanggal_diberikan) {
    return res.status(400).json({ error: 'Tanggal pemberian wajib diisi' });
  }

  const [result] = await pool.execute(
    `INSERT INTO pemberian_obat (siswi_id, kader_id, sesi_id, jumlah_tablet, tanggal_diberikan)
     VALUES (?, ?, ?, ?, ?)`,
    [
      siswiId,
      kaderId,
      sesiId,
      jumlahTablet,
      b.tanggalDiberikan || b.tanggal_diberikan,
    ]
  );
  return findById({ params: { id: result.insertId } }, res);
};

const update = async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM pemberian_obat WHERE id = ?', [req.params.id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: `Pemberian obat ${req.params.id} tidak ditemukan` });
  }
  const b = req.body || {};
  const current = rows[0];
  const field = (key, fallback) =>
    Object.prototype.hasOwnProperty.call(b, key) ? b[key] : fallback;

  await pool.execute(
    `UPDATE pemberian_obat SET jumlah_tablet = ?, tanggal_diberikan = ? WHERE id = ?`,
    [
      Number(field('jumlahTablet', current.jumlah_tablet)),
      field('tanggalDiberikan', current.tanggal_diberikan),
      req.params.id,
    ]
  );
  return findById({ params: { id: req.params.id } }, res);
};

const remove = async (req, res) => {
  const [result] = await pool.execute('DELETE FROM pemberian_obat WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: `Pemberian obat ${req.params.id} tidak ditemukan` });
  }
  return res.json({ deleted: true, id: Number(req.params.id) });
};

module.exports = { find, findById, add, update, delete: remove };
