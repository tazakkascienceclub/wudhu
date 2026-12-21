# Wudhu Treatment (wudhu.scientaz.id)

Situs tiga bahasa (Indonesia, Inggris, Arab) untuk artikel penelitian "Optimalisasi Pengolahan Air Limbah Wudu Terintegrasi IoT dan Filter Alami Bertingkat untuk Kolam Ikan, Hidroponik, dan Kebutuhan Sanitasi", KMI Pondok Modern Tazakka. Berisi Beranda, Artikel (13 halaman + PDF), Tim Peneliti, Institusi, Galeri, Dashboard (dasbor AquaNova: indikator, filter, penyisihan polutan, IoT, pakai ulang), dan Testimoni.

Situs statis (HTML, CSS, JavaScript) tanpa proses build. Dipublikasikan dengan GitHub Pages (branch `main`, folder root) di domain `wudhu.scientaz.id` (lihat `CNAME`).

## Backend (Supabase)

Proyek Supabase: **Website science** (`rxfmwgubbmwlyxeefbdk`). Skema ada di `supabase/wudhu.sql`. Situs memanggil REST API Supabase langsung dari `js/backend.js` memakai kunci *publishable* (publik, aman di browser). Jangan pernah memasukkan service_role / secret key ke repo ini.

| Tabel | Isi | Aturan akses publik |
|---|---|---|
| `wudhu_testimoni` | Testimoni pengunjung | Kirim: boleh (status otomatis `menunggu`). Baca: hanya yang `disetujui`. Ubah/hapus: tidak. |

Dibatasi maksimal 20 kiriman per 10 menit.

### Moderasi

Supabase -> Table Editor -> `wudhu_testimoni` -> ubah kolom `status` dari `menunggu` ke `disetujui` (atau `ditolak`).

## Dashboard (dasbor AquaNova)

Halaman Dashboard dipasang oleh `js/dash.js` (data, grafik, dan pembacaan sensor), `css/dash.css` (tema mengikuti tombol tema situs), dan `js/dash-data.js` (data contoh). Teks dasbor berbahasa Indonesia untuk semua bahasa situs.

Dua mode data (tombol Dummy/Asli di bilah dasbor):

* **Dummy**: data contoh bawaan (`js/dash-data.js`).
* **Asli**: membaca Firebase Realtime Database secara langsung (streaming) dan menampilkan status "Sensor online/offline" beserta waktu data terakhir.

Tombol Dummy/Asli baru tampil setelah `databaseURL` diisi di **`js/dash-config.js`** (satu-satunya file yang perlu diubah; ada petunjuk di dalamnya). Alamat `?mode=asli` atau `?mode=dummy` memaksa mode tertentu. Struktur data Firebase, aturan database, dan kode ESP32 ada di paket terpisah (`aquanova-firebase-seed.json`, `database.rules.json`, `aquanova-esp32.ino`).

## Mencoba di komputer

Jalankan `python3 -m http.server` di folder ini, lalu buka `http://localhost:8000`.
