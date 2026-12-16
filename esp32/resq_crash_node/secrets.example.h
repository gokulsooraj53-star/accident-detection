// Copy this file to secrets.h (which git ignores) and fill in your values.
#pragma once

#define WIFI_SSID "your-wifi-name"
#define WIFI_PASSWORD "your-wifi-password"

// Your deployed app, no trailing slash, e.g. "https://resq-112.onrender.com"
#define SERVER_URL "https://your-app.onrender.com"

// Must equal DEVICE_API_KEY set on the server.
#define DEVICE_API_KEY "paste-device-key-here"

#define DEVICE_ID "esp32-car-01"

// Fixed position until a GPS module is wired in.
#define DEVICE_LAT 12.971600
#define DEVICE_LNG 77.594600
