# Wudhu Treatment (wudhu.scientaz.id)

Situs tiga bahasa (Indonesia, Inggris, Arab) untuk artikel penelitian "Optimalisasi Pengolahan Air Limbah Wudu Terintegrasi IoT dan Filter Alami Bertingkat untuk Kolam Ikan, Hidroponik, dan Kebutuhan Sanitasi", KMI Pondok Modern Tazakka. Berisi Beranda, Artikel (13 halaman + PDF), Tim Peneliti, Institusi, Galeri, Dashboard (grafik dan kalkulator), dan Testimoni.

Situs statis (HTML, CSS, JavaScript) tanpa proses build. Dipublikasikan dengan GitHub Pages (branch `main`, folder root) di domain `wudhu.scientaz.id` (lihat `CNAME`).

## Backend (Supabase)

Proyek Supabase: **Website science** (`rxfmwgubbmwlyxeefbdk`). Skema ada di `supabase/wudhu.sql`. Situs memanggil REST API Supabase langsung dari `js/backend.js` memakai kunci *publishable* (publik, aman di browser). Jangan pernah memasukkan service_role / secret key ke repo ini.

| Tabel | Isi | Aturan akses publik |
|---|---|---|
| `wudhu_testimoni` | Testimoni pengunjung | Kirim: boleh (status otomatis `menunggu`). Baca: hanya yang `disetujui`. Ubah/hapus: tidak. |

Dibatasi maksimal 20 kiriman per 10 menit.

### Moderasi

Supabase -> Table Editor -> `wudhu_testimoni` -> ubah kolom `status` dari `menunggu` ke `disetujui` (atau `ditolak`).

## Mencoba di komputer

Jalankan `python3 -m http.server` di folder ini, lalu buka `http://localhost:8000`.
