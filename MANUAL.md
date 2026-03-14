# Panduan Lengkap Sistem Smart Buffet

Dokumen ini berisi panduan instalasi, perakitan hardware, dan penggunaan sistem Smart Buffet.

## 1. Daftar Komponen (Hardware)

Untuk satu stasiun makanan, Anda memerlukan komponen berikut:

| Komponen | Jumlah | Keterangan |
| :--- | :--- | :--- |
| **ESP32 Development Board** | 1 | Mikrokontroler utama dengan WiFi. |
| **RFID UHF Reader (UART)** | 1 | Modul pembaca tag jarak jauh (misal: RDM6300 atau M100). |
| **Antena UHF** | 1 | Antena eksternal untuk reader (jika tidak built-in). |
| **Load Cell (Sensor Berat)** | 3 | Sensor berat (kapasitas 5kg per wadah). |
| **Modul HX711** | 3 | Amplifier sinyal load cell (1 per load cell). |
| **Power Supply 5V** | 1 | Adaptor 5V 2A/3A (USB atau DC Jack). |
| **Kabel Jumper** | Secukupnya | Untuk menghubungkan modul. |
| **Wadah Makanan & Nampan** | - | Wadah stainless steel dan nampan dengan Tag RFID UHF. |

### Kasir & Server
- **PC/Laptop**: Sebagai server dan kasir.
- **RFID Reader USB**: Mode keyboard (HID) untuk di kasir.
- **Router WiFi**: Untuk jaringan lokal.

---

## 2. Wiring Diagram (Perakitan)

Berikut adalah sambungan pin antara ESP32 dan modul-modul lain.

### A. RFID Reader (UART)
| RFID Pin | ESP32 Pin |
| :--- | :--- |
| VCC | 5V / 3.3V (Sesuai spek modul) |
| GND | GND |
| TX | GPIO 16 (RX2) |
| RX | GPIO 17 (TX2) |

### B. Load Cell & HX711
Satu stasiun dalam contoh kode ini mendukung 3 timbangan (Daging, Sayur, Nasi).

**Timbangan 1 (Daging)**
| HX711 Pin | ESP32 Pin |
| :--- | :--- |
| VCC | 3.3V / 5V |
| GND | GND |
| DT (Data) | GPIO 32 |
| SCK (Clock) | GPIO 33 |

**Timbangan 2 (Sayur)**
| HX711 Pin | ESP32 Pin |
| :--- | :--- |
| VCC | 3.3V / 5V |
| GND | GND |
| DT (Data) | GPIO 25 |
| SCK (Clock) | GPIO 26 |

**Timbangan 3 (Nasi)**
| HX711 Pin | ESP32 Pin |
| :--- | :--- |
| VCC | 3.3V / 5V |
| GND | GND |
| DT (Data) | GPIO 27 |
| SCK (Clock) | GPIO 14 |

### C. Indikator
| Komponen | ESP32 Pin |
| :--- | :--- |
| LED (Status) | GPIO 2 |

---

## 3. Instalasi Software Server

1.  **Persiapan Folder**:
    Pastikan Anda memiliki folder `backend` dari source code.
2.  **Install Python**:
    Download dan install Python 3.x dari python.org.
3.  **Install Dependencies**:
    Buka terminal/CMD di folder `backend` dan jalankan:
    ```bash
    pip install -r requirements.txt
    ```
4.  **Jalankan Server**:
    ```bash
    python app.py
    ```
    Server akan aktif di alamat IP komputer Anda port 5000 (contoh: `http://192.168.1.10:5000`).
    > **Catatan**: Pastikan firewall Windows mengizinkan akses ke port 5000 agar ESP32 bisa terhubung.

---

## 4. Instalasi Firmware ESP32

1.  **Software**: Install VS Code dan ekstensi **PlatformIO** (direkomendasikan) atau Arduino IDE.
2.  **Buka Project**: Buka folder `firmware`.
3.  **Konfigurasi**:
    Buka file `src/config.h` dan ubah:
    - `WIFI_SSID`: Nama WiFi Anda.
    - `WIFI_PASSWORD`: Password WiFi.
    - `SERVER_URL`: Alamat IP komputer server (misal `http://192.168.1.10:5000`).
    - `STATION_ID`: ID unix untuk alat ini (misal 1, 2, dst).
4.  **Upload**: Hubungkan ESP32 ke komputer via USB dan klik Upload.

---

## 5. Panduan Penggunaan Sistem

### A. Menambahkan/Mengatur Stasiun & Display
1.  Buka browser di PC Server / Kasir.
2.  Masuk ke halaman Admin: `http://localhost:5000/admin`.
3.  **Tambah/Edit Stasiun**:
    -   Masukkan Nama Stasiun dan **Pesan Selamat Datang** (untuk display).
    -   Klik "Save Station".
4.  **Mengaktifkan Display Stasiun**:
    -   Siapkan Tablet/HP/Monitor di stasiun.
    -   Koneksikan ke WiFi yang sama dengan server.
    -   Buka browser di Tablet.
    -   Ketik alamat IP server + `/station/<id>/display` (atau klik tombol **Open Display** di Admin dan copy URL-nya).
    -   Contoh URL: `http://192.168.1.10:5000/station/1/display`.
    -   Layar akan menampilkan pesan selamat datang dan berubah saat ada transaksi.

### B. Kalibrasi / Reset Stasiun (Remote)
Jika pembacaan berat tidak nol saat wadah kosong (drifting), lakukan reset:
1.  Pastikan tidak ada orang yang sedang mengambil makanan.
2.  Buka halaman Admin.
3.  Klik tombol **"Remote Reset"** pada stasiun yang diinginkan.
4.  Tunggu beberapa detik, ESP32 akan menerima perintah dan mereset timbangan ke 0 (Tare).

### C. Alur Transaksi (Pengunjung)
1.  Pengunjung mengambil nampan (yang ada Tag RFID).
2.  Pengunjung meletakkan nampan di meja stasiun (dekat antena RFID).
3.  Lampu LED di stasiun menyala (Tag terdeteksi).
4.  Pengunjung mengambil makanan dari wadah.
5.  Pengunjung mengangkat nampan menjauh.
6.  Sistem otomatis menghitung selisih berat dan mengirim data ke server.

### D. Kasir (Pembayaran)
1.  Buka halaman utama: `http://localhost:5000`.
2.  Letakkan nampan di atas RFID Reader Kasir (USB).
3.  ID Tag akan terisi otomatis di kolom input dan sistem akan memproses (Enter otomatis).
4.  Halaman **Tray History** muncul, menampilkan:
    - Daftar makanan yang diambil.
    - Berat per item.
    - Total biaya.
5.  Kasir memproses pembayaran manual sesuai total.

---

## 6. Troubleshooting

-   **ESP32 Tidak Konek WiFi**: Cek Serial Monitor di Arduino IDE/PlatformIO untuk melihat pesan error. Pastikan SSID/Pass benar.
-   **Data Tidak Masuk Server**:
    -   Cek apakah Server Flask jalan.
    -   Cek apakah IP Server di `config.h` sudah benar.
    -   Cek apakah PC dan ESP32 di jaringan WiFi yang sama.
-   **Berat Tidak Akurat**:
    -   Pastikan tidak ada benda yang menyentuh wadah selain Load Cell.
    -   Lakukan "Remote Reset" via Admin saat wadah kosong.
    -   Periksa nilai kalibrasi (`calibrationFactor`) di `src/Scale.cpp` jika perlu disesuaikan dengan load cell spesifik Anda.
