// Z-152 „Jak se to tvoří“ – velký výklad gramatiky krok po kroku + „Vyzkoušej si“ (vzor docs/nahled-mnozne-cislo.html).
// Klíč tématu → { ch: od které kapitoly je téma v 💡 nabídce, at: klíč levelu (kapitola_id), před kterým se výklad sám ukáže
//   (null = jen z nabídky), t: název česky, en / es: obsah pro jazyk (chybí = téma v tom jazyce není) }.
// Kroky: k = why (Proč) · rule (Pravidlo) · ex (Příklady) · warn (Pozor) · sum (Shrnutí).
//   h nadpis, p odstavce, f vzorec ve velkém rámečku, fs drobný text pod vzorcem, ex příklady, tip žlutý rámeček na konci,
//   rows tabulka shrnutí [vlevo, vpravo].
// Příklad: [obrázek, slovo, česky, (co přečíst)]. Obrázek = klíč kartičky z img/cards („dog*3“ = tři psi) nebo emoji.
// Značky ve slovech: {x} = měnící se část zlatě, [x] = škrtnuté (co zmizí), {?} = mezera v procvičení.
// Vyzkoušej si: prac = { h, lead, opts (volby pro všechny otázky), q: [{ p obrázek, w slovo s {?}, cz, a správná volba,
//   why krátké proč, say co přečíst, opts vlastní volby }] }. „—“ = beze změny. Používá jen slova, která hráč v té chvíli zná.
const EXPLAIN = {
  pron: {
    ch: 1,
    at: "1_2",
    t: "Osobní zájmena",
    en: {
      steps: [
        {
          k: "why",
          h: "Osobní zájmeno ve větě",
          p: [
            "V češtině často stačí sloveso: <b>jsem</b>, <b>je</b>. Kdo to je, poznáš z konce slova.",
            "Angličtina to neumí. Proto <b>vždycky</b> řekne, kdo to je: <b>I</b> (já), <b>he</b> (on)…",
          ],
          ex: [
            ["man", "{he}", "on – muž"],
            ["woman", "{she}", "ona – žena"],
          ], // Z-163 a: bez „I am a man“ – být je až v dalším levelu
        },
        {
          k: "rule",
          h: "Jednotné číslo",
          f: "{I} · {you} · {he} · {she} · {it}",
          fs: "já · ty · on · ona · to",
          ex: [
            ["🙋", "{I}", "já – mluvím o sobě", "I"],
            ["👉", "{you}", "ty – mluvím na tebe", "you"],
            ["boy", "{he}", "on – kluk, muž", "he"],
            ["girl", "{she}", "ona – holka, žena", "she"],
            ["dog", "{it}", "to – zvíře nebo věc", "it"],
          ],
          tip: "💡 <b>I</b> (já) se píše vždycky velkým písmenem, i uprostřed věty.",
        },
        {
          k: "rule",
          h: "Množné číslo",
          f: "{we} · {you} · {they}",
          fs: "my · vy · oni / ony",
          ex: [
            ["boy*3", "{we}", "my – já a ještě někdo", "we"],
            ["girl*3", "{you}", "vy – mluvím na víc lidí", "you"],
            ["boy*3", "{they}", "oni – lidé, o kterých mluvím", "they"],
            ["dog*3", "{they}", "ony – i zvířata a věci", "they"],
          ],
          tip: "💡 <b>you</b> je „ty“ i „vy“ – pozná se to z věty.",
        },
        {
          k: "warn",
          h: "Zvířata a věci: it",
          p: [
            "V češtině je pes „on“ a kočka „ona“. V angličtině jsou zvířata a věci <b>it</b>.",
            "Jen když mluvíš o svém mazlíčkovi, můžeš říct <b>he</b> nebo <b>she</b>.",
          ],
          ex: [
            ["dog", "{it}", "to – pes"],
            ["house", "{it}", "to – dům"],
          ],
        },
        {
          k: "sum",
          rows: [
            ["já", "{I}"],
            ["ty", "{you}"],
            ["on (muž, kluk)", "{he}"],
            ["ona (žena, holka)", "{she}"],
            ["to (zvíře, věc)", "{it}"],
            ["my", "{we}"],
            ["vy", "{you}"],
            ["oni, ony", "{they}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň osobní zájmeno",
        lead: "Podívej se na obrázek a klepni na správné slovo.",
        opts: ["he", "she", "it", "I"],
        q: [
          { p: "man", w: "{?}", cz: "on (muž)", a: "he", why: "muž → he" },
          { p: "girl", w: "{?}", cz: "ona (holka)", a: "she", why: "holka → she" },
          { p: "cat", w: "{?}", cz: "to (kočka)", a: "it", why: "zvíře → it" },
          { p: "🙋", w: "{?}", cz: "já", a: "I", why: "já → I" },
          { p: "house", w: "{?}", cz: "to (dům)", a: "it", why: "věc → it" },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Kdy se zájmeno vynechává",
          p: [
            "Španělština je v tomhle <b>jako čeština</b>: kdo to je, poznáš z konce slovesa.",
            "<b>Soy</b> = (já) jsem. Slovo <b>yo</b> (já) říkáš, jen když ho chceš zdůraznit.",
          ],
          ex: [
            ["man", "{él}", "on – muž"],
            ["woman", "{ella}", "ona – žena"],
          ], // Z-163 a: tvary slovesa být až v dalším levelu
        },
        {
          k: "rule",
          h: "Jednotné číslo",
          f: "{yo} · {tú} · {él} · {ella}",
          fs: "já · ty · on · ona",
          ex: [
            ["🙋", "{yo}", "já – mluvím o sobě", "yo"],
            ["👉", "{tú}", "ty – mluvím na tebe", "tú"],
            ["boy", "{él}", "on – kluk, muž", "él"],
            ["girl", "{ella}", "ona – holka, žena", "ella"],
          ],
          tip: "💡 <b>tú</b> (ty) a <b>él</b> (on) mají čárku. Bez ní je <b>tu</b> = tvůj a <b>el</b> = ten.",
        },
        {
          k: "rule",
          h: "Množné číslo",
          f: "{nosotros} · {vosotros} · {ellos}",
          fs: "my · vy · oni",
          p: [
            "V množném čísle mají zájmena <b>mužský a ženský rod</b>.",
            "<b>Ženský tvar</b> (nosotr<b>as</b>, vosotr<b>as</b>, ell<b>as</b>) se použije, jen když jsou ve skupině <b>samé ženy</b>.",
            "Jakmile je ve skupině <b>aspoň jeden muž</b>, použije se <b>mužský tvar</b> (nosotr<b>os</b>, vosotr<b>os</b>, ell<b>os</b>).",
          ],
          ex: [
            ["boy*3", "{nosotros}", "my – mužský rod (i smíšená skupina)", "nosotros"],
            ["girl*3", "{nosotras}", "my – ženský rod (jen ženy)", "nosotras"],
            ["boy*3", "{vosotros}", "vy – mužský rod (i smíšená skupina)", "vosotros"],
            ["girl*3", "{vosotras}", "vy – ženský rod (jen ženy)", "vosotras"],
            ["boy*3", "{ellos}", "oni – mužský rod (i smíšená skupina)", "ellos"],
            ["girl*3", "{ellas}", "ony – ženský rod (jen ženy)", "ellas"],
          ],
          tip: "💡 V Latinské Americe se místo <b>vosotros</b> říká <b>ustedes</b> (vy) – pro muže i ženy stejně.",
        },
        {
          k: "warn",
          h: "Zvířata a věci bez zájmena",
          p: ["Pro věc nebo zvíře se zájmeno vynechá. Řekneš jen <b>Es un perro.</b> = To je pes."],
          ex: [
            ["dog", "{Es} un perro.", "To je pes."],
            ["house", "{Es} una casa.", "To je dům."],
            ["cat", "{Es} un gato.", "To je kočka."],
            ["ball", "{Es} una pelota.", "To je míč."],
          ],
        },
        {
          k: "sum",
          rows: [
            ["já", "{yo}"],
            ["ty", "{tú}"],
            ["on", "{él}"],
            ["ona", "{ella}"],
            ["to", "nic: {Es} un perro."],
            ["my", "{nosotros} / {nosotras}"],
            ["vy", "{vosotros} / {vosotras}"],
            ["oni / ony", "{ellos} / {ellas}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň osobní zájmeno",
        lead: "Podívej se na obrázek a klepni na správné slovo.",
        opts: ["él", "ella", "yo", "tú"],
        q: [
          { p: "man", w: "{?}", cz: "on (muž)", a: "él", why: "muž → él" },
          { p: "girl", w: "{?}", cz: "ona (holka)", a: "ella", why: "holka → ella" },
          { p: "🙋", w: "{?}", cz: "já", a: "yo", why: "já → yo" },
          { p: "woman", w: "{?}", cz: "ona (žena)", a: "ella", why: "žena → ella" },
          { p: "👉", w: "{?}", cz: "ty", a: "tú", why: "ty → tú" },
        ],
      },
    },
  },

  be: {
    ch: 1,
    at: "1_3",
    t: "Sloveso být",
    en: {
      steps: [
        {
          k: "why",
          h: "Časování slovesa být",
          p: [
            "V češtině se „být“ mění: <b>jsem, jsi, je</b>. V angličtině taky, ale jen na <b>tři tvary</b>.",
            "A pozor: v anglické větě <b>musí být vždycky</b>. „Já muž“ nejde, řekneš <b>I am a man</b>.",
          ],
          ex: [["man", "I {am} a man.", "Jsem muž."]],
        },
        {
          k: "rule",
          h: "Tvar podle osoby",
          f: "I {am} · you {are} · he / she / it {is}",
          fs: "já jsem · ty jsi · on / ona / to je",
          ex: [
            ["woman", "I {am} a woman.", "Jsem žena."],
            ["boy", "You {are} a boy.", "Jsi kluk."],
            ["girl", "She {is} a girl.", "Ona je holka."],
            ["house", "It {is} a house.", "To je dům."],
          ],
        },
        {
          k: "warn",
          h: "Neurčitý člen a",
          p: [
            "Před jedním člověkem nebo věcí stojí malé <b>a</b>: <b>a man, a dog</b>. Česky se neříká, anglicky ano.",
            "Pozor i na zkrácené tvary: <b>I am = I'm</b>, <b>you are = you're</b>, <b>he is = he's</b>. Znamenají totéž.",
            "Víc o <b>a</b> a <b>the</b> se dozvíš v kapitole 2.",
          ],
          ex: [
            ["dog", "It is {a} dog.", "To je pes."],
            ["man", "He is {a} man.", "On je muž."],
            ["girl", "She is {a} girl.", "Ona je holka."],
            ["boy", "{I'm} a boy.", "Jsem kluk.", "I'm a boy."],
          ],
        },
        {
          k: "sum",
          rows: [
            ["I", "{am}"],
            ["you", "{are}"],
            ["he, she, it", "{is}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň správný tvar",
        lead: "Podívej se, kdo je ve větě, a klepni na správný tvar.",
        opts: ["am", "is", "are"],
        q: [
          { p: "man", w: "I {?} a man.", cz: "Jsem muž.", a: "am", why: "I → am" },
          { p: "girl", w: "She {?} a girl.", cz: "Ona je holka.", a: "is", why: "she → is" },
          { p: "boy", w: "You {?} a boy.", cz: "Jsi kluk.", a: "are", why: "you → are" },
          { p: "dog", w: "It {?} a dog.", cz: "To je pes.", a: "is", why: "it → is" },
          { p: "man", w: "He {?} a man.", cz: "On je muž.", a: "is", why: "he → is" },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Časování slovesa ser",
          p: [
            "„Být“ se ve španělštině mění jako v češtině: <b>soy, eres, es</b>.",
            "Tohle „být“ (<b>ser</b>) říká, <b>kdo nebo co</b> to je.",
          ],
          ex: [["man", "{Soy} un hombre.", "Jsem muž."]],
        },
        {
          k: "rule",
          h: "Tvary v jednotném čísle",
          f: "yo {soy} · tú {eres} · él / ella {es}",
          fs: "já jsem · ty jsi · on / ona je",
          ex: [
            ["woman", "{Soy} una mujer.", "Jsem žena."],
            ["boy", "Tú {eres} un niño.", "Ty jsi kluk."],
            ["girl", "Ella {es} una niña.", "Ona je holka."],
            ["house", "{Es} una casa.", "To je dům."],
          ],
        },
        {
          k: "warn",
          h: "Člen un, una",
          p: [
            "Před slovem stojí <b>un</b> (mužský rod) nebo <b>una</b> (ženský rod).",
            "Slova na <b>-o</b> bývají mužská, na <b>-a</b> ženská: <b>un niño, una niña</b>.",
          ],
          ex: [
            ["boy", "{un} niño", "kluk"],
            ["girl", "{una} niña", "holka"],
            [
              "man",
              "Es {un} hombre.",
              "Je to muž. (hombre končí na -e, ale je mužského rodu)",
              "Es un hombre.",
            ],
            ["woman", "Es {una} mujer.", "Je to žena. (mujer je ženského rodu)", "Es una mujer."],
            [
              "dog",
              "{Es} un perro.",
              "To je pes. (bez „ello“ – zájmeno se vynechá)",
              "Es un perro.",
            ],
          ],
        },
        {
          k: "sum",
          rows: [
            ["yo", "{soy}"],
            ["tú", "{eres}"],
            ["él, ella, to", "{es}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň správný tvar",
        lead: "Podívej se, kdo je ve větě, a klepni na správný tvar.",
        opts: ["soy", "eres", "es"],
        q: [
          { p: "man", w: "Yo {?} un hombre.", cz: "Jsem muž.", a: "soy", why: "yo → soy" },
          { p: "girl", w: "Ella {?} una niña.", cz: "Ona je holka.", a: "es", why: "ella → es" },
          { p: "boy", w: "Tú {?} un niño.", cz: "Ty jsi kluk.", a: "eres", why: "tú → eres" },
          { p: "dog", w: "{?} un perro.", cz: "To je pes.", a: "es", why: "to → es" },
          { p: "woman", w: "Yo {?} una mujer.", cz: "Jsem žena.", a: "soy", why: "yo → soy" },
        ],
      },
    },
  },

  q: {
    ch: 3,
    at: "3_1",
    t: "Otázky ano / ne",
    en: {
      steps: [
        {
          k: "why",
          h: "Tvoření otázky",
          p: [
            "Česky se ptáš hlavně hlasem: <b>Jsi kluk?</b>",
            "Anglicky se navíc <b>prohodí dvě slova</b>: am / is / are jde na začátek.",
          ],
          ex: [
            ["boy", "You {are} a boy.", "Jsi kluk."],
            ["boy", "{Are} you a boy?", "Jsi kluk?"],
          ],
        },
        {
          k: "rule",
          h: "Sloveso na začátek věty",
          f: "{Is} it a dog?",
          fs: "is / are / am skočí před „kdo“",
          ex: [
            ["dog", "{Is} it a dog?", "Je to pes?"],
            ["girl", "{Is} she a girl?", "Je to holka?"],
            ["man", "{Am} I a man?", "Jsem muž?"],
          ],
        },
        {
          k: "warn",
          h: "Krátké odpovědi",
          p: [
            "Na otázku stačí krátce: <b>Yes, it is.</b> / <b>No, it is not.</b> Slovo z otázky se zopakuje.",
          ],
          ex: [
            ["dog", "Yes, it {is}.", "Ano, je."],
            ["cat", "No, it {is not}.", "Ne, není."],
          ],
        },
        {
          k: "sum",
          rows: [
            ["věta", "It is a dog."],
            ["otázka", "{Is} it a dog?"],
            ["ano", "Yes, it {is}."],
            ["ne", "No, it {is not}."],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Začátek otázky",
        lead: "Klepni na slovo, které patří na začátek otázky.",
        opts: ["Am", "Is", "Are"],
        q: [
          { p: "boy", w: "{?} you a boy?", cz: "Jsi kluk?", a: "Are", why: "you → are" },
          { p: "dog", w: "{?} it a dog?", cz: "Je to pes?", a: "Is", why: "it → is" },
          { p: "woman", w: "{?} she a woman?", cz: "Je to žena?", a: "Is", why: "she → is" },
          { p: "man", w: "{?} I a man?", cz: "Jsem muž?", a: "Am", why: "I → am" },
          { p: "house", w: "{?} it a house?", cz: "Je to dům?", a: "Is", why: "it → is" },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Tvoření otázky",
          p: [
            "Ve španělštině se ptáš <b>jako česky</b>: stejná slova, jen hlasem nahoru.",
            "Na papíře má otázka znaménko <b>na začátku i na konci</b>: <b>¿…?</b>",
          ],
          ex: [
            ["boy", "Eres un niño.", "Jsi kluk."],
            ["boy", "{¿}Eres un niño{?}", "Jsi kluk?"],
          ],
        },
        {
          k: "rule",
          h: "Otazník na začátku i na konci",
          f: "{¿} Es un perro {?}",
          fs: "¿ na začátek, ? na konec",
          ex: [
            ["dog", "{¿}Es un perro{?}", "Je to pes?"],
            ["house", "{¿}Es una casa{?}", "Je to dům?"],
          ],
        },
        {
          k: "warn",
          h: "Krátké odpovědi",
          p: [
            "<b>Sí, es un perro.</b> = Ano, je to pes. <b>No, no es un gato.</b> = Ne, není to kočka. Tady je „no“ dvakrát!",
          ],
          ex: [["!cat", "No, {no} es un gato.", "Ne, není to kočka."]],
        },
        {
          k: "sum",
          rows: [
            ["věta", "Es un perro."],
            ["otázka", "{¿}Es un perro{?}"],
            ["ano", "{Sí}, es un perro."],
            ["ne", "{No, no} es un perro."],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Začátek otázky",
        lead: "Klepni na znaménko nebo slovo, které chybí.",
        opts: ["¿", "?", "no", "sí"],
        q: [
          { p: "dog", w: "{?}Es un perro?", cz: "Je to pes?", a: "¿", why: "otázka začíná ¿" },
          { p: "boy", w: "¿Eres un niño{?}", cz: "Jsi kluk?", a: "?", why: "a končí ?" },
          {
            p: "!cat",
            w: "No, {?} es un gato.",
            cz: "Ne, není to kočka.",
            a: "no",
            why: "„není“ = no es",
          },
          { p: "dog", w: "{?}, es un perro.", cz: "Ano, je to pes.", a: "sí", why: "ano = sí" },
          { p: "house", w: "{?}Es una casa?", cz: "Je to dům?", a: "¿", why: "otázka začíná ¿" },
        ],
      },
    },
  },

  estar: {
    ch: 4,
    at: "4_3",
    t: "Ser a estar",
    es: {
      steps: [
        {
          k: "why",
          h: "Dvě slovesa být",
          p: [
            "Španělština má dvě slovesa „být“. <b>Ser</b> už znáš: <b>es un perro</b> – co to je.",
            "Nové je <b>estar</b>: říká, <b>kde</b> něco je (a jak se kdo zrovna má).",
          ],
          ex: [["dog", "¿Dónde {está} el perro?", "Kde je pes?"]],
        },
        {
          k: "rule",
          h: "Estar: kde se něco nachází",
          f: "yo {estoy} · tú {estás} · él / ella {está}",
          fs: "jsem · jsi · je (někde)",
          ex: [
            ["dog", "El perro {está} aquí.", "Pes je tady."],
            ["house", "{Estoy} en casa.", "Jsem doma."],
          ],
        },
        {
          k: "warn",
          h: "Rozdíl ser × estar",
          p: [
            "<b>Es un perro.</b> = je to pes (co). <b>Está aquí.</b> = je tady (kde). Zeptej se: co, nebo kde?",
          ],
          ex: [
            ["dog", "{Es} un perro.", "Je to pes."],
            ["dog", "{Está} allí.", "Je tam."],
          ],
        },
        {
          k: "sum",
          rows: [
            ["co / kdo to je", "{ser}: soy, eres, es"],
            ["kde to je", "{estar}: estoy, estás, está"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň es, nebo está",
        lead: "Je to „co“, nebo „kde“? Klepni na správné slovo.",
        opts: ["es", "está"],
        q: [
          { p: "dog", w: "El perro {?} aquí.", cz: "Pes je tady.", a: "está", why: "kde → está" },
          { p: "dog", w: "{?} un perro.", cz: "Je to pes.", a: "es", why: "co → es" },
          {
            p: "girl",
            w: "¿Dónde {?} la niña?",
            cz: "Kde je holka?",
            a: "está",
            why: "kde → está",
          },
          { p: "house", w: "{?} una casa.", cz: "Je to dům.", a: "es", why: "co → es" },
          { p: "cat", w: "El gato {?} allí.", cz: "Kočka je tam.", a: "está", why: "kde → está" },
        ],
      },
    },
  },

  plural: {
    ch: 2,
    at: "2_1",
    t: "Množné číslo podstatných jmen",
    btn: "Jak se tvoří množné číslo",
    en: {
      steps: [
        {
          k: "why",
          h: "Jednotné a množné číslo",
          p: [
            "Když mluvíme o <b>víc věcech</b>, slovo se změní. V češtině to znáš: <b>pes → psi</b>, <b>dům → domy</b>.",
            "V angličtině je to <b>mnohem jednodušší</b>: většinou stačí přidat jedno písmenko na konec.",
          ],
          ex: [
            ["dog", "dog", "jeden pes"],
            ["dog*3", "dog{s}", "víc psů"],
          ],
        },
        {
          k: "rule",
          h: "Základní koncovka -s",
          f: "slovo + {s}",
          fs: "platí skoro vždycky",
          ex: [
            ["house", "house{s}", "domy"],
            ["boy", "boy{s}", "kluci"],
            ["girl", "girl{s}", "holky"],
          ],
          tip: "💡 Poslouchej: na konci zazní <b>„s“</b> nebo <b>„z“</b> – <b>dogs</b> se čte „dogz“.",
        },
        {
          k: "rule",
          h: "Koncovka -es po s, x, ch, sh",
          letters: ["s", "x", "ch", "sh"],
          f: "dress + {es}",
          fs: "samotné „s“ by se nedalo vyslovit",
          ex: [["dress", "dress{es}", "šaty (víc kusů)"]], // Z-163 a: bez fox a fish (jsou až ze zoo)
          tip: "💡 <b>Proč?</b> Zkus říct „dresss“ – nejde to. Proto se přidá <b>-es</b> a čte se „dresiz“.",
        },
        {
          k: "rule",
          h: "Koncovka -ies",
          f: "bab{y} → bab{ies}",
          fs: "y se změní na i a přidá se -es",
          ex: [
            ["baby", "bab[y]{ies}", "miminka"],
            ["boy", "boy{s}", "kluci – před y je samohláska o, takže jen -s"],
          ],
          tip: "💡 Rozhoduje písmeno <b>před y</b>: souhláska (b) → <b>-ies</b>, samohláska (o) → jen <b>-s</b>.",
        },
        {
          k: "warn",
          h: "Nepravidelné tvary",
          p: ["Několik slov se mění úplně jinak. Je jich málo, ale používají se často."],
          ex: [
            ["man", "man → {men}", "muž → muži", "men"],
            ["woman", "woman → wo{men}", "žena → ženy", "women"],
          ],
          tip: "💡 Takových slov je jen pár – naučíš se je postupně.",
        },
        {
          k: "sum",
          rows: [
            ["skoro vždy", "dog{s}"],
            ["po s, x, ch, sh", "dress{es}"],
            ["souhláska + y", "bab{ies}"],
            ["výjimky", "men, women"],
          ],
          tip: "✅ Teď si to rychle vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň koncovku",
        lead: "Podívej se na obrázek a klepni na správný konec slova.",
        opts: ["s", "es", "ies"],
        q: [
          {
            p: "dress*3",
            w: "dress{?}",
            cz: "šaty (víc kusů)",
            a: "es",
            why: "s na konci → -es",
            say: "dresses",
          },
          { p: "dog*3", w: "dog{?}", cz: "psi", a: "s", why: "obyčejně jen -s", say: "dogs" },
          { p: "baby*3", w: "bab{?}", cz: "miminka", a: "ies", why: "b + y → -ies", say: "babies" },
          { p: "boy*3", w: "boy{?}", cz: "kluci", a: "s", why: "o + y → jen -s", say: "boys" },
          {
            p: "house*3",
            w: "house{?}",
            cz: "domy",
            a: "s",
            why: "obyčejně jen -s",
            say: "houses",
          },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Jednotné a množné číslo",
          p: [
            "Když mluvíme o <b>víc věcech</b>, slovo se změní. V češtině: <b>pes → psi</b>.",
            "Ve španělštině se jen <b>přidá konec</b>. A změní se i člen: <b>el → los</b>, <b>la → las</b>.",
          ],
          ex: [
            ["dog", "el perro", "pes"],
            ["dog*3", "{los} perro{s}", "psi"],
          ],
        },
        {
          k: "rule",
          h: "Koncovka -s po samohlásce",
          f: "casa + {s}",
          fs: "slovo končí na a, e, i, o, u",
          ex: [
            ["house", "casa{s}", "domy"],
            ["boy", "niño{s}", "kluci"],
            ["man", "hombre{s}", "muži"],
          ],
        },
        {
          k: "rule",
          h: "Koncovka -es po souhlásce",
          f: "mujer + {es}",
          fs: "slovo končí na l, n, r, d…",
          ex: [["woman", "mujer{es}", "ženy"]],
          tip: "💡 <b>Proč?</b> „mujers“ se špatně vyslovuje, proto se vloží <b>e</b>.",
        },
        {
          k: "warn",
          h: "Změna z na c",
          f: "nari{z} → nari{ces}",
          fs: "z se změní na c a přidá se -es",
          ex: [["nose", "nari[z]{ces}", "nosy", "narices"]], // Z-163 a: bez ryby (zoo)
          tip: "💡 Ve španělštině nikdy nenapíšeš „ze“ ani „zi“ – vždy <b>ce</b> a <b>ci</b>.",
        },
        {
          k: "sum",
          rows: [
            ["na samohlásku", "casa{s}"],
            ["na souhlásku", "mujer{es}"],
            ["na -z", "nari{ces}"],
            ["člen", "el → {los}, la → {las}"],
          ],
          tip: "✅ Teď si to rychle vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň koncovku",
        lead: "Podívej se na obrázek a klepni na správný konec slova.",
        opts: ["s", "es", "ces"],
        q: [
          { p: "dog*3", w: "perro{?}", cz: "psi", a: "s", why: "o na konci → -s", say: "perros" },
          {
            p: "woman*3",
            w: "mujer{?}",
            cz: "ženy",
            a: "es",
            why: "r na konci → -es",
            say: "mujeres",
          },
          { p: "nose*3", w: "nari{?}", cz: "nosy", a: "ces", why: "z → ces", say: "narices" },
          { p: "house*3", w: "casa{?}", cz: "domy", a: "s", why: "a na konci → -s", say: "casas" },
          { p: "girl*3", w: "niña{?}", cz: "holky", a: "s", why: "a na konci → -s", say: "niñas" },
        ],
      },
    },
  },

  bepl: {
    ch: 1,
    at: "1_4",
    t: "Sloveso být v množném čísle",
    en: {
      steps: [
        {
          k: "why",
          h: "Množné číslo slovesa být",
          p: [
            "Znáš <b>I am, you are, he is</b>. Pro víc lidí přibudou <b>we</b> (my) a <b>they</b> (oni).",
          ],
          ex: [["boy*3", "We {are} boys.", "Jsme kluci."]],
        },
        {
          k: "rule",
          h: "Tvar are pro všechny osoby",
          f: "we {are} · you {are} · they {are}",
          fs: "my jsme · vy jste · oni jsou",
          ex: [
            ["girl*3", "They {are} girls.", "Jsou to holky."],
            ["man*3", "We {are} men.", "Jsme muži."],
            ["dog*3", "They {are} dogs.", "Jsou to psi."],
          ],
          tip: "💡 <b>you</b> znamená „ty“ i „vy“ – tvar je pořád <b>are</b>.",
        },
        {
          k: "warn",
          h: "Podstatné jméno v množném čísle",
          p: [
            "Když je jich víc, má víc i slovo za are: <b>They are girls.</b> Žádné „a“ před ním.",
            "<b>you are</b> je „ty jsi“ i „vy jste“ – pozná se to z věty: <b>You are friends.</b> = Jste kamarádi.",
          ],
          ex: [
            ["girl*3", "They are girl{s}.", "Jsou to holky."],
            ["boy*3", "We are friend{s}.", "Jsme kamarádi."],
            ["boy*3", "You are boy{s}.", "Jste kluci."],
            ["dog*3", "They are dog{s}.", "Jsou to psi."],
          ],
        },
        {
          k: "sum",
          rows: [
            ["I", "{am}"],
            ["he, she, it", "{is}"],
            ["we, you, they", "{are}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň správný tvar",
        lead: "Klepni na správný tvar.",
        opts: ["am", "is", "are"],
        q: [
          { p: "boy*3", w: "We {?} boys.", cz: "Jsme kluci.", a: "are", why: "we → are" },
          { p: "girl", w: "She {?} a girl.", cz: "Ona je holka.", a: "is", why: "she → is" },
          { p: "dog*3", w: "They {?} dogs.", cz: "Jsou to psi.", a: "are", why: "they → are" },
          { p: "man", w: "I {?} a man.", cz: "Jsem muž.", a: "am", why: "I → am" },
          { p: "woman*3", w: "You {?} women.", cz: "Jste ženy.", a: "are", why: "you → are" },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Množné číslo slovesa ser",
          p: ["Znáš <b>soy, eres, es</b>. Pro víc lidí přibudou další tři tvary."],
          ex: [["boy*3", "{Somos} niños.", "Jsme kluci."]],
        },
        {
          k: "rule",
          h: "Tvary somos, sois, son",
          f: "{somos} · {sois} · {son}",
          fs: "my jsme · vy jste · oni jsou",
          ex: [
            ["girl*3", "{Son} niñas.", "Jsou to holky."],
            ["man*3", "{Somos} hombres.", "Jsme muži."],
            ["dog*3", "{Son} perros.", "Jsou to psi."],
          ],
          tip: "💡 <b>nosotros</b> (my), <b>vosotros</b> (vy), <b>ellos</b> (oni) se zase dají vynechat.",
        },
        {
          k: "warn",
          h: "Bez neurčitého členu",
          p: [
            "Když je jich víc, <b>un / una</b> zmizí: <b>Son niñas.</b> = Jsou to holky.",
            "Slovo za slovesem je taky v množném čísle – přidá se <b>-s</b>.",
            "Zájmeno se většinou vynechá, tvar slovesa stačí: <b>Somos amigos.</b> = Jsme kamarádi.",
          ],
          ex: [
            ["girl*3", "Son niña{s}.", "Jsou to holky."],
            ["boy*3", "Somos amigo{s}.", "Jsme kamarádi."],
            ["boy*3", "Sois niño{s}.", "Jste kluci."],
            ["dog*3", "Son perro{s}.", "Jsou to psi."],
          ],
        },
        {
          k: "sum",
          rows: [
            ["yo / tú / él", "soy / eres / es"],
            ["nosotros", "{somos}"],
            ["vosotros", "{sois}"],
            ["ellos, ellas", "{son}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň správný tvar",
        lead: "Klepni na správný tvar.",
        opts: ["soy", "es", "somos", "son"],
        q: [
          { p: "boy*3", w: "{?} niños.", cz: "Jsme kluci.", a: "somos", why: "my → somos" },
          { p: "dog*3", w: "{?} perros.", cz: "Jsou to psi.", a: "son", why: "oni → son" },
          { p: "girl", w: "Ella {?} una niña.", cz: "Ona je holka.", a: "es", why: "ona → es" },
          { p: "man", w: "{?} un hombre.", cz: "Jsem muž.", a: "soy", why: "já → soy" },
          { p: "woman*3", w: "{?} mujeres.", cz: "Jsou to ženy.", a: "son", why: "ony → son" },
        ],
      },
    },
  },

  neg: {
    ch: 2,
    at: "2_3",
    t: "Zápor",
    en: {
      steps: [
        {
          k: "why",
          h: "Kladná a záporná věta",
          p: [
            "Česky přidáš „ne“ na začátek slova: <b>jsem → nejsem</b>.",
            "Anglicky přidáš slovo <b>not</b> hned <b>za</b> am / is / are.",
          ],
          ex: [
            ["boy", "He is a boy.", "On je kluk."],
            ["!boy", "He is {not} a boy.", "On není kluk."],
          ],
        },
        {
          k: "rule",
          h: "Not za slovesem být",
          f: "I am {not} · he is {not} · they are {not}",
          fs: "nejsem · není · nejsou",
          ex: [
            ["!girl", "I am {not} a girl.", "Nejsem holka."],
            ["!dog*3", "They are {not} dogs.", "Nejsou to psi."],
          ],
          tip: "💡 V písničkách a filmech uslyšíš i krátké tvary: <b>isn't</b>, <b>aren't</b>. Znamenají totéž.",
        },
        {
          k: "warn",
          h: "Rozdíl no × not",
          p: [
            "<b>No</b> je odpověď „ne“. <b>Not</b> je „ne“ uvnitř věty. Často jsou obě v jedné větě:",
          ],
          ex: [["!cat", "{No}, it is {not} a cat.", "Ne, není to kočka."]],
        },
        {
          k: "sum",
          rows: [
            ["jsem → nejsem", "I am {not}"],
            ["je → není", "it is {not}"],
            ["jsou → nejsou", "they are {not}"],
            ["odpověď ne", "{No}, …"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň no, nebo not",
        lead: "Klepni na slovo, které patří do mezery.",
        opts: ["not", "No"],
        q: [
          {
            p: "!girl",
            w: "He is {?} a girl.",
            cz: "On není holka.",
            a: "not",
            why: "uvnitř věty → not",
          },
          {
            p: "!dog",
            w: "{?}, it is not a dog.",
            cz: "Ne, není to pes.",
            a: "No",
            why: "odpověď → No",
          },
          { p: "!dog", w: "I am {?} a dog.", cz: "Nejsem pes.", a: "not", why: "za am → not" },
          {
            p: "!cat*3",
            w: "They are {?} cats.",
            cz: "Nejsou to kočky.",
            a: "not",
            why: "za are → not",
          },
          {
            p: "!woman",
            w: "{?}, she is not a mum.",
            cz: "Ne, není to máma.",
            a: "No",
            why: "odpověď → No",
          },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Kladná a záporná věta",
          p: [
            "Ve španělštině stačí dát <b>no</b> <b>před</b> sloveso. Je to skoro jako česky: <b>no soy</b> = nejsem.",
          ],
          ex: [
            ["boy", "Él es un niño.", "On je kluk."],
            ["!boy", "Él {no} es un niño.", "On není kluk."],
          ],
        },
        {
          k: "rule",
          h: "No před slovesem",
          f: "{no} + soy / es / son",
          fs: "nejsem · není · nejsou",
          ex: [
            ["!dog", "{No} soy un perro.", "Nejsem pes."],
            ["!dog*3", "{No} son perros.", "Nejsou to psi."],
          ],
        },
        {
          k: "warn",
          h: "Dvojí no v odpovědi",
          p: [
            "Když odpovídáš „ne“, řekneš <b>no</b> dvakrát: jednou jako odpověď, jednou jako zápor.",
          ],
          ex: [["!cat", "{No}, {no} es un gato.", "Ne, není to kočka."]],
        },
        {
          k: "sum",
          rows: [
            ["nejsem", "{no} soy"],
            ["není", "{no} es"],
            ["nejsou", "{no} son"],
            ["ne, není", "{No, no} es…"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Postavení slova no",
        lead: "Klepni na správné pořadí.",
        opts: [],
        q: [
          {
            p: "!dog",
            w: "{?} un perro.",
            cz: "Nejsem pes.",
            a: "No soy",
            opts: ["No soy", "Soy no"],
            why: "no před sloveso",
          },
          {
            p: "!boy",
            w: "Él {?} un niño.",
            cz: "On není kluk.",
            a: "no es",
            opts: ["es no", "no es"],
            why: "no před sloveso",
          },
          {
            p: "!cat*3",
            w: "{?} gatos.",
            cz: "Nejsou to kočky.",
            a: "No son",
            opts: ["No son", "Son no"],
            why: "no před sloveso",
          },
          {
            p: "!dog",
            w: "No, {?} un perro.",
            cz: "Ne, není to pes.",
            a: "no es",
            opts: ["es", "no es"],
            why: "„no“ dvakrát",
          },
          {
            p: "!girl",
            w: "{?} una niña.",
            cz: "Není to holka.",
            a: "No es",
            opts: ["Es no", "No es"],
            why: "no před sloveso",
          },
        ],
      },
    },
  },

  art: {
    ch: 2,
    at: "2_art",
    t: "Členy",
    en: {
      steps: [
        {
          k: "why",
          h: "Neurčitý a určitý člen",
          p: [
            "Čeština žádné členy nemá. Angličtina dává před slovo skoro vždycky <b>a</b> nebo <b>the</b>.",
            "<b>a</b> = nějaký, jeden z mnoha. <b>the</b> = ten jeden, o kterém už víme.",
          ],
          ex: [
            ["dog", "{a} dog", "nějaký pes"],
            ["dog", "{the} dog", "ten pes"],
          ],
        },
        {
          k: "rule",
          h: "Kdy a, kdy the",
          f: "It is {a} dog. · It is {the} dog.",
          fs: "poprvé „a“ · podruhé už „the“",
          ex: [
            ["house", "It is {a} house.", "Je to (nějaký) dům."],
            ["dog", "It is {the} dog.", "Je to ten (náš) pes."],
          ], // Z-163 a: bez záporu (not je až v dalším levelu)
        },
        {
          k: "rule",
          h: "Tvar an před samohláskou",
          letters: ["a", "e", "i", "o", "u"],
          f: "{an} egg",
          fs: "„a egg“ se špatně vyslovuje",
          ex: [
            ["egg", "{an} egg", "vejce"],
            ["dog", "{a} dog", "pes"],
          ],
          tip: "💡 Rozhoduje <b>zvuk</b> na začátku slova: <b>an</b> egg, <b>an</b> apple, ale <b>a</b> dog.",
        },
        {
          k: "warn",
          h: "Množné číslo bez členu a",
          p: [
            "<b>a</b> znamená „jeden“, takže u víc věcí zmizí: <b>dogs</b>. <b>the</b> zůstane: <b>the dogs</b>.",
          ],
          ex: [
            ["dog*3", "dogs", "(nějací) psi"],
            ["dog*3", "{the} dogs", "ti psi"],
          ],
        },
        {
          k: "sum",
          rows: [
            ["nějaký (jeden)", "{a} dog"],
            ["před a, e, i, o, u", "{an} egg"],
            ["ten (už víme který)", "{the} dog"],
            ["víc věcí", "dogs / {the} dogs"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň správný člen",
        lead: "Podívej se na češtinu a klepni na správný člen.",
        opts: ["a", "an", "the"],
        q: [
          { p: "egg", w: "{?} egg", cz: "(nějaké) vejce", a: "an", why: "e na začátku → an" },
          { p: "dog", w: "{?} dog", cz: "(nějaký) pes", a: "a", why: "nějaký → a" },
          { p: "house", w: "{?} house", cz: "ten dům", a: "the", why: "ten → the" },
          { p: "woman", w: "{?} woman", cz: "(nějaká) žena", a: "a", why: "w na začátku → a" },
          { p: "dog*3", w: "{?} dogs", cz: "ti psi", a: "the", why: "ti → the" },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Neurčitý a určitý člen",
          p: [
            "Čeština členy nemá, španělština ano. A navíc mají <b>rod</b>: mužský, nebo ženský.",
            "<b>un / una</b> = nějaký. <b>el / la</b> = ten.",
          ],
          ex: [
            ["dog", "{un} perro", "nějaký pes"],
            ["dog", "{el} perro", "ten pes"],
          ],
        },
        {
          k: "rule",
          h: "Mužský a ženský rod",
          f: "{un} / {el} perro · {una} / {la} casa",
          fs: "-o bývá mužské · -a bývá ženské",
          ex: [
            ["boy", "{el} niño", "ten kluk"],
            ["girl", "{la} niña", "ta holka"],
            ["house", "{una} casa", "nějaký dům"],
          ],
          tip: "💡 Rod se nedá vždycky uhodnout: <b>la mujer</b>, <b>el hombre</b>. Uč se slova rovnou se členem.",
        },
        {
          k: "rule",
          h: "Členy v množném čísle",
          f: "el → {los} · la → {las}",
          fs: "ti psi · ty domy",
          ex: [
            ["dog*3", "{los} perros", "ti psi"],
            ["house*3", "{las} casas", "ty domy"],
          ],
        },
        {
          k: "sum",
          rows: [
            ["nějaký", "{un} perro · {una} casa"],
            ["ten", "{el} perro · {la} casa"],
            ["ti / ty", "{los} perros · {las} casas"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň správný člen",
        lead: "Podívej se na češtinu a klepni na správný člen.",
        opts: ["un", "una", "el", "la", "los", "las"],
        q: [
          { p: "dog", w: "{?} perro", cz: "(nějaký) pes", a: "un", why: "nějaký, mužský → un" },
          { p: "house", w: "{?} casa", cz: "ten dům", a: "la", why: "ten, ženský → la" },
          {
            p: "woman",
            w: "{?} mujer",
            cz: "(nějaká) žena",
            a: "una",
            why: "nějaká, ženský → una",
          },
          { p: "dog*3", w: "{?} perros", cz: "ti psi", a: "los", why: "víc, mužský → los" },
          { p: "house*3", w: "{?} casas", cz: "ty domy", a: "las", why: "víc, ženský → las" },
        ],
      },
    },
  },

  poss: {
    ch: 5,
    at: "5_2",
    t: "Přivlastňovací zájmena",
    en: {
      steps: [
        {
          k: "why",
          h: "Přivlastňování",
          p: [
            "Česky: můj, moje, moji… Anglicky je to jednodušší – slovo se <b>nemění</b> podle toho, co patří komu.",
          ],
          ex: [
            ["mother", "{my} mother", "moje máma"],
            ["father", "{my} father", "můj táta"],
          ],
        },
        {
          k: "rule",
          h: "Zájmeno pro každou osobu",
          f: "{my} · {your} · {his} · {her} · {our}",
          fs: "můj · tvůj · jeho · její · náš",
          ex: [
            ["sister", "{my} sister", "moje sestra"],
            ["dog", "{your} dog", "tvůj pes"],
            ["brother", "{his} brother", "jeho bratr"],
            ["house", "{our} house", "náš dům"],
          ],
        },
        {
          k: "warn",
          h: "Rozdíl his × her",
          p: [
            "Rozhoduje, <b>komu</b> věc patří – ne co to je. Holčičí pes = <b>her</b> dog. Klukova sestra = <b>his</b> sister.",
          ],
          ex: [
            ["girl", "{her} dog", "její pes (holky)"],
            ["boy", "{his} sister", "jeho sestra (kluka)"],
          ],
        },
        {
          k: "sum",
          rows: [
            ["I → můj", "{my}"],
            ["you → tvůj", "{your}"],
            ["he → jeho", "{his}"],
            ["she → její", "{her}"],
            ["we → náš", "{our}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň přivlastňovací zájmeno",
        lead: "Podívej se na češtinu a klepni na správné slovo.",
        opts: ["my", "your", "his", "her", "our"],
        q: [
          { p: "mother", w: "{?} mother", cz: "moje máma", a: "my", why: "můj → my" },
          { p: "dog", w: "{?} dog", cz: "jeho pes", a: "his", why: "jeho → his" },
          { p: "sister", w: "{?} sister", cz: "její sestra", a: "her", why: "její → her" },
          { p: "house", w: "{?} house", cz: "náš dům", a: "our", why: "náš → our" },
          { p: "father", w: "{?} father", cz: "tvůj táta", a: "your", why: "tvůj → your" },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Přivlastňování",
          p: [
            "Ve španělštině je to podobné jako v češtině: slovo se mění, když je věcí víc: <b>mi perro → mis perros</b>.",
          ],
          ex: [
            ["mother", "{mi} madre", "moje máma"],
            ["dog*3", "{mis} perros", "moji psi"],
          ],
        },
        {
          k: "rule",
          h: "Postavení před podstatným jménem",
          f: "{mi} · {tu} · {su} · {nuestro}",
          fs: "můj · tvůj · jeho / její · náš",
          ex: [
            ["sister", "{mi} hermana", "moje sestra"],
            ["dog", "{tu} perro", "tvůj pes"],
            ["brother", "{su} hermano", "jeho / její bratr"],
            ["house", "{nuestra} casa", "náš dům"],
          ],
        },
        {
          k: "warn",
          h: "Su: jeho i její",
          p: [
            "<b>su</b> znamená jeho i její – kdo to je, poznáš z věty.",
            "<b>nuestro</b> se mění podle rodu: <b>nuestro</b> perro, <b>nuestra</b> casa.",
          ],
          ex: [
            ["girl", "{su} perro", "její pes"],
            ["boy", "{su} perro", "jeho pes"],
          ],
        },
        {
          k: "sum",
          rows: [
            ["můj / moji", "{mi} / {mis}"],
            ["tvůj / tvoji", "{tu} / {tus}"],
            ["jeho, její", "{su} / {sus}"],
            ["náš", "{nuestro} / {nuestra}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň přivlastňovací zájmeno",
        lead: "Podívej se na češtinu a klepni na správné slovo.",
        opts: ["mi", "mis", "tu", "su", "nuestra"],
        q: [
          { p: "mother", w: "{?} madre", cz: "moje máma", a: "mi", why: "můj → mi" },
          { p: "dog", w: "{?} perro", cz: "tvůj pes", a: "tu", why: "tvůj → tu" },
          { p: "sister", w: "{?} hermana", cz: "její sestra", a: "su", why: "její → su" },
          {
            p: "house",
            w: "{?} casa",
            cz: "náš dům",
            a: "nuestra",
            why: "casa je ženská → nuestra",
          },
          { p: "dog*3", w: "{?} perros", cz: "moji psi", a: "mis", why: "víc věcí → mis" },
        ],
      },
    },
  },

  have: {
    ch: 5,
    at: "5_3",
    t: "Sloveso mít",
    en: {
      steps: [
        {
          k: "why",
          h: "Časování slovesa mít",
          p: ["„Mít“ má v angličtině jen dva tvary: <b>have</b> a <b>has</b>."],
          ex: [["brother", "I {have} a brother.", "Mám bratra."]],
        },
        {
          k: "rule",
          h: "Tvar has ve 3. osobě",
          f: "I / you / we / they {have} · he / she / it {has}",
          fs: "mám, máš, máme, mají · má",
          ex: [
            ["dog", "She {has} a dog.", "Ona má psa."],
            ["house", "My father {has} a house.", "Můj táta má dům."],
            ["sister", "I {have} a sister.", "Mám sestru."],
          ],
          tip: "💡 V Anglii uslyšíš i <b>I have got</b> / <b>she has got</b>. Znamená to totéž.",
        },
        {
          k: "warn",
          h: "Otázka s pomocným do",
          p: ["Ptáš se pomocí <b>Do</b> na začátku: <b>Do you have a dog?</b> = Máš psa?"],
          ex: [["dog", "{Do} you have a dog?", "Máš psa?"]],
        },
        {
          k: "sum",
          rows: [
            ["I, you, we, they", "{have}"],
            ["he, she, it", "{has}"],
            ["otázka", "{Do} you have…?"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň správný tvar",
        lead: "Podívej se, kdo to má, a klepni na správný tvar.",
        opts: ["have", "has", "Do"],
        q: [
          { p: "brother", w: "I {?} a brother.", cz: "Mám bratra.", a: "have", why: "I → have" },
          { p: "dog", w: "She {?} a dog.", cz: "Ona má psa.", a: "has", why: "she → has" },
          {
            p: "house",
            w: "My father {?} a house.",
            cz: "Můj táta má dům.",
            a: "has",
            why: "on → has",
          },
          {
            p: "sister",
            w: "{?} you have a sister?",
            cz: "Máš sestru?",
            a: "Do",
            why: "otázka → Do",
          },
          { p: "cat", w: "We {?} a cat.", cz: "Máme kočku.", a: "have", why: "we → have" },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Časování slovesa mít",
          p: ["„Mít“ je ve španělštině <b>tener</b>. Mění se jako v češtině – podle toho, kdo má."],
          ex: [["brother", "{Tengo} un hermano.", "Mám bratra."]],
        },
        {
          k: "rule",
          h: "Časování slovesa tener",
          f: "{tengo} · {tienes} · {tiene} · {tenemos}",
          fs: "mám · máš · má · máme",
          ex: [
            ["dog", "Ella {tiene} un perro.", "Ona má psa."],
            ["house", "Mi padre {tiene} una casa.", "Můj táta má dům."],
            ["sister", "{Tengo} una hermana.", "Mám sestru."],
          ],
        },
        {
          k: "warn",
          h: "Otázka beze změny slovosledu",
          p: ["Stačí otazníky: <b>¿Tienes un perro?</b> = Máš psa? Žádné pomocné slovo."],
          ex: [["dog", "¿{Tienes} un perro?", "Máš psa?"]],
        },
        {
          k: "sum",
          rows: [
            ["mám", "{tengo}"],
            ["máš", "{tienes}"],
            ["má", "{tiene}"],
            ["máme", "{tenemos}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň správný tvar",
        lead: "Podívej se na češtinu a klepni na správný tvar.",
        opts: ["tengo", "tienes", "tiene", "tenemos"],
        q: [
          { p: "brother", w: "{?} un hermano.", cz: "Mám bratra.", a: "tengo", why: "mám → tengo" },
          { p: "dog", w: "Ella {?} un perro.", cz: "Ona má psa.", a: "tiene", why: "má → tiene" },
          {
            p: "sister",
            w: "¿{?} una hermana?",
            cz: "Máš sestru?",
            a: "tienes",
            why: "máš → tienes",
          },
          { p: "cat", w: "{?} un gato.", cz: "Máme kočku.", a: "tenemos", why: "máme → tenemos" },
          {
            p: "house",
            w: "Mi padre {?} una casa.",
            cz: "Můj táta má dům.",
            a: "tiene",
            why: "má → tiene",
          },
        ],
      },
    },
  },

  prep: {
    ch: 6,
    at: "6_1",
    t: "Předložky místa",
    en: {
      steps: [
        {
          k: "why",
          h: "Vyjádření polohy",
          p: [
            "Malá slova jako <b>v, na, pod</b> říkají, kde co je. V angličtině stojí <b>před</b> místem stejně jako v češtině.",
          ],
          ex: [["dog", "The dog is {in} the house.", "Pes je v domě."]],
        },
        {
          k: "rule",
          h: "Základní předložky",
          f: "{in} · {on} · {under}",
          fs: "v · na · pod",
          ex: [
            ["house", "{in} the house", "v domě"],
            ["table", "{on} the table", "na stole"],
            ["bed", "{under} the bed", "pod postelí"],
          ],
        },
        {
          k: "rule",
          h: "Další předložky",
          f: "{next to} · {behind} · {in front of}",
          fs: "vedle · za · před",
          ex: [
            ["girl", "{next to} the man", "vedle muže"],
            ["dog", "{behind} the house", "za domem"],
          ],
          tip: "💡 Česky se mění konec slova (dům → v dom<b>ě</b>, za dom<b>em</b>). Anglicky ne: pořád <b>the house</b>.",
        },
        {
          k: "sum",
          rows: [
            ["v", "{in}"],
            ["na", "{on}"],
            ["pod", "{under}"],
            ["vedle", "{next to}"],
            ["za", "{behind}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň předložku",
        lead: "Podívej se na češtinu a klepni na správné slovo.",
        opts: ["in", "on", "under", "next to", "behind"],
        q: [
          {
            p: "dog",
            w: "The dog is {?} the house.",
            cz: "Pes je v domě.",
            a: "in",
            why: "v → in",
          },
          {
            p: "cat",
            w: "The cat is {?} the bed.",
            cz: "Kočka je pod postelí.",
            a: "under",
            why: "pod → under",
          },
          {
            p: "girl",
            w: "The girl is {?} the man.",
            cz: "Holka je vedle muže.",
            a: "next to",
            why: "vedle → next to",
          },
          {
            p: "book",
            w: "The book is {?} the table.",
            cz: "Kniha je na stole.",
            a: "on",
            why: "na → on",
          },
          {
            p: "dog",
            w: "The dog is {?} the house.",
            cz: "Pes je za domem.",
            a: "behind",
            why: "za → behind",
          },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Vyjádření polohy",
          p: [
            "Malá slova jako <b>v, na, pod</b> říkají, kde co je. A místo se říká se slovesem <b>estar</b>: <b>está en…</b>",
          ],
          ex: [["dog", "El perro está {en} la casa.", "Pes je v domě."]],
        },
        {
          k: "rule",
          h: "Základní předložky",
          f: "{en} · {sobre} · {debajo de}",
          fs: "v (i na) · na · pod",
          ex: [
            ["house", "{en} la casa", "v domě"],
            ["table", "{sobre} la mesa", "na stole"],
            ["bed", "{debajo de} la cama", "pod postelí"],
          ],
        },
        {
          k: "rule",
          h: "Další předložky",
          f: "{al lado de} · {detrás de}",
          fs: "vedle · za",
          ex: [
            ["girl", "{al lado del} hombre", "vedle muže"],
            ["dog", "{detrás de} la casa", "za domem"],
          ],
          tip: "💡 <b>de + el</b> se slije do <b>del</b>: al lado <b>del</b> hombre.",
        },
        {
          k: "sum",
          rows: [
            ["v (i na)", "{en}"],
            ["na", "{sobre}"],
            ["pod", "{debajo de}"],
            ["vedle", "{al lado de}"],
            ["za", "{detrás de}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň předložku",
        lead: "Podívej se na češtinu a klepni na správné slovo.",
        opts: ["en", "sobre", "debajo de", "al lado de", "detrás de"],
        q: [
          {
            p: "dog",
            w: "El perro está {?} la casa.",
            cz: "Pes je v domě.",
            a: "en",
            why: "v → en",
          },
          {
            p: "cat",
            w: "El gato está {?} la cama.",
            cz: "Kočka je pod postelí.",
            a: "debajo de",
            why: "pod → debajo de",
          },
          {
            p: "girl",
            w: "La niña está {?} la casa.",
            cz: "Holka je vedle domu.",
            a: "al lado de",
            why: "vedle → al lado de",
          },
          {
            p: "book",
            w: "El libro está {?} la mesa.",
            cz: "Kniha je na stole.",
            a: "sobre",
            why: "na → sobre",
          },
          {
            p: "dog",
            w: "El perro está {?} la casa.",
            cz: "Pes je za domem.",
            a: "detrás de",
            why: "za → detrás de",
          },
        ],
      },
    },
  },

  there: {
    ch: 6,
    at: "6_3",
    t: "There is, there are",
    en: {
      steps: [
        {
          k: "why",
          h: "Vyjádření existence",
          p: [
            "Česky řekneš „V domě je pes“. Anglicky začneš <b>There is</b> – doslova „tam je“.",
            "Takhle říkáš, že něco <b>někde je</b> (nebo není).",
          ],
          ex: [["dog", "{There is} a dog in the house.", "V domě je pes."]],
        },
        {
          k: "rule",
          h: "Jednotné a množné číslo",
          f: "{There is} a dog · {There are} two dogs",
          fs: "jedna věc → is · víc věcí → are",
          ex: [
            ["girl*3", "{There are} two girls in the school.", "Ve škole jsou dvě holky."],
            ["cat", "{There is} a cat.", "Je tu kočka."],
          ],
        },
        {
          k: "warn",
          h: "Otázka Is there…?",
          p: [
            "Jako u <b>be</b> se slova prohodí: <b>Is there a dog?</b> = Je tam pes? Odpověď: <b>Yes, there is.</b>",
          ],
          ex: [["dog", "{Is there} a dog?", "Je tam pes?"]],
        },
        {
          k: "sum",
          rows: [
            ["je tam (jedno)", "{There is} a dog."],
            ["jsou tam (víc)", "{There are} dogs."],
            ["otázka", "{Is there} a dog?"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň is, nebo are",
        lead: "Je to jedna věc, nebo víc? Klepni na správné slovo.",
        opts: ["is", "are"],
        q: [
          {
            p: "dog",
            w: "There {?} a dog in the house.",
            cz: "V domě je pes.",
            a: "is",
            why: "jeden pes → is",
          },
          {
            p: "girl*3",
            w: "There {?} two girls.",
            cz: "Jsou tam dvě holky.",
            a: "are",
            why: "víc → are",
          },
          { p: "cat", w: "There {?} a cat.", cz: "Je tu kočka.", a: "is", why: "jedna → is" },
          {
            p: "dog*3",
            w: "There {?} three dogs.",
            cz: "Jsou tam tři psi.",
            a: "are",
            why: "víc → are",
          },
          { p: "house", w: "There {?} a house.", cz: "Je tam dům.", a: "is", why: "jeden → is" },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Vyjádření existence",
          p: [
            "Pro „je tam / jsou tam“ má španělština jedno kouzelné slovo: <b>hay</b>. Nemění se!",
          ],
          ex: [["dog", "{Hay} un perro en la casa.", "V domě je pes."]],
        },
        {
          k: "rule",
          h: "Hay pro jednotné i množné číslo",
          f: "{hay} un perro · {hay} dos perros",
          fs: "je tam · jsou tam",
          ex: [
            ["girl*3", "{Hay} dos niñas en la escuela.", "Ve škole jsou dvě holky."],
            ["dog", "¿{Hay} un perro?", "Je tam pes?"],
          ],
        },
        {
          k: "warn",
          h: "Rozdíl hay × está",
          p: [
            "<b>Hay un perro</b> = je tam (nějaký) pes – poprvé o něm mluvíš.",
            "<b>El perro está en la casa</b> = (ten) pes je v domě – víš, o kterém mluvíš.",
          ],
          ex: [
            ["dog", "{Hay} un perro.", "Je tam pes."],
            ["dog", "El perro {está} aquí.", "Ten pes je tady."],
          ],
        },
        {
          k: "sum",
          rows: [
            ["je tam / jsou tam", "{hay}"],
            ["nějaký: un, una", "{hay} un perro"],
            ["ten: el, la", "el perro {está}…"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň hay, nebo está",
        lead: "Klepni na slovo, které patří do mezery.",
        opts: ["hay", "está"],
        q: [
          {
            p: "dog",
            w: "{?} un perro en la casa.",
            cz: "V domě je pes.",
            a: "hay",
            why: "nějaký pes → hay",
            say: "Hay un perro en la casa.",
          },
          {
            p: "dog",
            w: "El perro {?} en la casa.",
            cz: "Ten pes je v domě.",
            a: "está",
            why: "ten pes → está",
          },
          {
            p: "girl*3",
            w: "{?} dos niñas.",
            cz: "Jsou tam dvě holky.",
            a: "hay",
            why: "jsou tam → hay",
            say: "Hay dos niñas.",
          },
          {
            p: "girl",
            w: "La niña {?} aquí.",
            cz: "Ta holka je tady.",
            a: "está",
            why: "ta holka → está",
          },
          {
            p: "cat",
            w: "¿{?} un gato?",
            cz: "Je tam kočka?",
            a: "hay",
            why: "je tam? → hay",
            say: "¿Hay un gato?",
          },
        ],
      },
    },
  },

  adj: {
    ch: 7,
    at: "7_3",
    t: "Přídavná jména",
    en: {
      steps: [
        {
          k: "why",
          h: "Popis věcí",
          p: [
            "Slova jako <b>big</b> (velký), <b>small</b> (malý) popisují věci. V angličtině se <b>nikdy nemění</b>.",
          ],
          ex: [
            ["dog", "a {small} dog", "malý pes"],
            ["house", "a {small} house", "malý dům"],
          ],
        },
        {
          k: "rule",
          h: "Postavení přídavného jména",
          f: "a {big} house · The house is {big}.",
          fs: "velký dům · Ten dům je velký.",
          ex: [
            ["giraffe", "The giraffe is {tall}.", "Žirafa je vysoká."],
            ["house", "It is a {big} house.", "Je to velký dům."],
          ],
        },
        {
          k: "warn",
          h: "Přídavné jméno bez koncovky -s",
          p: [
            "Česky: malý pes, malá kočka, malí psi. Anglicky pořád <b>small</b>: <b>small dogs</b> – „smalls“ neexistuje.",
          ],
          ex: [["dog*3", "{small} dogs", "malí psi"]],
        },
        {
          k: "sum",
          rows: [
            ["před věc", "a {big} dog"],
            ["za is", "The dog is {big}."],
            ["víc věcí", "{big} dogs (beze změny)"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Správný slovosled",
        lead: "Klepni na správné pořadí slov.",
        opts: [],
        q: [
          {
            p: "dog",
            w: "a {?}",
            cz: "malý pes",
            a: "small dog",
            opts: ["dog small", "small dog"],
            why: "popis před věc",
          },
          {
            p: "house",
            w: "It is a {?}.",
            cz: "Je to velký dům.",
            a: "big house",
            opts: ["big house", "house big"],
            why: "popis před věc",
          },
          {
            p: "dog*3",
            w: "{?}",
            cz: "malí psi",
            a: "small dogs",
            opts: ["smalls dogs", "small dogs"],
            why: "popis se nemění",
          },
          {
            p: "giraffe",
            w: "The giraffe {?}.",
            cz: "Žirafa je vysoká.",
            a: "is tall",
            opts: ["is tall", "tall"],
            why: "za is",
          },
          {
            p: "house",
            w: "The house {?}.",
            cz: "Ten dům je starý.",
            a: "is old",
            opts: ["old is", "is old"],
            why: "za is",
          },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Popis věcí",
          p: [
            "Slova jako <b>grande</b> (velký), <b>pequeño</b> (malý) se mění jako v češtině: podle rodu a počtu.",
          ],
          ex: [
            ["dog", "un perro {pequeño}", "malý pes"],
            ["house", "una casa {pequeña}", "malý dům"],
          ],
        },
        {
          k: "rule",
          h: "Přídavné jméno za podstatným jménem",
          f: "una casa {grande}",
          fs: "doslova „dům velký“",
          ex: [
            ["house", "Es una casa {grande}.", "Je to velký dům."],
            ["dog", "El perro es {pequeño}.", "Pes je malý."],
          ],
          tip: "💡 Jen pár slov chodí i dopředu: <b>un buen amigo</b> = dobrý kamarád.",
        },
        {
          k: "rule",
          h: "Shoda v rodě a čísle",
          f: "pequeñ{o} · pequeñ{a} · pequeñ{os} · pequeñ{as}",
          fs: "mužský · ženský · víc mužských · víc ženských",
          ex: [
            ["dog*3", "perros pequeñ{os}", "malí psi"],
            ["house*3", "casas pequeñ{as}", "malé domy"],
          ],
          tip: "💡 Slova na <b>-e</b> (grande) mají pro oba rody stejný tvar: el perro grande, la casa grande.",
        },
        {
          k: "sum",
          rows: [
            ["pořadí", "casa {grande}"],
            ["mužský", "pequeñ{o}"],
            ["ženský", "pequeñ{a}"],
            ["víc", "pequeñ{os} / pequeñ{as}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň koncovku",
        lead: "Podívej se, jaké je slovo, a klepni na správný konec.",
        opts: ["o", "a", "os", "as"],
        q: [
          {
            p: "dog",
            w: "un perro pequeñ{?}",
            cz: "malý pes",
            a: "o",
            why: "perro je mužský → -o",
            say: "un perro pequeño",
          },
          {
            p: "house",
            w: "una casa pequeñ{?}",
            cz: "malý dům",
            a: "a",
            why: "casa je ženská → -a",
            say: "una casa pequeña",
          },
          {
            p: "dog*3",
            w: "perros pequeñ{?}",
            cz: "malí psi",
            a: "os",
            why: "víc psů → -os",
            say: "perros pequeños",
          },
          {
            p: "house*3",
            w: "casas pequeñ{?}",
            cz: "malé domy",
            a: "as",
            why: "víc domů → -as",
            say: "casas pequeñas",
          },
          {
            p: "girl",
            w: "La niña es alt{?}.",
            cz: "Holka je vysoká.",
            a: "a",
            why: "niña → -a",
            say: "La niña es alta.",
          },
        ],
      },
    },
  },

  want: {
    ch: 8,
    at: "8_3",
    t: "Sloveso chtít",
    en: {
      steps: [
        {
          k: "why",
          h: "Vyjádření přání",
          p: [
            "Sloveso jako <b>want</b> (chtít) nebo <b>like</b> (mít rád) se u „I“ a „you“ nemění: <b>I want</b>, <b>you want</b>.",
            "Zápor a otázku ale anglicky dělá malé pomocné slovo <b>do</b>.",
          ],
          ex: [["dog", "I {want} a dog.", "Chci psa."]],
        },
        {
          k: "rule",
          h: "Zápor s don't",
          f: "I {don't} want",
          fs: "don't = do not · nechci",
          ex: [
            ["cup", "I {don't} want to drink.", "Nechci pít."],
            ["dog", "I {don't} like it.", "Nemám to rád."],
          ],
        },
        {
          k: "rule",
          h: "Otázka Do you…?",
          f: "{Do} you want a dog?",
          fs: "Do na začátek",
          ex: [
            ["dog", "{Do} you want a dog?", "Chceš psa?"],
            ["dog*3", "{Do} you like dogs?", "Máš rád psy?"],
          ],
        },
        {
          k: "warn",
          h: "Want to + sloveso",
          p: ["Když chceš něco <b>dělat</b>, přidej <b>to</b>: <b>I want to eat.</b> = Chci jíst."],
          ex: [["bread", "I want {to} eat.", "Chci jíst."]],
        },
        {
          k: "sum",
          rows: [
            ["chci", "I {want}"],
            ["nechci", "I {don't} want"],
            ["chceš?", "{Do} you want…?"],
            ["chci jíst", "I want {to} eat."],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň chybějící slovo",
        lead: "Podívej se na češtinu a klepni na správné slovo.",
        opts: ["Do", "don't", "to", "want"],
        q: [
          { p: "dog", w: "{?} you want a dog?", cz: "Chceš psa?", a: "Do", why: "otázka → Do" },
          {
            p: "cup",
            w: "I {?} want to drink.",
            cz: "Nechci pít.",
            a: "don't",
            why: "nechci → don't want",
          },
          { p: "bread", w: "I want {?} eat.", cz: "Chci jíst.", a: "to", why: "want to + sloveso" },
          { p: "house", w: "I {?} a house.", cz: "Chci dům.", a: "want", why: "chci → want" },
          { p: "dog*3", w: "{?} you like dogs?", cz: "Máš rád psy?", a: "Do", why: "otázka → Do" },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Vyjádření přání",
          p: [
            "„Chtít“ je <b>querer</b>: <b>quiero</b> = chci, <b>quieres</b> = chceš. Zápor jako vždycky: <b>no</b> před sloveso.",
          ],
          ex: [
            ["dog", "{Quiero} un perro.", "Chci psa."],
            ["cup", "{No quiero} beber.", "Nechci pít."],
          ],
        },
        {
          k: "rule",
          h: "Quiero + infinitiv",
          f: "{quiero} + comer",
          fs: "chci jíst – stejně jako česky",
          ex: [
            ["bread", "{Quiero} comer.", "Chci jíst."],
            ["dog", "¿{Quieres} un perro?", "Chceš psa?"],
          ],
        },
        {
          k: "warn",
          h: "Me gusta: líbí se mi",
          p: [
            "„Mám rád“ se řekne obráceně: <b>me gusta</b> = líbí se mi.",
            "Když se líbí víc věcí: <b>me gustan</b> los perros.",
          ],
          ex: [
            ["dog*3", "Me {gustan} los perros.", "Mám rád psy."],
            ["dog", "No me {gusta}.", "Nelíbí se mi to."],
          ],
        },
        {
          k: "sum",
          rows: [
            ["chci / chceš", "{quiero} / {quieres}"],
            ["nechci", "{no} quiero"],
            ["líbí se mi (jedno)", "me {gusta}"],
            ["líbí se mi (víc)", "me {gustan}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň chybějící slovo",
        lead: "Podívej se na češtinu a klepni na správné slovo.",
        opts: ["quiero", "quieres", "gusta", "gustan"],
        q: [
          { p: "dog", w: "{?} un perro.", cz: "Chci psa.", a: "quiero", why: "chci → quiero" },
          { p: "dog", w: "¿{?} un perro?", cz: "Chceš psa?", a: "quieres", why: "chceš → quieres" },
          {
            p: "dog*3",
            w: "Me {?} los perros.",
            cz: "Mám rád psy.",
            a: "gustan",
            why: "víc psů → gustan",
          },
          {
            p: "cup",
            w: "No {?} beber.",
            cz: "Nechci pít.",
            a: "quiero",
            why: "nechci → no quiero",
          },
          {
            p: "house",
            w: "No me {?}.",
            cz: "Nelíbí se mi to.",
            a: "gusta",
            why: "to (jedno) → gusta",
          },
        ],
      },
    },
  },

  time: {
    ch: 9,
    at: "9_4",
    t: "Určování času",
    en: {
      steps: [
        {
          k: "why",
          h: "Otázka na čas",
          p: ["Ptáš se <b>What time is it?</b> – doslova „Jaký čas to je?“."],
          ex: [["clock", "{What time} is it?", "Kolik je hodin?"]],
        },
        {
          k: "rule",
          h: "Celé hodiny: o'clock",
          f: "It is three {o'clock}.",
          fs: "Jsou tři hodiny.",
          ex: [
            ["clock", "It is one {o'clock}.", "Je jedna hodina."],
            ["clock", "It is two {o'clock}.", "Jsou dvě hodiny."],
          ],
          tip: "💡 Ráno je <b>in the morning</b>, večer <b>in the evening</b>, v noci <b>at night</b>.",
        },
        {
          k: "warn",
          h: "Věta vždy s It is",
          p: ["Česky „je jedna“, „jsou dvě“. Anglicky pořád <b>It is</b> – i pro víc hodin."],
          ex: [["clock", "{It is} five o'clock.", "Je pět hodin."]],
        },
        {
          k: "sum",
          rows: [
            ["otázka", "{What time} is it?"],
            ["odpověď", "{It is} two {o'clock}."],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň chybějící slovo",
        lead: "Klepni na správné slovo.",
        opts: ["time", "is", "o'clock"],
        q: [
          {
            p: "clock",
            w: "What {?} is it?",
            cz: "Kolik je hodin?",
            a: "time",
            why: "kolik hodin → what time",
          },
          {
            p: "clock",
            w: "It is two {?}.",
            cz: "Jsou dvě hodiny.",
            a: "o'clock",
            why: "celá hodina → o'clock",
          },
          {
            p: "clock",
            w: "It {?} three o'clock.",
            cz: "Jsou tři hodiny.",
            a: "is",
            why: "vždycky It is",
          },
          {
            p: "clock",
            w: "What time {?} it?",
            cz: "Kolik je hodin?",
            a: "is",
            why: "otázka → is it",
          },
          {
            p: "clock",
            w: "It is one {?}.",
            cz: "Je jedna hodina.",
            a: "o'clock",
            why: "celá hodina → o'clock",
          },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Otázka na čas",
          p: ["Ptáš se <b>¿Qué hora es?</b> – doslova „Jaká hodina je?“."],
          ex: [["clock", "¿Qué {hora} es?", "Kolik je hodin?"]],
        },
        {
          k: "rule",
          h: "Es la una, son las dos",
          f: "{Es la} una · {Son las} dos",
          fs: "Je jedna · Jsou dvě",
          ex: [
            ["clock", "{Es la} una.", "Je jedna hodina."],
            ["clock", "{Son las} tres.", "Jsou tři hodiny."],
          ],
          tip: "💡 Jako v češtině: jedna je <b>es</b>, víc hodin <b>son</b>.",
        },
        {
          k: "warn",
          h: "Části dne",
          p: [
            "Ráno je <b>por la mañana</b>, v noci <b>por la noche</b>. <b>Mañana</b> samo znamená zítra!",
          ],
          ex: [["clock", "Leo {por la mañana}.", "Ráno čtu."]],
        },
        {
          k: "sum",
          rows: [
            ["otázka", "¿Qué {hora} es?"],
            ["jedna", "{Es la} una."],
            ["víc", "{Son las} dos."],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň es, nebo son",
        lead: "Klepni na správné slovo.",
        opts: ["Es", "Son", "hora"],
        q: [
          { p: "clock", w: "¿Qué {?} es?", cz: "Kolik je hodin?", a: "hora", why: "hodina → hora" },
          { p: "clock", w: "{?} la una.", cz: "Je jedna hodina.", a: "Es", why: "jedna → es" },
          { p: "clock", w: "{?} las dos.", cz: "Jsou dvě hodiny.", a: "Son", why: "víc → son" },
          { p: "clock", w: "{?} las tres.", cz: "Jsou tři hodiny.", a: "Son", why: "víc → son" },
          { p: "clock", w: "{?} la una.", cz: "Je jedna hodina.", a: "Es", why: "jedna → es" },
        ],
      },
    },
  },

  pres3: {
    ch: 9,
    at: "9_3",
    t: "Přítomný čas prostý",
    en: {
      steps: [
        {
          k: "why",
          h: "Činnosti, které děláme pravidelně",
          p: [
            "Když mluvíš o tom, co děláš <b>pravidelně</b>, použiješ základní tvar: <b>I work</b>, <b>I sleep</b>.",
            "Jen u <b>he, she, it</b> přidáš na konec <b>-s</b>.",
          ],
          ex: [
            ["man", "I {work} every day.", "Každý den pracuji."],
            ["woman", "She {lives} here.", "Ona tady bydlí."],
          ],
        },
        {
          k: "rule",
          h: "Koncovka -s ve 3. osobě",
          f: "I work · he work{s}",
          fs: "jediná změna v celém čase",
          ex: [
            ["father", "My father work{s} in a shop.", "Můj táta pracuje v obchodě."],
            ["cat", "It sleep{s} at night.", "Spí v noci."],
          ],
          tip: "💡 Po <b>s, x, ch, sh, o</b> je <b>-es</b> jako u množného čísla: he go<b>es</b>.",
        },
        {
          k: "warn",
          h: "Otázka s do, does",
          p: ["Ptáš se pomocí <b>Do</b>, u he / she / it <b>Does</b>. A pak už sloveso bez -s!"],
          ex: [
            ["man", "{Do} you work every day?", "Pracuješ každý den?"],
            ["man", "{Does} he live here?", "Bydlí tady?"],
          ],
        },
        {
          k: "sum",
          rows: [
            ["I, you, we, they", "work"],
            ["he, she, it", "work{s}"],
            ["otázka", "{Do} you…? · {Does} he…?"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Tvar s -s, nebo bez",
        lead: "Podívej se, kdo to dělá, a klepni na správný tvar.",
        opts: [],
        q: [
          {
            p: "woman",
            w: "She {?} here.",
            cz: "Ona tady bydlí.",
            a: "lives",
            opts: ["live", "lives"],
            why: "she → -s",
          },
          {
            p: "man",
            w: "I {?} every day.",
            cz: "Každý den pracuji.",
            a: "work",
            opts: ["work", "works"],
            why: "I → bez -s",
          },
          {
            p: "father",
            w: "My father {?} in a shop.",
            cz: "Táta pracuje v obchodě.",
            a: "works",
            opts: ["work", "works"],
            why: "on → -s",
          },
          {
            p: "man",
            w: "{?} he live here?",
            cz: "Bydlí tady?",
            a: "Does",
            opts: ["Do", "Does"],
            why: "he → Does",
          },
          {
            p: "book",
            w: "I {?} in the morning.",
            cz: "Ráno čtu.",
            a: "read",
            opts: ["read", "reads"],
            why: "I → bez -s",
          },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Činnosti, které děláme pravidelně",
          p: [
            "Španělská slovesa se mění jako česká – podle toho, kdo to dělá.",
            "Slovník je ukazuje v základním tvaru: <b>trabajar</b> = pracovat.",
          ],
          ex: [["man", "{Trabajo} todos los días.", "Pracuji každý den."]],
        },
        {
          k: "rule",
          h: "Slovesa na -ar",
          f: "trabaj{o} · trabaj{as} · trabaj{a}",
          fs: "pracuji · pracuješ · pracuje",
          ex: [
            ["father", "Mi padre trabaj{a} en una tienda.", "Táta pracuje v obchodě."],
            ["man", "¿Cuándo trabaj{as}?", "Kdy pracuješ?"],
          ],
        },
        {
          k: "rule",
          h: "Slovesa na -er a -ir",
          f: "viv{o} · viv{es} · viv{e}",
          fs: "bydlím · bydlíš · bydlí",
          ex: [
            ["woman", "Ella viv{e} aquí.", "Ona tady bydlí."],
            ["book", "Le{o} por la mañana.", "Ráno čtu."],
          ],
          tip: "💡 Pár sloves je nepravidelných: <b>voy</b> (jdu), <b>duermo</b> (spím). Ty se naučíš zpaměti.",
        },
        {
          k: "sum",
          rows: [
            ["já", "trabaj{o} · viv{o}"],
            ["ty", "trabaj{as} · viv{es}"],
            ["on, ona", "trabaj{a} · viv{e}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň koncovku",
        lead: "Podívej se, kdo to dělá, a klepni na správný konec.",
        opts: [],
        q: [
          {
            p: "man",
            w: "Trabaj{?} todos los días.",
            cz: "Pracuji každý den.",
            a: "o",
            opts: ["o", "as", "a"],
            why: "já → -o",
            say: "Trabajo todos los días.",
          },
          {
            p: "woman",
            w: "Ella viv{?} aquí.",
            cz: "Ona tady bydlí.",
            a: "e",
            opts: ["o", "es", "e"],
            why: "ona → -e",
            say: "Ella vive aquí.",
          },
          {
            p: "man",
            w: "¿Cuándo trabaj{?}?",
            cz: "Kdy pracuješ?",
            a: "as",
            opts: ["o", "as", "a"],
            why: "ty → -as",
            say: "¿Cuándo trabajas?",
          },
          {
            p: "father",
            w: "Mi padre trabaj{?}.",
            cz: "Táta pracuje.",
            a: "a",
            opts: ["o", "as", "a"],
            why: "on → -a",
            say: "Mi padre trabaja.",
          },
          {
            p: "man",
            w: "¿Dónde viv{?}?",
            cz: "Kde bydlíš?",
            a: "es",
            opts: ["o", "es", "e"],
            why: "ty → -es",
            say: "¿Dónde vives?",
          },
        ],
      },
    },
  },

  can: {
    ch: 11,
    at: "11_3",
    t: "Umět a moci",
    en: {
      steps: [
        {
          k: "why",
          h: "Vyjádření schopnosti",
          p: [
            "<b>can</b> znamená „umím“ i „můžu“. Je to nejjednodušší sloveso v angličtině – <b>nikdy se nemění</b>.",
          ],
          ex: [["fish", "I {can} swim.", "Umím plavat."]],
        },
        {
          k: "rule",
          h: "Can + infinitiv",
          f: "I / he / she {can} swim",
          fs: "bez -s, bez to",
          ex: [
            ["man", "He {can} cook.", "Umí vařit."],
            ["girl", "She {can} sing.", "Umí zpívat."],
          ],
        },
        {
          k: "rule",
          h: "Zápor a otázka",
          f: "I {can't} · {Can} you…?",
          fs: "can't = cannot · can skočí dopředu",
          ex: [
            ["girl", "I {can't} sing.", "Neumím zpívat."],
            ["man", "{Can} you help me?", "Můžeš mi pomoct?"],
          ],
        },
        {
          k: "warn",
          h: "Can bez -s a bez to",
          p: ["<b>He can swim.</b> – ne „he cans“, ne „can to swim“."],
          ex: [["man", "He {can} swim.", "Umí plavat."]],
        },
        {
          k: "sum",
          rows: [
            ["umím / můžu", "I {can} swim."],
            ["neumím", "I {can't} swim."],
            ["umíš?", "{Can} you swim?"],
            ["on umí", "he {can} (bez -s)"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň chybějící slovo",
        lead: "Klepni na správné slovo.",
        opts: ["can", "can't", "Can"],
        q: [
          { p: "fish", w: "I {?} swim.", cz: "Umím plavat.", a: "can", why: "umím → can" },
          { p: "girl", w: "I {?} sing.", cz: "Neumím zpívat.", a: "can't", why: "neumím → can't" },
          {
            p: "man",
            w: "{?} you help me?",
            cz: "Můžeš mi pomoct?",
            a: "Can",
            why: "otázka → Can dopředu",
          },
          { p: "man", w: "He {?} cook.", cz: "Umí vařit.", a: "can", why: "on → pořád can" },
          {
            p: "book",
            w: "{?} you read?",
            cz: "Umíš číst?",
            a: "Can",
            why: "otázka → Can dopředu",
          },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Umět, nebo moci",
          p: [
            "Čeština rozlišuje „umím“ a „můžu“. Španělština taky: <b>sé</b> = umím, <b>puedo</b> = můžu.",
          ],
          ex: [
            ["fish", "{Sé} nadar.", "Umím plavat."],
            ["man", "¿{Puedes} ayudarme?", "Můžeš mi pomoct?"],
          ],
        },
        {
          k: "rule",
          h: "Saber: umět",
          f: "{sé} · {sabes} · {sabe} + nadar",
          fs: "umím · umíš · umí + plavat",
          ex: [
            ["man", "Él {sabe} cocinar.", "Umí vařit."],
            ["girl", "No {sé} cantar.", "Neumím zpívat."],
          ],
        },
        {
          k: "rule",
          h: "Poder: moci",
          f: "{puedo} · {puedes} · {puede}",
          fs: "můžu · můžeš · může",
          ex: [
            ["man", "Sí, {puedo}.", "Ano, můžu."],
            ["man", "No, no {puedo}.", "Ne, nemůžu."],
          ],
        },
        {
          k: "sum",
          rows: [
            ["umím (naučil jsem se)", "{sé} nadar"],
            ["můžu (mám možnost)", "{puedo} ayudar"],
            ["neumím", "{no sé}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Saber, nebo poder",
        lead: "Klepni na správné slovo.",
        opts: ["sé", "sabe", "puedo", "puedes"],
        q: [
          { p: "fish", w: "{?} nadar.", cz: "Umím plavat.", a: "sé", why: "umím → sé" },
          {
            p: "man",
            w: "¿{?} ayudarme?",
            cz: "Můžeš mi pomoct?",
            a: "puedes",
            why: "můžeš → puedes",
          },
          { p: "man", w: "Él {?} cocinar.", cz: "Umí vařit.", a: "sabe", why: "umí → sabe" },
          { p: "man", w: "Sí, {?}.", cz: "Ano, můžu.", a: "puedo", why: "můžu → puedo" },
          { p: "girl", w: "No {?} cantar.", cz: "Neumím zpívat.", a: "sé", why: "neumím → no sé" },
        ],
      },
    },
  },

  this: {
    ch: 11,
    at: null,
    t: "Ukazovací zájmena",
    en: {
      steps: [
        {
          k: "why",
          h: "Blízko a daleko",
          p: ["Když na něco ukazuješ, rozhoduje, jestli je to <b>blízko</b>, nebo <b>daleko</b>."],
          ex: [
            ["dog", "{this} dog", "tenhle pes (u mě)"],
            ["dog", "{that} dog", "tamten pes (dál)"],
          ],
        },
        {
          k: "rule",
          h: "Jednotné a množné číslo",
          f: "{this} → {these} · {that} → {those}",
          fs: "tenhle → tihle · tamten → tamti",
          ex: [
            ["dog*3", "{these} dogs", "tihle psi"],
            ["house*3", "{those} houses", "tamty domy"],
          ],
        },
        {
          k: "warn",
          h: "Spojení This is…",
          p: ["Když někoho představuješ: <b>This is my sister.</b> = To je moje sestra."],
          ex: [["sister", "{This} is my sister.", "To je moje sestra."]],
        },
        {
          k: "sum",
          rows: [
            ["blízko, jedno", "{this}"],
            ["blízko, víc", "{these}"],
            ["daleko, jedno", "{that}"],
            ["daleko, víc", "{those}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň ukazovací zájmeno",
        lead: "Podívej se na češtinu a klepni na správné slovo.",
        opts: ["this", "these", "that", "those"],
        q: [
          { p: "dog", w: "{?} dog", cz: "tenhle pes", a: "this", why: "blízko, jeden → this" },
          { p: "dog*3", w: "{?} dogs", cz: "tihle psi", a: "these", why: "blízko, víc → these" },
          { p: "house", w: "{?} house", cz: "tamten dům", a: "that", why: "daleko, jeden → that" },
          {
            p: "house*3",
            w: "{?} houses",
            cz: "tamty domy",
            a: "those",
            why: "daleko, víc → those",
          },
          { p: "cat", w: "{?} cat", cz: "tahle kočka", a: "this", why: "blízko, jedna → this" },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Blízko a daleko",
          p: [
            "Když na něco ukazuješ, rozhoduje, jestli je to <b>blízko</b>, nebo <b>dál</b>. A taky rod a počet.",
          ],
          ex: [
            ["dog", "{este} perro", "tenhle pes"],
            ["dog", "{ese} perro", "tamten pes"],
          ],
        },
        {
          k: "rule",
          h: "Shoda v rodě a čísle",
          f: "{este} · {esta} · {estos} · {estas}",
          fs: "tenhle · tahle · tihle · tyhle",
          ex: [
            ["house", "{esta} casa", "tenhle dům"],
            ["dog*3", "{estos} perros", "tihle psi"],
          ],
        },
        {
          k: "warn",
          h: "Rozdíl este × esto",
          p: [
            "<b>esto</b> (bez slova za ním) = tohle, když nevíš, jak se věc jmenuje: <b>¿Qué es esto?</b>",
          ],
          ex: [["house", "¿Qué es {esto}?", "Co je tohle?"]],
        },
        {
          k: "sum",
          rows: [
            ["tenhle / tahle", "{este} / {esta}"],
            ["tihle / tyhle", "{estos} / {estas}"],
            ["tamten / tamta", "{ese} / {esa}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň ukazovací zájmeno",
        lead: "Podívej se na češtinu a klepni na správné slovo.",
        opts: ["este", "esta", "estos", "ese"],
        q: [
          { p: "dog", w: "{?} perro", cz: "tenhle pes", a: "este", why: "mužský, blízko → este" },
          { p: "house", w: "{?} casa", cz: "tenhle dům", a: "esta", why: "casa je ženská → esta" },
          { p: "dog*3", w: "{?} perros", cz: "tihle psi", a: "estos", why: "víc → estos" },
          { p: "dog", w: "{?} perro", cz: "tamten pes", a: "ese", why: "dál → ese" },
          { p: "cat", w: "{?} gato", cz: "tahle kočka", a: "este", why: "gato je mužský → este" },
        ],
      },
    },
  },

  prog: {
    ch: 11,
    at: null,
    t: "Přítomný čas průběhový",
    en: {
      steps: [
        {
          k: "why",
          h: "Pravidelně, nebo právě teď",
          p: [
            "<b>I read.</b> = čtu (obvykle, rád). <b>I am reading.</b> = právě teď čtu.",
            "Čeština to rozlišuje slovy jako „teď“. Angličtina tvarem slovesa.",
          ],
          ex: [
            ["book", "I read every day.", "Čtu každý den."],
            ["book", "I {am} read{ing} now.", "Teď čtu."],
          ],
        },
        {
          k: "rule",
          h: "am / is / are + -ing",
          f: "I {am} cook{ing}",
          fs: "být + sloveso s -ing",
          ex: [
            ["girl", "She {is} sing{ing}.", "Zpívá (právě teď)."],
            ["boy*3", "They {are} play{ing}.", "Hrají si."],
          ],
        },
        {
          k: "warn",
          h: "Pomocné sloveso být",
          p: [
            "„I reading“ nejde. Vždycky <b>I am reading</b>. U slov na -e e zmizí: <b>make → making</b>.",
          ],
          ex: [["fish", "I {am} swim{ming}.", "Plavu."]],
        },
        {
          k: "sum",
          rows: [
            ["obvykle", "I read."],
            ["právě teď", "I {am} read{ing}."],
            ["on, ona", "he {is} read{ing}"],
            ["oni", "they {are} read{ing}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň am, is, nebo are",
        lead: "Klepni na správný tvar.",
        opts: ["am", "is", "are"],
        q: [
          { p: "book", w: "I {?} reading.", cz: "Čtu (teď).", a: "am", why: "I → am" },
          { p: "girl", w: "She {?} singing.", cz: "Zpívá.", a: "is", why: "she → is" },
          { p: "boy*3", w: "They {?} playing.", cz: "Hrají si.", a: "are", why: "they → are" },
          { p: "man", w: "He {?} cooking.", cz: "Vaří.", a: "is", why: "he → is" },
          { p: "fish", w: "We {?} swimming.", cz: "Plaveme.", a: "are", why: "we → are" },
        ],
      },
    },
    es: {
      steps: [
        {
          k: "why",
          h: "Děj probíhající právě teď",
          p: ["<b>Leo.</b> = čtu (obvykle). <b>Estoy leyendo.</b> = právě teď čtu."],
          ex: [["book", "{Estoy} le{yendo}.", "Teď čtu."]],
        },
        {
          k: "rule",
          h: "Estar + -ando / -iendo",
          f: "{estoy} cocin{ando} · {estoy} com{iendo}",
          fs: "-ar → -ando · -er, -ir → -iendo",
          ex: [
            ["girl", "Ella {está} cant{ando}.", "Zpívá (teď)."],
            ["man", "{Está} trabaj{ando}.", "Pracuje."],
          ],
        },
        {
          k: "sum",
          rows: [
            ["obvykle", "Trabajo."],
            ["právě teď", "{Estoy} trabaj{ando}."],
            ["-er, -ir", "com{iendo}, viv{iendo}"],
          ],
          tip: "✅ Teď si to vyzkoušíš – 5 obrázků, žádný stres.",
        },
      ],
      prac: {
        h: "Doplň koncovku",
        lead: "Klepni na správný konec slova.",
        opts: ["ando", "iendo"],
        q: [
          {
            p: "girl",
            w: "Está cant{?}.",
            cz: "Zpívá.",
            a: "ando",
            why: "cantar → -ando",
            say: "Está cantando.",
          },
          {
            p: "bread",
            w: "Estoy com{?}.",
            cz: "Jím.",
            a: "iendo",
            why: "comer → -iendo",
            say: "Estoy comiendo.",
          },
          {
            p: "man",
            w: "Está trabaj{?}.",
            cz: "Pracuje.",
            a: "ando",
            why: "trabajar → -ando",
            say: "Está trabajando.",
          },
          {
            p: "cup",
            w: "Estoy beb{?}.",
            cz: "Piju.",
            a: "iendo",
            why: "beber → -iendo",
            say: "Estoy bebiendo.",
          },
          {
            p: "fish",
            w: "Estoy nad{?}.",
            cz: "Plavu.",
            a: "ando",
            why: "nadar → -ando",
            say: "Estoy nadando.",
          },
        ],
      },
    },
  },
};
