#ifndef CONFIG_H
#define CONFIG_H

// WiFi Configuration
#define WIFI_SSID       "Your_WiFi_SSID"
#define WIFI_PASSWORD   "Your_WiFi_Password"

// Server Configuration
#define SERVER_URL      "http://192.168.1.100:5000"
#define COUNTER_ID      1

// Food Counter Type: SINGLE or MULTI
// 1 = Single Food Counter
// 2 = Multi Food Counter (3 Items)
#define COUNTER_TYPE    1 

// Pin Definitions
#define RFID_RX_PIN     16
#define RFID_TX_PIN     17
#define LED_PIN         2

// Load Cell Pins (DT, SCK)
// Scale 1 (Daging / Main Item)
#define SCALE1_DT_PIN   32
#define SCALE1_SCK_PIN  33

// Scale 2 (Sayur - only for MULTI)
#define SCALE2_DT_PIN   25
#define SCALE2_SCK_PIN  26

// Scale 3 (Nasi - only for MULTI)
#define SCALE3_DT_PIN   27
#define SCALE3_SCK_PIN  14

// Thresholds
#define WEIGHT_THRESHOLD 2.0 // grams
#define SESSION_TIMEOUT  3000 // ms
#define MAX_BUFFER_SIZE  20   // Number of transactions to store offline

#endif
