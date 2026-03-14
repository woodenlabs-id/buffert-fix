# PROPOSAL TEKNIS & INVESTOR

# DOCUMENT

Sistem 5 Stasiun Monitoring Otomatis Berbasis RFID dan Sensor Berat

Versi Lengkap dengan Arsitektur, Flowchart, ERD, dan Skenario Operasional


## 1. EXECUTIVE SUMMARY

```
Dokumen ini menjelaskan rancangan sistem monitoring otomatis berbasis identifikasi tray
dan pengukuran berat untuk mendukung operasional self-service food station. Sistem
dirancang modular, scalable, dan memiliki mekanisme redundansi data.
```
## 2. GAMBARAN UMUM SISTEM

```
Sistem terdiri dari 5 stasiun independen. Setiap stasiun memiliki modul identifikasi tray,
sensor berat, dan mikrokontroler dengan koneksi jaringan.
```
## 3. DIAGRAM ARSITEKTUR SISTEM

```
Arsitektur Sistem (Logical View):
```
```
Tray RFID → Reader → Mikrokontroler → WiFi Network → API Server → Database →
Dashboard Kasir
```
```
Setiap stasiun bekerja mandiri namun terhubung ke server pusat untuk sinkronisasi
transaksi.
```
## 4. ERD (ENTITY RELATIONSHIP DIAGRAM)

```
Struktur Database Utama:
```

## 5. FLOWCHART OPERASIONAL

#### FLOW NORMAL:

```
Detect Tray → Read Initial Weight → Monitor Weight Change →
Tray Removed → Calculate Difference → Save Local → Send to Server → Receive ACK →
Done
```
```
FLOW GAGAL JARINGAN:
Save Local → Retry Every Interval → Receive ACK → Clear Local Data
```
```
FLOW ISI ULANG:
Operator Activate Maintenance Mode → Disable Recording →
Set New Baseline → Reactivate System
```
## 6. SKENARIO OPERASIONAL DETAIL (EXTENDED)

### Skenario 1: Pengambilan Normal (Single Item)
Deskripsi: Pengguna meletakkan nampan, mengambil makanan dari satu wadah, dan mengangkat nampan.
Tahapan teknis: Inisialisasi → Deteksi Tag → Snapshot Berat Awal → Monitoring Perubahan → Timeout 3s → Hitung Selisih → Kirim API → Selesai.

### Skenario 2: Pengambilan Multi-Item (Station Type 2)
Deskripsi: Pengguna mengambil makanan dari 3 wadah berbeda (misal: Nasi, Sayur, Daging) dalam satu sesi.
Tahapan teknis: Snapshot 3 Load Cell → Deteksi Perubahan di ketiga sensor → Akumulasi Data → Kirim JSON Array ke Server.

### Skenario 3: Gangguan Jaringan (Offline Buffering)
Deskripsi: Koneksi WiFi terputus saat transaksi berlangsung.
Tahapan teknis: Deteksi Gagal Kirim → Simpan ke RAM Buffer (MAX 20) → Polling Koneksi → Retry Otomatis saat WiFi Kembali → Sinkronisasi.

### Skenario 4: Pemutusan Daya Mendadak
Deskripsi: Listrik stasiun mati saat sedang dalam sesi aktif.
Tahapan teknis: Kegagalan Pengiriman → Data Hilang (karena RAM buffer) → Solusi Masa Depan: Implementasi SPIFFS/LittleFS untuk persistensi.

### Skenario 5: Deteksi Ganda (Collision RFID)
Deskripsi: Dua nampan berada di area baca secara bersamaan.
Tahapan teknis: Validasi String Tag → Filter ID Unik → Penanganan jika string tergabung → Pengaturan Grace Period untuk mencegah "Double Session".

### Skenario 6: Angkat Nampan Terlalu Cepat (Threshold Stability)
Deskripsi: Nampan diangkat sebelum beban makanan stabil di timbangan.
Tahapan teknis: Deteksi RFID Hilang → Pengambilan Sampling Berat Terakhir → Validasi Stabilitas → Filter Noise Sensor → Commit.

### Skenario 7: Tidak Ada Item Diambil
Deskripsi: Tag terdeteksi, sesi aktif, namun pengguna tidak mengambil apapun (atau < 2 gram).
Tahapan teknis: Perhitungan Selisih ≈ 0 → Pembatalan Transaksi Otomatis → Update Status ke IDLE tanpa simpan DB.

### Skenario 8: Pengembalian Makanan (Negative Weight)
Deskripsi: Pengguna meletakkan kembali makanan ke dalam wadah (berat bertambah).
Tahapan teknis: Deteksi Selisih Negatif → Ignore Transaction atau Alert ke Admin → Proteksi Integritas Stok.

### Skenario 9: Mode Isi Ulang (Maintenance Mode)
Deskripsi: Operator melakukan pengisian ulang makanan ke wadah tanpa ingin tercatat sebagai transaksi pelanggan.
Tahapan teknis: Aktivasi via Dashboard Admin/Command → Disable Session Trigger → Tare Berat Baru sebagai Baseline → Re-enable.

### Skenario 10: Pembersihan Sensor (Drift Handling)
Deskripsi: Sisa makanan atau debu menempel di sensor yang menyebabkan pergeseran nol (drift).
Tahapan teknis: Deteksi Idle Weight > 0 → Perintah Remote Reset dari Admin → Eksekusi `scale.tare()` via Polling Command.

### Skenario 11: Sinkronisasi Harga Real-time
Deskripsi: Admin mengubah harga per gram saat stasiun sedang beroperasi.
Tahapan teknis: Perubahan di DB Backend → Data dikirim ke Stasiun via Polling atau Enrich saat transaksi masuk di Server.

### Skenario 12: Scan Kasir Berurutan
Deskripsi: Kasir melakukan scan nampan satu demi satu dengan cepat.
Tahapan teknis: Input Auto-focus → Redirect Cepat ke Tagihan → Reset State Input untuk scan berikutnya.

### Skenario 13: Buffer Recovery (Heavy Load)
Deskripsi: Banyak transaksi tersimpan di stasiun (buffer) dan dikirim sekaligus ke server.
Tahapan teknis: Pengiriman Sequential dengan Delay → Penanganan Concurrency di Server → Validasi Duplikasi Timestamp.

### Skenario 14: Sesi Panjang (Timeout Handling)
Deskripsi: Pelanggan berdiri sangat lama di depan stasiun tanpa mengangkat nampan.
Tahapan teknis: Monitoring Kontinu → Sesi Tetap Aktif selama Tag terdeteksi → Pencegahan Auto-close sebelum fisik nampan menjauh.

### Skenario 15: Tag RFID Rusak/Tidak Terdaftar
Deskripsi: Tag terbaca namun ID tidak dikenali oleh sistem (belum di-registrasi).
Tahapan teknis: Validasi ID di Backend → Transaksi tetap terekam (Anonymous) atau Alert di Dashboard Kasir.

### Skenario 16: Gangguan Sinyal Sensor (HX711 Error)
Deskripsi: Kabel load cell kendur atau modul HX711 tidak merespon.
Tahapan teknis: Monitoring Health Check → Kirim `api/error` ke Server → Notifikasi di Admin Dashboard.

### Skenario 17: Update Welcome Message Dinamis
Deskripsi: Admin mengubah pesan sambutan untuk event tertentu.
Tahapan teknis: Polling Status → Update String di Frontend Station Display secara real-time.

### Skenario 18: Beban Melebihi Kapasitas (Overload)
Deskripsi: Pengguna menaruh beban sangat berat di timbangan (di luar limit 5kg).
Tahapan teknis: Deteksi Nilai Maksimal Sensor → Safety Guard di Firmware → Kirim Log Error ke Server.

### Skenario 19: Filter Getaran (Sampling Noise)
Deskripsi: Meja stasiun bergetar karena aktivitas sekitar (misal: orang lewat/benturan).
Tahapan teknis: Penggunaan Moving Average Filter pada Firmware (5-10 samples) → Debounce Logic.

### Skenario 20: Checkout Kasir Tanpa Tag
Deskripsi: Pelanggan datang ke kasir namun tag hilang atau tidak terbaca.
Tahapan teknis: Pencarian Manual berdasarkan Transaksi Terbaru → Fitur "Assume Unpaid" di Dashboard Kasir.

## 7. RISK MANAGEMENT & MITIGATION

- Gangguan jaringan → Local buffering + retry mechanism
- Gangguan listrik → Data persistence sebelum shutdown
- Cross-read → Pengaturan power dan jarak fisik
- Sensor drift → Kalibrasi berkala


## 8. SCALABILITY PLAN

Sistem dapat diperluas menjadi lebih dari 5 stasiun dengan arsitektur modular. Server
mampu menangani penambahan node tanpa perubahan struktur inti.

## 9. BUSINESS & ROI CONSIDERATION

Implementasi sistem ini meningkatkan akurasi pencatatan, mengurangi kehilangan, dan
meningkatkan transparansi operasional. ROI diperoleh dari efisiensi dan pengurangan
shrinkage.

## 10. KESIMPULAN

Blueprint ini menyajikan sistem siap implementasi dengan pendekatan modular,
redundansi data, dan kesiapan ekspansi jangka panjang.


