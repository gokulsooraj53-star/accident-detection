// Self-check for the ESP32 endpoint: node scripts/test-device.mjs [baseUrl]
// Reads DEVICE_API_KEY from .env (never prints it). Acts like the ESP32.
import fs from "node:fs";
import assert from "node:assert/strict";

const base = process.argv[2] || "http://localhost:3000";
const key = (process.env.DEVICE_API_KEY || fs.readFileSync(".env", "utf8").match(/DEVICE_API_KEY="?([^"\n]+)/)?.[1] || "").trim();
assert.ok(key, "DEVICE_API_KEY missing");

const post = (body, k) =>
  fetch(`${base}/api/device/crash`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(k ? { "x-device-key": k } : {}) },
    body: JSON.stringify(body),
  });

const before = await (await fetch(`${base}/api/device/events?after=0`)).json();

assert.equal((await post({ gForce: 9 })).status, 401, "no key must be rejected");
assert.equal((await post({ gForce: 9 }, "wrong")).status, 401, "wrong key must be rejected");
assert.equal((await post({ speedKmh: 40 }, key)).status, 400, "missing gForce must be rejected");
assert.equal((await post({ gForce: 9, lat: 500 }, key)).status, 400, "bad lat must be rejected");

const ok = await post({ deviceId: "test-node", gForce: 11.2, speedKmh: 0, rolloverAngleDeg: 12, airbagDeployed: true, lat: 12.9352, lng: 77.6245 }, key);
assert.equal(ok.status, 201);
const { id } = await ok.json();

const after = await (await fetch(`${base}/api/device/events?after=${before.latestId}`)).json();
const ev = after.events.find((e) => e.id === id);
assert.ok(ev, "event must appear in feed");
assert.equal(ev.speedKmh, 0, "speed 0 must stay 0");
assert.equal(ev.lat, 12.9352);
assert.equal(ev.type, "crash");

const postReset = (k) =>
  fetch(`${base}/api/device/reset`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(k ? { "x-device-key": k } : {}) },
    body: JSON.stringify({ deviceId: "test-node" }),
  });
assert.equal((await postReset()).status, 401, "reset without key must be rejected");
const r = await postReset(key);
assert.equal(r.status, 201);
const { id: resetId } = await r.json();
const feed = await (await fetch(`${base}/api/device/events?after=${id}`)).json();
assert.equal(feed.events.find((e) => e.id === resetId)?.source, "device", "board reset must appear in feed");

// App "Reset incident": what the board looks for (source "app" after its crash id).
const a = await fetch(`${base}/api/incident/reset`, { method: "POST" });
assert.equal(a.status, 201);
const boardView = await (await fetch(`${base}/api/device/events?after=${id}`)).text();
assert.ok(boardView.includes('"source":"app"'), "board must see the app reset");

console.log(`PASS: device crash #${id}, board reset #${resetId}, app reset ok`);
