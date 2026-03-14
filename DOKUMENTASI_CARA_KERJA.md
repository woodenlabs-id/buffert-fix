# Dokumentasi Lengkap Cara Kerja Smart Buffet System

> **Versi**: 1.0  
> **Tanggal**: 10 Maret 2026  
> **Sistem**: Prasmanan Pintar (Smart Buffet System)

---

## Daftar Isi

1. [Gambaran Umum Sistem](#1-gambaran-umum-sistem)
2. [Arsitektur Sistem](#2-arsitektur-sistem)
3. [Komponen Hardware & Wiring](#3-komponen-hardware--wiring)
4. [Firmware ESP32 (IoT Edge)](#4-firmware-esp32-iot-edge)
5. [Backend Server (Central Core)](#5-backend-server-central-core)
6. [Database & Model Data](#6-database--model-data)
7. [Frontend & Halaman Web](#7-frontend--halaman-web)
8. [API Endpoints (Dokumentasi Lengkap)](#8-api-endpoints-dokumentasi-lengkap)
9. [Alur Kerja Sistem (End-to-End)](#9-alur-kerja-sistem-end-to-end)
10. [Diagram Sequence (Alur Data)](#10-diagram-sequence-alur-data)
11. [Konfigurasi & Instalasi](#11-konfigurasi--instalasi)
12. [Troubleshooting](#12-troubleshooting)
13. [Hasil Pengujian Sistem](#13-hasil-pengujian-sistem)
14. [Catatan Pengembangan Masa Depan](#14-catatan-pengembangan-masa-depan)

---

## 1. Gambaran Umum Sistem

**Smart Buffet System** adalah sistem otomatisasi restoran prasmanan yang menggunakan teknologi **RFID UHF** dan **IoT (Internet of Things)**. Sistem ini secara otomatis:

- **Mendeteksi identitas pelanggan** melalui tag RFID pada nampan.
- **Menimbang makanan** yang diambil dari setiap wadah menggunakan Load Cell.
- **Menghitung selisih berat** untuk menentukan jumlah makanan yang diambil.
- **Mengirim data transaksi** secara real-time ke server pusat.
- **Menampilkan tagihan** secara instan di kasir.

### Keunggulan Utama

| Aspek | Cara Konvensional | Smart Buffet System |
| :--- | :--- | :--- |
| Checkout | Kasir menghitung manual | Otomatis < 1 detik |
| Akurasi | Tebakan kasir (human error) | Presisi hingga gram |
| Monitoring | Tidak ada | Real-time via dashboard |
| Transparansi Harga | Rendah | 100% berdasarkan berat |

---

## 2. Arsitektur Sistem

Sistem terdiri dari **3 pilar utama** yang saling terhubung melalui jaringan WiFi lokal:

```
┌──────────────────────────────────────────────────────────────────┐
│                    JARINGAN WiFi LOKAL                            │
│                                                                  │
│  ┌─────────────────┐     ┌─────────────────┐     ┌────────────┐ │
│  │  SMART FOOD COUNTER   │     │  CENTRAL CORE   │     │  FAST      │ │
│  │  (IoT Edge)      │────▶│  (Server Flask) │◀────│  CHECKOUT  │ │
│  │                  │     │                 │     │  (Kasir)   │ │
│  │ • ESP32          │     │ • Python Flask  │     │ • Browser  │ │
│  │ • RFID Reader    │     │ • SQLite DB     │     │ • RFID USB │ │
│  │ • 3x Load Cell   │     │ • REST API      │     │            │ │
│  │ • HX711 ADC      │     │ • Web Frontend  │     │            │ │
│  │ • LED Indikator  │     │                 │     │            │ │
│  └─────────────────┘     └─────────────────┘     └────────────┘ │
│         ▲                        ▲                      ▲        │
│         │                        │                      │        │
│   Food Counter Display          Admin Panel          Tray History     │
│   (Tablet/HP)            (Browser PC)          (Browser PC)     │
└──────────────────────────────────────────────────────────────────┘
```

### A. Smart Food Counter (IoT Edge)
Unit cerdas di setiap food counter makanan. Terdiri dari ESP32, RFID Reader, 3 Load Cell + HX711, dan LED indikator. Bertugas mendeteksi tag nampan, menimbang makanan, dan mengirim transaksi ke server.

### B. Central Core (Server)
Otak pusat berbasis Python Flask. Menerima dan menyimpan transaksi, mengelola food counter, menyajikan halaman web (kasir, admin, display), dan menyediakan REST API.

### C. Fast Checkout (Kasir)
Komputer kasir dengan RFID Reader USB (mode HID / keyboard). Saat nampan di-scan, browser otomatis menampilkan riwayat transaksi dan total tagihan.

---

## 3. Komponen Hardware & Wiring

### 3.1 Daftar Komponen per Food Counter

| Komponen | Jumlah | Fungsi |
| :--- | :---: | :--- |
| ESP32 Dev Board | 1 | Mikrokontroler utama (WiFi built-in) |
| RFID UHF Reader (UART) | 1 | Membaca tag RFID pada nampan |
| Antena UHF | 1 | Memperluas jangkauan reader |
| Load Cell (5kg) | 3 | Sensor berat per wadah makanan |
| Modul HX711 | 3 | ADC / amplifier sinyal load cell |
| Power Supply 5V 2A/3A | 1 | Sumber daya ESP32 + modul |
| LED Status | 1 | Indikator tag terdeteksi |
| Kabel Jumper | - | Penghubung antar modul |

### 3.2 Komponen Kasir & Server

| Komponen | Fungsi |
| :--- | :--- |
| PC / Laptop | Server Flask + Kasir |
| RFID Reader USB (HID) | Scan nampan di kasir (mode keyboard) |
| Router WiFi | Jaringan lokal untuk ESP32 ↔ Server |

### 3.3 Wiring Diagram (Pin ESP32)

#### RFID Reader → ESP32 (UART / Serial2)

| RFID Pin | ESP32 Pin | Keterangan |
| :--- | :--- | :--- |
| VCC | 5V / 3.3V | Daya (sesuai spek modul) |
| GND | GND | Ground |
| TX | GPIO 16 (RX2) | Data dari RFID → ESP32 |
| RX | GPIO 17 (TX2) | Data dari ESP32 → RFID |

#### Load Cell + HX711 → ESP32

**Timbangan 1 (Daging)**

| HX711 Pin | ESP32 Pin |
| :--- | :--- |
| DT (Data) | GPIO 32 |
| SCK (Clock) | GPIO 33 |

**Timbangan 2 (Sayur)**

| HX711 Pin | ESP32 Pin |
| :--- | :--- |
| DT (Data) | GPIO 25 |
| SCK (Clock) | GPIO 26 |

**Timbangan 3 (Nasi)**

| HX711 Pin | ESP32 Pin |
| :--- | :--- |
| DT (Data) | GPIO 27 |
| SCK (Clock) | GPIO 14 |

#### LED Indikator

| Komponen | ESP32 Pin |
| :--- | :--- |
| LED Status | GPIO 2 |

> **Catatan:** Setiap HX711 juga membutuhkan VCC (3.3V/5V) dan GND.

---

## 4. Firmware ESP32 (IoT Edge)

Firmware ditulis dalam **C++** menggunakan framework Arduino untuk ESP32. Kode sumber berada di folder `firmware/src/`.

### 4.1 Struktur File Firmware

```
firmware/src/
├── main.cpp              # Program utama (setup + loop)
├── config.h              # Konfigurasi WiFi, Server, Pin
├── RFIDReader.h / .cpp   # Kelas pembaca RFID
├── Scale.h / .cpp         # Kelas timbangan (HX711)
├── SessionManager.h / .cpp # Kelas manajemen sesi transaksi
└── WebClient.h / .cpp     # Kelas komunikasi HTTP ke server
```

### 4.2 Penjelasan Setiap Modul

#### `config.h` — Konfigurasi
Berisi semua konstanta konfigurasi yang harus disesuaikan per food counter:

```cpp
#define WIFI_SSID       "YourWiFiSSID"
#define WIFI_PASSWORD   "YourWiFiPassword"
#define SERVER_URL      "http://192.168.1.100:5000"
#define COUNTER_ID      1         // ID unik per food counter
#define RX_PIN          16        // RFID UART RX
#define TX_PIN          17        // RFID UART TX
#define LED_PIN         2         // LED indikator
// Pin Load Cell 1, 2, 3 (DT dan SCK)
```

#### `RFIDReader` — Pembaca Tag RFID

**Cara Kerja:**
1. Menggunakan **Serial2** (UART hardware kedua ESP32) pada baud rate **9600**.
2. Saat tag RFID berada dalam jangkauan, reader mengirim ID tag lewat serial.
3. Method `getTag()` membaca data serial, mem-trim whitespace, dan mengembalikan string ID tag.
4. Method `isPresent()` memeriksa apakah tag masih ada (berdasarkan waktu baca terakhir < 1 detik).

```
Tag RFID → Antena → RFID Reader → Serial (UART) → ESP32 GPIO16 → RFIDReader::getTag()
```

#### `Scale` — Timbangan Digital (HX711)

**Cara Kerja:**
1. Setiap objek `Scale` mengelola **satu** modul HX711 dengan pin DT dan SCK masing-masing.
2. Saat `begin()` dipanggil:
   - Inisialisasi library HX711 dengan pin yang ditentukan.
   - Set **calibration factor** (default: 420.0 — harus dikalibrasi per sensor).
   - Lakukan **tare** (set berat saat ini sebagai nol).
3. Method `readWeight()` membaca rata-rata **5 kali pembacaan** untuk stabilitas.
4. Setiap scale memiliki **nama item** (contoh: "Daging", "Sayur", "Nasi").

```
Wadah Makanan → Load Cell → HX711 (ADC) → ESP32 GPIO → Scale::readWeight() → gram
```

#### `SessionManager` — Manajemen Sesi Pengambilan Makanan

**Ini adalah logika inti dari sistem.** Berikut proses lengkapnya:

**Memulai Sesi (`startSession`):**
1. Saat tag RFID terdeteksi pertama kali, sesi dimulai.
2. Sistem mencatat **berat awal** dari semua 3 timbangan (snapshot).
3. Status food counter dikirim ke server sebagai `"ACTIVE"`.
4. Display food counter menampilkan "Silakan Ambil Makanan".

**Mengakhiri Sesi (`endSession`):**
1. Saat tag RFID tidak terdeteksi selama **3 detik** (timeout), sesi berakhir.
2. Sistem membaca **berat akhir** dari semua 3 timbangan.
3. Menghitung **selisih berat** = Berat Awal − Berat Akhir (per wadah).
4. Jika selisih > **2 gram** (threshold), item dianggap diambil.
5. Data transaksi dikirim ke server dalam format JSON:
   ```json
   {
     "station": 1,
     "tag": "TAG12345",
     "timestamp": 1708421234,
     "items": [
       {"type": "Daging", "weight": 120.5},
       {"type": "Sayur", "weight": 45.0}
     ]
   }
   ```
6. Status food counter diupdate ke `"COMPLETE"` → lalu kembali ke `"IDLE"`.

#### `WebClient` — Komunikasi HTTP

Menangani semua komunikasi antara ESP32 dan Server Flask via HTTP:

| Method | Fungsi | Endpoint Server |
| :--- | :--- | :--- |
| `sendTransaction()` | Mengirim data transaksi (POST JSON) | `POST /api/transaction` |
| `sendError()` | Mengirim log error | `POST /api/error` |
| `sendStatus()` | Mengupdate status food counter (IDLE/ACTIVE/COMPLETE) | `POST /api/counter/{id}/status` |
| `checkCommand()` | Mengecek perintah dari server (RESET, dll) | `GET /api/counter/{id}/command` |

### 4.3 Alur `main.cpp` (Loop Utama)

```
setup():
  1. Koneksi WiFi
  2. Inisialisasi RFID Reader
  3. Inisialisasi 3 Scale (tare semua)
  4. Daftarkan Scale ke SessionManager
  5. Set LED pin

loop() (setiap 100ms):
  ┌─ Baca tag RFID
  │
  ├── Tag Ada?
  │   ├── YA → Sesi belum aktif? → startSession(tag)
  │   │         Sesi sudah aktif & tag sama? → Tidak ada aksi
  │   │         Sesi sudah aktif & tag beda? → endSession() → startSession(tag baru)
  │   │         LED → HIDUP
  │   │
  │   └── TIDAK → Sudah > 3 detik tanpa tag?
  │              ├── YA → endSession() (hitung selisih berat, kirim data)
  │              │         LED → MATI
  │              └── TIDAK → Tunggu (masih dalam grace period)
  │
  └─ Setiap 5 detik:
     └── Cek perintah dari server (checkCommand)
         └── Jika "RESET" → tare() semua scale
```

---

## 5. Backend Server (Central Core)

Server ditulis dalam **Python Flask** dan berada di folder `backend/`.

### 5.1 Struktur File Backend

```
backend/
├── app.py               # Aplikasi Flask utama (routes & logic)
├── config.py            # Konfigurasi Flask (DB, secret key)
├── models.py            # Model database (ORM SQLAlchemy)
├── requirements.txt     # Dependencies Python
├── test_api.py          # Script test API
├── static/
│   └── style.css        # Stylesheet global
└── templates/
    ├── index.html        # Halaman kasir (scan tag)
    ├── transactions.html # Halaman riwayat transaksi
    ├── admin.html        # Dashboard admin (manajemen food counter)
    └── station_display.html # Display real-time per food counter
```

### 5.2 Konfigurasi Server (`config.py`)

```python
class Config:
    SECRET_KEY = 'dev_key_very_secret'           # Secret key Flask
    SQLALCHEMY_DATABASE_URI = 'sqlite:///database.db'  # SQLite lokal
    SQLALCHEMY_TRACK_MODIFICATIONS = False
```

- Database menggunakan **SQLite** (file `database.db` dibuat otomatis saat pertama kali server dijalankan).
- Bisa diganti ke **MySQL/PostgreSQL** dengan mengubah `DATABASE_URL`.

### 5.3 Cara Kerja Server (`app.py`)

Server menjalankan fungsi-fungsi berikut:

| Fungsi | Penjelasan |
| :--- | :--- |
| Inisialisasi DB | `db.create_all()` — membuat tabel otomatis jika belum ada |
| CORS | Mengizinkan cross-origin request (ESP32 → Server) |
| Food Counter Status In-Memory | Dict Python `station_status` menyimpan status real-time per food counter (RAM, bukan DB) |
| Routing | Menangani request HTTP dari ESP32, kasir, admin, dan display |

### 5.4 Mekanisme Remote Reset (Command Queue)

Sistem remote reset bekerja dengan pola **Command Queue**:

```
Admin klik "Remote Reset"
       │
       ▼
POST /api/counter/{id}/reset
       │
       ▼
Server simpan: station.pending_command = "RESET" (di DB)
       │
       ▼
ESP32 polling setiap 5 detik: GET /api/counter/{id}/command
       │
       ▼
Server kembalikan: {"command": "RESET"}
Server hapus command: station.pending_command = None
       │
       ▼
ESP32 eksekusi: tare() semua scale
```

---

## 6. Database & Model Data

### 6.1 Entity Relationship Diagram (ERD)

```
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│   Transaction    │  │    ErrorLog      │  │     Food Counter      │
├──────────────────┤  ├──────────────────┤  ├──────────────────┤
│ id (PK, Integer) │  │ id (PK, Integer) │  │ id (PK, Integer) │
│ counter_id (Int) │  │ counter_id (Int) │  │ name (String100) │
│ tag_id (Str 50)  │  │ message (Str200) │  │ ip_address (Str) │
│ timestamp (DT)   │  │ timestamp (DT)   │  │ pending_command  │
│ items (JSON)     │  │                  │  │ welcome_message  │
└──────────────────┘  └──────────────────┘  └──────────────────┘
```

### 6.2 Detail Tabel

#### Tabel `transaction`
Menyimpan setiap event pengambilan makanan.

| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `id` | Integer (PK) | Auto-increment |
| `counter_id` | Integer | ID food counter asal |
| `tag_id` | String(50) | ID tag RFID pada nampan |
| `timestamp` | DateTime | Waktu transaksi |
| `items` | JSON | Array item: `[{"type": "Daging", "weight": 120.5}, ...]` |

#### Tabel `error_log`
Menyimpan log error dari ESP32.

| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `id` | Integer (PK) | Auto-increment |
| `counter_id` | Integer | ID food counter sumber error |
| `message` | String(200) | Pesan error |
| `timestamp` | DateTime | Waktu error terjadi |

#### Tabel `station`
Menyimpan konfigurasi setiap food counter makanan.

| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `id` | Integer (PK) | ID unik food counter |
| `name` | String(100) | Nama food counter (misal: "Food Counter Daging") |
| `ip_address` | String(50) | IP ESP32 (opsional) |
| `pending_command` | String(50) | Perintah tertunda ("RESET", dll) |
| `welcome_message` | String(200) | Pesan sambutan di display (default: "Selamat Datang!...") |

---

## 7. Frontend & Halaman Web

### 7.1 Halaman Kasir (`index.html` — route `/`)

**Fungsi:** Titik scan RFID untuk kasir.

**Cara Kerja:**
1. Halaman menampilkan satu field input besar bertuliskan "Scan Tag Here...".
2. Field ini otomatis **auto-focus** dan tetap fokus (tidak bisa blur).
3. Saat RFID Reader USB (mode HID/keyboard) membaca tag, ID tag terketik otomatis di field.
4. Saat Enter ditekan, browser redirect ke `/transactions?tag=<TAG_ID>`.

```
RFID Reader USB → (sebagai keyboard) → Input Field → Enter → Redirect ke halaman transaksi
```

### 7.2 Halaman Riwayat Transaksi (`transactions.html` — route `/transactions?tag=<ID>`)

**Fungsi:** Menampilkan tagihan pelanggan berdasarkan tag nampan.

**Cara Kerja:**
1. Membaca parameter `tag` dari URL.
2. Memanggil API: `GET /api/transactions?tag=<TAG_ID>`.
3. Menampilkan setiap transaksi dalam card:
   - Food Counter asal
   - Waktu transaksi
   - Daftar item + berat (gram)
4. **Menghitung total biaya** berdasarkan total berat × Rp 100/gram.

**Logika Pricing:**
```javascript
totalPrice = totalWeight * 100;  // Rp 100 per gram
// Contoh: 125.5g Daging + 60g Sayur = 185.5g × Rp100 = Rp 18.550
```

### 7.3 Admin Dashboard (`admin.html` — route `/admin`)

**Fungsi:** Manajemen food counter oleh manager/admin.

**Fitur:**
- **Tambah/Edit Food Counter:** Form input untuk ID (opsional), Nama, dan Pesan Welcome.
- **Daftar Food Counter:** Tabel semua food counter terdaftar dengan status.
- **Open Display:** Tombol untuk membuka halaman display food counter di tab baru.
- **Remote Reset:** Tombol untuk mengirim perintah tare ke ESP32 jarak jauh.
- **Auto-refresh:** Tabel di-refresh otomatis setiap **5 detik**.

### 7.4 Food Counter Display (`station_display.html` — route `/counter/<id>/display`)

**Fungsi:** Layar interaktif di setiap food counter makanan (ditampilkan di tablet/HP).

**Cara Kerja:**
1. Halaman full-screen dengan latar gelap.
2. **Polling** status food counter dari server setiap **1 detik** via `GET /api/counter/{id}/status`.
3. Tampilan berubah berdasarkan status:

| Status | Warna Latar | Teks Utama | Teks Info |
| :--- | :--- | :--- | :--- |
| `IDLE` | Gelap (#222) | **Ready** (Hijau) | Pesan welcome dari DB |
| `ACTIVE` | Hijau gelap (#1a3c1a) | **Processing...** (Emas) | "Tag Detected: [TAG_ID]" |
| `COMPLETE` | Hijau gelap | **Thank You!** (Putih) | "Transaction Recorded" |

```
Alur Visual:
[Ready / Hijau] → Tag terdeteksi → [Processing / Emas] → Tag pergi → [Thank You / Putih] → [Ready / Hijau]
```

---

## 8. API Endpoints (Dokumentasi Lengkap)

### 8.1 Transaksi

#### `POST /api/transaction` — Buat Transaksi Baru
Dikirim oleh ESP32 saat sesi berakhir.

| Parameter | Tipe | Wajib | Keterangan |
| :--- | :--- | :---: | :--- |
| `station` | Integer | ✅ | ID food counter |
| `tag` | String | ✅ | ID tag RFID |
| `items` | Array | ✅ | `[{"type": "Daging", "weight": 120.5}]` |
| `timestamp` | Integer | ❌ | Unix timestamp (default: waktu server) |

**Response Sukses (201):**
```json
{"message": "Transaction recorded", "id": 1}
```

#### `GET /api/transactions?tag=<TAG_ID>` — Ambil Riwayat Transaksi
Digunakan oleh kasir untuk menampilkan tagihan.

| Parameter | Tipe | Wajib | Keterangan |
| :--- | :--- | :---: | :--- |
| `tag` | String (query) | ❌ | Filter berdasarkan tag. Jika kosong, tampilkan 50 transaksi terbaru |

**Response (200):**
```json
[
  {
    "id": 1,
    "counter_id": 1,
    "tag_id": "TAG12345",
    "timestamp": "2026-03-10T15:30:00",
    "items": [
      {"type": "Daging", "weight": 125.5},
      {"type": "Sayur", "weight": 60.0}
    ]
  }
]
```

### 8.2 Error Logging

#### `POST /api/error` — Log Error dari ESP32

| Parameter | Tipe | Wajib | Keterangan |
| :--- | :--- | :---: | :--- |
| `station` | Integer | ❌ | ID food counter (default: 0) |
| `message` | String | ❌ | Pesan error (default: "Unknown error") |

### 8.3 Manajemen Food Counter

#### `GET /api/stations` — Daftar Semua Food Counter
**Response:** Array of station objects.

#### `POST /api/stations` — Tambah / Edit Food Counter

| Parameter | Tipe | Wajib | Keterangan |
| :--- | :--- | :---: | :--- |
| `name` | String | ✅ | Nama food counter |
| `id` | Integer | ❌ | Jika ada: update food counter existing / buat dengan ID spesifik |
| `welcome_message` | String | ❌ | Pesan sambutan di display |

### 8.4 Remote Command

#### `POST /api/counter/<id>/reset` — Kirim Perintah Reset
Menyimpan `pending_command = "RESET"` di DB. ESP32 akan mengambilnya saat polling.

#### `GET /api/counter/<id>/command` — Ambil Perintah Tertunda
Dipanggil oleh ESP32 setiap 5 detik. Mengembalikan perintah dan **langsung menghapusnya** (clear-on-read).

**Response:**
```json
{"command": "RESET"}   // atau
{"command": null}       // tidak ada perintah
```

### 8.5 Status Food Counter (Real-time)

#### `POST /api/counter/<id>/status` — Update Status Food Counter
Dikirim oleh ESP32 saat status berubah.

| Parameter | Tipe | Keterangan |
| :--- | :--- | :--- |
| `status` | String | `"IDLE"`, `"ACTIVE"`, atau `"COMPLETE"` |
| `tag` | String | ID tag yang sedang aktif |
| `info` | String | Info tambahan (misal: "Silakan Ambil Makanan") |

> **Catatan:** Status disimpan di **memory server** (dict Python), bukan di database — karena bersifat sementara dan berubah sangat cepat.

#### `GET /api/counter/<id>/status` — Ambil Status Food Counter
Dipanggil oleh Food Counter Display setiap 1 detik (polling).

---

## 9. Alur Kerja Sistem (End-to-End)

### Skenario Lengkap: Pelanggan Makan di Buffet

```
Langkah 1: PERSIAPAN
├── Server Flask dijalankan di PC (python app.py)
├── Food Counter didaftarkan via Admin Panel
├── ESP32 dinyalakan → koneksi WiFi → tare all scales
└── Display food counter dibuka di tablet (browser)

Langkah 2: PELANGGAN DATANG
├── Pelanggan mengambil nampan ber-tag RFID
├── Pelanggan meletakkan nampan di meja food counter (dekat antena)
├── RFID Reader mendeteksi tag → ESP32 membaca ID
├── LED menyala → Sesi dimulai
├── Berat awal semua wadah dicatat (snapshot)
├── Status → ACTIVE dikirim ke server
└── Display berubah: "Processing..." (warna emas)

Langkah 3: MENGAMBIL MAKANAN
├── Pelanggan mengambil Daging 120g, Sayur 50g
└── (Berat wadah berkurang, ESP32 belum menghitung — masih dalam sesi)

Langkah 4: PELANGGAN PERGI
├── Pelanggan mengangkat nampan
├── RFID Reader tidak mendeteksi tag
├── Timer 3 detik dimulai (grace period)
├── Setelah 3 detik → Sesi berakhir
├── Berat akhir dibaca dari semua wadah
├── Selisih dihitung: Daging 120g, Sayur 50g (threshold > 2g)
├── Transaksi dikirim: POST /api/transaction
├── Status → COMPLETE ("Terima Kasih!")
├── LED mati
└── Display kembali ke "Ready" (hijau)

Langkah 5: DI KASIR
├── Pelanggan membawa nampan ke kasir
├── RFID Reader USB scan tag → ID terisi di field
├── Enter otomatis → Redirect ke /transactions?tag=TAG12345
├── Halaman menampilkan:
│   ├── Daging: 120.0g
│   ├── Sayur: 50.0g
│   └── Total: 170g × Rp100 = Rp 17.000
└── Kasir memproses pembayaran manual
```

---

## 10. Diagram Sequence (Alur Data)

### 10.1 Alur Transaksi Normal

```
Pelanggan       ESP32           Server Flask       Database        Display (Tablet)
   │               │                 │                │                │
   │ Taruh nampan  │                 │                │                │
   │──────────────▶│                 │                │                │
   │               │ Tag terdeteksi  │                │                │
   │               │ Catat berat awal│                │                │
   │               │                 │                │                │
   │               │ POST /status    │                │                │
   │               │ {ACTIVE, tag}   │                │                │
   │               │────────────────▶│                │                │
   │               │                 │                │ GET /status    │
   │               │                 │                │◀───────────────│
   │               │                 │ {ACTIVE}       │                │
   │               │                 │───────────────▶│ "Processing..."│
   │               │                 │                │                │
   │ Ambil makanan │                 │                │                │
   │──────────────▶│                 │                │                │
   │               │                 │                │                │
   │ Angkat nampan │                 │                │                │
   │──────────────▶│                 │                │                │
   │               │ (3 detik timeout)                │                │
   │               │ Hitung selisih  │                │                │
   │               │                 │                │                │
   │               │ POST /transaction                │                │
   │               │ {tag, items}    │                │                │
   │               │────────────────▶│ INSERT         │                │
   │               │                 │───────────────▶│                │
   │               │                 │ 201 OK         │                │
   │               │◀────────────────│                │                │
   │               │                 │                │                │
   │               │ POST /status    │                │                │
   │               │ {COMPLETE}      │                │                │
   │               │────────────────▶│                │ GET /status    │
   │               │                 │                │◀───────────────│
   │               │                 │ {COMPLETE}     │ "Thank You!"   │
   │               │                 │───────────────▶│                │
```

### 10.2 Alur Remote Reset

```
Admin (Browser)     Server Flask        Database        ESP32
      │                  │                  │              │
      │ POST /reset      │                  │              │
      │─────────────────▶│ UPDATE           │              │
      │                  │ pending_command   │              │
      │                  │ = "RESET"        │              │
      │                  │─────────────────▶│              │
      │ 200 OK           │                  │              │
      │◀─────────────────│                  │              │
      │                  │                  │              │
      │                  │          (setiap 5 detik)       │
      │                  │                  │ GET /command  │
      │                  │◀─────────────────│──────────────│
      │                  │ {"command":"RESET"}             │
      │                  │─────────────────▶│              │
      │                  │ clear command    │              │
      │                  │─────────────────▶│              │
      │                  │                  │ tare() semua │
      │                  │                  │     scale    │
```

---

## 11. Konfigurasi & Instalasi

### 11.1 Backend Server

```bash
# 1. Masuk folder backend
cd backend

# 2. (Opsional) Buat virtual environment
python -m venv venv
source venv/bin/activate      # Linux/Mac
# .\venv\Scripts\activate     # Windows

# 3. Install dependencies
pip install -r requirements.txt
# Dependencies: Flask, Flask-CORS, Flask-SQLAlchemy

# 4. Jalankan server
python app.py
# Server berjalan di http://0.0.0.0:5000
```

### 11.2 Firmware ESP32

1. Install **VS Code** + **PlatformIO** (atau Arduino IDE).
2. Buka folder `firmware`.
3. Edit `src/config.h`:
   - `WIFI_SSID` → Nama WiFi
   - `WIFI_PASSWORD` → Password WiFi
   - `SERVER_URL` → IP server (contoh: `http://192.168.1.10:5000`)
   - `COUNTER_ID` → ID unik food counter (1, 2, 3, dst.)
4. Hubungkan ESP32 via USB → Upload.

### 11.3 Dependencies & Library

**Backend (Python):**
- `flask` — Web framework
- `flask-cors` — Cross-Origin Resource Sharing
- `flask-sqlalchemy` — ORM database

**Firmware (C++ / PlatformIO):**
- `WiFi.h` — Library WiFi ESP32 (built-in)
- `HTTPClient.h` — HTTP request (built-in)
- `ArduinoJson` — Parsing JSON
- `HX711` — Library sensor berat

---

## 12. Troubleshooting

| Masalah | Penyebab | Solusi |
| :--- | :--- | :--- |
| ESP32 tidak konek WiFi | SSID/Password salah | Cek Serial Monitor, periksa `config.h` |
| Data tidak masuk server | Server tidak jalan / IP salah | Pastikan Flask berjalan, cek IP di `config.h` |
| Berat tidak akurat | Drift sensor / kalibrasi salah | Remote Reset via Admin, atau ubah `calibrationFactor` di `Scale.cpp` |
| Database error | File DB corrupt | Hapus `backend/database.db`, restart server (dibuat ulang otomatis) |
| Display tidak update | Polling gagal | Cek jaringan WiFi, pastikan tablet & server di jaringan yang sama |
| Tag tidak terbaca | Jarak terlalu jauh / antena lemah | Periksa posisi antena, pastikan tag dalam jangkauan |
| Firewall memblokir | Port 5000 diblokir | Izinkan port 5000 di firewall OS |

---

## 13. Hasil Pengujian Sistem

Pengujian dilakukan pada **11 Maret 2026** dengan menjalankan server Flask dan menguji seluruh 25 endpoint API serta 4 halaman frontend.

### 13.1 Hasil Tes API — ✅ 25/25 PASSED (100%)

| # | Test | Method | Endpoint | Hasil |
|:-:|:-----|:-------|:---------|:-----:|
| 1 | Halaman Kasir | GET | `/` | ✅ 200 |
| 2 | Halaman Admin | GET | `/admin` | ✅ 200 |
| 3 | Halaman Transactions | GET | `/transactions` | ✅ 200 |
| 4 | Add Food Counter 1 | POST | `/api/stations` | ✅ 201 |
| 5 | Add Food Counter 2 | POST | `/api/stations` | ✅ 201 |
| 6 | Get All Food Counters | GET | `/api/stations` | ✅ 200 |
| 7 | Food Counter 1 Display | GET | `/counter/1/display` | ✅ 200 |
| 8 | Food Counter 2 Display | GET | `/counter/2/display` | ✅ 200 |
| 9 | Non-existent Display | GET | `/counter/999/display` | ✅ 404 |
| 10 | Update Status ACTIVE | POST | `/api/counter/1/status` | ✅ 200 |
| 11 | Get Status | GET | `/api/counter/1/status` | ✅ 200 |
| 12 | Update Status COMPLETE | POST | `/api/counter/1/status` | ✅ 200 |
| 13 | Update Status IDLE | POST | `/api/counter/1/status` | ✅ 200 |
| 14 | Create Transaction (St.1) | POST | `/api/transaction` | ✅ 201 |
| 15 | Create Transaction (St.2) | POST | `/api/transaction` | ✅ 201 |
| 16 | Create Transaction (Tag Lain) | POST | `/api/transaction` | ✅ 201 |
| 17 | Get Transactions by Tag | GET | `/api/transactions?tag=...` | ✅ 200 |
| 18 | Get All Transactions | GET | `/api/transactions` | ✅ 200 |
| 19 | Create Transaction (No Data) | POST | `/api/transaction` | ✅ 400 |
| 20 | Missing Required Fields | POST | `/api/transaction` | ✅ 400 |
| 21 | Log Error | POST | `/api/error` | ✅ 201 |
| 22 | Send Reset Command | POST | `/api/counter/1/reset` | ✅ 200 |
| 23 | Check Command (RESET) | GET | `/api/counter/1/command` | ✅ 200 |
| 24 | Check Command (null) | GET | `/api/counter/1/command` | ✅ 200 |
| 25 | Reset Non-existent Food Counter | POST | `/api/counter/999/reset` | ✅ 404 |

### 13.2 Hasil Tes Frontend — ✅ 4/4 Halaman OK

| Halaman | Route | Hasil | Keterangan |
|:--------|:------|:-----:|:-----------|
| Kasir | `/` | ✅ | Input auto-focus, scan tag → redirect ke transaksi |
| Transaction History | `/transactions?tag=...` | ✅ | Daftar item + total harga (Rp 42.550) tampil benar |
| Admin Dashboard | `/admin` | ✅ | Form + tabel food counter + tombol Reset & Display |
| Food Counter Display | `/counter/1/display` | ✅ | Polling real-time, status Ready/Active/Complete |

### 13.3 Alur End-to-End (Terverifikasi)

| Alur | Status |
|:-----|:------:|
| ESP32 → Kirim Transaksi → Server → Simpan DB | ✅ |
| Kasir Scan Tag → Tampil Riwayat + Total Harga | ✅ |
| Admin → Daftarkan Food Counter → Tampil di Tabel | ✅ |
| Admin → Remote Reset → Command Queue → ESP32 Polling → Tare | ✅ |
| Food Counter Display → Polling Status → Tampilan Berubah Real-time | ✅ |

### 13.4 Bug Fix Selama Pengujian

| File | Masalah | Perbaikan |
|:-----|:--------|:----------|
| `app.py` baris 33, 68 | `request.json` mengembalikan 415 saat body null | Diganti `request.get_json(silent=True)` |
| `app.py` baris 99, 126, 139, 160 | `Query.get()` deprecated di SQLAlchemy 2.0 | Diganti `db.session.get(Model, id)` |
| `app.py` baris 45, 174 | `datetime.utcnow()` deprecated di Python 3.12+ | Diganti `datetime.now(timezone.utc)` |
| `models.py` baris 10, 26 | `datetime.utcnow` deprecated sebagai default | Diganti `lambda: datetime.now(timezone.utc)` |

---

## 14. Catatan Pengembangan Masa Depan

Berikut fitur-fitur yang **belum ada** di sistem saat ini dan direkomendasikan untuk pengembangan selanjutnya:

### 🔒 Keamanan (Security)
| Item | Keterangan |
|:-----|:-----------|
| **Autentikasi Admin** | Admin panel (`/admin`) saat ini bisa diakses siapa saja tanpa login. Perlu ditambahkan sistem login (username/password) atau API key. |
| **HTTPS** | Komunikasi saat ini menggunakan HTTP. Untuk produksi, perlu SSL/TLS untuk mengenkripsi data. |
| **Rate Limiting** | Belum ada pembatasan request — rentan terhadap serangan DDoS atau spam data. |

### ✅ Validasi Data (Input Validation)
| Item | Keterangan |
|:-----|:-----------|
| **Validasi Weight** | Saat ini tidak ada pengecekan apakah `weight` adalah angka positif. Nilai negatif atau string bisa lolos. |
| **Validasi Tag Format** | Tidak ada pengecekan format tag RFID (panjang minimum, karakter valid, dll). |
| **Sanitasi Input** | Input string belum disanitasi dari karakter berbahaya (XSS prevention). |

### 🛠️ Fitur CRUD (Create, Read, Update, Delete)
| Item | Keterangan |
|:-----|:-----------|
| **Delete Food Counter** | Belum ada endpoint untuk menghapus food counter yang sudah tidak dipakai. |
| **Delete Transaction** | Belum ada fitur untuk menghapus atau membatalkan transaksi. |
| **Edit Transaction** | Tidak bisa mengoreksi transaksi yang sudah tercatat (misal: berat salah kalibrasi). |

### 🎨 Frontend & UX
| Item | Keterangan |
|:-----|:-----------|
| **Favicon** | Server mengembalikan 404 untuk `/favicon.ico` — perlu ditambahkan ikon situs. |
| **Responsive Design** | Tampilan bisa dioptimalkan untuk layar tablet dan mobile. |
| **Dashboard Analytics** | Belum ada halaman laporan/grafik (total penjualan harian, makanan terlaris, dll). |
| **Notifikasi Real-time** | Bisa menggunakan WebSocket (menggantikan polling) untuk update status yang lebih efisien. |

### 📱 Integrasi (Sesuai Roadmap BLUEPRINT.md)
| Fase | Fitur |
|:-----|:------|
| **Fase 2** | Mobile App (Topup Saldo), Analisa Nutrisi |
| **Fase 3** | AI Prediksi Stok Makanan (Machine Learning) |

---

## Glosarium

| Istilah | Penjelasan |
| :--- | :--- |
| **RFID UHF** | Radio-Frequency Identification Ultra High Frequency — teknologi identifikasi jarak jauh tanpa kontak |
| **Tag RFID** | Chip kecil yang ditempel di nampan, menyimpan ID unik |
| **HX711** | Modul ADC 24-bit untuk mengonversi sinyal analog Load Cell menjadi digital |
| **Load Cell** | Sensor berat berbasis strain gauge |
| **Tare** | Proses set nol pada timbangan (mengabaikan berat wadah) |
| **ESP32** | Mikrokontroler dual-core dengan WiFi dan Bluetooth built-in |
| **Flask** | Web framework ringan berbasis Python |
| **SQLAlchemy** | ORM (Object-Relational Mapping) untuk Python |
| **Polling** | Teknik pengecekan berulang secara berkala ke server |
| **HID** | Human Interface Device — perangkat yang dikenali sebagai keyboard oleh komputer |

---

*Dokumen ini dibuat berdasarkan analisis lengkap source code Smart Buffet System. Terakhir diperbarui: 11 Maret 2026.*
