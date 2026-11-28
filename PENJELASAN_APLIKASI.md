# Panduan & Dokumentasi Aplikasi Anemia Vision

Sistem skrining dan deteksi dini anemia non-invasif berbasis AI di lingkungan sekolah.

## 1. Ringkasan Aplikasi

Anemia Vision membantu siswi melakukan skrining mandiri, kader mengelola skrining sesi, sekolah memantau hasil skrining kader, dan admin mengelola seluruh data sistem.

Masalah yang diatasi:

- Pemeriksaan anemia konvensional memerlukan pengambilan darah dan alat laboratorium.
- Siswi sering tidak menyadari gejala anemia hingga kondisinya memburuk.
- Sekolah perlu melihat data agregat tanpa membaca detail skrining mandiri siswi.

Solusi:

1. Skrining mandiri siswi menggunakan kamera konjungtiva dan kuesioner klinis. Data disimpan terpisah di tabel `self_screenings`.
2. Kader membuat `sessions`, menginput skrining siswi secara massal ke `screenings`, dan mencatat pemberian obat/rujukan di `interventions`.
3. Sekolah hanya melihat data yang berasal dari kader: `screenings`, `sessions`, dan `interventions`.
4. Admin memiliki akses CRUD penuh ke seluruh entitas utama.

## 2. Arsitektur & Teknologi

- Frontend: React Native 0.81.5, Expo SDK 54, Expo Router 6.
- Backend: Express + JWT + role guard.
- Database: MySQL (`anemiasvision` / skema di `backend/src/db/schema.sql`).
- Kamera: `expo-camera` (`CameraView`).
- Penyimpanan sesi: `expo-secure-store` dengan fallback `AsyncStorage` untuk web.
- Visualisasi: `react-native-chart-kit` dan `react-native-svg`.
- Ikon: `lucide-react-native`.

Struktur utama:

```text
src/app/_layout.jsx              AuthContext, proteksi route, redirect per role
src/app/(siswi)/                 Beranda, riwayat, kamera skrining mandiri, profil
src/app/(kader)/                 Beranda, riwayat, sesi, kamera, prioritas, profil
src/app/(sekolah)/               Dashboard, riwayat, prioritas, admin, profil
src/components/atoms/            Button, Badge, EmptyState, LoadingView, dll
src/components/molecules/        SegmentedControl, SymptomChip, ScreeningListItem, dll
src/components/organisms/        PageHeader, ClinicalForm, ScanResultView, dll
src/constants/                   colors.js, anemia.js, roleTabs.js, tabBar.js
src/utils/storage.js             Wrapper API frontend
backend/src/routes/index.js       Definisi endpoint dan role guard
backend/src/controllers/          Logika screenings, sessions, selfScreenings, interventions, users
backend/src/db/schema.sql         Skema tabel dan data awal
```

## 3. Peran Pengguna

Aplikasi memiliki 4 peran. Peran TBMs sudah dihapus.

| Role | Grup Rute | Kemampuan Utama |
| :--- | :--- | :--- |
| `siswi` | `src/app/(siswi)/` | Skrining mandiri, melihat riwayat sendiri, lapor hasil Sedang/Berat ke kader, melihat status tindak lanjut. |
| `kader` | `src/app/(kader)/` | Buat sesi, input skrining massal, melihat laporan siswi, memberi obat/TTD, mencatat rujukan. |
| `sekolah` | `src/app/(sekolah)/` | Dashboard statistik, riwayat skrining kader, prioritas kasus berat. Tidak dapat membaca skrining mandiri siswi. |
| `admin` | `src/app/(sekolah)/admin.jsx` | Semua akses sekolah + CRUD users, sessions, screenings, self-screenings, interventions + sinkronisasi/clear + retrain model. |

### 3.1 Siswi

- Skrining mandiri disimpan ke `POST /api/self-screenings`.
- Jika hasil `Sedang` atau `Berat`, siswi menekan tombol lapor.
- Laporan mengubah `reported = 1` dan membuat/memperbarui `interventions` dengan status `menunggu`.
- Riwayat siswi menampilkan skrining mandiri dan status tindak lanjutnya.

### 3.2 Kader

- Membuat sesi melalui `POST /api/sessions` dengan jadwal, jam mulai, jam selesai, dan status.
- Kamera kader mewajibkan pemilihan sesi sebelum menyimpan skrining.
- Data skrining tersimpan di `screenings` dengan `session_id` dan nama sesi.
- Halaman Sesi menampilkan hitungan per sesi melalui `GET /api/sessions/:id/statistics`.
- Halaman Prioritas menampilkan laporan siswi yang menunggu, lalu kader mencatat `obat_diberikan` atau `dirujuk`.

### 3.3 Sekolah

- Dashboard menampilkan total skrining kader, prevalensi anemia, jumlah kasus berat, dan status tindak lanjut.
- Riwayat menampilkan skrining kader per ID siswi beserta tindak lanjutnya.
- Prioritas menampilkan kasus `Berat` dari sesi kader.
- Sekolah tidak memiliki endpoint untuk `/self-screenings`, `/users`, `/sync`, `/clear`, atau `/hb-inputs`.

### 3.4 Admin

Panel admin memiliki tab CRUD untuk:

1. `users` — nama, email, kata sandi, role, username, sekolah, status aktif.
2. `sessions` — nama, sekolah, tanggal, jam, status, deskripsi.
3. `screenings` — ID siswi, hasil, sesi, tanggal, waktu, Hb, confidence, sinkronisasi, jawaban.
4. `selfScreenings` — skrining mandiri siswi dan tombol lapor ke kader.
5. `interventions` — tindak lanjut, obat/TTD, catatan, dan status.

Panel admin juga menyediakan retrain model simulasi, sinkronisasi pending, dan pembersihan database.

## 4. Alur Kerja Sistem

### 4.1 Skrining Mandiri Siswi

```text
Siswi buka kamera
  -> ambil foto konjungtiva
  -> jika terindikasi anemia, isi 7 pertanyaan klinis
  -> hasil disimpan ke self_screenings
  -> jika Sedang/Berat, siswi lapor ke kader
  -> interventions dibuat dengan status menunggu
  -> kader memberi obat/TTD atau merujuk
```

### 4.2 Skrining Sesi Kader

```text
Kader buat sesi
  -> pilih sesi di kamera
  -> input AV ID siswi
  -> ambil foto dan isi kuesioner
  -> hasil disimpan ke screenings dengan session_id
  -> halaman Sesi menampilkan statistik per sesi
  -> kasus Berat muncul di Prioritas
```

### 4.3 Pemantauan Sekolah

```text
Sekolah membuka dashboard
  -> GET /screenings, /sessions, /interventions
  -> grafik sebaran risiko dan prevalensi per sesi
  -> prioritas kasus Berat dari skrining kader
  -> tidak ada pembacaan /self-screenings
```

### 4.4 Aturan Privasi Data

- `self_screenings` hanya bisa dibaca oleh `siswi`, `kader`, dan `admin`.
- Kader hanya melihat skrining mandiri yang sudah `reported = 1`.
- Sekolah dilarang mengakses `GET /self-screenings` oleh role guard.
- Sekolah tetap melihat `interventions` karena itu adalah catatan tindak lanjut kader.

## 5. Skema Data Utama

| Tabel | Fungsi | Field Utama |
| :--- | :--- | :--- |
| `users` | Akun dan peran | `id`, `av_id`, `username`, `email`, `name`, `role`, `school`, `active` |
| `sessions` | Jadwal skrining kader | `id`, `name`, `school`, `scheduled_date`, `start_time`, `end_time`, `status`, `description` |
| `screenings` | Hasil skrining sesi kader | `id`, `student_id`, `session_id`, `result`, `hb_value`, `confidence`, `sync_status`, `answers` |
| `self_screenings` | Skrining mandiri siswi | `id`, `student_id`, `result`, `reported`, `reported_at`, `sync_status`, `answers` |
| `interventions` | Tindak lanjut kader | `id`, `self_screening_id`, `screening_id`, `student_id`, `session_id`, `source`, `status`, `medicine`, `medicine_given_at`, `given_by`, `notes` |
| `hb_inputs` | Nilai Hb laboratorium | `id`, `student_id`, `hb_value`, `date`, `sync_status` |

Contoh payload skrining kader:

```json
{
  "studentId": "AV-0007",
  "sessionId": 1,
  "session": "Sesi 1",
  "result": "Ringan",
  "date": "22/06/2026",
  "time": "10:30",
  "confidence": 83.2,
  "hbValue": 11.2,
  "syncStatus": "synced",
  "answers": {}
}
```

Contoh payload intervensi:

```json
{
  "selfScreeningId": 3,
  "source": "mandiri",
  "result": "Sedang",
  "status": "obat_diberikan",
  "medicine": "Tablet Tambah Darah (TTD)",
  "notes": "TTD diberikan oleh kader UKS"
}
```

## 6. Endpoint API

Semua endpoint berada di bawah prefix `/api`.

| Endpoint | Diizinkan Untuk | Fungsi |
| :--- | :--- | :--- |
| `POST /auth/register` | Publik | Registrasi siswi |
| `POST /auth/login` | Publik | Login |
| `GET /auth/me` | Semua role | Data user aktif |
| `GET /screenings` | Semua role | Lihat skrining kader |
| `POST/PUT/DELETE /screenings` | Admin | CRUD skrining kader |
| `GET /sessions` | Semua role | Lihat sesi |
| `GET /sessions/:id/statistics` | Semua role | Statistik sesi |
| `POST/PUT/DELETE /sessions` | Kader, admin | CRUD sesi |
| `GET /self-screenings` | Siswi, kader, admin | Lihat skrining mandiri sesuai scope |
| `POST/PUT/DELETE /self-screenings` | Siswi, admin | Kelola skrining mandiri |
| `POST /self-screenings/:id/report` | Siswi, admin | Lapor ke kader |
| `GET /interventions` | Semua role | Lihat tindak lanjut |
| `POST/PUT/DELETE /interventions` | Kader, admin, siswi sesuai aturan | Kelola tindak lanjut |
| `GET/POST/PUT/DELETE /users` | Admin | Kelola akun |
| `POST /sync` | Admin | Sinkronisasi massal |
| `POST /clear` | Admin | Bersihkan data skrining/Tindak lanjut/sesi/Hb |

## 7. Uji Coba

Jalankan backend dan aplikasi:

```bash
npm run api
npx expo start
```

Akun demo:

| Role | Email | Username | Password |
| :--- | :--- | :--- | :--- |
| Siswi | `siswi@anemiavision.test` | - | `siswi123` |
| Kader | `kader@anemiavision.test` | `kader1` | `kader123` |
| Sekolah | `sekolah@anemiavision.test` | `sekolah1` | `sekolah123` |
| Admin | `admin@anemiavision.test` | `admin1` | `admin123` |

Alur uji singkat:

1. Login sebagai siswi, lakukan skrining mandiri, lalu lapor jika hasilnya `Sedang` atau `Berat`.
2. Login sebagai kader, buat sesi, lalu input skrining massal pada sesi tersebut.
3. Di halaman Prioritas kader, beri TTD atau tandai rujukan.
4. Login sebagai sekolah dan pastikan dashboard/riwayat hanya menampilkan data kader.
5. Login sebagai admin dan coba CRUD pada kelima entitas di panel admin.
