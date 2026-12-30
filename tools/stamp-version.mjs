// Writes the list of app files and their combined hash into sw.js, so installed apps notice a new version.
// Usage: node tools/stamp-version.mjs [--check]
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = file => readFileSync(path.join(root, file));
const matches = (text, re) => [...text.matchAll(re)].map(m => m[1]);

const html = read("index.html").toString();
const linked = matches(html, /(?:src|href)="([^":#]+)"/g);
const fonts = linked.filter(f => f.endsWith(".css"))
  .flatMap(css => matches(read(css).toString(), /url\(["']?([^)"':]+)["']?\)/g).map(u => path.posix.join(path.posix.dirname(css), u)));
const icons = JSON.parse(read("manifest.webmanifest")).icons.map(i => i.src);
const files = [...new Set(["index.html", ...linked, ...fonts, ...icons])];

const hash = createHash("sha256");
for (const file of files) hash.update(file + "\0").update(read(file));
const version = hash.digest("hex").slice(0, 12);

const block = `/* stamp:start */\nconst VERSION = "${version}";\nconst SHELL = ${JSON.stringify(files, null, 2)};\n/* stamp:end */`;
const sw = read("sw.js").toString();
const next = sw.replace(/\/\* stamp:start \*\/[\s\S]*?\/\* stamp:end \*\//, () => block);

if (process.argv.includes("--check")) {
  if (next !== sw) { console.error("sw.js is out of date. Run: npm run stamp"); process.exit(1); }
  console.log(`sw.js matches the app files (${version})`);
} else {
  writeFileSync(path.join(root, "sw.js"), next);
  console.log(`sw.js: version ${version}, ${files.length} files`);
}
