#include <Wire.h>
#include <SPI.h>
#include <RadioLib.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include <math.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>

// ---------- ResQ 112 APP SETTINGS (CHANGE THIS) ----------
#define WIFI_SSID      "your-wifi-name"       // CHANGE THIS (2.4 GHz only)
#define WIFI_PASSWORD  "your-wifi-password"   // CHANGE THIS
#define DEVICE_API_KEY "paste-device-key"     // CHANGE THIS (DEVICE_API_KEY from .env)
#define DEVICE_LAT     8.913400               // CHANGE THIS (your location)
#define DEVICE_LNG     76.632300
#define SERVER_URL     "https://resq-112.onrender.com"
#define DEVICE_ID      "esp32-car-01"

// ---------- VEHICLE UNIT PINS ----------
#define LED_PIN       25
#define BUZZER_PIN    26
#define RESET_PIN     27

#define LORA_CS       5
#define LORA_DIO0     33
#define LORA_RESET    14

// ---------- IMPACT THRESHOLDS ----------
const float ACCEL_THRESHOLD = 28.0;  // m/s^2 deviation from gravity
const float GYRO_THRESHOLD  = 14.0;  // rad/s

const unsigned long ALERT_RETRY_MS = 3000;
const unsigned long DEBOUNCE_MS = 40;

SX1278 radio = new Module(LORA_CS, LORA_DIO0, LORA_RESET, RADIOLIB_NC);
Adafruit_MPU6050 mpu;

volatile bool alarmActive = false;        // also read by the app task
volatile bool appResetRequested = false;  // set by the app task when "Reset incident" is tapped in the app
bool lastButtonReading = HIGH;
bool stableButtonState = HIGH;

unsigned long lastDebounceTime = 0;
unsigned long lastAlertSent = 0;
unsigned long lastBuzzerChange = 0;

bool buzzerState = false;
int impactCount = 0;
float peakG = 0;

// ---------- SEND TO APP ----------
// Network work runs in its own task, in order (crash, then reset), so the buzzer,
// button and LoRa never wait on it (free server can take ~50 s to wake).
// While the alarm is on, the same task checks every 3 s whether the app pressed "Reset incident".
struct AppJob { bool isCrash; float gForce; float tiltDeg; };
QueueHandle_t appQueue;
long crashEventId = 0;  // server id of our current crash; app resets after it count

// Sends a POST (body given) or GET (body empty). Returns the HTTP code; response goes to *reply.
int callApp(const String &path, const String &body, String *reply) {
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(500);
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("App: WiFi not connected");
    return -1;
  }

  WiFiClientSecure client;
  client.setInsecure();  // skips certificate check (fine for testing)

  HTTPClient http;
  http.setTimeout(60000);
  if (!http.begin(client, String(SERVER_URL) + path)) return -1;
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-Device-Key", DEVICE_API_KEY);

  int code = body.length() ? http.POST(body) : http.GET();
  *reply = http.getString();
  http.end();
  return code;
}

void checkAppReset() {
  String reply;
  int code = callApp(String("/api/device/events?after=") + crashEventId, "", &reply);
  if (code == 200 && reply.indexOf("\"source\":\"app\"") >= 0) {
    Serial.println("Reset pressed in the app");
    crashEventId = 0;
    appResetRequested = true;
  }
}

void appTask(void *) {
  AppJob job;
  for (;;) {
    if (xQueueReceive(appQueue, &job, pdMS_TO_TICKS(3000)) != pdTRUE) {
      if (alarmActive && crashEventId > 0) checkAppReset();
      continue;
    }
    if (job.isCrash) crashEventId = 0;  // forget the old crash until the server confirms this one

    String body = String("{\"deviceId\":\"") + DEVICE_ID + "\"";
    if (job.isCrash) {
      body += String(",\"gForce\":") + String(job.gForce, 2) +
              ",\"speedKmh\":0" +
              ",\"rolloverAngleDeg\":" + String(job.tiltDeg, 1) +
              ",\"airbagDeployed\":false" +
              ",\"lat\":" + String(DEVICE_LAT, 6) +
              ",\"lng\":" + String(DEVICE_LNG, 6);
    }
    body += "}";

    const char *path = job.isCrash ? "/api/device/crash" : "/api/device/reset";
    bool ok = false;
    for (int attempt = 0; attempt < 3 && !ok; attempt++) {
      String reply;
      int code = callApp(path, body, &reply);
      Serial.printf("App POST %s -> %d %s\n", path, code, reply.c_str());
      ok = code == 201;
      if (ok && job.isCrash) {
        int at = reply.indexOf("\"id\":");
        if (at >= 0) crashEventId = reply.substring(at + 5).toInt();
      }
      if (!ok) vTaskDelay(pdMS_TO_TICKS(5000));
    }
    Serial.println(ok ? "App notified" : "App NOT notified (check WiFi / key)");
  }
}

void notifyApp(bool isCrash, float gForce = 0, float tiltDeg = 0) {
  AppJob job = {isCrash, gForce, tiltDeg};
  xQueueSend(appQueue, &job, 0);  // never blocks the alarm; drops only if 4 jobs are already waiting
}

// ---------- LORA ----------
void sendLoRaMessage(const String &message) {
  Serial.print("Sending LoRa: ");
  Serial.println(message);

  int state = radio.transmit(message.c_str());

  if (state == RADIOLIB_ERR_NONE) {
    Serial.println("LoRa transmission successful");
  } else {
    Serial.print("LoRa transmission failed. Code: ");
    Serial.println(state);
  }
}

void activateAlarm(float gForce, float tiltDeg) {
  if (alarmActive) return;

  alarmActive = true;
  lastAlertSent = millis();

  digitalWrite(LED_PIN, HIGH);
  digitalWrite(BUZZER_PIN, LOW);

  Serial.println("!!! ACCIDENT THRESHOLD DETECTED !!!");
  sendLoRaMessage("ACCIDENT;VEHICLE=01");
  notifyApp(true, gForce, tiltDeg);
}

// tellApp = false when the reset came from the app (it already knows).
void resetAlarm(bool tellApp = true) {
  bool wasActive = alarmActive;
  alarmActive = false;
  impactCount = 0;
  peakG = 0;
  buzzerState = false;

  digitalWrite(LED_PIN, LOW);
  digitalWrite(BUZZER_PIN, LOW);

  Serial.println("Alarm reset. Sending RESET message.");

  for (int i = 0; i < 3; i++) {
    sendLoRaMessage("RESET;VEHICLE=01");
    delay(100);
  }
  if (wasActive && tellApp) notifyApp(false);  // stop the app's siren too
}

void setup() {
  Serial.begin(115200);

  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(RESET_PIN, INPUT_PULLUP);

  digitalWrite(LED_PIN, LOW);
  digitalWrite(BUZZER_PIN, LOW);

  Wire.begin(21, 22);

  Serial.println("Starting vehicle accident unit...");

  if (!mpu.begin()) {
    Serial.println("ERROR: MPU6050 not found. Check SDA/SCL wiring.");
    while (true) {
      digitalWrite(LED_PIN, !digitalRead(LED_PIN));
      delay(250);
    }
  }

  mpu.setAccelerometerRange(MPU6050_RANGE_16_G);
  mpu.setGyroRange(MPU6050_RANGE_500_DEG);
  mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);

  SPI.begin(18, 19, 23, LORA_CS);

  Serial.println("Starting LoRa radio...");

  int state = radio.begin(433.0);

  if (state != RADIOLIB_ERR_NONE) {
    Serial.print("ERROR: LoRa initialization failed. Code: ");
    Serial.println(state);
    while (true) {
      digitalWrite(LED_PIN, !digitalRead(LED_PIN));
      delay(150);
    }
  }

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);  // connects in the background
  appQueue = xQueueCreate(4, sizeof(AppJob));
  xTaskCreate(appTask, "app", 16384, NULL, 1, NULL);  // HTTPS needs a large stack

  Serial.println("MPU6050 ready.");
  Serial.println("LoRa ready at 433 MHz.");
  Serial.println("Vehicle unit ready.");
}

void loop() {
  // ----- Reset button -----
  bool buttonReading = digitalRead(RESET_PIN);

  if (buttonReading != lastButtonReading) {
    lastDebounceTime = millis();
  }

  if (millis() - lastDebounceTime >= DEBOUNCE_MS) {
    if (buttonReading != stableButtonState) {
      stableButtonState = buttonReading;
      if (stableButtonState == LOW) {
        resetAlarm();
      }
    }
  }

  lastButtonReading = buttonReading;

  // ----- Reset pressed in the app -----
  if (appResetRequested) {
    appResetRequested = false;
    if (alarmActive) resetAlarm(false);
  }

  // ----- Read MPU6050 -----
  sensors_event_t accel, gyro, temp;
  mpu.getEvent(&accel, &gyro, &temp);

  float ax = accel.acceleration.x;
  float ay = accel.acceleration.y;
  float az = accel.acceleration.z;

  float accelMagnitude = sqrt(ax * ax + ay * ay + az * az);
  float dynamicAccel = fabs(accelMagnitude - 9.81);

  float gx = gyro.gyro.x;
  float gy = gyro.gyro.y;
  float gz = gyro.gyro.z;

  float gyroMagnitude = sqrt(gx * gx + gy * gy + gz * gz);

  float gNow = accelMagnitude / 9.81;
  float tiltDeg = atan2(sqrt(ax * ax + ay * ay), az) * 180.0 / PI;

  Serial.print("Dynamic accel: ");
  Serial.print(dynamicAccel);
  Serial.print(" m/s^2 | Gyro: ");
  Serial.print(gyroMagnitude);
  Serial.println(" rad/s");

  bool impactDetected =
    (dynamicAccel >= ACCEL_THRESHOLD) ||
    (gyroMagnitude >= GYRO_THRESHOLD);

  if (!alarmActive) {
    if (impactDetected) {
      impactCount++;
      peakG = max(peakG, gNow);
    } else {
      impactCount = 0;
      peakG = 0;
    }

    if (impactCount >= 2) {
      activateAlarm(peakG, tiltDeg);
    }
  }

  // ----- Alarm stays on until button is pressed -----
  if (alarmActive) {
    digitalWrite(LED_PIN, HIGH);

    if (millis() - lastBuzzerChange >= 300) {
      lastBuzzerChange = millis();
      buzzerState = !buzzerState;
      digitalWrite(BUZZER_PIN, buzzerState ? HIGH : LOW);
    }

    if (millis() - lastAlertSent >= ALERT_RETRY_MS) {
      sendLoRaMessage("ACCIDENT;VEHICLE=01");
      lastAlertSent = millis();
    }
  }

  delay(20);
}
