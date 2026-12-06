// Obsah hry: slovo → obrázek (img/cards), emoji → slovo, budova → emoji, barvy slov.
// Jen data. cardSrc() a picFor() v city.js z nich skládají cestu k obrázku.

// ── Z-44 obrázky kartiček (img/cards, 384×384, krémové pozadí) ──
const CARDS = new Set(
  "dad family grandma grandpa mum parents album ant apple baby bag ball banana basket bath beans bear bed bee bird blanket bone book bowl boy bread brother building butterfly cabbage camel cap card-back carrot cat chair chest chest-big chest-open clock coins collar corn cow crab crocodile cup cupboard deer dinosaur dog dolphin door dress duck eagle ear egg elephant euros eye father fingers fish flamingo floor fly fox fridge frog fur giraffe girl glasses gorilla grandfather grandmother grapes hair hand hat head hedgehog hen hippo house jacket jellyfish kangaroo kilo ladybird lamp leg lemon level lion lizard man map medal melon milk mirror money monkey mother mouth nose octopus old-man onion orange oven owl parrot paw pear penguin picture pig pillow pineapple plate polar-bear potato pumpkin rabbit rhino scale seahorse seal seeds shark sheep shoes shorts shower signpost sink sister snake soap sofa spider squirrel starfish strawberry t-shirt table tail task tiger toilet tomato tortoise towel trousers turtle tv wall wallet wardrobe whale window wolf woman wool zebra".split(
    " ",
  ),
);

const CALIAS = {
  turtle: "turtle",
  chicken: "hen",
  bean: "beans",
  eggs: "egg",
  grape: "grapes",
  "polar bear": "polar-bear",
  polarbear: "polar-bear",
  mum: "mother",
  mom: "mother",
  mummy: "mother",
  dad: "father",
  daddy: "father",
  grandma: "grandmother",
  grandpa: "grandfather",
  granny: "grandmother",
  television: "tv",
  bathtub: "bath",
  tshirt: "t-shirt",
  "t shirt": "t-shirt",
  trainers: "shoes",
  sneakers: "shoes",
  coin: "coins",
  euro: "euros",
  euros: "euros",
  kilo: "kilo",
  kilos: "kilo",
  purse: "wallet",
  sunglasses: "glasses",
  kids: "child",
  kid: "child",
  puppy: "dog",
  kitten: "cat",
  bunny: "rabbit",
  couch: "sofa",
  closet: "wardrobe",
  photo: "picture",
  painting: "picture",
  feet: "leg",
  teeth: "mouth",
  mice: "mouse",
  children: "child",
  people: "person",
  finger: "fingers",
  pants: "trousers",
  trouser: "trousers",
  floors: "floor",
  walls: "wall",
  medals: "medal",
};

const COLOR_HEX = {
  red: "#e53935",
  blue: "#1e88e5",
  green: "#43a047",
  yellow: "#fdd835",
  orange: "#fb8c00",
  brown: "#8d5524",
  black: "#222222",
  white: "#ffffff",
  pink: "#f06292",
  purple: "#8e44ad",
  grey: "#9e9e9e",
};

const CS_COLOR = [
  [/^červen/, "red"],
  [/^modr/, "blue"],
  [/^zelen/, "green"],
  [/^žlut/, "yellow"],
  [/^oranžov/, "orange"],
  [/^hněd/, "brown"],
  [/^čern/, "black"],
  [/^bíl/, "white"],
  [/^růžov/, "pink"],
  [/^fialov/, "purple"],
  [/^šed/, "grey"],
];

const ABSTRACT =
  /^(big|small|little|long|short|tall|hot|cold|warm|fast|slow|quick|happy|sad|old|new|young|good|bad|nice|beautiful|pretty|ugly|heavy|light|strong|weak|clean|dirty|full|empty|hungry|thirsty|tired|funny|kind|clever|lazy|busy|rich|poor|cheap|expensive|easy|difficult|right|wrong|many|much|some|very|too|here|there|today|tomorrow|yesterday|now|always|never|yes|no|please|thank you|thanks|hello|goodbye|hi|bye|i|you|he|she|it|we|they|me|him|her|us|them|my|your|his|its|our|their|this|that|these|those|what|who|when|where|why|how|which|whose|and|but|or|because|with|without|in|on|under|at|to|from|of|for|is|are|am|be|have|has|do|does|can|not|day|week|month|year|time|hour|minute|morning|evening|night|weekend)$/;

const NUMWORD =
  /^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|hundred|\d+)\b/;

// budova → emoji (mapa, panel budov)
const PIC = {
  farm: "🚜",
  zoo: "🦁",
  shop: "🏪",
  market: "🧺",
  bus: "🚌",
  cafe: "☕",
  school: "🏫",
  doctor: "🩺",
  station: "🚉",
};

// emoji → slovo (aby i věty a starší data dostaly obrázek); city.js doplní emoji zvířat a plodin
const EMOJI_CARD = {
  "🐶": "dog",
  "🐕": "dog",
  "🐱": "cat",
  "🐈": "cat",
  "👦": "boy",
  "👧": "girl",
  "👶": "baby",
  "👩": "woman", // 6. 12. (Jakub): ona / on = žena / muž z galerie
  "👨": "man",
  "🐘": "elephant",
  "🦒": "giraffe",
  "🏠": "house",
  "🐰": "rabbit",
  "🐿️": "squirrel",
  "🦔": "hedgehog",
  "🐸": "frog",
  "🐷": "pig",
  "🐦": "bird",
  "🦆": "duck",
  "🍞": "bread",
  "💶": "money",
  "👛": "wallet",
  "👜": "bag",
  "⚖️": "scale",
  "🦴": "bone",
  "🥣": "bowl",
  "🛏️": "bed",
  "🪑": "chair",
  "🛋️": "sofa",
  "💡": "lamp",
  "📺": "tv",
  "🚪": "door",
  "🪟": "window",
  "🕐": "clock",
  "⏰": "clock",
  "📖": "book",
  "📚": "book",
  "☕": "cup",
  "🍽️": "plate",
  "🪞": "mirror",
  "🧼": "soap",
  "🚽": "toilet",
  "🖼️": "picture",
  "⚽": "ball",
  "👕": "t-shirt",
  "🩳": "shorts",
  "👟": "shoes",
  "👞": "shoes",
  "🎩": "hat",
  "🧢": "cap",
  "👓": "glasses",
  "🧥": "jacket",
  "👗": "dress",
  "👁️": "eye",
  "👂": "ear",
  "👃": "nose",
  "👄": "mouth",
  "✋": "hand",
  "🦵": "leg",
  "🐾": "paw",
  "🐟": "fish",
  "🐠": "fish",
  "🥚": "egg",
  "🥛": "milk",
  "🧶": "wool",
};

// Z-114 zaměnitelné obrázky: slova ze stejné skupiny nikdy v jedné otázce, kole Poznej ani hře.
// Lidé (man, woman, boy, girl, old-man) a rodina (mum, dad, brother, sister, grandmother, grandfather) navíc
// nikdy v jedné lekci (hlídá tests/node/confuse.test.js). house a building tu nejsou: od Z-98 mají jasně odlišné obrázky.
const CONFUSE = [
  ["man", "dad", "father"],
  ["woman", "mum", "mother"],
  ["boy", "brother"],
  ["girl", "sister"],
  ["old-man", "grandfather"],
  ["house", "home"],
  ["pillow", "blanket", "towel"],
  ["orange", "pumpkin"],
  ["cup", "glass"],
  ["bear", "polar-bear"],
  ["hippo", "rhino"],
];
// Z-114 b: lidé a rodina se nikdy neučí v jedné lekci
const PEOPLE_WORDS = ["man", "woman", "boy", "girl", "old-man"];
const FAMILY_WORDS = [
  "mum",
  "dad",
  "mother",
  "father",
  "brother",
  "sister",
  "baby",
  "grandmother",
  "grandfather",
  "family",
  "parents",
];
