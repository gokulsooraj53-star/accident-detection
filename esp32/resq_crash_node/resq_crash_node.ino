// ResQ 112 crash node for ESP32.
// Reads an MPU6050 accelerometer; on an impact above CRASH_G (or a press of the BOOT button,
// for testing) it POSTs a crash report to the ResQ 112 server, which triggers the SOS flow.
//
// Libraries (Arduino Library Manager): "Adafruit MPU6050" (pulls in Adafruit Unified Sensor).
// Wiring: MPU6050 SDA -> GPIO21, SCL -> GPIO22, VCC -> 3V3, GND -> GND.
// Copy secrets.example.h to secrets.h and fill it in before uploading.

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include "secrets.h"

const float CRASH_G = 4.0;            // total acceleration that counts as a crash
const int TEST_BUTTON_PIN = 0;        // BOOT button on most ESP32 dev boards
const unsigned long COOLDOWN_MS = 30000;  // one report per crash, not one per sample

Adafruit_MPU6050 mpu;
bool mpuReady = false;
unsigned long lastReportMs = 0;

void connectWifi() {
  if (WiFi.status() == WL_CONNECTED) return;
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("WiFi");
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) {
    delay(500);
    Serial.print(".");
  }
  Serial.println(WiFi.status() == WL_CONNECTED ? " connected" : " FAILED");
}

bool sendCrash(float gForce, float speedKmh, float rolloverDeg, bool airbag) {
  connectWifi();
  if (WiFi.status() != WL_CONNECTED) return false;

  WiFiClientSecure client;
  // shortcut: skips TLS certificate checks; pin the host's root CA with client.setCACert() for production.
  client.setInsecure();

  HTTPClient http;
  http.setTimeout(60000);  // free hosts can take ~50 s to wake up
  if (!http.begin(client, String(SERVER_URL) + "/api/device/crash")) return false;
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-Device-Key", DEVICE_API_KEY);

  String body = String("{\"deviceId\":\"") + DEVICE_ID + "\"" +
                ",\"gForce\":" + String(gForce, 2) +
                ",\"speedKmh\":" + String(speedKmh, 1) +
                ",\"rolloverAngleDeg\":" + String(rolloverDeg, 1) +
                ",\"airbagDeployed\":" + (airbag ? "true" : "false") +
                ",\"lat\":" + String(DEVICE_LAT, 6) +
                ",\"lng\":" + String(DEVICE_LNG, 6) + "}";

  int code = http.POST(body);
  Serial.printf("POST %d %s\n", code, http.getString().c_str());
  http.end();
  return code == 201;
}

void setup() {
  Serial.begin(115200);
  pinMode(TEST_BUTTON_PIN, INPUT_PULLUP);
  mpuReady = mpu.begin();
  if (mpuReady) mpu.setAccelerometerRange(MPU6050_RANGE_16_G);
  Serial.println(mpuReady ? "MPU6050 ready" : "MPU6050 not found: BOOT button test only");
  connectWifi();
}

void loop() {
  float g = 1.0, roll = 0.0;
  if (mpuReady) {
    sensors_event_t a, gyro, temp;
    mpu.getEvent(&a, &gyro, &temp);
    g = sqrt(a.acceleration.x * a.acceleration.x + a.acceleration.y * a.acceleration.y +
             a.acceleration.z * a.acceleration.z) / 9.80665;
    roll = atan2(a.acceleration.y, a.acceleration.z) * 180.0 / PI;
  }

  bool testPressed = digitalRead(TEST_BUTTON_PIN) == LOW;
  bool crash = g >= CRASH_G || testPressed;
  if (crash && millis() - lastReportMs > COOLDOWN_MS) {
    lastReportMs = millis();
    if (testPressed) g = 14.8;  // simulated impact for bench tests
    Serial.printf("Crash detected: %.2f G\n", g);
    // speed and airbag need extra sensors (GPS, airbag line); sent as 0/false until wired up
    if (!sendCrash(g, 0, roll, false)) lastReportMs = 0;  // retry on next loop if it failed
  }
  delay(20);
}
