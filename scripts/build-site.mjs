import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "dist");
const required = [
  "index.html",
  "assets/styles.css",
  "assets/app.js",
  "favicon.svg",
  "README.md",
  "docs/PRODUCT-BRIEF.md",
  "docs/ARCHITECTURE.md",
  "docs/CONTENT-SOURCES.md"
];

for (const file of required) {
  try { await fs.access(path.join(root, file)); }
  catch { throw new Error("Missing required file: " + file); }
}

const html = await fs.readFile(path.join(root, "index.html"), "utf8");
const js = await fs.readFile(path.join(root, "assets/app.js"), "utf8");
const css = await fs.readFile(path.join(root, "assets/styles.css"), "utf8");

const checks = [
  ["canonical vocabulary link", html.includes("vocab.danielberanek.cz/dio-odi/")],
  ["ORKG comparison link", html.includes("orkg.org/comparisons/R2005150")],
  ["Czech and English strings", js.includes("cs:{") && js.includes("en:{")],
  ["six Semantic Connectome dimensions", ["entity","representation","interpretation","trust","relationship","reconstruction"].every(x => js.includes('id:"' + x + '"'))],
  ["local JSON export", js.includes("application/json")],
  ["reduced motion support", css.includes("prefers-reduced-motion")),
  ["mobile layout", css.includes("@media(max-width:760px)")],
  ["no external script runtime", !/<script[^>]+src=["']https?:/i.test(html)]
];
for (const [label, passed] of checks) {
  console.log((passed ? "PASS " : "FAIL ") + label);
  if (!passed) process.exitCode = 1;
}
if (process.exitCode) throw new Error("Static validation failed.");

await fs.rm(out, { recursive: true, force: true });
await fs.mkdir(out, { recursive: true });
for (const entry of ["index.html","favicon.svg","robots.txt","sitemap.xml","llms.txt","assets"]) {
  const src = path.join(root, entry);
  try { await fs.cp(src, path.join(out, entry), { recursive: true }); } catch (error) { if (error.code !== "ENOENT") throw error; }
}
await fs.mkdir(path.join(out, "en"), { recursive: true });
await fs.copyFile(path.join(root, "index.html"), path.join(out, "en", "index.html"));
console.log("Built static DIO Intro site in dist/ (CS + EN).");
