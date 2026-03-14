# 📘 PANDUAN LENGKAP SMART BUFFET SYSTEM

> Sistem Otomasi Prasmanan Berbasis RFID dan Sensor Berat  
> Versi: Smart Buffet Pro v2.0

---

## DAFTAR ISI

1. [Fungsi Setiap Menu](#1-fungsi-setiap-menu)
2. [Panduan Setting Awal](#2-panduan-setting-awal)
3. [Cara Pengoperasian](#3-cara-pengoperasian)
4. [Wiring Diagram](#4-wiring-diagram)
5. [Troubleshooting](#5-troubleshooting)

---

## 1. FUNGSI SETIAP MENU

### 1.1 Dashboard (`/`)
**Fungsi:** Halaman utama yang menampilkan ringkasan operasional restoran secara real-time.

| Komponen | Keterangan |
|----------|-----------|
| Penjualan Hari Ini | Total pendapatan hari ini dalam Rupiah |
| Jumlah Transaksi | Total transaksi yang sudah diproses |
| Food Counter Aktif | Jumlah food counter yang online dari total food counter |
| Item Terlaris | Makanan yang paling banyak diambil pelanggan |
| Pendapatan Harian | Grafik bar pendapatan per hari |
| Makanan Terpopuler | Ranking makanan berdasarkan revenue |
| Status Food Counter | Grid status masing-masing food counter (Siap/Aktif/Selesai/Offline) |
| Transaksi Terbaru | Daftar transaksi terakhir dengan waktu dan food counter |

---

### 1.2 Manajemen Food Counter (`/admin`)
**Fungsi:** Mendaftarkan, mengelola, dan mengontrol food counter makanan.

| Fitur | Keterangan |
|-------|-----------|
| Tambah Food Counter | Daftarkan food counter baru (nama, tipe SINGLE/MULTI) |
| Buka Display | Link langsung ke halaman display TV/tablet food counter tersebut |
| Reset | Kirim perintah reset timbangan ke food counter (tare ulang) |
| Isi Ulang | Kirim perintah maintenance (pause sesi, tare, lalu lanjutkan) |
| Edit Menu | Atur item makanan, harga per gram, dan mapping port sensor |

**Tipe Food Counter:**
- **SINGLE** — 1 loadcell, 1 jenis makanan
- **MULTI** — 3 loadcell, 3 jenis makanan berbeda

---

### 1.3 Item Makanan (`/admin/foods`)
**Fungsi:** Melihat seluruh daftar item makanan yang terdaftar di semua food counter.

- Menampilkan nama makanan, nama food counter, port sensor (P1/P2/P3), dan harga per gram
- Fitur pencarian berdasarkan nama makanan atau nama food counter
- Data otomatis diambil dari konfigurasi menu masing-masing food counter

---

### 1.4 Harga Makanan (`/admin/pricing`)
**Fungsi:** Mengatur harga default per gram dan melihat daftar harga seluruh item.

| Fitur | Keterangan |
|-------|-----------|
| Harga Default | Harga fallback (Rp/gram) jika item belum punya harga individual |
| Daftar Harga | Kartu harga masing-masing makanan dengan nama food counter |

---

### 1.5 Registrasi RFID Nampan (`/rfid`)
**Fungsi:** Mendaftarkan dan mengelola kartu RFID yang digunakan pada nampan pelanggan.

| Fitur | Keterangan |
|-------|-----------|
| Daftarkan Kartu | Input UID RFID (scan/manual) dan nama pemilik/nampan |
| Tabel RFID | Daftar semua kartu terdaftar dengan UID, nama, dan tanggal |
| Hapus Kartu | Hapus registrasi kartu RFID |
| Pencarian | Cari kartu berdasarkan UID atau nama |

---

### 1.6 Manajemen Pengguna (`/admin/users`)
**Fungsi:** Menampilkan informasi pengguna administrator sistem.

- Saat ini menggunakan admin tunggal
- Fitur multi-user akan tersedia pada versi berikutnya

---

### 1.7 POS Kasir (`/cashier`)
**Fungsi:** Antarmuka kasir untuk memproses pembayaran pelanggan.

| Fitur | Keterangan |
|-------|-----------|
| Scan Nampan | Input RFID otomatis atau manual untuk identifikasi pelanggan |
| Info Pelanggan | Nama dan ID tag dari kartu yang di-scan |
| Daftar Item | Semua makanan yang diambil pelanggan dengan berat dan harga |
| Ringkasan Pesanan | Total pembayaran dengan tombol Bayar |
| Scan Berikutnya | Reset scanner untuk pelanggan berikutnya |

---

### 1.8 Display Food Counter (`/display/stations`)
**Fungsi:** Daftar semua food counter dengan link untuk membuka display fullscreen.

- Setiap kartu food counter memiliki tombol "Buka Display" yang membuka halaman fullscreen
- URL display: `/counter/{ID}/display`

---

### 1.9 Display Kasir (`/display/kasir`)
**Fungsi:** Tampilan layar TV menghadap pelanggan yang menunjukkan tagihan.

- Font sangat besar agar terbaca dari jauh
- Menampilkan item, berat, harga, dan total pembayaran
- Update otomatis setelah scan RFID

---

### 1.10 Analitik Penjualan (`/analytics`)
**Fungsi:** Analisis keuangan dan performa penjualan restoran.

| Komponen | Keterangan |
|----------|-----------|
| Total Pendapatan | Akumulasi seluruh transaksi |
| Rata-rata per Transaksi | Pendapatan dibagi jumlah transaksi |
| Riwayat Harian | Grafik bar pendapatan per hari |
| Top Makanan | Ranking makanan berdasarkan revenue |
| Performa Food Counter | Grid performa masing-masing food counter (transaksi + revenue) |

---

### 1.11 Deteksi Fraud (`/analytics/fraud`)
**Fungsi:** Mendeteksi anomali transaksi secara otomatis.

| Deteksi | Keterangan |
|---------|-----------|
| Berat Negatif | Item dengan berat < 0 (kemungkinan pengembalian/manipulasi) |
| Berat Ekstrem | Item dengan berat > 5000g (kemungkinan error sensor) |
| Status Keamanan | Badge "Aman" (hijau) atau "Perlu Perhatian" (kuning) |

---

### 1.12 Analitik Food Waste (`/analytics/waste`)
**Fungsi:** Tracking efisiensi penggunaan bahan makanan.

- Total berat terjual seluruh item
- Distribusi konsumsi per item dalam grafik bar horizontal
- Indikator efisiensi operasional

---

### 1.13 Log Kalibrasi (`/admin/calibration`)
**Fungsi:** Monitor status kalibrasi sensor dan kirim perintah kalibrasi ulang.

| Fitur | Keterangan |
|-------|-----------|
| Status Kalibrasi | Apakah sensor food counter sudah terkalibrasi |
| Jumlah Sensor | Berdasarkan tipe food counter (1 atau 3 loadcell) |
| Kalibrasi Ulang | Tombol untuk mengirim perintah kalibrasi ke firmware |

---

### 1.14 Pengaturan Sistem (`/settings`)
**Fungsi:** Konfigurasi global sistem Smart Buffet.

| Fitur | Keterangan |
|-------|-----------|
| Harga Default/gram | Harga fallback untuk item tanpa harga individual |
| Info Versi | Versi aplikasi saat ini |
| Status Backend | Indikator koneksi ke server backend |
| Database | Jenis database yang digunakan |
| API Endpoint | Alamat server API backend |

---

## 2. PANDUAN SETTING AWAL

### 2.1 Persyaratan Hardware

| Komponen | Jumlah | Keterangan |
|----------|--------|-----------|
| ESP32 DevKit | 1 per food counter | Mikrokontroler utama |
| RFID UHF Reader | 1 per food counter | Serial UART 9600 baud |
| HX711 Module | 1-3 per food counter | Amplifier loadcell |
| Loadcell 5kg/10kg | 1-3 per food counter | Sensor berat |
| LED Indikator | 1 per food counter | Status sesi (GPIO2) |
| Power Supply 5V | 1 per food counter | Untuk ESP32 |
| Kartu RFID UHF | Sesuai kebutuhan | Ditempel di setiap nampan |

### 2.2 Persyaratan Software

| Software | Versi | Keterangan |
|----------|-------|-----------|
| Python | 3.8+ | Backend server |
| Node.js | 18+ | Frontend build |
| PlatformIO / Arduino IDE | Latest | Upload firmware |

### 2.3 Langkah Instalasi Backend

```bash
# 1. Masuk ke folder backend
cd backend

# 2. Install dependensi Python
pip install flask flask-cors flask-sqlalchemy

# 3. Jalankan server backend
python3 app.py
# Server akan berjalan di http://0.0.0.0:5000
```

### 2.4 Langkah Instalasi Frontend

```bash
# 1. Masuk ke folder frontend
cd frontend

# 2. Install dependensi Node.js
npm install

# 3. Jalankan server development
npm run dev
# Frontend akan berjalan di http://localhost:3000
```

### 2.5 Konfigurasi Firmware

Edit file `firmware/src/config.h`:

```cpp
// ======= WAJIB DIUBAH =======

// WiFi restoran Anda
#define WIFI_SSID       "Nama_WiFi_Anda"
#define WIFI_PASSWORD   "Password_WiFi_Anda"

// Alamat IP komputer server
#define SERVER_URL      "http://192.168.1.100:5000"

// ID unik food counter ini (1, 2, 3, dst.)
#define COUNTER_ID      1

// Tipe food counter:
// 1 = Single (1 jenis makanan)
// 2 = Multi  (3 jenis makanan)
#define COUNTER_TYPE    1
```

### 2.6 Upload Firmware ke ESP32

```bash
# Menggunakan PlatformIO
cd firmware
pio run --target upload

# Atau menggunakan Arduino IDE:
# 1. Buka firmware/src/main.cpp
# 2. Pilih Board: ESP32 Dev Module
# 3. Pilih Port: COM yang sesuai
# 4. Klik Upload
```

### 2.7 Setting Awal di Dashboard

Setelah backend dan frontend berjalan:

1. **Buka Dashboard** → `http://localhost:3000`
2. **Daftarkan Food Counter** → Menu "Manajemen Food Counter" → Klik "Tambah Food Counter"
   - Isi nama food counter (contoh: "Food Counter Daging")
   - Pilih tipe: Single atau Multi Loadcell
   - Klik "Simpan"
3. **Konfigurasi Menu Makanan** → Klik "Edit Menu" pada food counter
   - Isi nama makanan (contoh: "Wagyu A5")
   - Isi harga per gram (contoh: 150)
   - Pilih port sensor (P1, P2, P3)
   - Klik "Simpan Menu"
4. **Daftarkan RFID Nampan** → Menu "Registrasi RFID"
   - Scan kartu RFID atau input UID manual
   - Isi nama pemilik/nampan (contoh: "Nampan A-01")
   - Klik "Daftarkan Kartu"
5. **Atur Harga Default** → Menu "Pengaturan Sistem"
1.  **Buka Dashboard** → `http://localhost:3000`
2.  **Daftarkan Food Counter** → Menu "Manajemen Food Counter" → Klik "Tambah Food Counter"
    - Isi nama food counter (contoh: "Food Counter Daging")
    - Pilih tipe: Single atau Multi Loadcell
    - Klik "Simpan"
3.  **Konfigurasi Menu Makanan** → Klik "Edit Menu" pada food counter
    - Isi nama makanan (contoh: "Wagyu A5")
    - Isi harga per gram (contoh: 150)
    - Pilih port sensor (P1, P2, P3)
    - Klik "Simpan Menu"
4.  **Daftarkan RFID Nampan** → Menu "Registrasi RFID"
    - Scan kartu RFID atau input UID manual
    - Isi nama pemilik/nampan (contoh: "Nampan A-01")
    - Klik "Daftarkan Kartu"
5.  **Atur Harga Default** → Menu "Pengaturan Sistem"
    - Isi harga default per gram (contoh: 100)
    - Klik "Simpan Konfigurasi"

---

## 3. CARA PENGOPERASIAN

### 3.1 Alur Operasi Normal

```
Pelanggan datang
       ↓
Nampan diletakkan di food counter
       ↓
RFID Reader mendeteksi tag → LED menyala
       ↓
Firmware catat berat awal (tare)
       ↓
Pelanggan mengambil makanan
       ↓
3 detik tanpa deteksi tag → sesi selesai
       ↓
Firmware hitung selisih berat
       ↓
Data dikirim ke server (POST /api/transaction)
       ↓
Kasir scan nampan di POS → total muncul otomatis
       ↓
Pembayaran selesai
```

### 3.2 Operasi Kasir

1. Buka halaman **POS Kasir** (`/cashier`)
2. **Scan nampan** RFID pelanggan di reader kasir → Data otomatis muncul
3. Periksa daftar item: nama makanan, berat (gram), harga
4. Klik **"Bayar"** untuk menyelesaikan transaksi
5. Klik **"Scan Berikutnya"** untuk pelanggan selanjutnya

### 3.3 Operasi Display Food Counter

1. Buka halaman **Display Food Counter** → klik "Buka Display"
2. Tampilkan di tablet/TV di dekat food counter makanan
3. Display akan menampilkan:
   - **SIAP** — Menunggu nampan pelanggan
   - **DALAM SESI** — Pelanggan sedang mengambil makanan
   - **TERIMA KASIH** — Transaksi selesai dan data tercatat

### 3.4 Operasi Display Kasir (Layar Pelanggan)

1. Buka halaman **Display Kasir** (`/display/kasir`)
2. Sambungkan ke monitor/TV yang menghadap pelanggan
3. Saat nampan di-scan di kasir, tagihan otomatis muncul di layar
4. Pelanggan dapat melihat item, berat, dan total pembayaran

### 3.5 Operasi Maintenance

| Aksi | Cara |
|------|------|
| **Reset Timbangan** | Menu "Manajemen Food Counter" → klik "Reset" pada food counter |
| **Mode Isi Ulang** | Menu "Manajemen Food Counter" → klik "Isi Ulang" → Food Counter berhenti menerima sesi sementara |
| **Kalibrasi Sensor** | Menu "Log Kalibrasi" → klik "Kalibrasi Ulang" |

### 3.6 Monitoring & Analitik

| Kebutuhan | Menu |
|-----------|------|
| Lihat pendapatan hari ini | Dashboard |
| Analisis penjualan detail | Analitik Penjualan |
| Cek anomali/fraud | Deteksi Fraud |
| Tracking food waste | Analitik Food Waste |
| Status kalibrasi sensor | Log Kalibrasi |

---

## 4. WIRING DIAGRAM

### 4.1 Food Counter Single Loadcell

```
┌─────────────────────────────────────────────────────────┐
│                     ESP32 DevKit                        │
│                                                         │
│  ┌──────────────┐    ┌──────────────┐                   │
│  │  RFID Reader │    │   HX711 #1   │    ┌──────────┐  │
│  │  (UHF UART)  │    │  (Loadcell)  │    │   LED    │  │
│  │              │    │              │    │          │  │
│  │  TX ──→ G16  │    │  DT  ──→ G32│    │  + → G2  │  │
│  │  RX ──→ G17  │    │  SCK ──→ G33│    │  - → GND │  │
│  │  VCC → 5V    │    │  VCC → 3.3V │    └──────────┘  │
│  │  GND → GND   │    │  GND → GND  │                   │
│  └──────────────┘    └──────┬───────┘                   │
│                             │                            │
│                       ┌─────┴─────┐                      │
│                       │ Loadcell  │                      │
│                       │  5-10 kg  │                      │
│                       │ (4 kabel) │                      │
│                       │ E+,E-,A+,A-│                     │
│                       └───────────┘                      │
│                                                         │
│  Power: USB 5V atau adaptor 5V                          │
└─────────────────────────────────────────────────────────┘
```

### 4.2 Food Counter Multi Loadcell (3 Item)

```
┌───────────────────────────────────────────────────────────────┐
│                        ESP32 DevKit                           │
│                                                               │
│  ┌──────────────┐                                             │
│  │  RFID Reader │   ┌──────────┐  ┌──────────┐  ┌──────────┐│
│  │  (UHF UART)  │   │ HX711 #1 │  │ HX711 #2 │  │ HX711 #3 ││
│  │              │   │          │  │          │  │          ││
│  │  TX ──→ G16  │   │ DT → G32 │  │ DT → G25 │  │ DT → G27 ││
│  │  RX ──→ G17  │   │SCK→ G33 │  │SCK→ G26 │  │SCK→ G14 ││
│  │  VCC → 5V    │   │VCC→3.3V │  │VCC→3.3V │  │VCC→3.3V ││
│  │  GND → GND   │   │GND→ GND │  │GND→ GND │  │GND→ GND ││
│  └──────────────┘   └────┬─────┘  └────┬─────┘  └────┬─────┘│
│                          │             │             │       │
│    ┌─────────┐     ┌─────┴───┐   ┌─────┴───┐   ┌─────┴───┐  │
│    │  LED    │     │Loadcell │   │Loadcell │   │Loadcell │  │
│    │ + → G2  │     │ Port 1  │   │ Port 2  │   │ Port 3  │  │
│    │ - → GND │     │(Daging) │   │(Sayur)  │   │ (Nasi)  │  │
│    └─────────┘     └─────────┘   └─────────┘   └─────────┘  │
│                                                               │
│  Power: USB 5V atau adaptor 5V                                │
└───────────────────────────────────────────────────────────────┘
```

### 4.3 Tabel Pin ESP32

| Fungsi | GPIO Pin | Keterangan |
|--------|----------|-----------|
| RFID RX | GPIO16 | Menerima data dari RFID reader |
| RFID TX | GPIO17 | Mengirim data ke RFID reader |
| LED Indikator | GPIO2 | LED built-in ESP32 |
| Scale 1 DT | GPIO32 | Data loadcell utama |
| Scale 1 SCK | GPIO33 | Clock loadcell utama |
| Scale 2 DT | GPIO25 | Data loadcell ke-2 (MULTI only) |
| Scale 2 SCK | GPIO26 | Clock loadcell ke-2 (MULTI only) |
| Scale 3 DT | GPIO27 | Data loadcell ke-3 (MULTI only) |
| Scale 3 SCK | GPIO14 | Clock loadcell ke-3 (MULTI only) |

### 4.4 Koneksi Loadcell ke HX711

```
  Loadcell (4 kabel)         HX711 Module
  ──────────────────         ────────────
  Merah   (E+)  ───────────→  E+
  Hitam   (E-)  ───────────→  E-
  Putih   (A-)  ───────────→  A-
  Hijau   (A+)  ───────────→  A+
```

### 4.5 Diagram Jaringan Keseluruhan

```
    ┌─────────────────────────────────────────────────────────┐
    │                    JARINGAN WiFi                         │
    │              (Router / Access Point)                     │
    │                                                         │
    │   ┌──────────┐  ┌──────────┐  ┌──────────┐             │
    │   │ Food Counter  │  │ Food Counter  │  │ Food Counter  │ ... N unit  │
    │   │    1     │  │    2     │  │    3     │             │
    │   │ (ESP32)  │  │ (ESP32)  │  │ (ESP32)  │             │
    │   └────┬─────┘  └────┬─────┘  └────┬─────┘             │
    │        │ WiFi        │ WiFi        │ WiFi               │
    │        └──────┬──────┘──────┬──────┘                    │
    │               │             │                            │
    │         ┌─────┴─────────────┴──────┐                    │
    │         │   BACKEND SERVER         │                    │
    │         │   (Python Flask)         │                    │
    │         │   Port 5000              │                    │
    │         │   + SQLite Database      │                    │
    │         └─────────┬────────────────┘                    │
    │                   │                                      │
    │         ┌─────────┴────────────────┐                    │
    │         │   FRONTEND SERVER        │                    │
    │         │   (Next.js)              │                    │
    │         │   Port 3000              │                    │
    │         └─────────┬────────────────┘                    │
    │                   │                                      │
    │    ┌──────────┐ ┌─┴────────┐ ┌──────────┐              │
    │    │ PC Kasir │ │ Tablet   │ │ TV       │              │
    │    │ (POS)    │ │ Display  │ │ Display  │              │
    │    │ :3000/   │ │ Food Counter  │ │ Kasir    │              │
    │    │ cashier  │ │          │ │          │              │
    │    └──────────┘ └──────────┘ └──────────┘              │
    └─────────────────────────────────────────────────────────┘
```

---

## 5. TROUBLESHOOTING

| Masalah | Penyebab | Solusi |
|---------|----------|-------|
| ESP32 tidak terhubung WiFi | SSID/password salah | Periksa `config.h`, pastikan SSID dan password benar |
| Berat tidak terbaca | Kabel loadcell longgar | Periksa koneksi 4 kabel loadcell ke HX711 |
| Berat tidak akurat | Belum dikalibrasi | Klik "Kalibrasi Ulang" di menu Log Kalibrasi, atau ubah `set_scale(420.0)` di firmware |
| Transaksi tidak masuk | Server offline | Pastikan `python3 app.py` berjalan, cek IP di `config.h` |
| Transaksi tertunda | WiFi putus sementara | Sistem otomatis menyimpan di buffer (maks 20), dikirim ulang saat online |
| Display kosong | URL salah | Pastikan URL display sesuai format `/counter/{ID}/display` |
| Halaman 404 | Frontend belum di-build | Jalankan `npm run dev` di folder frontend |
| RFID tidak terdeteksi | Baudrate salah | Pastikan RFID reader di 9600 baud, kabel TX/RX tidak tertukar |
| Harga tidak sesuai | Harga belum dikonfigurasi | Edit Menu makanan di "Manajemen Food Counter" dan atur harga per gram |

---

> **Dokumen ini dibuat untuk Smart Buffet Pro v2.0**  
> Untuk bantuan teknis, periksa file `DOKUMENTASI_CARA_KERJA.md` dan `bluepront.md`
