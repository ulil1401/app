# Aplikasi Inventori Stok (Android + Server PC)

Aplikasi Android untuk menginput stok inventori yang hasil inputnya tersimpan ke website/database di PC melalui sambungan internet (Wi‑Fi/LAN).

## Isi Proyek

- **`server/`** – Backend Node.js (Express + SQLite) yang berjalan di PC. Menyediakan API REST dan halaman web dashboard.
- **`android-app/`** – Aplikasi Android (Kotlin) untuk input stok dan pengaturan URL server.

## Cara Menjalankan

### 1. Menjalankan Server di PC

Server harus berjalan di PC yang bisa dijangkau dari HP (satu jaringan Wi‑Fi yang sama, atau PC punya IP publik jika dari luar).

```bash
cd server
npm install
npm start
```

Server akan berjalan di **http://0.0.0.0:3000** (port 3000).  
Dari browser di PC: buka **http://localhost:3000** untuk dashboard inventori.

**Firewall:** Pastikan Windows Firewall mengizinkan koneksi masuk pada port **3000**, atau matikan sementara untuk uji.

**Cek IP PC (untuk dipakai di HP):**
- Windows: `ipconfig` → lihat **IPv4 Address** (misalnya `192.168.1.100`).
- URL server untuk HP: `http://192.168.1.100:3000` (ganti dengan IP PC Anda).

### 2. Menjalankan Aplikasi Android

1. Buka folder **`android-app`** di **Android Studio** (File → Open).
2. Tunggu Gradle sync selesai.
3. Sambungkan HP Android (USB debugging) atau pakai emulator.
4. Klik **Run** (ikon hijau) untuk install dan jalankan aplikasi.

**Di HP pertama kali:**
- Buka **Pengaturan** di aplikasi.
- Isi **URL Server** dengan alamat PC, contoh: `http://192.168.1.100:3000` (tanpa garis miring di akhir).
- Klik **Simpan**.

Setelah itu, gunakan **Input Stok** untuk menambah barang. Data akan tersimpan ke database di PC dan bisa dilihat di dashboard browser.

### 3. Melihat Data di PC

- Buka browser di PC, akses: **http://localhost:3000**
- Halaman dashboard menampilkan semua stok yang diinput dari aplikasi Android.
- Klik **Muat Ulang** untuk refresh data.

## API Server (untuk referensi)

| Method | Endpoint       | Keterangan              |
|--------|----------------|--------------------------|
| GET    | `/api/stock`   | Daftar semua stok        |
| GET    | `/api/stock/:id` | Detail stok by ID      |
| POST   | `/api/stock`   | Tambah stok baru         |
| PUT    | `/api/stock/:id` | Update stok            |
| DELETE | `/api/stock/:id` | Hapus stok             |
| GET    | `/api/health`  | Cek server aktif         |

Body **POST /api/stock** (JSON):

- `nama_barang` (wajib)
- `kode_barang` (opsional)
- `jumlah` (wajib, number)
- `satuan` (opsional, default: "pcs")
- `kategori` (opsional)
- `keterangan` (opsional)

## Database

Data disimpan di **`server/inventory.db`** (SQLite). File ini terbentuk otomatis saat server pertama kali dijalankan.

## Kebutuhan

- **PC:** Node.js (versi 18 atau lebih baru disarankan).
- **Android:** Android Studio (untuk build), HP/emulator Android 7+ (API 24+).
- **Jaringan:** HP dan PC dalam jaringan yang sama (Wi‑Fi/LAN), atau PC punya IP publik dan port 3000 di-forward jika akses dari internet.

## Troubleshooting

- **Aplikasi tidak bisa terhubung:** Pastikan URL di Pengaturan benar (`http://IP_PC:3000`), server di PC sedang jalan, dan firewall mengizinkan port 3000.
- **Emulator Android:** Gunakan URL `http://10.0.2.2:3000` (10.0.2.2 = localhost dari emulator).
- **HP dan PC beda jaringan:** Gunakan IP publik PC + port forwarding 3000 di router, atau pakai layanan tunneling (misalnya ngrok) untuk sementara.
