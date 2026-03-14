# Smart Buffet System: Blueprint Dokumen Investor

## 1. Eksekutif Summary
**Smart Buffet System** adalah solusi IoT revolusioner yang mendigitalkan pengalaman makan prasmanan. Dengan mengintegrasikan teknologi RFID UHF dan penimbangan presisi, sistem ini mengubah proses pengambilan makanan yang konvensional menjadi terdata, transparan, dan sangat efisien.

**Visi:** Menghapus antrean kasir yang panjang, meminimalisir *food waste*, dan memberikan transparansi harga 100% kepada pelanggan.

---

## 2. Masalah & Solusi

| Masalah Konvensional | Solusi Smart Buffet |
| :--- | :--- |
| **Antrean Kasir Lambat**: Kasir harus menghitung manual setiap item di piring. | **Instant Checkout**: Cukup taruh nampan, sistem membaca semua data dalam < 1 detik. |
| **Human Error**: Kasir salah tebak jenis makanan atau porsi. | **Presisi Tinggi**: Sensor berat menghitung hingga gram terakhir. |
| **Tidak Ada Data Real-time**: Stok habis tidak ketahuan sampai dikeluhkan pelanggan. | **Live Monitoring**: Manajer tahu stasiun mana yang aktif dan berapa makanan keluar detik ini juga. |

---

## 3. Arsitektur Sistem

Sistem terdiri dari 3 pilar utama yang saling terhubung:

### A. Smart Station (IoT Edge)
Setiap stasiun makanan adalah unit cerdas yang terdiri dari:
-   **RFID Reader**: Mendeteksi identitas pelanggan saat mendekat.
-   **Smart Scale**: Timbangan digital di bawah setiap wadah makanan.
-   **Interactive Display**: Layar tablet yang menyapa pelanggan dan memberikan feedback instan.
-   **Connectivity**: Mengirim data transaksi secara real-time ke server.

### B. Central Core (Server)
Otak dari seluruh operasi:
-   Mengolah jutaan data berat menjadi harga.
-   Menyimpan riwayat transaksi.
-   Menyediakan API untuk integrasi masa depan (Mobile App, E-Wallet).

### C. Fast Checkout (Kasir)
Titik akhir yang futuristik:
-   Pelanggan hanya menempelkan nampan.
-   Tagihan muncul instan di layar.
-   Pembayaran selesai dalam hitungan detik.

---

## 4. Inovasi: Interactive Station Display
Salah satu fitur unggulan yang membedakan Smart Buffet adalah **Customer Experience Display** di setiap stasiun.

**Fungsi Display:**
1.  **Personalized Welcome**: Saat nampan terdeteksi, layar menyapa "Selamat Datang".
2.  **Transparansi**: Menampilkan status "Sedang Menimbang" sehingga pelanggan yakin sistem bekerja.
3.  **Gamifikasi & Upselling** (Future): Bisa menampilkan info nutrisi atau rekomendasi lauk pendamping.

**Alur Pengalaman Pelanggan:**
> *Pelanggan datang* -> *Layar Menyapa (Hijau)* -> *Ambil Makanan* -> *Layar Memproses (Emas)* -> *Selesai & Terima Kasih (Putih)*

---

## 5. Spesifikasi Teknis

### Hardware
-   **Mikrokontroler**: ESP32 (Dual Core, WiFi/BT) - Handal dan ekonomis.
-   **Sensor**: Load Cell presisi industri + Modul HX711.
-   **Identifikasi**: RFID UHF (Gen 2) - Standar logistik global, anti-air, jangkauan luas.

### Software Stack
-   **Backend**: Python Flask - Ringan, cepat, dan mudah dikembangkan.
-   **Database**: SQLite/MySQL - Penyimpanan data terstruktur.
-   **Frontend**: HTML5/JS Responsif - Dapat diakses dari PC Kasir maupun Tablet Display.

---

## 6. Model Skabilitas
Desain sistem kami bersifat **Modular**.
-   **Plug & Play**: Menambah menu baru cukup dengan memasang stasiun baru dan mendaftarkannya di Admin Panel.
-   **Remote Management**: Teknisi bisa melakukan kalibrasi (Reset/Tare) dari jarak jauh tanpa mengganggu operasional restoran.

---

## 7. Roadmap Pengembangan
*   **Fase 1 (Selesai)**: Core Transaction, Smart Weighing, IoT Integration, Station Display.
*   **Fase 2**: Integrasi Mobile App (Topup Saldo), Analisa Nutrisi.
*   **Fase 3**: AI Prediksi Stok Makanan (Machine Learning).

---

*Dokumen ini disusun sebagai blueprint teknis dan bisnis untuk pengembangan Smart Buffet System.*
