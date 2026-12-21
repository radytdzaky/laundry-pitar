# Laundry Pitar — Cara Menjalankan (Studi Kasus 2)

## A. Yang perlu disiapkan
- XAMPP (berisi PHP 8, MySQL, dan phpMyAdmin), atau PHP 8 + MySQL terpisah.
- Pastikan ekstensi `curl` dan `pdo_mysql` aktif di `php.ini`.
- Key dan nama model OmniRoute dari ruang ujian.

## B. Letakkan folder
Ekstrak `laundry-pitar-v2.zip`, lalu pindahkan folder `laundry-pitar-v2` ke:
- Windows (XAMPP): `C:\xampp\htdocs\` — tidak wajib, bisa juga di folder mana saja.
- Ingat lokasi folder itu, karena semua perintah di bawah dijalankan dari dalam folder ini.

## C. Buat database
Pilih salah satu:
- **Terminal:** `mysql -u root -p < db.sql`
- **phpMyAdmin:** buka tab **Import**, pilih `db.sql`, klik **Go**.

Opsional, isi data contoh pelanggan:
- `mysql -u root -p < db_customers.sql`, atau import `db_customers.sql` lewat phpMyAdmin.

## D. Atur environment variable (di terminal yang sama dengan server)
**Windows PowerShell:**
```
$env:DB_USER="root"
$env:DB_PASS=""
$env:OMNI_API_KEY="isi_key_ruang_ujian"
$env:OMNI_MODEL="isi_model_ruang_ujian"
```
**Mac/Linux:**
```
export DB_USER=root DB_PASS="" OMNI_API_KEY="isi_key" OMNI_MODEL="isi_model"
```
Ganti `DB_PASS` jika MySQL Anda memakai password.

## E. Buat akun petugas
```
php cli/seed_users.php "pitar|Pitar|kataSandiKuat1" "baki|Baki|sandiBaki1"
```
Format: `username|nama|kata sandi` (sandi minimal 6 karakter). Setiap `OK:` berarti akun berhasil dibuat.

## F. Jalankan
```
php -S localhost:8000
```
Biarkan terminal ini terbuka, lalu buka **http://localhost:8000** di browser.
Ketik alamat itu sekali saja, jangan menggabungkan dengan alamat lain.

## G. Skenario demo (sesuai rekaman kasus2)
1. **Pelanggan:** tab Pelanggan, tambah pelanggan. Coba nomor HP yang sama, harus muncul "sudah terdaftar".
2. **Terima cucian:** tab Pesanan, cari pelanggan, isi berat, pilih paket, tulis catatan seperti "kemeja putih kena kopi, batik baru lunturan, jangan dicampur".
3. **AI:** tekan *Analisis catatan dengan AI*. Kategori dan saran terisi. Jika gagal, pesan merah muncul dan Anda bisa mengisi manual.
4. **Antrean:** pesanan kilat harus berada di atas. Ubah status sampai *Diambil*, pesanan hilang dari antrean.
5. **Riwayat:** tab Pelanggan, klik nama pelanggan, lihat riwayat pesanannya.

## H. Jika ada masalah
- **"could not find driver"** → aktifkan `pdo_mysql` di php.ini, lalu restart server.
- **"Access denied"** → periksa `DB_USER` dan `DB_PASS`.
- **AI gagal** → cek terminal server. Jika `OMNI_API_KEY` kosong, set ulang variabelnya lalu matikan server (Ctrl+C) dan jalankan lagi.
- **Halaman kosong** → tekan Ctrl+F5, dan pastikan alamatnya `http://localhost:8000` (tidak ada teks tambahan).
