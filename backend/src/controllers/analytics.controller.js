const pool = require('../db/pool');
const { siswiOut, skriningOut, minumOut } = require('../db/mappers');

const KATEGORI = ['normal', 'ringan', 'sedang', 'berat'];

const getSesiStats = async () => {
  const [sesiRows] = await pool.query(
    'SELECT * FROM sesi_skrining ORDER BY nomor_sesi, id'
  );
  const [stats] = await pool.query(
    `SELECT sk.sesi_id, sk.kategori, COUNT(DISTINCT sk.siswi_id) AS jumlah
     FROM skrining sk
     WHERE sk.jenis = 'kader' AND sk.sesi_id IS NOT NULL
     GROUP BY sk.sesi_id, sk.kategori`
  );
  const [[totalRows]] = await pool.query(
    `SELECT COUNT(*) AS total FROM siswi s JOIN users u ON u.id = s.user_id WHERE u.is_active = 1`
  );

  const sesi = sesiRows.map((row) => {
    const counts = { normal: 0, ringan: 0, sedang: 0, berat: 0 };
    stats
      .filter((item) => Number(item.sesi_id) === Number(row.id))
      .forEach((item) => {
        if (KATEGORI.includes(item.kategori)) counts[item.kategori] = Number(item.jumlah);
      });
    const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
    return {
      id: Number(row.id),
      nomorSesi: Number(row.nomor_sesi),
      tahunAjaran: row.tahun_ajaran,
      tanggalMulai: row.tanggal_mulai,
      tanggalSelesai: row.tanggal_selesai,
      status: row.status,
      total,
      ...counts,
      anemia: counts.ringan + counts.sedang + counts.berat,
      persentaseAnemia: total ? Math.round(((counts.ringan + counts.sedang + counts.berat) / total) * 100) : 0,
      progres: totalRows.total ? Math.round((total / totalRows.total) * 100) : 0,
    };
  });

  return sesi;
};

const dashboard = async (req, res) => {
  const [[totalSiswi]] = await pool.query(
    `SELECT COUNT(*) AS total FROM siswi s JOIN users u ON u.id = s.user_id WHERE u.is_active = 1`
  );
  const [[progress]] = await pool.query(
    `SELECT COUNT(DISTINCT siswi_id) AS total FROM skrining WHERE jenis = 'kader'`
  );
  const [distribution] = await pool.query(
    `SELECT k.kategori, COUNT(*) AS jumlah
     FROM skrining k
     JOIN (SELECT siswi_id, MAX(id) AS id FROM skrining WHERE jenis = 'kader' GROUP BY siswi_id) last
       ON last.id = k.id
     GROUP BY k.kategori`
  );
  const [drinkRows] = await pool.query('SELECT status, COUNT(*) AS jumlah FROM minum_obat GROUP BY status');

  const sebaranStatus = { normal: 0, ringan: 0, sedang: 0, berat: 0 };
  distribution.forEach((row) => {
    if (KATEGORI.includes(row.kategori)) sebaranStatus[row.kategori] = Number(row.jumlah);
  });

  const diminum = Number(drinkRows.find((row) => row.status === 'diminum')?.jumlah || 0);
  const terlewat = Number(drinkRows.find((row) => row.status === 'terlewat')?.jumlah || 0);
  const totalMinum = diminum + terlewat;
  const sesi = await getSesiStats();

  return res.json({
    totalSiswi: Number(totalSiswi.total),
    sudahSkrining: Number(progress.total),
    belumSkrining: Math.max(Number(totalSiswi.total) - Number(progress.total), 0),
    sebaranStatus,
    kepatuhan: {
      diminum,
      terlewat,
      persentase: totalMinum ? Math.round((diminum / totalMinum) * 100) : 0,
    },
    sesiAktif: sesi.find((item) => item.status === 'aktif') || null,
    totalSesi: sesi.length,
  });
};

const sesi = async (req, res) => {
  const data = await getSesiStats();
  return res.json({ sesi: data });
};

const kader = async (req, res) => {
  const data = await getSesiStats();
  return res.json({
    sesi: data,
    sesiAktif: data.find((item) => item.status === 'aktif') || null,
  });
};

const detailSiswi = async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT s.id, s.user_id, u.nama, u.email, u.is_active, s.nis, s.tanggal_lahir, s.no_hp
     FROM siswi s JOIN users u ON u.id = s.user_id WHERE s.id = ?`,
    [req.params.id]
  );
  if (rows.length === 0) {
    return res.status(404).json({ error: `Siswi ${req.params.id} tidak ditemukan` });
  }

  const [skriningRows] = await pool.execute(
    `SELECT sk.*, uk.nama AS nama_kader, ss.nomor_sesi
     FROM skrining sk
     LEFT JOIN kader k ON k.id = sk.kader_id
     LEFT JOIN users uk ON uk.id = k.user_id
     LEFT JOIN sesi_skrining ss ON ss.id = sk.sesi_id
     WHERE sk.siswi_id = ? ORDER BY sk.tanggal_skrining DESC, sk.id DESC`,
    [req.params.id]
  );
  const [minumRows] = await pool.execute(
    `SELECT m.*, u.nama AS nama_siswi
     FROM minum_obat m
     JOIN siswi s ON s.id = m.siswi_id
     JOIN users u ON u.id = s.user_id
     WHERE m.siswi_id = ? ORDER BY m.tanggal_minum DESC, m.id DESC`,
    [req.params.id]
  );

  return res.json({
    siswi: siswiOut(rows[0]),
    skrining: skriningRows.map(skriningOut),
    minum: minumRows.map(minumOut),
  });
};

module.exports = { dashboard, sesi, kader, detailSiswi };
