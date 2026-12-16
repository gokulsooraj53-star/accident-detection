# ResQ 112: Accident Detection & Emergency Response

A web dashboard for road-accident response, connected to a real ESP32 crash-detection unit.
When the unit in the vehicle detects an impact, the app automatically starts its SOS flow: siren, emergency contacts, responder units, V2V hazard alert and AI triage.

**Live app:** https://resq-112.onrender.com

### Install as a phone app

ResQ 112 is an installable web app (PWA). It opens full-screen with its own icon, and there's nothing to download from a store.

- **Android (Chrome):** open the live link, then tap **⋮ → Add to Home screen → Install**.
- **iPhone (Safari):** open the live link, then tap **Share → Add to Home Screen**.

The installed app always loads the latest deployed version. Keep it open, with the screen on, to hear the siren. After opening it, tap anywhere once to allow sound.

---

## What it does

| Area | Details |
|---|---|
| **SOS Dispatch** | Tap or hold the SOS button, simulate a crash, or receive a real crash from the ESP32. Shows live telemetry (G-force, speed, rollover, airbag) and notifies emergency contacts. |
| **Tactical Map** | Incident location with police, ambulance, fire and local-mentor units, plus nearby V2V vehicles. |
| **Control Room** | Response timeline and unit status for the 112 control room. |
| **V2V Mesh** | Crash-ahead alerts broadcast to nearby vehicles. |
| **Local Mentors** | Volunteer first responders and escort requests for unconfident drivers. |
| **Medical Vault** | Blood group, conditions and medical notes shared with responders. |
| **AI triage and reports** | Gemini triage and a management report, with built-in fallback text when no API key is set or Gemini is busy. |

Other features: dark mode (night operations) and light mode, a mobile bottom tab bar, an anonymous bystander report, Safe-Trip tracking, and a Dial 112 sheet.

---

## How the ESP32 connects

```mermaid
sequenceDiagram
    participant B as ESP32 vehicle unit
    participant S as ResQ server (Render)
    participant A as App in a browser
    B->>B: MPU6050 impact over threshold: buzzer + LED, LoRa "ACCIDENT"
    B->>S: POST /api/device/crash (X-Device-Key)
    A->>S: GET /api/device/events (every 3 s)
    S-->>A: crash event
    A->>A: SOS flow + siren until reset
    alt Reset on the module
        B->>S: POST /api/device/reset (X-Device-Key)
        S-->>A: reset event (source: device), app stops siren
    else "Reset incident" in the app
        A->>S: POST /api/incident/reset
        B->>S: GET /api/device/events?after=<crash id> (every 3 s while alarm is on)
        S-->>B: reset event (source: app), board stops buzzer
    end
```

The LoRa link to the gateway keeps working exactly as before. Wi-Fi to the app is added alongside it.

### Server API

| Method and path | Auth | Purpose |
|---|---|---|
| `GET /api/health` | none | Health check |
| `POST /api/device/crash` | `X-Device-Key` | Report a crash. JSON: `gForce` (required, 0–200), `speedKmh`, `rolloverAngleDeg`, `airbagDeployed`, `lat`, `lng`, `deviceId`. Returns `201 {"id": n}`. |
| `POST /api/device/reset` | `X-Device-Key` | The module's reset button was pressed |
| `POST /api/incident/reset` | none | "Reset incident" was tapped in the app |
| `GET /api/device/events?after=<id>` | none | Crash and reset events newer than `id`. The app and the board both poll this. |
| `POST /api/ai/triage`, `POST /api/ai/management-report` | none | Gemini AI, with fallback |

Responses: `401` means a missing or wrong device key, `400` means invalid values, and `503` means the server has no `DEVICE_API_KEY` set.

Example (what the ESP32 sends):

```bash
curl -X POST https://resq-112.onrender.com/api/device/crash \
  -H "Content-Type: application/json" \
  -H "X-Device-Key: <DEVICE_API_KEY>" \
  -d '{"deviceId":"esp32-car-01","gForce":9.5,"rolloverAngleDeg":12,"lat":8.9134,"lng":76.6323}'
```

---

## ESP32 hardware

There are two sketches in [`esp32/`](esp32):

| Sketch | Use |
|---|---|
| [`vehicle_unit_resq/vehicle_unit_resq.ino`](esp32/vehicle_unit_resq/vehicle_unit_resq.ino) | **The main unit.** MPU6050 and SX1278 LoRa (433 MHz), with buzzer, LED, reset button and Wi-Fi upload to the app. Single file: the settings are at the top. |
| [`resq_crash_node/resq_crash_node.ino`](esp32/resq_crash_node/resq_crash_node.ino) | Minimal test node: MPU6050 only. Pressing the **BOOT** button sends a test crash. It reads its settings from `secrets.h`, copied from `secrets.example.h`. |

### Wiring (vehicle unit)

| Part | ESP32 pin |
|---|---|
| MPU6050 SDA / SCL | GPIO 21 / GPIO 22 (VCC to 3V3, GND to GND) |
| SX1278 (RA-02) SCK / MISO / MOSI | GPIO 18 / 19 / 23 |
| SX1278 CS / DIO0 / RESET | GPIO 5 / 33 / 14 |
| LED | GPIO 25 |
| Buzzer | GPIO 26 |
| Reset button | GPIO 27 to GND (internal pull-up) |

Detection: an impact counts when dynamic acceleration is **28 m/s²** or more, or rotation is **14 rad/s** or more, on two samples in a row. The alarm stays on until it is reset.

### Arduino IDE setup

1. Install **Boards Manager → "esp32 by Espressif Systems"**.
2. Install **Library Manager → RadioLib** and **Adafruit MPU6050**. Choose *Install all*, which also adds Adafruit Unified Sensor and Adafruit BusIO.
   - If `radio.begin(433.0)` fails with *cannot convert 'double' to 'const ConfigLoRa_t&'*, install an older **RadioLib 7.x**.
3. In the sketch, fill in the lines marked `CHANGE THIS`: `WIFI_SSID`, `WIFI_PASSWORD` (2.4 GHz only), `DEVICE_API_KEY` and `DEVICE_LAT` / `DEVICE_LNG`.
4. Select **Tools → Board → ESP32 Dev Module**, then upload. If you see *Sketch too big*, choose **Tools → Partition Scheme → Huge APP**.
5. The first compile takes several minutes because Wi-Fi and TLS are built from scratch. Later compiles are fast.

### Testing with the board

1. Open the app on a phone and **tap the page once**, because browsers block sound until you interact with the page.
2. Shake the MPU6050. The Serial Monitor (115200 baud) shows `App POST /api/device/crash -> 201`, and the app switches to SOS with a siren.
3. Press the module's reset button: the app stops within about 3 s. Or tap **Reset incident** in the app: the buzzer stops within about 3 s, and the board prints `Reset pressed in the app`.

| Serial shows | Fix |
|---|---|
| `WiFi not connected` | Wrong SSID or password, or a 5 GHz network |
| `-> 401` | The key on the board doesn't match `DEVICE_API_KEY` on Render |
| `-> -1` / `-11` | The free server is waking up. It retries automatically. |
| Board resets when the alarm starts | Weak power supply. Wi-Fi draws current peaks, so use a good USB port. |

---

## Run locally

```bash
npm install
cp .env.example .env     # set DEVICE_API_KEY (and optionally GEMINI_API_KEY)
npm run dev              # http://localhost:3000
```

Production build: `npm run build && npm start`.

Self-check for the device API (acts like the ESP32 and reads the key from `.env`):

```bash
node scripts/test-device.mjs http://localhost:3000
```

Generate a device key:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## Deploy (Render)

[`render.yaml`](render.yaml) defines a free Node web service.

1. On Render, go to **New → Blueprint**, pick this repository, and set:
   - `DEVICE_API_KEY`: the same value as on the ESP32
   - `GEMINI_API_KEY`: optional
2. Install the **Render GitHub app** on this repository (GitHub → Settings → Applications → Render). Without it, GitHub never notifies Render of pushes and **Auto-Deploy: On Commit** never fires. With it, every push to `main` deploys automatically. **Manual Deploy → Deploy latest commit** still works anytime.

Environment variables:

| Name | Required | Notes |
|---|---|---|
| `DEVICE_API_KEY` | yes, for the ESP32 | Shared secret in the `X-Device-Key` header |
| `GEMINI_API_KEY` | no | Without it, AI triage uses the built-in fallback |
| `PORT` | set by the host | Defaults to 3000 |

**Secrets:** `.env` and `esp32/**/secrets.h` are git-ignored. This repository is public, so never commit the key or paste it into the sketch on GitHub.

---

## Limits (demo-grade)

- **Events in memory:** device events are kept in server memory, so a restart or redeploy clears them, and only dashboards that are open at the time see a crash.
- **Free tier sleeps:** the free Render instance sleeps after about 15 minutes idle. The first request after that can take about 50 s, and the board waits up to 60 s and retries.
- **No login:** the dashboard has no login. Anyone with the link can see device crash locations and tap Reset incident, which also silences the board.
- **No certificate check:** the ESP32 uses HTTPS without checking the certificate (`setInsecure()`). Pin the root CA for production.
- **Fixed location:** location is fixed per board (`DEVICE_LAT` / `DEVICE_LNG`). A GPS module would be needed for live position. Speed and airbag are sent as 0 / false.
- **Newest event only:** the app acts on the newest event only. A crash and a reset within about 3 s of each other can skip the siren.

## Tech stack

React 19, Vite, Tailwind CSS v4, lucide-react, Express (`server.ts`), `@google/genai`, esbuild. ESP32: Arduino core, RadioLib, Adafruit MPU6050.

## Project history

1. **Prototype:** built in Google AI Studio as an emergency-response dashboard.
2. **Design pass:** design tokens, a single header, a mobile bottom tab bar, an SOS hero button, a Control Room timeline, a restyled map, and hand-fixed overlapping map labels.
3. **Hosting:** moved off AI Studio to GitHub and Render. The build was fixed by bumping esbuild to ^0.28 for Vite 8, and the server now honours `$PORT`.
4. **ESP32 crash integration:** device-key-protected crash endpoint, dashboard polling, and live device GPS on the incident.
5. **LoRa unit:** the existing MPU6050 + SX1278 unit was merged with the Wi-Fi upload. Uploads run in a background FreeRTOS task, so the buzzer, button and LoRa never wait on the network.
6. **Siren:** the app siren sounds until reset, like the buzzer. Audio unlocks on the first tap, and mute silences it.
7. **Two-way reset:** the module's reset button stops the app, and the app's Reset incident stops the module.
8. **Installable app:** a web app manifest and app icons in `public/`, so the site installs to the home screen on Android and iPhone.
