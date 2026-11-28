const pool = require('../db/pool');
const { siswiOut } = require('../db/mappers');

const SISWI_SELECT = `SELECT s.id, s.user_id, u.nama, u.email, u.is_active, s.nis,
  s.tanggal_lahir, s.no_hp,
  (SELECT k.kategori FROM skrining k WHERE k.siswi_id = s.id
    ORDER BY k.tanggal_skrining DESC, k.id DESC LIMIT 1) AS kategori_terakhir,
  (SELECT k.tanggal_skrining FROM skrining k WHERE k.siswi_id = s.id
    ORDER BY k.tanggal_skrining DESC, k.id DESC LIMIT 1) AS tanggal_skrining_terakhir,
  (SELECT ROUND(100 * SUM(m.status = 'diminum') / COUNT(*), 1) FROM minum_obat m
    WHERE m.siswi_id = s.id) AS persentase_minum
  FROM siswi s JOIN users u ON u.id = s.user_id`;

const find = async (req, res) => {
  const own = req.user.role === 'siswi';
  const [rows] = own
    ? await pool.execute(`${SISWI_SELECT} WHERE s.user_id = ? ORDER BY u.nama`, [req.user.id])
    : await pool.query(`${SISWI_SELECT} ORDER BY u.nama`);
  return res.json({ siswi: rows.map(siswiOut) });
};

const findById = async (req, res) => {
  const [rows] = await pool.execute(`${SISWI_SELECT} WHERE s.id = ?`, [req.params.id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: `Siswi ${req.params.id} tidak ditemukan` });
  }
  if (req.user.role === 'siswi' && rows[0].user_id !== req.user.id) {
    return res.status(403).json({ error: 'Anda hanya dapat melihat data sendiri' });
  }
  return res.json({ siswi: siswiOut(rows[0]) });
};

module.exports = { find, findById };
