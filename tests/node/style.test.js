// Z-134 c: barvy a velikosti písma patří do CSS. V js/ žádné inline barvy ani velikosti písma (style="color…",
// style="font-size…"), #hex barvy jen v SVG kresbách (js/art.js, js/scenes/houseart.js). Zbylé #hex v kresbách
// map/zoo/farmy/mazlíčka a v konfetách jsou zamčené na počtu z tests/style_baseline.json – nesmí přibývat.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..", "..");
const ART = new Set(["js/art.js", "js/scenes/houseart.js"]);
const files = (d) =>
  fs
    .readdirSync(path.join(ROOT, d), { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? files(`${d}/${e.name}`) : e.name.endsWith(".js") ? [`${d}/${e.name}`] : [],
    );
const BASE = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "style_baseline.json"), "utf8"));

test("žádná inline barva ani velikost písma v HTML z js/", () => {
  const bad = [];
  for (const f of files("js")) {
    if (ART.has(f)) continue;
    const t = fs.readFileSync(path.join(ROOT, f), "utf8");
    for (const m of t.matchAll(/style="[^"]*\b(color|font-size)\s*:[^"]*"/g))
      bad.push(`${f}: ${m[0].slice(0, 60)}`);
  }
  assert.deepEqual(bad, []);
});

test("#hex barvy v js/ nepřibývají (mimo kresby art.js a houseart.js)", () => {
  const over = [];
  for (const f of files("js")) {
    if (ART.has(f)) continue;
    const n = (fs.readFileSync(path.join(ROOT, f), "utf8").match(/#[0-9a-fA-F]{3,8}\b/g) || [])
      .length;
    if (n > (BASE[f] || 0))
      over.push(
        `${f}: ${n} > ${BASE[f] || 0} – barvu dej do css/theme.css jako proměnnou nebo třídu`,
      );
  }
  assert.deepEqual(over, []);
});
