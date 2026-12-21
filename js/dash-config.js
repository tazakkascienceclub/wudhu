/* =====================================================================================
   AQUANOVA - KONFIGURASI  (file ini satu-satunya yang perlu Anda edit untuk menyambungkan sensor)
   =====================================================================================
   CARA MENGISI (sekitar 5 menit):
   1. Buka https://console.firebase.google.com  -> pilih proyek -> menu "Build" -> "Realtime Database".
   2. Di bagian atas halaman data ada alamat database, contoh:
         https://aquanova-tazakka-default-rtdb.asia-southeast1.firebasedatabase.app
      Salin ke "databaseURL" di bawah (tanpa garis miring di akhir, tanpa /aquanova).
      (Proyek lama berbentuk https://NAMA-PROYEK-default-rtdb.firebaseio.com - cara isinya sama.)
   3. "rootPath" = nama node utama di database. Biarkan "aquanova" jika Anda mengimpor
      file aquanova-firebase-seed.json apa adanya.
   4. TIDAK PERLU apiKey/login di dashboard ini: dashboard hanya MEMBACA, dan aturan database
      mengizinkan baca untuk publik. Yang menulis hanya ESP32 (lihat aquanova-esp32.ino).
   5. Simpan file ini dan terbitkan situs. Tombol Dummy/Asli muncul di dasbor setelah databaseURL diisi.
   ===================================================================================== */
window.AQ_CONFIG = {
  hideSwitchUntilConfigured: true,  // tombol Dummy/Asli baru tampil setelah databaseURL diisi

  firebase: {
    databaseURL: "https://NAMA-PROYEK-default-rtdb.asia-southeast1.firebasedatabase.app",  // <- GANTI
    rootPath: "aquanova"                                  // node utama di database
  },

  defaultMode: "dummy",      // "dummy" = data contoh bawaan | "asli" = data dari Firebase.
                             // Pilihan pengunjung (tombol Dummy/Asli) tersimpan di browsernya;
                             // tambahkan ?mode=asli di alamat halaman untuk memaksa satu mode.
  allowModeSwitch: true,     // false = sembunyikan tombol Dummy/Asli (mode tetap defaultMode)

  offlineAfterSec: 90,       // tampil "Sensor offline" jika data terakhir lebih tua dari ini (detik).
                             // ESP32 mengirim tiap 10 dtk -> 90 dtk = toleransi 8 kiriman terlewat.
  pollMs: 10000,             // hanya dipakai bila browser tak mendukung streaming: ambil ulang tiap 10 dtk

  timezone: "Asia/Jakarta",  // zona waktu untuk menampilkan "data terakhir"
  timezoneLabel: "WIB",

  /* Angka dashboard mana yang ikut sensor langsung (node "live") pada mode Asli.
     Angka lain (BOD/COD/koliform, uji laju alir, dsb.) berasal dari hasil laboratorium
     dan dibaca dari node "data" - lihat aquanova-firebase-seed.json. */
  liveBind: {
    iot: true,               // tabel "Sensor IoT vs alat acuan" + KPI galat: kekeruhan, pH, volume tangki
                             //   (sensor: turbidity_tank_ntu, ph, volume_l)  - pembanding "acuan" tetap dari data/iot
    removalTurbidity: false  // true = baris "Kekeruhan" pada hasil penyisihan dihitung dari
                             //   sensor kekeruhan sumber vs tangki (turbidity_source_ntu, turbidity_tank_ntu)
  }
};
