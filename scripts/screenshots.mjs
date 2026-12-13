// Capture a title-screen picture for each playable project.
//
//   npm install            (once)
//   npm run screenshots              -> only projects with no picture yet
//   npm run screenshots -- --all     -> redo every picture
//   npm run screenshots -- fly cat-game   -> redo just these
//
// Uses your installed Google Chrome, sized like a landscape iPad.
// Pictures go to images/<repo>.jpg; projects.json gets an "image" field.
import puppeteer from "puppeteer-core";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const WAIT_MS = 5000; // let title screens finish animating in
const args = process.argv.slice(2);
const all = args.includes("--all");
const only = args.filter(a => !a.startsWith("--"));

const projects = JSON.parse(readFileSync("projects.json", "utf8"));
const todo = projects.filter(p =>
  p.play && !p.hidden &&
  (only.length ? only.includes(p.repo) : all || !existsSync(`images/${p.repo}.jpg`)));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
for (const p of todo) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1180, height: 820, hasTouch: true });
  try {
    await page.goto(p.play, { waitUntil: "networkidle2", timeout: 30000 });
    await new Promise(r => setTimeout(r, WAIT_MS));
    const file = `images/${p.repo}.jpg`;
    await page.screenshot({ path: file, type: "jpeg", quality: 82 });
    execFileSync("sips", ["--resampleWidth", "600", file], { stdio: "ignore" });
    console.log("✓", p.repo);
  } catch (e) {
    console.log("✗", p.repo, e.message);
  }
  await page.close();
}
await browser.close();

for (const p of projects) {
  if (existsSync(`images/${p.repo}.jpg`)) p.image = `images/${p.repo}.jpg`;
}
writeFileSync("projects.json", JSON.stringify(projects, null, 2) + "\n");
