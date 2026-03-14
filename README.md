# Smart Buffet System (Sistem Prasmanan Pintar)

Sistem otomatisasi untuk restoran prasmanan menggunakan RFID dan IoT.

## Struktur Project
- `backend/`: Server Python Flask dan Database.
- `firmware/`: Source code untuk ESP32 (C++).

## Instalasi & Cara Menjalankan

### 1. Backend Server
Pastikan Python 3.x sudah terinstall.

1. Masuk ke folder backend:
   ```bash
   cd backend
   ```
2. Buat virtual environment (opsional tapi disarankan):
   ```bash
   python -m venv venv
   .\venv\Scripts\activate  # Windows
   source venv/bin/activate # Linux/Mac
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Jalankan server:
   ```bash
   python app.py
   ```
   Server akan berjalan di `http://localhost:5000`.

### 2. Frontend / Kasir
Akses `http://localhost:5000` di browser.
- Halaman utama meminta scan tag (bisa input manual ID untuk simulasi).
- Setelah enter, akan diarahkan ke halaman transaksi tag tersebut.

### 3. Firmware (ESP32)
Code berada di folder `firmware`. Code ini dirancang untuk PlatformIO atau Arduino IDE.
- Sesuaikan konfigurasi WiFi dan Server IP di `src/config.h`.
- Upload ke ESP32.

## API Documentation

### Register Transaction
- **URL**: `/api/transaction`
- **Method**: `POST`
- **Body**:
  ```json
  {
      "station": 1,
      "tag": "12345678",
      "timestamp": 1708421234,
      "items": [
          {"type": "Daging", "weight": 120},
          {"type": "Sayur", "weight": 50}
      ]
  }
  ```

### Get Transactions
- **URL**: `/api/transactions?tag=<TAG_ID>`
- **Method**: `GET`
- **Response**: Array of transaction objects.

### Log Error
- **URL**: `/api/error`
- **Method**: `POST`
- **Body**: `{"station": 1, "message": "Sensor error"}`

## Troublehsooting
- Jika database error, hapus file `backend/database.db` dan restart server (akan dibuat ulang otomatis).
