// Obsah hry: zvuky (sounds/*.mp3) – zvuky rozhraní, zvířata s vlastním zvukem a náhrady (alias, null = bez zvuku).
// Jen data. Přehrávání je v sound.js.

// zvuk rozhraní → soubor
const SOUND_FILES = {
  correct: "ui-correct",
  wrong: "ui-wrong",
  match: "ui-match",
  flip: "ui-flip",
  win: "ui-win",
  fanfare: "ui-fanfare",
  level: "ui-level",
  coin: "ui-coin",
  chest: "ui-chest",
  build: "ui-build",
  harvest: "ui-harvest",
  sow: "ui-sow",
  tap: "ui-tap", // 13. 12. měkký klik tlačítka (dřív jen vytvořený tón)
  petdog: "pet-dog", // 13. 12. klepnutí na mazlíčka – jedno štěknutí (Freesound 630648, CC0)
  petcat: "pet-cat", // 13. 12. klepnutí na mazlíčka – mňouknutí (Freesound 362652, CC0)
};
const SOUND_ANIMALS = new Set(
  "bear bee bird camel cat cow crocodile deer dog dolphin duck eagle elephant flamingo fly fox frog giraffe gorilla hedgehog hen hippo horse kangaroo lion monkey owl parrot penguin pig rabbit rhino seal sheep snake squirrel tiger whale wolf zebra".split(
    " ",
  ),
);
const SOUND_ALIAS = {
  polarbear: "bear",
  "polar bear": "bear",
  tortoise: null,
  turtle: null,
  chicken: "hen",
  puppy: "dog",
  kitten: "cat",
  ant: "bee",
  butterfly: null,
  ladybird: null,
  spider: null,
  lizard: null,
};

// Z-119 jedno místo pro zvuk „správně“: správná odpověď (answer) a správná dvojice / zásah (match).
// Výměna zvuku = přepsat soubor (sounds/ui-correct.mp3, ui-match.mp3) nebo tady změnit název zvuku z FILES.
// Soubory ui-cheer-1..5 se zatím nepoužívají (Jakub je ladí).
const SOUND_CORRECT = { answer: "correct", match: "match" };
