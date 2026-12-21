# Daftar Endpoint API — Laundry Pitar

Semua endpoint (kecuali login) memerlukan sesi login. Body berformat JSON.
Respons galat: `{"ok": false, "error": "pesan"}`.

| No | Metode | Alamat | Fungsi |
|----|--------|--------|--------|
| 1 | POST | `/api/login.php` | Masuk petugas |
| 2 | POST | `/api/logout.php` | Keluar |
| 3 | GET | `/api/customers.php?q=` | Cari pelanggan (nama/HP) |
| 4 | POST | `/api/customers.php` | Tambah pelanggan (HP unik) |
| 5 | GET | `/api/customer_history.php?id=` | Riwayat pesanan pelanggan |
| 6 | GET | `/api/orders.php` | Antrean kerja (kilat dulu, lalu urut masuk) |
| 7 | POST | `/api/orders.php` | Terima cucian baru |
| 8 | POST | `/api/order_update.php` | Ubah status / kategori / saran |
| 9 | POST | `/api/ai_categorize.php` | Analisis catatan dengan AI (OmniRoute) |

## Contoh

**1. POST /api/login.php**
Permintaan: `{"username":"pitar","password":"kataSandiKuat1"}`
Jawaban 200: `{"ok":true,"user":{"id":1,"username":"pitar","nama":"Pitar"}}`

**3. GET /api/customers.php?q=dewi**
Jawaban 200: `{"ok":true,"customers":[{"id":4,"nama":"Dewi Lestari","no_hp":"081200000001","alamat":"Jl. Melati 2"}]}`

**4. POST /api/customers.php**
Permintaan: `{"nama":"Dewi Lestari","no_hp":"0812-0000-0002","alamat":"Jl. Melati 5"}`
Jawaban 201: `{"ok":true,"id":5}`
Jika HP sudah ada, jawaban 409: `{"ok":false,"error":"Nomor HP sudah terdaftar atas nama Dewi Lestari"}`

**5. GET /api/customer_history.php?id=4**
Jawaban 200: `{"ok":true,"customer":{...},"orders":[{"id":12,"created_at":"2026-12-14 09:10:00","berat_kg":"3.50","paket":"kilat","kategori":"noda","status":"diambil"}]}`

**6. GET /api/orders.php**
Jawaban 200: `{"ok":true,"orders":[{"id":12,"nama":"Dewi Lestari","no_hp":"081200000001","berat_kg":"3.50","paket":"kilat","kategori":"noda","saran_penanganan":"Cuci terpisah, jangan digosok keras.","status":"dicuci","created_at":"..."}]}`

**7. POST /api/orders.php**
Permintaan: `{"customer_id":4,"berat_kg":3.5,"paket":"kilat","catatan":"Kemeja putih kena kopi","kategori":"noda","saran_penanganan":"Rendam sebentar sebelum dicuci."}`
Jawaban 201: `{"ok":true,"id":12}`

**8. POST /api/order_update.php**
Permintaan ubah status: `{"id":12,"status":"diseterika"}`
Permintaan ubah kategori: `{"id":12,"kategori":"rawan_luntur"}`
Jika alur tidak valid, jawaban 422: `{"ok":false,"error":"Status tidak bisa diubah dari dicuci ke siap"}`

**9. POST /api/ai_categorize.php**
Permintaan: `{"catatan":"Kemeja putih kena kopi, batik baru lunturan, jangan dicampur"}`
Jawaban 200: `{"ok":true,"kategori":"noda","saran":"Rendam sebentar sebelum dicuci; batik dicuci terpisah."}`
Jika AI gagal, jawaban 503: `{"ok":false,"error":"AI gagal atau lambat. Pilih kategori manual, data tetap bisa disimpan."}`
