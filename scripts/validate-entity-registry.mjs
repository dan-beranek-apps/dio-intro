import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lock = JSON.parse(await fs.readFile(path.join(root, "metadata/entity-registry.lock.json"), "utf8"));
const snapshotBytes = await fs.readFile(path.join(root, lock.snapshot_path));
const snapshot = JSON.parse(snapshotBytes.toString("utf8"));

assert.equal(lock.registry_repository, "dan-beranek/dio-odi-entity-registry");
assert.match(lock.registry_commit, /^[0-9a-f]{40}$/);
assert.equal(lock.registry_version, "0.2.0");
assert.equal(snapshot.status, "canonical-approved");
assert.equal(snapshot.registry_version, lock.registry_version);

const sourceUrl = `https://raw.githubusercontent.com/${lock.registry_repository}/${lock.registry_commit}/${lock.source_path}`;
const response = await fetch(sourceUrl, {headers: {"Accept":"application/json"}});
if (!response.ok) throw new Error(`Pinned Entity Registry fetch failed: HTTP ${response.status}`);
const upstreamBytes = Buffer.from(await response.arrayBuffer());
assert.equal(Buffer.compare(snapshotBytes, upstreamBytes), 0, "Vendored snapshot must be byte-identical to the immutable upstream commit.");

const byKey = new Map(snapshot.entities.map(entity => [entity.key, entity]));
for (const key of lock.consumed_entities) {
  assert.ok(byKey.has(key), `Consumed entity is missing from the pinned snapshot: ${key}`);
}
const application = byKey.get("software-dio-intro");
const person = byKey.get("person-daniel-beranek");
const vocabulary = byKey.get("vocabulary-dio-odi-reference");
assert.equal(application["@id"], "https://apps.danielberanek.cz/dio-intro/#software");
assert.ok(application["@type"].includes("https://schema.org/WebApplication"));
assert.equal(application.name, "DIO Intro");
assert.equal(application.url, "https://apps.danielberanek.cz/dio-intro/");

const html = await fs.readFile(path.join(root, "index.html"), "utf8");
const jsonLdOpen = '<script type="application/ld+json">';
const jsonLdStart = html.indexOf(jsonLdOpen);
const jsonLdEnd = html.indexOf("</script>", jsonLdStart);
assert.ok(jsonLdStart >= 0 && jsonLdEnd > jsonLdStart, "Missing application JSON-LD");
const document = JSON.parse(html.slice(jsonLdStart + jsonLdOpen.length, jsonLdEnd));
const graph = new Map(document["@graph"].map(node => [node["@id"], node]));
const appNode = graph.get(application["@id"]);
assert.ok(appNode, "JSON-LD must project the registry application's canonical @id");
assert.equal(appNode.name, application.name);
assert.equal(appNode.url, application.url);
assert.equal(appNode.author["@id"], person["@id"]);
assert.equal(appNode.creator["@id"], person["@id"]);
assert.ok(appNode.about.some(value => value["@id"] === vocabulary["@id"]));

console.log(`Entity Registry v${lock.registry_version} validated at ${lock.registry_commit}.`);
