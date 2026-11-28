const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '..', '.env') });

async function main() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    multipleStatements: true,
  });

  try {
    await connection.query(sql);
    console.log('Schema berhasil dipasang ulang (7 tabel + data contoh).');
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error('Gagal memasang schema:', error.message);
  process.exitCode = 1;
});
