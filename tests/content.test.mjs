// Checks the question data itself: ids, answer choices, links between files, and recordings.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";
import vm from "node:vm";

const root = fileURLToPath(new URL("..", import.meta.url));
const scripts = [...readFileSync(root + "index.html", "utf8").matchAll(/<script defer src="([^"]+)"/g)].map(m => m[1]);
// Same order as in the page. app.js starts the interface, so it is left out.
const code = scripts.filter(f => f !== "src/app.js").map(f => readFileSync(root + f, "utf8")).join("");
const app = vm.runInNewContext(
  code + "\n;({ DB, QUESTIONS_DB, OPTIONS, NOTES, TRAPS, SCENARIOS, SITUATIONS, TWINS, PLAIN, FOLLOW, ORAL, STATIONS, PHRASES, CAT_AR, optionsFor, clipParts, clipName })",
  { window: {}, document: {}, location: { origin: "", pathname: "" }, localStorage: { getItem: () => null }, Audio: class { addEventListener() {} }, URLSearchParams },
);
const known = id => app.DB.has(String(id));

test("every script in src/ is loaded by index.html", () => {
  const all = readdirSync(root + "src", { recursive: true }).filter(f => f.endsWith(".js")).map(f => "src/" + f.replaceAll("\\", "/"));
  assert.deepEqual([...scripts].sort(), all.sort());
});

test("question ids are unique", () => assert.equal(app.DB.size, app.QUESTIONS_DB.length));

test("every question has Hebrew and Arabic text and a translated topic", () => {
  for (const q of app.QUESTIONS_DB) {
    for (const k of ["q_he", "q_ar", "correct_he", "correct_ar", "category"]) assert.ok(q[k], `question ${q.id}: ${k}`);
    assert.ok(app.CAT_AR[q.category], `question ${q.id}: no Arabic name for ${q.category}`);
  }
});

test("answer choices still match their question, with one correct choice", () => {
  for (const id of Object.keys(app.OPTIONS)) assert.ok(app.optionsFor(app.DB.get(id)), `question ${id}: k or a no longer matches`);
  for (const q of app.QUESTIONS_DB) {
    const options = app.optionsFor(q);
    if (options) assert.equal(options.filter(o => o.ok).length, 1, `question ${q.id}`);
  }
});

test("notes, traps, missions and reference point at existing questions", () => {
  const ids = [
    ...Object.keys(app.NOTES), ...Object.keys(app.PLAIN), ...app.TRAPS.map(t => t.id), ...app.SITUATIONS.flatMap(s => s[2]),
    ...app.TWINS.flatMap(g => g[1]), ...Object.values(app.FOLLOW).flat(), ...app.SCENARIOS.flatMap(s => (s.steps || []).map(t => t.id)),
  ].filter(id => id !== undefined);
  assert.deepEqual(ids.filter(id => !known(id)), []);
});

test("every spoken Hebrew sentence has a recording", () => {
  const spoken = [
    ...app.QUESTIONS_DB.flatMap(q => [q.q_he, q.correct_he, ...(app.optionsFor(q) || []).map(o => o.he)]),
    ...[...app.ORAL, ...app.STATIONS].flatMap(c => [c.q[0], ...c.p.map(p => p[0] + ".")]), ...app.PHRASES.map(p => p[0]),
  ];
  const missing = new Set(app.clipParts(spoken).filter(t => !existsSync(`${root}audio/${app.clipName(t)}.mp3`)));
  assert.deepEqual([...missing], []);
});

test("audio/list.json matches the files", () => {
  const files = readdirSync(root + "audio").filter(f => f.endsWith(".mp3")).map(f => f.slice(0, -4));
  assert.deepEqual(JSON.parse(readFileSync(root + "audio/list.json", "utf8")).sort(), files.sort());
});
