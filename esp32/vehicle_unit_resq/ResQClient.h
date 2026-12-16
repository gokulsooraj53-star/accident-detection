// ResQClient.h - drop-in for an existing ESP32 sketch.
// Put this file and secrets.h in the same folder as your .ino, then:
//   #include "ResQClient.h"
//   in setup():  resqConnectWifi();
//   when your code detects a crash:
//     resqSendCrash(gForce, speedKmh, rolloverDeg, airbagDeployed, lat, lng);
// Returns true when the server accepted the report (HTTP 201).
// secrets.h must define WIFI_SSID, WIFI_PASSWORD, SERVER_URL, DEVICE_API_KEY, DEVICE_ID.
#pragma once

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include "secrets.h"

inline void resqConnectWifi() {
  if (WiFi.status() == WL_CONNECTED) return;
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("ResQ WiFi");
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) {
    delay(500);
    Serial.print(".");
  }
  Serial.println(WiFi.status() == WL_CONNECTED ? " connected" : " FAILED");
}

inline bool resqSendCrash(float gForce, float speedKmh = 0, float rolloverDeg = 0,
                          bool airbagDeployed = false, double lat = NAN, double lng = NAN) {
  resqConnectWifi();
  if (WiFi.status() != WL_CONNECTED) return false;

  WiFiClientSecure client;
  // shortcut: skips TLS certificate checks; pin the host's root CA with client.setCACert() for production.
  client.setInsecure();

  HTTPClient http;
  http.setTimeout(60000);  // free Render instance can take ~50 s to wake up
  if (!http.begin(client, String(SERVER_URL) + "/api/device/crash")) return false;
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-Device-Key", DEVICE_API_KEY);

  String body = String("{\"deviceId\":\"") + DEVICE_ID + "\"" +
                ",\"gForce\":" + String(gForce, 2) +
                ",\"speedKmh\":" + String(speedKmh, 1) +
                ",\"rolloverAngleDeg\":" + String(rolloverDeg, 1) +
                ",\"airbagDeployed\":" + (airbagDeployed ? "true" : "false");
  if (!isnan(lat) && !isnan(lng)) {
    body += ",\"lat\":" + String(lat, 6) + ",\"lng\":" + String(lng, 6);
  }
  body += "}";

  int code = http.POST(body);
  Serial.printf("ResQ POST %d %s\n", code, http.getString().c_str());
  http.end();
  return code == 201;
}
