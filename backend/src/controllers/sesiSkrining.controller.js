const pool = require('../db/pool');
const { sesiOut } = require('../db/mappers');
const { STATUS_SESI } = require('../constants/roles');

const find = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM sesi_skrining ORDER BY tahun_ajaran, nomor_sesi');
  return res.json({ sesi: rows.map(sesiOut) });
};

const findById = async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM sesi_skrining WHERE id = ?', [req.params.id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: `Sesi ${req.params.id} tidak ditemukan` });
  }
  return res.json({ sesi: sesiOut(rows[0]) });
};

const add = async (req, res) => {
  const b = req.body || {};
  const nomorSesi = Number(b.nomorSesi || b.nomor_sesi);
  const tahunAjaran = String(b.tahunAjaran || b.tahun_ajaran || '').trim();
  const status = String(b.status || 'belum_mulai');

  if (!Number.isInteger(nomorSesi) || nomorSesi < 1 || nomorSesi > 4) {
    return res.status(400).json({ error: 'Nomor sesi harus 1 sampai 4' });
  }
  if (!tahunAjaran || !b.tanggalMulai || !b.tanggalSelesai) {
    return res.status(400).json({ error: 'Tahun ajaran dan rentang tanggal wajib diisi' });
  }
  if (!STATUS_SESI.includes(status)) {
    return res.status(400).json({ error: 'Status sesi tidak valid' });
  }

  const [exists] = await pool.execute(
    'SELECT id FROM sesi_skrining WHERE tahun_ajaran = ? AND nomor_sesi = ?',
    [tahunAjaran, nomorSesi]
  );
  if (exists.length > 0) {
    return res.status(409).json({ error: 'Sesi dengan nomor dan tahun ajaran ini sudah ada' });
  }

  const [result] = await pool.execute(
    `INSERT INTO sesi_skrining (nomor_sesi, tahun_ajaran, tanggal_mulai, tanggal_selesai, status)
     VALUES (?, ?, ?, ?, ?)`,
    [nomorSesi, tahunAjaran, b.tanggalMulai, b.tanggalSelesai, status]
  );
  return findById({ params: { id: result.insertId } }, res);
};

const update = async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM sesi_skrining WHERE id = ?', [req.params.id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: `Sesi ${req.params.id} tidak ditemukan` });
  }
  const b = req.body || {};
  const current = rows[0];
  const field = (key, fallback) =>
    Object.prototype.hasOwnProperty.call(b, key) ? b[key] : fallback;
  const status = String(field('status', current.status));
  if (!STATUS_SESI.includes(status)) {
    return res.status(400).json({ error: 'Status sesi tidak valid' });
  }

  await pool.execute(
    `UPDATE sesi_skrining SET nomor_sesi = ?, tahun_ajaran = ?, tanggal_mulai = ?,
      tanggal_selesai = ?, status = ? WHERE id = ?`,
    [
      Number(field('nomorSesi', current.nomor_sesi)),
      String(field('tahunAjaran', current.tahun_ajaran)),
      field('tanggalMulai', current.tanggal_mulai),
      field('tanggalSelesai', current.tanggal_selesai),
      status,
      req.params.id,
    ]
  );
  return findById({ params: { id: req.params.id } }, res);
};

const remove = async (req, res) => {
  const [result] = await pool.execute('DELETE FROM sesi_skrining WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: `Sesi ${req.params.id} tidak ditemukan` });
  }
  return res.json({ deleted: true, id: Number(req.params.id) });
};

module.exports = { find, findById, add, update, delete: remove };
