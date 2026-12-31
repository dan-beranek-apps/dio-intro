import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "dist");
const required = [
  "index.html",
  "assets/styles.css",
  "assets/app.js",
  "assets/social-preview.svg",
  "assets/social-preview-en.svg",
  "favicon.svg",
  "README.md",
  "docs/PRODUCT-BRIEF.md",
  "docs/ARCHITECTURE.md",
  "docs/CONTENT-SOURCES.md",
  "schemas/assessment.schema.json",
  "metadata/entity-registry.lock.json",
  "metadata/entity-registry.snapshot.json"
];

for (const file of required) {
  try { await fs.access(path.join(root, file)); }
  catch { throw new Error("Missing required file: " + file); }
}

const html = await fs.readFile(path.join(root, "index.html"), "utf8");
const js = await fs.readFile(path.join(root, "assets/app.js"), "utf8");
const css = await fs.readFile(path.join(root, "assets/styles.css"), "utf8");
const schema = JSON.parse(await fs.readFile(path.join(root, "schemas/assessment.schema.json"), "utf8"));

const checks = [
  ["canonical vocabulary link", html.includes("vocab.danielberanek.cz/dio-odi/")],
  ["registry-backed application identity", html.includes("https://apps.danielberanek.cz/dio-intro/#software")],
  ["ORKG comparison link", html.includes("orkg.org/comparisons/R2005150")],
  ["Czech and English strings", js.includes("cs:{") && js.includes("en:{")],
  ["six Semantic Connectome dimensions", ["entity","representation","interpretation","trust","relationship","reconstruction"].every(x => js.includes('id:"' + x + '"'))],
  ["local JSON export", js.includes("application/json")],
  ["assessment schema version", schema.properties.schemaVersion.const === "1.0.0"],
  ["reduced motion support", css.includes("prefers-reduced-motion")],
  ["mobile layout", css.includes("@media(max-width:760px)")],
  ["no external script runtime", !/<script[^>]+src=["']https?:/i.test(html)],
  ["no remote fetch or inference in app", !/\bfetch\s*\(/.test(js)]
];

for (const [label, passed] of checks) {
  console.log((passed ? "PASS " : "FAIL ") + label);
  if (!passed) process.exitCode = 1;
}
if (process.exitCode) throw new Error("Static validation failed.");

await fs.rm(out, { recursive: true, force: true });
await fs.mkdir(out, { recursive: true });

for (const entry of ["favicon.svg", "llms.txt", "assets", "schemas"]) {
  const src = path.join(root, entry);
  try { await fs.cp(src, path.join(out, entry), { recursive: true }); }
  catch (error) { if (error.code !== "ENOENT") throw error; }
}

// The built site is served from /dio-intro/ in production but can also be
// previewed from the dist directory locally. Relative asset paths support both.
const localHtml = html
  .replace('href="/dio-intro/assets/styles.css"', 'href="assets/styles.css"')
  .replace('src="/dio-intro/assets/app.js"', 'src="assets/app.js"')
  .replace('href="/dio-intro/favicon.svg"', 'href="favicon.svg"');
await fs.writeFile(path.join(out, "index.html"), localHtml, "utf8");

await fs.mkdir(path.join(out, "en"), { recursive: true });
let englishHtml = html
  .replace('<html lang="cs">', '<html lang="en">')
  .replace('<title>DIO Intro — Co si o vaší značce skládá digitální svět?</title>', '<title>DIO Intro — What identity does the digital world reconstruct?</title>')
  .replace('content="Poznejte Digital Identity Optimization. Prozkoumejte digitální identitu entity, její reprezentace, interpretaci a rekonstrukci — česky i anglicky."', 'content="Explore Digital Identity Optimization, digital identity representations, interpretation and reconstruction."')
  .replace('<link rel="canonical" href="https://apps.danielberanek.cz/dio-intro/">', '<link rel="canonical" href="https://apps.danielberanek.cz/dio-intro/en/">')
  .replace('<meta property="og:title" content="DIO Intro — Jakou identitu z vaší značky rekonstruuje digitální svět?">', '<meta property="og:title" content="DIO Intro — What identity does the digital world reconstruct?">')
  .replace('<meta property="og:description" content="Prozkoumejte digitální identitu, její reprezentace a to, jak ji rekonstruují lidští a strojoví pozorovatelé.">', '<meta property="og:description" content="Explore digital identity, its representations and how human and machine observers reconstruct it.">')
  .replace('<meta property="og:url" content="https://apps.danielberanek.cz/dio-intro/">', '<meta property="og:url" content="https://apps.danielberanek.cz/dio-intro/en/">')
  .replace('<meta property="og:locale" content="cs_CZ">', '<meta property="og:locale" content="en_US">')
  .replace('<meta property="og:locale:alternate" content="en_US">', '<meta property="og:locale:alternate" content="cs_CZ">')
  .replace('content="https://apps.danielberanek.cz/dio-intro/assets/social-preview.svg"', 'content="https://apps.danielberanek.cz/dio-intro/assets/social-preview-en.svg"')
  .replace('content="DIO Intro — šest vzájemně podmíněných dimenzí digitální identity."', 'content="DIO Intro — six mutually conditioned dimensions of digital identity."')
  .replace('<meta name="twitter:title" content="DIO Intro — Jakou identitu z vaší značky rekonstruuje digitální svět?">', '<meta name="twitter:title" content="DIO Intro — What identity does the digital world reconstruct?">')
  .replace('<meta name="twitter:description" content="Prozkoumejte digitální identitu, její reprezentace a rekonstrukci.">', '<meta name="twitter:description" content="Explore digital identity, its representations and reconstruction.">')
  .replace('name="twitter:image" content="https://apps.danielberanek.cz/dio-intro/assets/social-preview.svg"', 'name="twitter:image" content="https://apps.danielberanek.cz/dio-intro/assets/social-preview-en.svg"')
  .replace('content="DIO Intro — šest dimenzí Semantic Connectome."', 'content="DIO Intro — six Semantic Connectome dimensions."')
  .replace('href="/dio-intro/assets/styles.css"', 'href="../assets/styles.css"')
  .replace('src="/dio-intro/assets/app.js"', 'src="../assets/app.js"')
  .replace('href="/dio-intro/favicon.svg"', 'href="../favicon.svg"');
const englishJsonLdOpen = '<script type="application/ld+json">';
const englishJsonLdStart = englishHtml.indexOf(englishJsonLdOpen);
const englishJsonLdEnd = englishHtml.indexOf("</script>", englishJsonLdStart);
if (englishJsonLdStart < 0 || englishJsonLdEnd <= englishJsonLdStart) throw new Error("English page is missing JSON-LD.");
const englishJsonLd = JSON.parse(englishHtml.slice(englishJsonLdStart + englishJsonLdOpen.length, englishJsonLdEnd));
const englishPage = englishJsonLd["@graph"].find(node => node["@type"] === "WebPage");
if (!englishPage) throw new Error("English page graph node was not generated.");
englishPage["@id"] = "https://apps.danielberanek.cz/dio-intro/en/#webpage";
englishPage.url = "https://apps.danielberanek.cz/dio-intro/en/";
englishPage.name = "DIO Intro — What identity does the digital world reconstruct?";
englishPage.description = "An introduction to Digital Identity Optimization with an interactive exploration of entities, the Semantic Connectome and digital identity reconstruction.";
englishPage.inLanguage = "en";
englishHtml = englishHtml.slice(0, englishJsonLdStart) + englishJsonLdOpen + JSON.stringify(englishJsonLd, null, 2) + englishHtml.slice(englishJsonLdEnd + "</script>".length);
if (!englishHtml.includes('<link rel="canonical" href="https://apps.danielberanek.cz/dio-intro/en/">')) throw new Error("English canonical URL was not generated.");
if (!englishHtml.includes('hreflang="cs" href="https://apps.danielberanek.cz/dio-intro/"')) throw new Error("English page is missing the Czech hreflang link.");
if (!englishHtml.includes('property="og:locale" content="en_US"')) throw new Error("English Open Graph locale was not generated.");
if (!englishHtml.includes('property="og:locale:alternate" content="cs_CZ"')) throw new Error("English alternate Open Graph locale was not generated.");
if (!englishHtml.includes('social-preview-en.svg')) throw new Error("English social preview was not generated.");
if (!englishHtml.includes('href="../assets/styles.css"') || !englishHtml.includes('src="../assets/app.js"')) throw new Error("English relative asset paths were not generated.");
if (!localHtml.includes('href="assets/styles.css"') || !localHtml.includes('src="assets/app.js"') || !localHtml.includes('href="favicon.svg"')) throw new Error("Local Czech asset paths were not generated.");
if (!englishHtml.includes('href="../assets/styles.css"') || !englishHtml.includes('src="../assets/app.js"') || !englishHtml.includes('href="../favicon.svg"')) throw new Error("English relative asset paths were not generated.");
if (!englishHtml.includes('property="og:image:width" content="1200"') || !englishHtml.includes('name="twitter:image"')) throw new Error("Social preview metadata was not generated.");
await fs.writeFile(path.join(out, "en", "index.html"), englishHtml, "utf8");

console.log("Built static DIO Intro site in dist/ (CS + EN).");
