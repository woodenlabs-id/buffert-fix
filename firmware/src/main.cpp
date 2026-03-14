#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include "HX711.h"
#include "config.h"

// Hardware Objects
HX711 scale1, scale2, scale3;
String currentTag = "";
unsigned long lastTagTime = 0;
bool isSessionActive = false;
bool isMaintenanceMode = false;

// Local Buffer for transactions (RAM for now, SPIFFS would be better for persistence)
String transactionBuffer[MAX_BUFFER_SIZE];
int bufferCount = 0;

float initialWeight1 = 0, initialWeight2 = 0, initialWeight3 = 0;

void sendStatus(String status, String tag = "", String info = "") {
    if (WiFi.status() == WL_CONNECTED) {
        HTTPClient http;
        String url = String(SERVER_URL) + "/api/counter/" + String(COUNTER_ID) + "/status";
        http.begin(url);
        http.addHeader("Content-Type", "application/json");
        
        StaticJsonDocument<200> doc;
        doc["status"] = status;
        doc["tag"] = tag;
        doc["info"] = isMaintenanceMode ? "MAINTENANCE MODE" : info;
        
        String requestBody;
        serializeJson(doc, requestBody);
        http.POST(requestBody);
        http.end();
    }
}

void trySendBuffered() {
    if (WiFi.status() == WL_CONNECTED && bufferCount > 0) {
        Serial.println("Attempting to send buffered transactions...");
        for (int i = 0; i < bufferCount; i++) {
            HTTPClient http;
            http.begin(String(SERVER_URL) + "/api/transaction");
            http.addHeader("Content-Type", "application/json");
            int httpCode = http.POST(transactionBuffer[i]);
            http.end();
            if (httpCode == 201) {
                // Shift buffer
                for (int j = i; j < bufferCount - 1; j++) {
                    transactionBuffer[j] = transactionBuffer[j+1];
                }
                bufferCount--;
                i--; // Check the new element at the same index
            } else {
                break; // Stop if one fails
            }
        }
    }
}

void queueTransaction(String jsonBody) {
    if (bufferCount < MAX_BUFFER_SIZE) {
        transactionBuffer[bufferCount++] = jsonBody;
        Serial.println("Transaction queued locally. Buffer count: " + String(bufferCount));
    } else {
        Serial.println("Buffer full! Transaction lost.");
    }
}

void startSession(String tag) {
    if (isMaintenanceMode) return;
    
    currentTag = tag;
    isSessionActive = true;
    initialWeight1 = scale1.get_units(5);
    if (COUNTER_TYPE == 2) {
        initialWeight2 = scale2.get_units(5);
        initialWeight3 = scale3.get_units(5);
    }
    
    digitalWrite(LED_PIN, HIGH);
    sendStatus("ACTIVE", tag, "Silakan Ambil Makanan");
    Serial.println("Food Counter Session Started for Tag: " + tag);
}

void endSession() {
    if (!isSessionActive) return;

    float finalWeight1 = scale1.get_units(5);
    float diff1 = initialWeight1 - finalWeight1;
    
    StaticJsonDocument<500> doc;
    doc["counter"] = COUNTER_ID;
    doc["tag"] = currentTag;
    JsonArray items = doc.createNestedArray("items");
    
    if (diff1 > WEIGHT_THRESHOLD) {
        JsonObject item = items.createNestedObject();
        item["port"] = 0;
        item["weight"] = diff1;
        item["type"] = "Main Item"; // Server will enrich this
    }
    
    if (COUNTER_TYPE == 2) {
        float finalWeight2 = scale2.get_units(5);
        float diff2 = initialWeight2 - finalWeight2;
        if (diff2 > WEIGHT_THRESHOLD) {
            JsonObject item = items.createNestedObject();
            item["port"] = 1;
            item["weight"] = diff2;
            item["type"] = "Item 2";
        }
        
        float finalWeight3 = scale3.get_units(5);
        float diff3 = initialWeight3 - finalWeight3;
        if (diff3 > WEIGHT_THRESHOLD) {
            JsonObject item = items.createNestedObject();
            item["port"] = 2;
            item["weight"] = diff3;
            item["type"] = "Item 3";
        }
    }
    
    if (items.size() > 0) {
        String requestBody;
        serializeJson(doc, requestBody);
        
        if (WiFi.status() == WL_CONNECTED) {
            HTTPClient http;
            http.begin(String(SERVER_URL) + "/api/transaction");
            http.addHeader("Content-Type", "application/json");
            int httpCode = http.POST(requestBody);
            http.end();
            if (httpCode != 201) {
                queueTransaction(requestBody);
            }
        } else {
            queueTransaction(requestBody);
        }
    } else {
        // Scenario 8: Handle Negative Weight (Return Item)
        if (diff1 < -WEIGHT_THRESHOLD || (COUNTER_TYPE == 2 && (initialWeight2 - scale2.get_units(5) < -WEIGHT_THRESHOLD || initialWeight3 - scale3.get_units(5) < -WEIGHT_THRESHOLD))) {
            Serial.println("Negative weight detected! Possible return or sensor drift.");
            if (WiFi.status() == WL_CONNECTED) {
                HTTPClient http;
                http.begin(String(SERVER_URL) + "/api/error");
                http.addHeader("Content-Type", "application/json");
                StaticJsonDocument<200> errDoc;
                errDoc["counter"] = COUNTER_ID;
                errDoc["message"] = "Negative weight/Return detected for tag: " + currentTag;
                String errBody;
                serializeJson(errDoc, errBody);
                http.POST(errBody);
                http.end();
            }
        }
    }
    
    digitalWrite(LED_PIN, LOW);
    sendStatus("COMPLETE", currentTag, "Terima Kasih!");
    delay(2000);
    sendStatus("IDLE", "", "");
    
    currentTag = "";
    isSessionActive = false;
    Serial.println("Session Ended");
}

void checkCommands() {
    if (WiFi.status() == WL_CONNECTED) {
        HTTPClient http;
        http.begin(String(SERVER_URL) + "/api/counter/" + String(COUNTER_ID) + "/command");
        int httpCode = http.GET();
        if (httpCode == 200) {
            String payload = http.getString();
            StaticJsonDocument<100> doc;
            deserializeJson(doc, payload);
            String command = doc["command"];
            if (command == "RESET") {
                Serial.println("Remote Reset Command Received");
                scale1.tare();
                if (COUNTER_TYPE == 2) {
                    scale2.tare();
                    scale3.tare();
                }
            } else if (command == "MAINTENANCE") {
                isMaintenanceMode = !isMaintenanceMode;
                Serial.println("Maintenance Mode Toggled: " + String(isMaintenanceMode));
                if (isMaintenanceMode) {
                    scale1.tare();
                    if (COUNTER_TYPE == 2) {
                        scale2.tare();
                        scale3.tare();
                    }
                }
            }
        }
        http.end();
    }
}

void setup() {
    Serial.begin(115200);
    pinMode(LED_PIN, OUTPUT);
    
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    while (WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
    }
    Serial.println("WiFi Connected");
    
    scale1.begin(SCALE1_DT_PIN, SCALE1_SCK_PIN);
    scale1.set_scale(420.0);
    scale1.tare();
    
    if (COUNTER_TYPE == 2) {
        scale2.begin(SCALE2_DT_PIN, SCALE2_SCK_PIN);
        scale2.set_scale(420.0);
        scale2.tare();
        scale3.begin(SCALE3_DT_PIN, SCALE3_SCK_PIN);
        scale3.set_scale(420.0);
        scale3.tare();
    }
    
    Serial2.begin(9600, SERIAL_8N1, RFID_RX_PIN, RFID_TX_PIN);
    
    sendStatus("IDLE");
    Serial.println("Food Counter Ready");
}

void loop() {
    if (Serial2.available()) {
        String tag = Serial2.readString();
        tag.trim();
        if (tag.length() > 0) {
            lastTagTime = millis();
            if (!isSessionActive && !isMaintenanceMode) {
                startSession(tag);
            }
        }
    }
    
    if (isSessionActive && (millis() - lastTagTime > SESSION_TIMEOUT)) {
        endSession();
    }
    
    static unsigned long lastCheck = 0;
    if (millis() - lastCheck > 5000) {
        checkCommands();
        trySendBuffered();
        lastCheck = millis();
    }
}
