import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import ts from "typescript";

const baselineRevision = process.argv[2] ?? "17a2c6b";
const files = ["src/tda.ts", "src/fonts/core-renderer.ts", "src/fonts/core-grey-outline.ts"];
const baseline = Object.fromEntries(files.map(file => [file, execFileSync("git", ["show", `${baselineRevision}:${file}`], { encoding: "utf8" })]));
const profile = process.argv.includes("--profile");
await mkdir("artifacts/font-performance", { recursive: true });
const browser = await chromium.launch({ headless: true });
const runs = [];
for (let repeat = 0; repeat < (profile ? 1 : 5); repeat++) {
  for (const variant of ["baseline", "working"]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    if (variant === "baseline") {
      for (const [file, source] of Object.entries(baseline)) {
        const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext } });
        await page.route(`**/${file}*`, route => route.fulfill({ contentType: "application/javascript", body: compiled.outputText.replace("from \"webmidi\"", "from \"/node_modules/.vite/deps/webmidi.js\"") }));
      }
    }
    await page.addInitScript(() => {
      window.fontPerf = { callbackMs: 0, callbacks: 0, copies: 0, fills: 0, maxCallbackMs: 0 };
      const raf = window.requestAnimationFrame;
      window.requestAnimationFrame = callback => raf.call(window, time => {
        const start = performance.now();
        callback(time);
        const elapsed = performance.now() - start;
        window.fontPerf.callbackMs += elapsed;
        window.fontPerf.maxCallbackMs = Math.max(window.fontPerf.maxCallbackMs, elapsed);
        window.fontPerf.callbacks++;
      });
      for (const [name, count] of [["drawImage", "copies"], ["fill", "fills"]]) {
        const original = CanvasRenderingContext2D.prototype[name];
        CanvasRenderingContext2D.prototype[name] = function (...args) {
          window.fontPerf[count]++;
          return original.apply(this, args);
        };
      }
    });
    const cdp = profile ? await page.context().newCDPSession(page) : undefined;
    if (cdp) {
      await cdp.send("Profiler.enable");
      await cdp.send("Profiler.start");
    }
    await page.goto("http://127.0.0.1:4173/tda.html?font=core-grey-outline&text=TDAGBOS&animationDurationMs=1200&lightShow=false");
    await page.waitForFunction(() => document.querySelector("#canvas")?.dataset.letterAnimationState === "complete", undefined, { timeout: 30000 });
    if (cdp) {
      const recorded = await cdp.send("Profiler.stop");
      await writeFile(`artifacts/font-performance/${variant}.cpuprofile`, JSON.stringify(recorded.profile));
    }
    const result = await page.evaluate(() => {
      const canvas = document.querySelector("#canvas");
      const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
      let opaque = 0;
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) opaque++;
      return { ...window.fontPerf, opaque, width: canvas.width, height: canvas.height };
    });
    if (errors.length || !result.opaque || !result.fills || !result.copies) throw new Error(JSON.stringify({ errors, result }));
    runs.push({ variant, repeat, ...result, errors });
    console.log(JSON.stringify(runs.at(-1)));
    if (repeat === 0) await page.locator("#canvas").screenshot({ path: `artifacts/font-performance/${variant}.png` });
    await page.close();
  }
}
await browser.close();
await writeFile(profile ? "artifacts/font-performance/profile-runs.json" : "artifacts/font-performance/runs.json", JSON.stringify(runs, null, 2));
