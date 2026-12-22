// Z-203 chat s postavami (Jakub 21. 12., ukázka docs/ukazky/chat/index.html). Jen data – logika je v js/chat.js.
// Jeden rozhovor se hraje 4 herní dny, každý den o stupeň těžší:
//   1 = jen čtu a poslouchám (čeština pod každou zprávou), 2 = doplním jedno slovo, 3 = doplním větší část
//   (čeština po klepnutí), 4 = odpovím sám podle českého pokynu. Nová fráze přijde jen ve stupni 1 s překladem.
// m: [kdo ("o" postava / "me" hráč), en, es, cs, obrázek (volitelný)]
// g[stupeň][index zprávy] = { en: [před, [odpovědi], po], es: [...] } – co hráč doplňuje (stupně 2 a 3)
// ask[index zprávy] = { cs: pokyn, en: [odpovědi], es: [odpovědi], soft: {en: [...], es: [...]} } – stupeň 4
//   soft = uznat, ale ukázat zdvořilejší tvar (Yes. → Yes, please.)
const CHAT_WHO = {
  anna: { cs: "Anna", role: "kamarádka z kavárny", img: "img/chat/anna.webp" },
  emma: { cs: "Emma", role: "ošetřovatelka v zoo", img: "img/chat/emma.webp", b: "zoo" },
  smith: {
    cs: "paní Smithová",
    role: "prodavačka na trhu",
    img: "img/chat/smith.webp",
    b: "market",
  },
  green: { cs: "pan Green", role: "farmář", img: "img/chat/green.webp", b: "farm" },
};
const HELLO = {
  en: ["Good morning!", "Hello!", "Hi!", "Good morning.", "Hello.", "Hi."],
  es: ["¡Buenos días!", "¡Hola!", "Buenos días.", "Hola."],
};
const THANKS = {
  en: ["Thank you!", "Thanks!", "Thank you.", "Thanks.", "Thank you very much!"],
  es: ["¡Gracias!", "Gracias.", "¡Muchas gracias!"],
};
const CHATS = [
  {
    id: "anna1",
    who: "anna",
    day: 2, // nejdřívější herní den (2. den po nakrmení mazlíčka)
    m: [
      [
        "o",
        "Good morning! My name is Anna.",
        "¡Buenos días! Me llamo Anna.",
        "Dobré ráno! Jmenuji se Anna.",
      ],
      ["me", "Good morning!", "¡Buenos días!", "Dobré ráno!"],
      ["o", "How are you?", "¿Cómo estás?", "Jak se máš?"],
      ["me", "Fine, thank you.", "Bien, gracias.", "Dobře, děkuju."],
      ["o", "Bye!", "¡Adiós!", "Ahoj!"],
    ],
    g: {
      2: { 3: { en: ["Fine, thank ", ["you"], "."], es: ["Bien, ", ["gracias"], "."] } },
      3: {
        1: { en: ["Good ", ["morning"], "!"], es: ["¡Buenos ", ["días"], "!"] },
        3: {
          en: ["", ["Fine, thank you", "Fine, thanks"], "."],
          es: ["", ["Bien, gracias"], "."],
        },
      },
    },
    ask: {
      1: { cs: "Pozdrav ji.", en: HELLO.en, es: HELLO.es },
      3: {
        cs: "Řekni, že se máš dobře, a poděkuj.",
        en: [
          "Fine, thank you.",
          "Fine, thanks.",
          "I am fine, thank you.",
          "I'm fine, thank you.",
          "I am fine, thanks.",
        ],
        es: ["Bien, gracias.", "Estoy bien, gracias.", "Muy bien, gracias."],
      },
    },
  },
  {
    id: "emma1",
    who: "emma",
    day: 6,
    m: [
      ["o", "Good morning!", "¡Buenos días!", "Dobré ráno!"],
      ["me", "Good morning!", "¡Buenos días!", "Dobré ráno!"],
      ["o", "Here you are.", "Aquí tienes.", "Tady máš.", "gift"],
      ["me", "Thank you!", "¡Gracias!", "Děkuju!"],
      ["o", "You're welcome!", "¡De nada!", "Není zač!"],
    ],
    g: {
      2: { 3: { en: ["Thank ", ["you"], "!"], es: ["¡", ["Gracias"], "!"] } },
      3: {
        1: { en: ["Good ", ["morning"], "!"], es: ["¡Buenos ", ["días"], "!"] },
        3: { en: ["", ["Thank you", "Thanks"], "!"], es: ["¡", ["Gracias"], "!"] },
      },
    },
    ask: {
      1: { cs: "Pozdrav ji.", en: HELLO.en, es: HELLO.es },
      3: { cs: "Poděkuj.", en: THANKS.en, es: THANKS.es },
    },
    pic4: "apple", // ve stupni 4 jablko místo dárku
  },
  {
    id: "smith1",
    who: "smith",
    day: 10,
    m: [
      ["o", "Good morning!", "¡Buenos días!", "Dobré ráno!"],
      ["me", "Good morning!", "¡Buenos días!", "Dobré ráno!"],
      ["o", "An apple?", "¿Una manzana?", "Jablko?", "apple"],
      ["me", "Yes, please.", "Sí, por favor.", "Ano, prosím."],
      ["o", "Here you are.", "Aquí tiene.", "Tady máte."],
      ["me", "Thank you!", "¡Gracias!", "Děkuju!"],
      ["o", "You're welcome!", "¡De nada!", "Není zač!"],
    ],
    g: {
      2: { 3: { en: ["Yes, ", ["please"], "."], es: ["Sí, por ", ["favor"], "."] } },
      3: {
        3: { en: ["", ["Yes, please"], "."], es: ["", ["Sí, por favor"], "."] },
        5: { en: ["", ["Thank you", "Thanks"], "!"], es: ["¡", ["Gracias"], "!"] },
      },
    },
    ask: {
      1: { cs: "Pozdrav ji.", en: HELLO.en, es: HELLO.es },
      3: {
        cs: "Řekni, že ho chceš, a popros.",
        en: ["Yes, please.", "Yes, please!"],
        es: ["Sí, por favor.", "¡Sí, por favor!"],
        soft: { en: ["Yes.", "Yes!"], es: ["Sí.", "¡Sí!"] },
      },
      5: { cs: "Poděkuj.", en: THANKS.en, es: THANKS.es },
    },
  },
  {
    id: "anna2",
    who: "anna",
    day: 14,
    m: [
      ["o", "Good morning, Leo!", "¡Buenos días, Leo!", "Dobré ráno, Leo!"],
      ["me", "I am not Leo.", "No soy Leo.", "Nejsem Leo."],
      ["o", "Sorry!", "¡Perdón!", "Promiň!"],
      ["me", "No problem.", "No pasa nada.", "Nic se neděje."],
      ["o", "Bye!", "¡Adiós!", "Ahoj!"],
    ],
    g: {
      2: { 3: { en: ["No ", ["problem"], "."], es: ["No pasa ", ["nada"], "."] } },
      3: {
        1: { en: ["I am ", ["not"], " Leo."], es: ["No ", ["soy"], " Leo."] },
        3: { en: ["", ["No problem"], "."], es: ["", ["No pasa nada"], "."] },
      },
    },
    ask: {
      1: {
        cs: "Řekni, že nejsi Leo.",
        en: ["I am not Leo.", "I'm not Leo.", "I am not Leo!", "No, I am not Leo."],
        es: ["No soy Leo.", "Yo no soy Leo.", "¡No soy Leo!"],
      },
      3: {
        cs: "Řekni, že to nevadí.",
        en: ["No problem.", "No problem!"],
        es: ["No pasa nada.", "¡No pasa nada!"],
      },
    },
    alt: "Tom", // když se hráč jmenuje Leo
  },
];
// Z-203 g: odměna jako ranní krmení budovy (ECO.PAY.bfeed), jednou za den

// ── Z-204 oznámení od postav (logika js/announce.js) ──
// Věty jsou stále stejné, ať se zapamatují; čeština pod větou, dokud ji hráč neviděl CS_N× ve CS_DAYS různých dnech.
const ANN = {
  GAP_MIN: 3, // další oznámení nejdřív po 3 minutách
  MAX_DAY: 6, // nejvýš 6 za den
  BUB_S: 6, // bublina s textem se po 6 s schová (hlava s tečkou zůstane)
  CS_N: 5,
  CS_DAYS: 3,
  ORD_H: 2, // „nová objednávka“ jen o zakázkách z posledních 2 hodin
  // pořadí přednosti (rozhovor Z-203 má přednost před vším)
  ORDER: ["crop", "prod", "order", "animal", "hours"],
  // plodiny: es rod (shoda listo/lista/listos/listas), sg = jednotné číslo (corn / el maíz), česká věta
  CROP: {
    potato: { g: "f", cs: "Brambory jsou zralé!" },
    carrot: { g: "f", cs: "Mrkve jsou zralé!" },
    corn: { g: "m", sg: 1, cs: "Kukuřice je zralá!" },
    apple: { g: "f", cs: "Jablka jsou zralá!" },
    tomato: { g: "m", cs: "Rajčata jsou zralá!" },
    bean: { g: "f", cs: "Fazole jsou zralé!" },
    cabbage: { g: "f", cs: "Zelí je zralé!" },
    strawberry: { g: "f", cs: "Jahody jsou zralé!" },
    pumpkin: { g: "f", cs: "Dýně jsou zralé!" },
    onion: { g: "f", cs: "Cibule jsou zralé!" },
    grapes: { g: "f", cs: "Hrozny jsou zralé!" },
    banana: { g: "m", cs: "Banány jsou zralé!" },
    pineapple: { g: "f", cs: "Ananasy jsou zralé!" },
  },
  PROD_CS: { cow: "mléko", sheep: "vlnu", chicken: "vejce" },
};
