# Product Requirement Document (PRD) - AnemiaVision Frontend

Dokumen ini mendefinisikan kebutuhan fungsional dan desain antarmukafrontend AnemiaVision menggunakan React Native dan Expo Router. Fokus utamanya adalah navigasi berbasis peran dan alur layar untuk peran `siswi`, `kader`, `sekolah`, dan `admin`.

## 1. Arsitektur Navigasi Utama

Aplikasi menggunakan Role-Based Bottom Navigation Bar. Setelah login, aplikasi membaca `role` dari akun backend dan memuat grup rute yang sesuai.

| Role | Grup Rute | Tab Utama |
| :--- | :--- | :--- |
| `siswi` | `src/app/(siswi)/` | Beranda, Riwayat, Skrining, Profil |
| `kader` | `src/app/(kader)/` | Beranda, Riwayat, Sesi, Cek Mata, Prioritas, Profil |
| `sekolah` | `src/app/(sekolah)/` | Dashboard, Riwayat, Prioritas, Profil |
| `admin` | `src/app/(sekolah)/admin.jsx` | Dashboard, Riwayat, Prioritas, Admin, Profil |

Tombol Skrining/Cek Mata berada di tengah tab bar dan memakai ikon mata.

## 2. Peta Fitur per Peran

### 2.1 Autentikasi

- Siswi register mandiri dengan email, nama, dan kata sandi.
- Staff login memakai email, username, dan kata sandi.
- Token JWT disimpan di `expo-secure-store` dengan fallback `AsyncStorage` untuk web.
- Role menentukan grup rute setelah login.

### 2.2 Siswi

- Beranda: ringkasan skrining mandiri, status tindak lanjut, CTA skrining.
- Skrining: kamera konjungtiva, kuesioner klinis, simpan ke `self_screenings`.
- Riwayat: daftar skrining mandiri dan status `interventions`.
- Jika hasil `Sedang` atau `Berat`, siswi wajib menekan tombol lapor ke kader.
- Siswi tidak dapat melihat data siswi lain.

### 2.3 Kader

- Beranda: ringkasan sesi aktif, jumlah skrining, jumlah laporan menunggu.
- Riwayat: pencarian AV ID, filter sesi, dan detail skrining.
- Sesi: buat/hapus sesi, lihat statistik per sesi, input skrining massal.
- Cek Mata: wajib memilih sesi sebelum menyimpan hasil skrining.
- Prioritas: daftar laporan siswi dan kasus berat dari sesi; kader mencatat obat/TTD atau rujukan.
- Profil: info akun, sinkronisasi, dan logout.

### 2.4 Sekolah

- Dashboard: total skrining kader, prevalensi anemia, kasus berat, status tindak lanjut, grafik sebaran risiko dan grafik per sesi.
- Riwayat: pencarian AV ID, timeline skrining kader, tindak lanjut, dan tren Hb jika tersedia.
- Prioritas: daftar kasus `Berat` dari skrining kader beserta status tindak lanjut.
- Sekolah tidak melihat skrining mandiri siswi dan tidak memiliki tombol tulis.

### 2.5 Admin

- Dashboard dan riwayat sama seperti sekolah.
- Admin Panel:
  - Status diagnostik AI dan simulasi retrain.
  - CRUD `users`, `sessions`, `screenings`, `selfScreenings`, dan `interventions`.
  - Tombol lapor untuk skrining mandiri yang belum dilaporkan.
  - Sinkronisasi data pending dan pembersihan database.

## 3. Aturan Data

| Entitas | Penulis | Pembaca |
| :--- | :--- | :--- |
| `self_screenings` | Siswi, admin | Siswi pemilik, kader hanya yang dilaporkan, admin |
| `screenings` | Kader, admin | Semua role |
| `sessions` | Kader, admin | Semua role |
| `interventions` | Siswi, kader, admin | Semua role |
| `users` | Admin | Admin |

Sekolah tidak memiliki akses ke endpoint `self-screenings`, `users`, `sync`, `clear`, dan `hb-inputs`.

## 4. Aturan Desain

- Tema medical premium dengan palet teal untuk identitas utama.
- Warna hasil: hijau untuk `No Anemia`, kuning untuk `Ringan`, oranye untuk `Sedang`, merah untuk `Berat`.
- Setiap layar memakai `PageHeader` agar konsisten.
- Daftar kosong memakai `EmptyState`.
- Tombol memakai komponen `Button` dengan varian `primary`, `secondary`, `outline`, `danger`, `dangerOutline`, `success`, dan `ghost`.
- Status sinkronisasi ditampilkan dengan label `Pending` atau `Tersinkronisasi`.

## 5. Validasi

1. Login per role mengarah ke grup rute yang benar.
2. Siswi hanya melihat skrining miliknya.
3. Kader hanya melihat laporan mandiri yang sudah dilaporkan.
4. Sekolah tidak melihat skrining mandiri siswi.
5. Admin dapat membuat, mengubah, dan menghapus kelima entitas utama.
6. Kamera kader menolak menyimpan skrining jika sesi belum dipilih.
7. Grafik sekolah berasal dari data sesi kader, bukan data mandiri siswi.
