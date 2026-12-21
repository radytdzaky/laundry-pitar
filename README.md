# Laundry Pitar — UAS Pemrograman API (PMI 1326)

PHP + MySQL, frontend HTML/CSS/JS biasa, fitur AI lewat OmniRoute.

## Struktur
```
index.html, style.css, app.js   -> tampilan (frontend)
api/_lib.php                    -> koneksi DB, sesi, helper JSON
api/config.php                  -> konfigurasi (key dari environment)
api/*.php                       -> endpoint API (lihat ENDPOINTS.md)
cli/seed_users.php              -> membuat akun petugas
db.sql                          -> skema database
```

## Cara menjalankan
1. Buat database: `mysql -u root -p < db.sql`
2. Atur environment (jangan tulis key di file):
   ```
   export DB_USER=root DB_PASS=...
   export OMNI_API_KEY=...        # dari ruang ujian
   export OMNI_MODEL=...          # dari ruang ujian
   ```
3. Buat akun petugas: `php cli/seed_users.php "pitar|Pitar|kataSandiKuat1"`
4. Jalankan: `php -S localhost:8000` lalu buka http://localhost:8000

## Catatan keamanan
- Kata sandi disimpan sebagai hash (`password_hash`).
- Semua query memakai prepared statement (PDO).
- API key hanya dibaca di server; tidak ada di JavaScript browser dan tidak ikut dikumpulkan.
- Keluaran AI hanya saran; petugas memeriksa dulu. Jika AI gagal, pesanan tetap bisa disimpan dengan kategori manual.
