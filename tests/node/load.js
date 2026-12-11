// Z-105 načte hru v node (bez prohlížeče): obsah (content/), osnovu a všechny soubory js/ se zástupnou stránkou.
// Při načtení hra nic nekreslí, takže jdou volat čisté funkce (kontrola, opakování, ekonomika, stav, obsah).
// Soubory sdílí globální rozsah jako v prohlížeči (vm kontext). Použití: const G = require("./load")(); G.check(...)
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const ROOT = path.join(__dirname, "..", "..");

// pořadí souborů je stejné jako v index.html (LOAD([...]))
const ORDER = JSON.parse(
  "[" +
    fs
      .readFileSync(path.join(ROOT, "index.html"), "utf8")
      .match(/LOAD\(\[\s*("content\/hotspots[\s\S]*?)\]\);/)[1]
      .replace(/,\s*$/, "") +
    "]",
);
// všechny soubory hry (i obrazovky) – při načtení nic nekreslí, takže jdou načíst se zástupnou stránkou
const FILES = ["js/text.js", ...ORDER.filter((f) => !/^(sound|dict)\.js$/.test(f))];
module.exports = function load(state) {
  const store = {};
  const S = state || {
    lang: "en",
    langs: {},
    cityP: { name: "Tester", g: "m" },
    city2: {},
    srs: {},
  };
  const el = () => ({
    style: { setProperty() {} },
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    addEventListener() {},
    querySelector: () => null,
    querySelectorAll: () => [],
    dataset: {},
    remove() {},
    appendChild() {},
  });
  const sb = {
    console,
    Math,
    Date,
    JSON,
    Set,
    Map,
    Promise,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => (store[k] = String(v)),
      removeItem: (k) => delete store[k],
    },
    document: {
      querySelector: () => el(),
      querySelectorAll: () => [],
      getElementById: () => el(),
      createElement: el,
      addEventListener() {},
      body: el(),
      documentElement: el(),
    },
    MutationObserver: class {
      observe() {}
      disconnect() {}
    },
    screen: {},
    requestAnimationFrame: (f) => setTimeout(f, 16),
    navigator: { userAgent: "node" },
    location: { protocol: "file:", search: "" },
    innerWidth: 390,
    innerHeight: 844,
    addEventListener() {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    SND: { on: false, play() {}, animal() {}, has: () => false, set() {} },
  };
  sb.window = sb;
  sb.VER = "test";
  vm.createContext(sb);
  const run = (f) =>
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), sb, { filename: f });
  run("js/text.js");
  const saved = [];
  sb.APP = {
    get S() {
      return S;
    },
    save: () => saved.push(1),
    toast() {},
    esc: sb.esc,
    norm: sb.norm,
    noAcc: sb.noAcc,
    say() {},
    SPK: "",
  };
  // esc/noAcc jsou const v globálním rozsahu → přes vm
  sb.APP.esc = vm.runInContext("esc", sb);
  sb.APP.noAcc = vm.runInContext("noAcc", sb);
  for (const f of FILES.slice(1)) run(f);
  // přístup ke všem globálním jménům (i const) přes G.get("jméno") nebo G.<jméno> (proxy)
  const get = (n) => vm.runInContext(n, sb);
  return new Proxy(
    { sb, get, run: (code) => vm.runInContext(code, sb), saved, S },
    { get: (o, k) => (k in o ? o[k] : get(k)) },
  );
};
