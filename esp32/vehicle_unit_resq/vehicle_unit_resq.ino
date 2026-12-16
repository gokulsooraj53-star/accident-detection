#include <Wire.h>
#include <SPI.h>
#include <RadioLib.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include <math.h>
#include "ResQClient.h"  // ResQ 112 app upload over WiFi (needs secrets.h in this folder)

// ---------- VEHICLE UNIT PINS ----------
#define LED_PIN       25
#define BUZZER_PIN    26
#define RESET_PIN     27

#define LORA_CS       5
#define LORA_DIO0     33
#define LORA_RESET    14

// ---------- IMPACT THRESHOLDS ----------
const float ACCEL_THRESHOLD = 28.0;  // m/s^2 deviation from gravity
const float GYRO_THRESHOLD  = 14.0;   // rad/s

const unsigned long ALERT_RETRY_MS = 3000;
const unsigned long DEBOUNCE_MS = 40;

// RA-02 / SX1278: CS, DIO0, RESET, DIO1
SX1278 radio = new Module(
  LORA_CS, LORA_DIO0, LORA_RESET, RADIOLIB_NC
);

Adafruit_MPU6050 mpu;

bool alarmActive = false;
bool lastButtonReading = HIGH;
bool stableButtonState = HIGH;

unsigned long lastDebounceTime = 0;
unsigned long lastAlertSent = 0;
unsigned long lastBuzzerChange = 0;

bool buzzerState = false;
int impactCount = 0;
float peakG = 0;

// ---------- ResQ 112 APP UPLOAD ----------
// Runs in its own task: a slow server (free host waking up takes ~50 s) must never
// freeze the buzzer, the reset button or the LoRa retries.
struct ResqReport { float gForce; float tiltDeg; };
ResqReport resqReport;
volatile bool resqBusy = false;

void resqTask(void *) {
  bool ok = false;
  for (int attempt = 0; attempt < 3 && !ok; attempt++) {
    ok = resqSendCrash(resqReport.gForce, 0, resqReport.tiltDeg, false, DEVICE_LAT, DEVICE_LNG);
    if (!ok) vTaskDelay(pdMS_TO_TICKS(5000));
  }
  Serial.println(ok ? "ResQ app notified" : "ResQ app NOT notified (check WiFi / key)");
  resqBusy = false;
  vTaskDelete(NULL);
}

void notifyResqApp(float gForce, float tiltDeg) {
  if (resqBusy) return;
  resqBusy = true;
  resqReport = {gForce, tiltDeg};
  // TLS needs a large stack
  if (xTaskCreate(resqTask, "resq", 16384, NULL, 1, NULL) != pdPASS) resqBusy = false;
}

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
  notifyResqApp(gForce, tiltDeg);
}

void resetAlarm() {
  alarmActive = false;
  impactCount = 0;
  peakG = 0;
  buzzerState = false;

  digitalWrite(LED_PIN, LOW);
  digitalWrite(BUZZER_PIN, LOW);

  Serial.println("Alarm reset. Sending RESET message.");

  // Repeat reset to improve the chance of gateway reception.
  for (int i = 0; i < 3; i++) {
    sendLoRaMessage("RESET;VEHICLE=01");
    delay(100);
  }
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

  // Non-blocking: WiFi connects in the background; crash detection starts right away.
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  Serial.println("MPU6050 ready.");
  Serial.println("LoRa ready at 433 MHz.");
  Serial.println("Vehicle unit ready.");
}

void loop() {
  // ----- Read and debounce reset button -----
  bool buttonReading = digitalRead(RESET_PIN);

  if (buttonReading != lastButtonReading) {
    lastDebounceTime = millis();
  }

  if (millis() - lastDebounceTime >= DEBOUNCE_MS) {
    if (buttonReading != stableButtonState) {
      stableButtonState = buttonReading;

      // Button pressed: GPIO27 connects to GND.
      if (stableButtonState == LOW) {
        resetAlarm();
      }
    }
  }

  lastButtonReading = buttonReading;

  // ----- Read MPU6050 -----
  sensors_event_t accel, gyro, temp;
  mpu.getEvent(&accel, &gyro, &temp);

  float ax = accel.acceleration.x;
  float ay = accel.acceleration.y;
  float az = accel.acceleration.z;

  float accelMagnitude = sqrt(
    ax * ax + ay * ay + az * az
  );

  // Subtract the approximate gravity magnitude.
  float dynamicAccel = fabs(accelMagnitude - 9.81);

  float gx = gyro.gyro.x;
  float gy = gyro.gyro.y;
  float gz = gyro.gyro.z;

  float gyroMagnitude = sqrt(
    gx * gx + gy * gy + gz * gz
  );

  float gNow = accelMagnitude / 9.81;
  float tiltDeg = atan2(sqrt(ax * ax + ay * ay), az) * 180.0 / PI;  // 0 = level, 90 = on its side

  Serial.print("Dynamic accel: ");
  Serial.print(dynamicAccel);
  Serial.print(" m/s^2 | Gyro: ");
  Serial.print(gyroMagnitude);
  Serial.println(" rad/s");

  // Require two consecutive threshold-crossing samples.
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

  // ----- Keep alarm active until button is pressed -----
  if (alarmActive) {
    digitalWrite(LED_PIN, HIGH);

    // Buzzer beeps while the LED remains ON.
    if (millis() - lastBuzzerChange >= 300) {
      lastBuzzerChange = millis();
      buzzerState = !buzzerState;
      digitalWrite(BUZZER_PIN, buzzerState ? HIGH : LOW);
    }

    // Retry the alert periodically in case a packet was missed.
    if (millis() - lastAlertSent >= ALERT_RETRY_MS) {
      sendLoRaMessage("ACCIDENT;VEHICLE=01");
      lastAlertSent = millis();
    }
  }

  delay(20);
}
