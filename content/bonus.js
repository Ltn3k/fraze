// Z-133 bonusová slova po denní porci: balíčky po 5 slovech k tématům budov, které hráč už má.
// Jen podstatná jména bez nové gramatiky. [en, es, cs, obrázek (img/cards/<en>.webp, jinak emoji)].
// Obrázky chybí – seznam je v docs/STAV.md (generuje brainstorm), do té doby emoji.
const BONUSW = [
  {
    id: "zoo1",
    b: "zoo",
    t: "Další zvířata",
    e: "🐨",
    w: [
      ["koala", "el koala", "koala", "🐨"],
      ["panda", "el panda", "panda", "🐼"],
      ["ostrich", "el avestruz", "pštros", ""],
      ["peacock", "el pavo real", "páv", "🦚"],
      ["jellyfish", "la medusa", "medúza", "🪼"],
    ],
  },
  {
    id: "mk1",
    b: "market",
    t: "Ovoce a zelenina",
    e: "🍉",
    w: [
      ["watermelon", "la sandía", "vodní meloun", "🍉"],
      ["peach", "el melocotón", "broskev", "🍑"],
      ["mango", "el mango", "mango", "🥭"],
      ["lettuce", "la lechuga", "salát", "🥬"],
      ["radish", "el rábano", "ředkvička", ""], // Z-133: bez obrázku jen slovo
    ],
  },
  {
    id: "mk2",
    b: "market",
    t: "Ještě víc z trhu",
    e: "🥝",
    w: [
      ["kiwi", "el kiwi", "kiwi", "🥝"],
      ["avocado", "el aguacate", "avokádo", "🥑"],
      ["mushroom", "la seta", "houba", "🍄"],
      ["broccoli", "el brócoli", "brokolice", "🥦"],
      ["garlic", "el ajo", "česnek", "🧄"],
    ],
  },
  {
    id: "home1",
    b: "house",
    t: "Věci doma",
    e: "🕯️",
    w: [
      ["shelf", "la estantería", "police", ""], // Z-163 d emoji se plete – jen slovo
      ["curtain", "la cortina", "závěs", ""], // Z-163 d emoji se plete – jen slovo
      ["vase", "el jarrón", "váza", "🏺"],
      ["candle", "la vela", "svíčka", "🕯️"],
      ["drawer", "el cajón", "šuplík", "🗄️"],
    ],
  },
  {
    id: "home2",
    b: "house",
    t: "V kuchyni",
    e: "🫖",
    w: [
      ["pan", "la sartén", "pánev", "🍳"],
      ["pot", "la olla", "hrnec", ""], // Z-163 d emoji se plete – jen slovo
      ["kettle", "el hervidor", "konvice", "🫖"],
      ["apron", "el delantal", "zástěra", ""], // Z-163 d emoji se plete – jen slovo
      ["spoon", "la cuchara", "lžíce", "🥄"],
    ],
  },
  {
    id: "me1",
    b: "me",
    t: "Oblečení navíc",
    e: "🧣",
    w: [
      ["scarf", "la bufanda", "šála", "🧣"],
      ["gloves", "los guantes", "rukavice", "🧤"],
      ["boots", "las botas", "kozačky", "👢"],
      ["socks", "los calcetines", "ponožky", "🧦"],
      ["belt", "el cinturón", "pásek", ""],
    ],
  },
  {
    id: "me2",
    b: "me",
    t: "Na doma i ven",
    e: "🥾",
    w: [
      ["sweater", "el suéter", "svetr", ""], // Z-163 d emoji se plete – jen slovo
      ["hoodie", "la sudadera", "mikina", ""], // Z-163 d emoji se plete – jen slovo
      ["pajamas", "el pijama", "pyžamo", "🛌"],
      ["raincoat", "el impermeable", "pláštěnka", "🧥"],
      ["sandals", "las sandalias", "sandály", "🩴"],
    ],
  },
  {
    // Z-165 c: oblečení z obchodu (kartičky img/cards/)
    id: "me3",
    b: "me",
    t: "Oblečení 2",
    e: "👗",
    w: [
      ["skirt", "la falda", "sukně", ""],
      ["shirt", "la camisa", "košile", ""],
      ["coat", "el abrigo", "kabát", ""],
      ["jeans", "los vaqueros", "džíny", ""],
      ["hat", "el sombrero", "klobouk", ""],
    ],
  },
];
