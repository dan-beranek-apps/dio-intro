import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFile(path.join(root, file), "utf8");
const html = await read("index.html");
const js = await read("assets/app.js");
const css = await read("assets/styles.css");
const schema = JSON.parse(await read("schemas/assessment.schema.json"));

const pass = (label) => console.log("PASS " + label);
const fail = (label, detail) => { throw new Error(label + ": " + detail); };

const i18nBoundary = js.indexOf("\nconst DIMS=");
if (i18nBoundary < 0) fail("translation block", "could not locate I18N boundary");
const i18n = vm.runInNewContext(js.slice(0, i18nBoundary) + "\nI18N");
const dimensionStart = js.indexOf("const DIMS=[");
const dimensionEnd = js.indexOf("\nconst $=", dimensionStart);
if (dimensionStart < 0 || dimensionEnd < 0) fail("dimension block", "could not locate DIMS array");
const dimensions = vm.runInNewContext(js.slice(dimensionStart, dimensionEnd) + "\nDIMS");

const textKeys = [...html.matchAll(/\bdata-i18n=["']([^"']+)["']/g)].map(m => m[1]);
const placeholderKeys = [...html.matchAll(/\bdata-i18n-ph=["']([^"']+)["']/g)].map(m => m[1]);
for (const language of ["cs", "en"]) {
  for (const key of textKeys) {
    if (!Object.hasOwn(i18n[language], key)) fail(language + " translation", "missing key " + key);
  }
  for (const key of placeholderKeys) {
    if (!Object.hasOwn(i18n[language], key)) fail(language + " placeholder", "missing key " + key);
  }
}
pass("all visible and placeholder strings exist in Czech and English");

const expectedDimensions = ["entity", "representation", "interpretation", "trust", "relationship", "reconstruction"];
assert.deepEqual(Array.from(dimensions, d => d.id), expectedDimensions, "DIMS must keep the six canonical dimension keys");
for (const dim of dimensions) {
  if (!html.includes('id="' + dim.id + '"') || !html.includes('name="' + dim.id + '"')) {
    fail("dimension form mapping", dim.id + " is not mapped to a form field");
  }
  if (!dim.uri || !dim.uri.endsWith("Dimension")) fail("dimension URI", dim.id + " has no canonical dimension URI suffix");
}
pass("six canonical dimensions map to the entity form");

for (const id of ["assessment", "entityName", "results", "result-name", "result-reference",
  "result-reconstruction", "result-grid", "dim-count", "dim-number", "dim-title",
  "dim-desc", "dim-question", "dim-link", "json", "markdown", "reset"]) {
  if (!html.includes('id="' + id + '"')) fail("interactive markup", "missing element #" + id);
}
pass("interactive explorer controls are present");

const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (!ldMatch) fail("structured data", "missing JSON-LD script");
const ld = JSON.parse(ldMatch[1]);
assert.equal(ld["@type"], "WebApplication");
assert.equal(ld.url, "https://apps.danielberanek.cz/dio-intro/");
const about = new Set((ld.about || []).map(x => x["@id"]));
for (const term of ["DIO", ...expectedDimensions.map(x => x[0].toUpperCase() + x.slice(1) + "Dimension")]) {
  if (!about.has("https://vocab.danielberanek.cz/dio-odi/#" + term)) {
    fail("canonical structured data", "missing DIO/ODI concept " + term);
  }
}
pass("JSON-LD parses and points to canonical DIO/ODI entities");

assert.equal(schema.properties.schemaVersion.const, "1.0.0");
for (const required of ["entity", "observation", "dimensions", "sources", "interpretationBoundary"]) {
  assert.ok(schema.required.includes(required), "assessment schema must require " + required);
}
pass("assessment export schema is valid and versioned");

if (/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket/.test(js)) {
  fail("browser-only data boundary", "unexpected network transport in app.js");
}
if (/<script[^>]+src=["']https?:/i.test(html) || /@import\s+url\(["']?https?:/i.test(css)) {
  fail("self-contained runtime", "unexpected remote script or stylesheet");
}
pass("application runtime has no external data transport or remote runtime dependency");

const distCs = await read("dist/index.html");
const distEn = await read("dist/en/index.html");
assert.match(distCs, /<html lang="cs">/);
assert.match(distEn, /<html lang="en">/);
assert.match(distEn, /dio-intro\/en\//);
assert.ok(distCs.includes('href="assets/styles.css"') && distCs.includes('src="assets/app.js"'));
assert.ok(distEn.includes('href="../assets/styles.css"') && distEn.includes('src="../assets/app.js"'));
await fs.access(path.join(root, "dist/assets/styles.css"));
await fs.access(path.join(root, "dist/assets/app.js"));
await fs.access(path.join(root, "dist/en/index.html"));
pass("Czech and English build routes resolve their local assets");

const sitemap = await read("dist/sitemap.xml");
assert.ok(sitemap.includes("https://apps.danielberanek.cz/dio-intro/"));
assert.ok(sitemap.includes("https://apps.danielberanek.cz/dio-intro/en/"));
pass("sitemap includes both language routes");

console.log("DIO Intro static smoke tests completed.");
