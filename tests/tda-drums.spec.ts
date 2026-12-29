import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const input = {
      id: "test-midi-input",
      manufacturer: "test",
      name: "Korg Tonverk MIDI 1",
      state: "connected",
      connection: "open",
      type: "input",
      onmidimessage: null as ((event: { data: Uint8Array; receivedTime: number; timeStamp: number }) => void) | null,
      onstatechange: null,
      addEventListener() {},
      removeEventListener() {},
      open() {
        return Promise.resolve(this);
      },
      close() {
        return Promise.resolve(this);
      },
    };

    Object.defineProperty(navigator, "requestMIDIAccess", {
      configurable: true,
      value: () => Promise.resolve({
        inputs: new Map([[input.id, input]]),
        outputs: new Map(),
        sysexEnabled: false,
        addEventListener() {},
        removeEventListener() {},
      }),
    });

    Object.assign(globalThis, {
      midiProbe: {
        isReady: () => typeof input.onmidimessage === "function",
        emit: (...data: number[]) => input.onmidimessage?.({
          data: new Uint8Array(data),
          receivedTime: performance.now(),
          timeStamp: performance.now(),
        }),
      },
    });
  });
});

test("silent song sections keep the drums in their resting pose", async ({ page }) => {
  await page.goto("/tda.html");
  await page.waitForFunction(() => (
    globalThis as typeof globalThis & { midiProbe?: { isReady(): boolean } }
  ).midiProbe?.isReady());

  await page.getByRole("button", { name: "mugs game" }).click();
  await page.evaluate(() => {
    (
      globalThis as typeof globalThis & { midiProbe: { emit(status: number): void } }
    ).midiProbe.emit(0xfa);
  });

  const overlay = page.locator("#midi-overlay");
  await expect(page.locator("#transport-position")).toHaveAttribute("data-section", "Intro");
  await expect(overlay).toHaveAttribute("data-bass-drum-visible", "true");
  await expect(overlay).toHaveAttribute("data-snare-visible", "true");
  await expect(overlay).toHaveAttribute("data-low-tom-visible", "true");
  await expect(overlay).toHaveAttribute("data-hand-clap-visible", "true");
  await expect(overlay).toHaveAttribute("data-hi-hat-visible", "true");
  await expect(overlay).toHaveAttribute("data-bass-drum-played", "false");
  await expect(overlay).toHaveAttribute("data-hi-hat-played", "false");

  await page.evaluate(() => {
    const probe = (
      globalThis as typeof globalThis & { midiProbe: { emit(status: number): void } }
    ).midiProbe;
    probe.emit(0xf8);
  });
  await expect(overlay).toHaveAttribute("data-bass-drum-hit-visible", "false");
  await expect(overlay).toHaveAttribute("data-bass-beater-progress", "1");
  await expect(overlay).toHaveAttribute("data-hi-hat-closure", "0");

  await page.evaluate(() => {
    const probe = (
      globalThis as typeof globalThis & { midiProbe: { emit(status: number): void } }
    ).midiProbe;
    for (let pulse = 1; pulse < 192; pulse += 1) probe.emit(0xf8);
  });
  await expect(page.locator("#transport-position")).toHaveAttribute("data-section", "Bass Intro");
  await expect(overlay).toHaveAttribute("data-bass-drum-hit-visible", "false");
  await expect(overlay).toHaveAttribute("data-hi-hat-closure", "0");

  await page.evaluate(() => {
    const probe = (
      globalThis as typeof globalThis & { midiProbe: { emit(...data: number[]): void } }
    ).midiProbe;
    probe.emit(0x99, 36, 100);
    probe.emit(0x99, 42, 100);
  });
  await expect(overlay).toHaveAttribute("data-bass-drum-hit-visible", "true");
  await expect(overlay).toHaveAttribute("data-hi-hat-closure", "1");
  await expect(overlay).toHaveAttribute("data-bass-drum-played", "true");
  await expect(overlay).toHaveAttribute("data-snare-played", "false");
  await expect(overlay).toHaveAttribute("data-hi-hat-played", "true");
});

test("each drum gains colour on its first note and a new song starts grey", async ({ page }) => {
  await page.goto("/tda.html");
  await page.waitForFunction(() => (
    globalThis as typeof globalThis & { midiProbe?: { isReady(): boolean } }
  ).midiProbe?.isReady());

  const overlay = page.locator("#midi-overlay");
  await page.getByRole("button", { name: "mugs game" }).click();
  await expect(overlay).toHaveAttribute("data-hi-hat-visible", "true");
  await expect(overlay).toHaveAttribute("data-hi-hat-played", "false");

  await page.evaluate(() => {
    const probe = (
      globalThis as typeof globalThis & { midiProbe: { emit(...data: number[]): void } }
    ).midiProbe;
    probe.emit(0xfa);
    for (let pulse = 0; pulse < 192; pulse += 1) probe.emit(0xf8);
    probe.emit(0x99, 42, 100);
  });
  await expect(overlay).toHaveAttribute("data-bass-drum-played", "false");
  await expect(overlay).toHaveAttribute("data-snare-played", "false");
  await expect(overlay).toHaveAttribute("data-hi-hat-played", "true");

  await page.evaluate(() => {
    const probe = (
      globalThis as typeof globalThis & { midiProbe: { emit(...data: number[]): void } }
    ).midiProbe;
    probe.emit(0xf8);
    probe.emit(0x99, 38, 100);
  });
  await expect(overlay).toHaveAttribute("data-snare-played", "true");

  await page.evaluate(() => {
    const probe = (
      globalThis as typeof globalThis & { midiProbe: { emit(...data: number[]): void } }
    ).midiProbe;
    probe.emit(0x99, 43, 100);
    probe.emit(0x99, 39, 100);
    probe.emit(0x99, 46, 100);
  });
  await expect(overlay).toHaveAttribute("data-low-tom-played", "true");
  await expect(overlay).toHaveAttribute("data-hand-clap-played", "true");
  await expect(overlay).toHaveAttribute("data-hi-hat-opening", "1");
  await page.evaluate(() => {
    (
      globalThis as typeof globalThis & { midiProbe: { emit(...data: number[]): void } }
    ).midiProbe.emit(0x99, 42, 100);
  });
  await expect(overlay).toHaveAttribute("data-hi-hat-closure", "1");
  await expect(overlay).toHaveAttribute("data-hi-hat-opening", "0");

  await page.getByRole("button", { name: "gcses" }).click();
  await expect(overlay).toHaveAttribute("data-bass-drum-visible", "true");
  await expect(overlay).toHaveAttribute("data-snare-visible", "true");
  await expect(overlay).toHaveAttribute("data-hi-hat-visible", "true");
  await expect(overlay).toHaveAttribute("data-low-tom-visible", "true");
  await expect(overlay).toHaveAttribute("data-hand-clap-visible", "true");
  await expect(overlay).toHaveAttribute("data-bass-drum-played", "false");
  await expect(overlay).toHaveAttribute("data-snare-played", "false");
  await expect(overlay).toHaveAttribute("data-hi-hat-played", "false");
  await expect(overlay).toHaveAttribute("data-low-tom-played", "false");
  await expect(overlay).toHaveAttribute("data-hand-clap-played", "false");
});

test("review video: Mugs Game fireworks on an instrumental section", async ({ page }, testInfo) => {
  await page.goto("/tda.html");
  await page.waitForFunction(() => (
    globalThis as typeof globalThis & { midiProbe?: { isReady(): boolean } }
  ).midiProbe?.isReady());
  await page.getByRole("button", { name: "mugs game" }).click();
  await page.evaluate(() => {
    const probe = (
      globalThis as typeof globalThis & { midiProbe: { emit(...data: number[]): void } }
    ).midiProbe;
    probe.emit(0xfa);
    for (let pulse = 0; pulse < 192; pulse += 1) probe.emit(0xf8);
  });
  await expect(page.locator("#transport-position")).toHaveAttribute("data-section", "Bass Intro");
  const effects = page.locator(".song-special-canvas");
  await expect(effects).toHaveClass(/is-active/);
  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1_500);
  await page.screenshot({ path: testInfo.outputPath("mugs-game-instrumental-fireworks.png") });
  await page.waitForTimeout(2_000);
});

test("review video: Hamsickle outro square follows the clock", async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  await page.goto("/tda.html");
  await page.waitForFunction(() => (
    globalThis as typeof globalThis & { midiProbe?: { isReady(): boolean } }
  ).midiProbe?.isReady());
  await page.getByRole("button", { name: "Hamsickle", exact: true }).click();
  const advance = async (pulses: number) => page.evaluate((count) => {
    const probe = (
      globalThis as typeof globalThis & { midiProbe: { emit(...data: number[]): void } }
    ).midiProbe;
    for (let pulse = 0; pulse < count; pulse += 1) probe.emit(0xf8);
  }, pulses);
  const emit = async (status: number) => page.evaluate((value) => {
    (
      globalThis as typeof globalThis & { midiProbe: { emit(...data: number[]): void } }
    ).midiProbe.emit(value);
  }, status);
  const effects = page.locator(".song-special-canvas");
  await emit(0xfa);
  await expect(page.locator("#transport-position")).toHaveAttribute("data-transport", "running");
  await expect(effects).not.toHaveClass(/is-active/);
  await advance(64 * 96);
  await expect(page.locator("#transport-position")).toHaveAttribute("data-section", "OutroLooped");
  await expect(effects).toHaveClass(/is-active/);
  await expect(page.locator("#canvas")).toHaveAttribute("data-text", "");
  await expect(page.locator("#transport-position")).not.toHaveAttribute("data-lyric-cue");
  await page.getByRole("button", { name: "Dev mode", exact: true }).click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.id)).toBe("performance-canvases");
  await page.waitForTimeout(200);
  await page.screenshot({ path: testInfo.outputPath("hamsickle-outro-start.png") });
  await advance(16 * 96);
  await page.waitForTimeout(200);
  await page.screenshot({ path: testInfo.outputPath("hamsickle-outro-middle.png") });
  await emit(0xfc);
  const pausedBar = await page.locator("#transport-position").getAttribute("data-bar");
  await advance(96);
  await page.waitForTimeout(200);
  expect(await page.locator("#transport-position").getAttribute("data-bar")).toBe(pausedBar);
  await page.evaluate(() => document.exitFullscreen());
  await page.setViewportSize({ width: 540, height: 720 });
  await page.waitForTimeout(200);
  await page.screenshot({ path: testInfo.outputPath("hamsickle-outro-paused-portrait.png") });
  await page.setViewportSize({ width: 960, height: 540 });
  await emit(0xfb);
  await advance(16 * 96);
  await page.waitForTimeout(200);
  await page.screenshot({ path: testInfo.outputPath("hamsickle-outro-end.png") });
  await advance(4 * 96);
  await page.waitForTimeout(100);
  await page.screenshot({ path: testInfo.outputPath("hamsickle-outro-held.png") });
  await emit(0xfa);
  await expect(page.locator("#transport-position")).toHaveAttribute("data-section", "Part1");
  await expect(effects).not.toHaveClass(/is-active/);
  await expect(page.locator("#canvas")).not.toHaveAttribute("data-text", "");
});

test("review video: TDA intro and queued song handoff", async ({ page }, testInfo) => {
  await page.goto("/tda.html");
  await page.locator("#midi-device[data-device]").waitFor();

  const emit = async (...data: number[]) => page.evaluate((bytes) => {
    (
      globalThis as typeof globalThis & { midiProbe: { emit(...data: number[]): void } }
    ).midiProbe.emit(...bytes);
  }, data);
  const devMode = page.getByRole("button", { name: "Dev mode" });

  await page.locator("#canvas").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1_500);
  await page.screenshot({ path: testInfo.outputPath("tda-preshow.png"), fullPage: true });

  await emit(0xfa);
  await emit(0x99, 1, 100);
  await devMode.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1_500);
  await page.screenshot({ path: testInfo.outputPath("gcses-with-next-song.png"), fullPage: true });

  await devMode.click();
  await page.evaluate(() => {
    const probe = (
      globalThis as typeof globalThis & { midiProbe: { emit(status: number): void } }
    ).midiProbe;
    const firstVersePulse = 12 * 4 * 24;
    for (let pulse = 0; pulse < firstVersePulse; pulse += 1) probe.emit(0xf8);
  });
  await page.waitForTimeout(1_500);
  await page.screenshot({ path: testInfo.outputPath("tda-canvas-only.png"), fullPage: true });
  await page.keyboard.press("q");
  await emit(0xfc);
  await page.locator("#canvas").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1_500);

  await emit(0xfa);
  await page.locator("#song-name").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1_500);
  await page.screenshot({ path: testInfo.outputPath("next-song-started.png"), fullPage: true });
});
