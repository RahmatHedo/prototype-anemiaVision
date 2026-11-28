const pool = require('../db/pool');
const { kaderOut } = require('../db/mappers');

const KADER_SELECT = `SELECT k.id, k.user_id, u.nama, u.email, k.no_hp, u.is_active
  FROM kader k JOIN users u ON u.id = k.user_id`;

const find = async (req, res) => {
  const [rows] = await pool.query(`${KADER_SELECT} ORDER BY u.nama`);
  return res.json({ kader: rows.map(kaderOut) });
};

const findById = async (req, res) => {
  const [rows] = await pool.execute(`${KADER_SELECT} WHERE k.id = ?`, [req.params.id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: `Kader ${req.params.id} tidak ditemukan` });
  }
  return res.json({ kader: kaderOut(rows[0]) });
};

module.exports = { find, findById };
