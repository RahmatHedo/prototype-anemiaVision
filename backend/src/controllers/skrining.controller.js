const pool = require('../db/pool');
const { skriningOut } = require('../db/mappers');
const {
  KATEGORI,
  KETERATURAN_MENSTRUASI,
  VOLUME_MENSTRUASI,
  KEPATUHAN_TTD,
  FREKUENSI_MAKAN,
  GEJALA,
} = require('../constants/roles');

const SKRINING_SELECT = `SELECT sk.*, u.nama AS nama_siswi, uk.nama AS nama_kader,
  ss.nomor_sesi, ss.tahun_ajaran
  FROM skrining sk
  JOIN siswi s ON s.id = sk.siswi_id
  JOIN users u ON u.id = s.user_id
  LEFT JOIN kader k ON k.id = sk.kader_id
  LEFT JOIN users uk ON uk.id = k.user_id
  LEFT JOIN sesi_skrining ss ON ss.id = sk.sesi_id`;

const toDatetime = (value) => {
  if (!value) return new Date();
  if (typeof value === 'string' && value.includes('T')) {
    return value.replace('T', ' ').slice(0, 19);
  }
  return value;
};

const toCount = (value) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.min(Math.trunc(number), 255) : 0;
};

const toChoice = (value, allowed) => {
  const text = typeof value === 'string' ? value.trim() : '';
  return allowed.includes(text) ? text : 'Tidak diisi';
};

const toGejala = (value) => {
  let list = value;
  if (typeof list === 'string') {
    try {
      list = JSON.parse(list);
    } catch {
      list = [];
    }
  }
  if (!Array.isArray(list)) return [];
  return [...new Set(list.filter((item) => GEJALA.includes(item)))];
};

const hitungUsia = (tanggalLahir, tanggal) => {
  if (!tanggalLahir) return 0;
  const lahir = new Date(tanggalLahir);
  const saat = new Date(tanggal);
  if (Number.isNaN(lahir.getTime()) || Number.isNaN(saat.getTime())) return 0;
  let usia = saat.getFullYear() - lahir.getFullYear();
  const selisihBulan = saat.getMonth() - lahir.getMonth();
  if (selisihBulan < 0 || (selisihBulan === 0 && saat.getDate() < lahir.getDate())) {
    usia -= 1;
  }
  return usia > 0 && usia < 120 ? usia : 0;
};

const buildJawaban = (answers, tanggalLahir, tanggalSkrining) => {
  const a = answers && typeof answers === 'object' ? answers : {};
  const usiaDariForm = toCount(a.usia ?? a.age);
  return {
    usia: usiaDariForm || hitungUsia(tanggalLahir, tanggalSkrining),
    keteraturanMenstruasi: toChoice(a.keteraturanMenstruasi ?? a.menstrualRegularity, KETERATURAN_MENSTRUASI),
    durasiMenstruasi: toCount(a.durasiMenstruasi ?? a.menstrualDuration),
    pembalutPerHari: toCount(a.pembalutPerHari ?? a.padsPerDay),
    volumeMenstruasi: toChoice(a.volumeMenstruasi ?? a.menstrualVolume, VOLUME_MENSTRUASI),
    kepatuhanTtd: toChoice(a.kepatuhanTtd ?? a.ttdCompliance, KEPATUHAN_TTD),
    frekuensiMakan: toChoice(a.frekuensiMakan ?? a.foodFrequency, FREKUENSI_MAKAN),
    gejala: toGejala(a.gejala ?? a.symptoms),
  };
};

const buildWhere = (req) => {
  const clauses = [];
  const params = [];

  if (req.user.role === 'siswi') {
    clauses.push('s.user_id = ?');
    params.push(req.user.id);
  }
  const filters = {
    siswiId: 'sk.siswi_id',
    jenis: 'sk.jenis',
    sesiId: 'sk.sesi_id',
    kategori: 'sk.kategori',
    kaderId: 'sk.kader_id',
  };
  Object.entries(filters).forEach(([key, column]) => {
    if (req.query[key] !== undefined && req.query[key] !== '') {
      clauses.push(`${column} = ?`);
      params.push(req.query[key]);
    }
  });

  return {
    where: clauses.length ? ` WHERE ${clauses.join(' AND ')}` : '',
    params,
  };
};

const find = async (req, res) => {
  const { where, params } = buildWhere(req);
  const [rows] = await pool.execute(
    `${SKRINING_SELECT}${where} ORDER BY sk.tanggal_skrining DESC, sk.id DESC`,
    params
  );
  return res.json({ skrining: rows.map(skriningOut) });
};

const sendById = async (id, user, res) => {
  const [rows] = await pool.execute(`${SKRINING_SELECT} WHERE sk.id = ?`, [id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: `Skrining ${id} tidak ditemukan` });
  }
  if (!user) {
    return res.status(401).json({ error: 'Autentikasi wajib' });
  }
  if (user.role === 'siswi' && rows[0].siswi_id !== user.siswiId) {
    return res.status(403).json({ error: 'Anda hanya dapat melihat skrining sendiri' });
  }
  return res.json({ skrining: skriningOut(rows[0]) });
};

const findById = async (req, res) => sendById(req.params.id, req.user, res);

const add = async (req, res) => {
  const b = req.body || {};
  const role = req.user.role;
  const jenis = role === 'siswi' ? 'mandiri' : String(b.jenis || 'kader');
  const siswiId = role === 'siswi' ? req.user.siswiId : Number(b.siswiId || b.siswi_id);
  const kategori = String(b.kategori || '');
  const tanggalSkrining = toDatetime(b.tanggalSkrining);

  if (!['mandiri', 'kader'].includes(jenis)) {
    return res.status(400).json({ error: 'Jenis skrining tidak valid' });
  }
  if (!siswiId || !KATEGORI.includes(kategori)) {
    return res.status(400).json({ error: 'Siswi dan kategori hasil wajib diisi' });
  }

  const [siswaRows] = await pool.execute('SELECT id, tanggal_lahir FROM siswi WHERE id = ?', [siswiId]);
  if (siswaRows.length === 0) {
    return res.status(400).json({ error: 'Siswi tidak ditemukan' });
  }
  const jawaban = buildJawaban(b.answers, siswaRows[0].tanggal_lahir, tanggalSkrining);

  let sesiId = null;
  let kaderId = null;
  if (jenis === 'kader') {
    sesiId = Number(b.sesiId || b.sesi_id);
    kaderId = role === 'kader' ? req.user.kaderId : Number(b.kaderId || b.kader_id);
    if (!sesiId || !kaderId) {
      return res.status(400).json({ error: 'Sesi dan kader wajib diisi untuk skrining kader' });
    }
    const [sesiRows] = await pool.execute('SELECT id FROM sesi_skrining WHERE id = ?', [sesiId]);
    const [kaderRows] = await pool.execute('SELECT id FROM kader WHERE id = ?', [kaderId]);
    if (sesiRows.length === 0 || kaderRows.length === 0) {
      return res.status(400).json({ error: 'Sesi atau kader tidak ditemukan' });
    }
  }

  const [result] = await pool.execute(
    `INSERT INTO skrining (siswi_id, jenis, sesi_id, kader_id, foto_url, kadar_hb,
      confidence, kategori, catatan, usia, keteraturan_menstruasi, durasi_menstruasi,
      pembalut_per_hari, volume_menstruasi, kepatuhan_ttd, frekuensi_makan, gejala,
      tanggal_skrining)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      siswiId,
      jenis,
      sesiId,
      kaderId,
      b.fotoUrl ? String(b.fotoUrl) : null,
      b.kadarHb === undefined || b.kadarHb === null || b.kadarHb === ''
        ? null
        : Number(b.kadarHb),
      b.confidence === undefined || b.confidence === null || b.confidence === ''
        ? null
        : Number(b.confidence),
      kategori,
      b.catatan ? String(b.catatan) : null,
      jawaban.usia,
      jawaban.keteraturanMenstruasi,
      jawaban.durasiMenstruasi,
      jawaban.pembalutPerHari,
      jawaban.volumeMenstruasi,
      jawaban.kepatuhanTtd,
      jawaban.frekuensiMakan,
      JSON.stringify(jawaban.gejala),
      tanggalSkrining,
    ]
  );
  return sendById(result.insertId, req.user, res);
};

const update = async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM skrining WHERE id = ?', [req.params.id]);
  if (rows.length === 0) {
    return res.status(404).json({ error: `Skrining ${req.params.id} tidak ditemukan` });
  }
  const b = req.body || {};
  const current = rows[0];
  const field = (key, fallback) =>
    Object.prototype.hasOwnProperty.call(b, key) ? b[key] : fallback;
  const kategori = String(field('kategori', current.kategori));
  if (!KATEGORI.includes(kategori)) {
    return res.status(400).json({ error: 'Kategori hasil tidak valid' });
  }

  await pool.execute(
    `UPDATE skrining SET kategori = ?, kadar_hb = ?, confidence = ?, catatan = ?,
      foto_url = ?, tanggal_skrining = ? WHERE id = ?`,
    [
      kategori,
      field('kadarHb', current.kadar_hb),
      field('confidence', current.confidence),
      field('catatan', current.catatan),
      field('fotoUrl', current.foto_url),
      toDatetime(field('tanggalSkrining', current.tanggal_skrining)),
      req.params.id,
    ]
  );
  return sendById(req.params.id, req.user, res);
};

const remove = async (req, res) => {
  const [result] = await pool.execute('DELETE FROM skrining WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: `Skrining ${req.params.id} tidak ditemukan` });
  }
  return res.json({ deleted: true, id: Number(req.params.id) });
};

module.exports = { find, findById, add, update, delete: remove };
