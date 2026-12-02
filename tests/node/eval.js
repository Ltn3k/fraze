// Z-105 vyhodnotí funkci (JS ze vstupu) nad hrou načtenou v node a vypíše výsledek jako JSON.
// window.CityDebug je k dispozici jako v prohlížeči. Použití: echo "() => window.CityDebug.LV.length" | node tests/node/eval.js
const G = require("./load.js")();
let src = "";
process.stdin.on("data", (d) => (src += d));
process.stdin.on("end", () => {
  const r = G.run("(" + src + ")()");
  process.stdout.write(JSON.stringify(r));
});
