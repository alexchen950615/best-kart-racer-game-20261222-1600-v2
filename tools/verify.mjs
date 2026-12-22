// Headless verification: drives the real game with keyboard input.
// Usage: PLAYWRIGHT_CORE=/path/to/playwright-core CHROMIUM=/path/to/chrome node tools/verify.mjs
// Serves the repo itself on :8077, plays menu -> countdown -> race (1 lap),
// uses an item, drifts, pauses, finishes; captures the 4 dossier screenshots;
// exits non-zero on any console error or failed assertion.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");

const server = spawn("node", [join(root, "serve.ts"), "8077"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(700);

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || undefined,
  args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(String(e)));
const base = "http://localhost:8077/game/";
const state = () => page.evaluate(() => window.__kart.state);
const assert = (cond, label) => { console.log((cond ? "PASS" : "FAIL") + " " + label); if (!cond) process.exitCode = 1; };

// --- screenshot presets ---
for (const [shot, file] of [["menu", "01-menu"], ["race", "02-race"], ["drift", "03-drift"], ["finish", "04-finish"]]) {
  await page.goto(base + "?shot=" + shot);
  await sleep(900);
  await page.screenshot({ path: join(root, "screenshots", file + ".png") });
  console.log("shot", file, "state=" + (await state()));
}

// --- real playthrough: 1 lap ---
await page.goto(base);
await sleep(600);
assert((await state()) === "menu", "starts in menu");
await page.keyboard.press("ArrowDown");            // TRACK row
await page.keyboard.press("ArrowRight");           // Alpine Pass
await page.keyboard.press("ArrowLeft");            // back to Sunset Bay
await page.keyboard.press("ArrowDown");            // LAPS row
await page.keyboard.press("ArrowLeft");            // 1 lap
await page.keyboard.press("Enter");
await sleep(400);
assert((await state()) === "countdown", "countdown after Enter");
await page.keyboard.down("ArrowUp");
await sleep(3400);
assert((await state()) === "race", "racing after countdown");
await page.evaluate(() => window.__kart.grantItem());
const item = await page.evaluate(() => window.__kart.item);
console.log("granted item:", item);
await page.keyboard.press("Space");                // use item
await sleep(300);
assert((await page.evaluate(() => window.__kart.item)) === null, "item consumed");
// drive: steer + drift bursts, keep gas held, until finish (max ~90s)
const t0 = Date.now();
let drifted = false, paused = false;
while (Date.now() - t0 < 90000) {
  const s = await state();
  if (s === "finish") break;
  const info = await page.evaluate(() => ({ speed: window.__kart.speed, lap: window.__kart.lap, rank: window.__kart.rank }));
  if (!drifted && info.speed > 6000) {
    await page.keyboard.down("ArrowRight");
    await page.keyboard.down("Shift");
    await sleep(900);
    await page.keyboard.up("Shift");
    await page.keyboard.up("ArrowRight");
    drifted = true;
    console.log("drift burst done, speed", Math.round(info.speed));
  }
  if (!paused && Date.now() - t0 > 8000) {
    await page.keyboard.press("KeyP");
    await sleep(300);
    assert((await state()) === "paused", "P pauses");
    await page.keyboard.press("KeyP");
    await sleep(200);
    assert((await state()) === "race", "P resumes");
    paused = true;
  }
  // gentle lane keeping: nudge toward center via alternating taps
  await page.keyboard.down(Math.floor((Date.now() - t0) / 1400) % 2 ? "ArrowLeft" : "ArrowRight");
  await sleep(350);
  await page.keyboard.up("ArrowLeft"); await page.keyboard.up("ArrowRight");
}
await page.keyboard.up("ArrowUp");
const final = await page.evaluate(() => ({ state: window.__kart.state, rank: window.__kart.rank, time: window.__kart.raceTime }));
console.log("final:", JSON.stringify(final), "wallMs:", Date.now() - t0);
assert(final.state === "finish", "race finished (1 lap)");
assert(drifted && paused, "drift + pause exercised");
await sleep(600);
await page.screenshot({ path: join(root, "screenshots", "05-verify-finish.png") });

console.log("console errors:", errors.length, errors.slice(0, 5));
assert(errors.length === 0, "zero console errors");
await browser.close();
server.kill();
console.log(process.exitCode ? "VERIFY FAILED" : "VERIFY OK");
