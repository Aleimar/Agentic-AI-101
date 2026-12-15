"use strict";

// Optional maintainer tool. The website and student exercises need neither
// Chromium nor FFmpeg. See PUBLISHING.md for the isolated export command.
const { chromium } = require("playwright-core");
const { execFileSync } = require("node:child_process");
const { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join, resolve } = require("node:path");
const { pathToFileURL } = require("node:url");

const docs = resolve(__dirname, "../../docs");
const asset = (name) => pathToFileURL(join(docs, "assets", name)).href;
const fps = 20;

async function render(directory) {
  // Read the SVG directly so an export also works before the HTML is rebuilt.
  const artwork = readFileSync(join(docs, "images/agent-components.svg"), "utf8");
  const html = join(directory, "scene.html");
  writeFileSync(html, `<!doctype html><meta charset="utf-8">
    <link rel="stylesheet" href="${asset("workshop.css")}">
    ${artwork}<script src="${asset("agent-demo.js")}"></script>`);
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 600, height: 480 }, deviceScaleFactor: 2 });
    await page.goto(pathToFileURL(html).href);
    const duration = await page.evaluate(async () => {
      await document.fonts.ready;
      window.drawFrame = makeAgentFrame(document.getElementById("agent-scene"));
      return loopMs;
    });
    for (let i = 0; i < duration * fps / 1000; i++) {
      await page.evaluate((ms) => window.drawFrame(ms), i * 1000 / fps);
      await page.screenshot({ path: join(directory, i + ".png") });
    }
  } finally {
    await browser.close();
  }
  // Two passes keep the entire frame sequence out of RAM.
  const ffmpeg = (...args) => execFileSync("ffmpeg", [
    "-v", "error", "-framerate", String(fps), "-i", "%d.png", ...args,
  ], { cwd: directory, stdio: "inherit" });
  ffmpeg("-vf", "palettegen", "-frames:v", "1", "palette.png");
  ffmpeg("-i", "palette.png", "-lavfi", "paletteuse=dither=none:diff_mode=rectangle",
    "-loop", "0", "result.gif");
  copyFileSync(join(directory, "result.gif"), join(docs, "images/agent-components.gif"));
  console.log("Rendered docs/images/agent-components.gif");
}

const directory = mkdtempSync(join(tmpdir(), "agent-demo-"));
render(directory).finally(() => rmSync(directory, { recursive: true, force: true }));
