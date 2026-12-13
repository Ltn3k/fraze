// Z-118 / Z-134e: prohlídka prostředí jako data.
// at: "start" = úvodní prohlídka hned po startovních slovech (jen co na mapě už je),
//     "map" / "lesson" = ukáže se, až se cíl poprvé objeví na mapě / v lekci.
// sel: cíle (první viditelný vyhrává), when: další podmínka, t: text bubliny.
const TOUR = [
  {
    id: "main",
    at: "start",
    sel: ['#cityBody svg.map [data-act="main"]', '#cityBody .mico[data-act="main"]'],
    t: "🏛️ <b>Hlavní budova</b> – tady se učíš gramatiku. Je rozdělená na kapitoly, každá má pár levelů a na konci krátký test.",
  },
  {
    id: "guide",
    at: "start",
    sel: ['#cityBody [data-act="guide"]'],
    t: "📖 <b>Průvodce</b> – tady si kdykoli přečteš, jak hra funguje.",
  },
  {
    id: "hint",
    at: "lesson",
    sel: [".hintb2", ".hbi"],
    t: "💡 <b>Nápověda:</b> když nevíš, klepni sem (nebo podrž český text) – ukáže se správná odpověď. S nápovědou se to nepočítá, věta se ti vrátí a napíšeš ji sám.",
  },
  {
    id: "coin",
    at: "map",
    sel: ["#cityBody .micoin"],
    t: "🪙 Tady čekají tvoje <b>mince</b>. Klepni a přiletí do počítadla.",
  },
  {
    id: "games",
    at: "map",
    sel: ["#cityBody .mgame"],
    play: 1, // Z-138 b: hned nabídnout krátké pexeso
    t: "🎮 <b>Tady jsou hry!</b> Zahraj si pexeso se slovy, která už znáš.",
  },
  {
    id: "hudcoin",
    at: "map",
    sel: ["#hudcoin"],
    t: "🪙 <b>Mince</b> dostáváš za lekce a stavíš za ně město. Vedle uvidíš 👥 <b>obyvatele</b> – přibývají s každou budovou.",
  },
  {
    id: "chest",
    at: "map",
    sel: ['#cityBody [data-act="daily"]'],
    t: "🎁 <b>Truhla a úkoly dne</b> – každý den 3 malé úkoly. Když je splníš, otevřeš truhlu. Najdeš tu i 🎮 <b>Hru dne</b> se slovy, která už znáš.",
  },
  {
    id: "srs",
    at: "map",
    sel: ['#cityBody [data-act="srs"]:not(.dim)'],
    t: "🔁 <b>Opakování</b> – hra si pamatuje, co umíš, a tady ti každý den nabídne slova k zopakování.",
  },
  {
    id: "house",
    at: "map",
    sel: ['#cityBody .mico[data-act="house"]'],
    t: "🏠 <b>Dům</b> a další budovy – v nich se učíš slovíčka. Otevírají se postupně po kapitolách.",
  },
  {
    // Z-179 d: úvodní obrazovka domu, postavy a mazlíčka
    id: "hubgo",
    at: "hub",
    sel: ["#cityBody .hubgo"],
    t: "▶ <b>Učit se</b> – tady začneš (nebo dokončíš) level této budovy. Cvičení se otevře přes celou obrazovku, šipkou Zpět se vrátíš sem k zařizování, nákupu a hrám.",
  },
];
