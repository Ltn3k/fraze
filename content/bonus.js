// Z-133 bonusová slova po denní porci: balíčky po 5 slovech k tématům budov, které hráč už má.
// Jen podstatná jména bez nové gramatiky. [en, es, cs, obrázek (img/cards/<en>.webp, jinak emoji)].
// Obrázky chybí – seznam je v docs/STAV.md (generuje brainstorm), do té doby emoji.
const BONUSW = [
  {
    // Z-174 c zásobník základních slov: obecný balíček (bez budovy), všechna slova s kartičkou
    id: "gen1",
    ch: 5, // Z-203 e: až po kapitole 5 (dřív by s chatem přetížil první dny)
    t: "Kolem nás",
    e: "🗺️",
    w: [
      ["map", "el mapa", "mapa", ""],
      ["bread", "el pan", "chléb", "🍞"],
      ["building", "el edificio", "budova", ""],
      ["medal", "la medalla", "medaile", "🏅"],
      ["album", "el álbum", "album", ""],
    ],
  },
  {
    id: "zoo1",
    ch: 5, // Z-203 e: až po kapitole 5 (dřív by s chatem přetížil první dny)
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
    id: "zoo2",
    ch: 5, // Z-203 e: až po kapitole 5 (dřív by s chatem přetížil první dny)
    b: "zoo",
    t: "Zvířata u vody a v ledu",
    e: "🐢",
    w: [
      ["turtle", "la tortuga", "želva", "🐢"],
      ["rabbit", "el conejo", "králík", "🐇"],
      ["polar bear", "el oso polar", "lední medvěd", "🐻‍❄️"],
      ["starfish", "la estrella de mar", "hvězdice", "⭐"],
      ["seahorse", "el caballito de mar", "mořský koník", ""],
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
      ["lettuce", "la lechuga", "hlávkový salát", "🥬"],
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
  // Z-174 c rozšíření zásobníku (70 slov): v plánu dne se objeví, až budou kartičky img/cards/<en>.webp (seznam v docs/STAV.md)
  {
    id: "gen2",
    t: "Doprava a město",
    e: "",
    w: [
      ["bike", "la bicicleta", "kolo", ""],
      ["train", "el tren", "vlak", ""],
      ["plane", "el avión", "letadlo", ""],
      ["boat", "el barco", "loď", ""],
      ["bridge", "el puente", "most", ""],
    ],
  },
  {
    id: "gen3",
    t: "Počasí a nebe",
    e: "",
    w: [
      ["sun", "el sol", "slunce", ""],
      ["rain", "la lluvia", "déšť", ""],
      ["snow", "la nieve", "sníh", ""],
      ["cloud", "la nube", "mrak", ""],
      ["moon", "la luna", "měsíc", ""],
    ],
  },
  {
    id: "gen4",
    t: "Jídlo",
    e: "",
    w: [
      ["cheese", "el queso", "sýr", ""],
      ["soup", "la sopa", "polévka", ""],
      ["rice", "el arroz", "rýže", ""],
      ["cake", "el pastel", "dort", ""],
      ["pizza", "la pizza", "pizza", ""],
    ],
  },
  {
    id: "gen5",
    t: "Ve škole",
    e: "",
    w: [
      ["pencil", "el lápiz", "tužka", ""],
      ["backpack", "la mochila", "batoh", ""],
      ["pen", "el bolígrafo", "propiska", ""],
      ["scissors", "las tijeras", "nůžky", ""],
      ["letter", "la carta", "dopis", ""],
    ],
  },
  {
    id: "gen6",
    t: "Hračky",
    e: "",
    w: [
      ["ball", "la pelota", "míč", ""],
      ["doll", "la muñeca", "panenka", ""],
      ["kite", "la cometa", "drak", ""],
      ["balloon", "el globo", "balónek", ""],
      ["puzzle", "el puzle", "puzzle", ""],
    ],
  },
  {
    id: "home3",
    b: "house",
    t: "Koupelna a jídelna",
    e: "",
    w: [
      ["toothbrush", "el cepillo de dientes", "kartáček na zuby", ""],
      ["toothpaste", "la pasta de dientes", "zubní pasta", ""],
      ["comb", "el peine", "hřeben", ""],
      ["fork", "el tenedor", "vidlička", ""],
      ["knife", "el cuchillo", "nůž", ""],
    ],
  },
  {
    id: "home4",
    b: "house",
    t: "Celý dům",
    e: "",
    w: [
      ["alarm clock", "el despertador", "budík", ""],
      ["slippers", "las zapatillas", "bačkory", ""],
      ["stairs", "las escaleras", "schody", ""],
      ["roof", "el tejado", "střecha", ""],
      ["phone", "el teléfono", "telefon", ""],
    ],
  },
  {
    id: "me4",
    b: "me",
    t: "Doplňky",
    e: "",
    w: [
      ["umbrella", "el paraguas", "deštník", ""],
      ["watch", "el reloj", "hodinky", ""],
      ["ring", "el anillo", "prsten", ""],
      ["necklace", "el collar", "náhrdelník", ""],
      ["sunglasses", "las gafas de sol", "sluneční brýle", ""],
    ],
  },
  {
    id: "zoo3",
    b: "zoo",
    t: "Ptáci a malá zvířata",
    e: "",
    w: [
      ["snail", "el caracol", "šnek", ""],
      ["worm", "el gusano", "žížala", ""],
      ["swan", "el cisne", "labuť", ""],
      ["pigeon", "la paloma", "holub", ""],
      ["stork", "la cigüeña", "čáp", ""],
    ],
  },
  {
    id: "mk3",
    b: "market",
    t: "Ovoce a zelenina 2",
    e: "",
    w: [
      ["cherry", "la cereza", "třešeň", ""],
      ["plum", "la ciruela", "švestka", ""],
      ["cucumber", "el pepino", "okurka", ""],
      ["pepper", "el pimiento", "paprika", ""],
      ["peas", "los guisantes", "hrášek", ""],
    ],
  },
  {
    // Z-177 g: máslo, med a sklenice mléka se učí tady (trh), farma a zoo je jen používají
    id: "mk5",
    b: "market",
    t: "Na snídani",
    e: "",
    w: [
      ["butter", "la mantequilla", "máslo", ""],
      ["honey", "la miel", "med", ""],
      ["glass of milk", "el vaso de leche", "sklenice mléka", ""],
      ["jam", "la mermelada", "džem", ""],
      ["cereal", "los cereales", "cereálie", ""],
    ],
  },
  {
    id: "farm1",
    b: "farm",
    t: "Na farmě",
    e: "",
    w: [
      ["turkey", "el pavo", "krocan", ""], // Z-177 traktor se učí ve Farma L4
      ["goat", "la cabra", "koza", ""],
      ["donkey", "el burro", "osel", ""],
      ["rooster", "el gallo", "kohout", ""],
      ["goose", "el ganso", "husa", ""],
    ],
  },
  {
    id: "farm2",
    b: "farm",
    t: "Kolem pole",
    e: "",
    w: [
      ["seeds", "las semillas", "semínka", ""],
      ["rake", "el rastrillo", "hrábě", ""], // Z-177 pšenice se učí ve Farma L4
      ["bucket", "el cubo", "kbelík", ""],
      ["wool", "la lana", "vlna", ""],
      ["fence", "la valla", "plot", ""],
    ],
  },
  {
    id: "shop1",
    b: "shop",
    t: "V obchodě",
    e: "",
    w: [
      ["bottle", "la botella", "láhev", ""],
      ["box", "la caja", "krabice", ""],
      ["receipt", "el tique", "účtenka", ""],
      ["purse", "el monedero", "peněženka", ""],
      ["gift", "el regalo", "dárek", ""],
    ],
  },
  {
    id: "gen7",
    t: "Ještě pár slov",
    e: "",
    w: [
      ["crow", "el cuervo", "vrána", ""],
      ["woodpecker", "el pájaro carpintero", "datel", ""],
      ["spinach", "las espinacas", "špenát", ""],
      ["cauliflower", "la coliflor", "květák", ""],
      ["tie", "la corbata", "kravata", ""],
    ],
  },
];
