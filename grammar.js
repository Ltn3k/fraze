// Z-158 klíče podle nového pořadí kapitol (kap. 4+ = dřívější 3+…)
// Z-81 „Jak se to tvoří“ – karta gramatiky pro každý gramatický level hlavní budovy (klíč = kapitola_id levelu).
// pat: vzor v rámečku – řádky [kdo, tvar, česky]; hl: tvary, které se v příkladech zvýrazní (a ze kterých se vybírá);
// note: „Všimni si“ (jedno pravidlo lidsky); bad: „Pozor“ [❌ chyba, ✅ správně, proč].
// Příklady a procvičení se berou z vět osnovy (curriculum.js), takže používají jen slova, která hráč zná.
window.GRAM = {
  "2_art": {
    // Z-120 členy až v kap. 3
    en: {
      pat: [
        ["a", "dog", "nějaký pes"],
        ["an", "egg", "nějaké vejce"],
        ["the", "dog", "ten pes"],
      ],
      hl: ["a", "an", "the"],
      note: "„A“ řekneš, když o věci mluvíš poprvé. „The“, když už oba víte, o kterou jde. Před samohláskou (a, e, i, o, u) se z „a“ stává „an“.",
      bad: ["I have dog.", "I have a dog.", "Angličtina před slovo skoro vždy dá a nebo the."],
    },
    es: {
      pat: [
        ["un", "perro", "nějaký pes (mužský)"],
        ["una", "casa", "nějaký dům (ženský)"],
        ["el", "perro", "ten pes"],
        ["la", "casa", "ten dům"],
      ],
      hl: ["un", "una", "el", "la"],
      note: "Každé slovo je mužské, nebo ženské. Učíš se ho rovnou se členem: el perro, la casa. Slova na -o bývají mužská, na -a ženská.",
      bad: ["la perro", "el perro", "Perro je mužský rod, proto el."],
    },
  },
  "1_3": {
    en: {
      pat: [
        ["I", "am", "já jsem"],
        ["you", "are", "ty jsi"],
        ["he / she / it", "is", "on / ona / to je"],
      ],
      hl: ["am", "are", "is"],
      note: "Ke každému „kdo“ patří svůj tvar: I → am, you → are, he / she / it → is. Ve větě vždy musí být.",
      bad: ["I is a man.", "I am a man.", "K „I“ patří vždy am."],
    },
    es: {
      pat: [
        ["yo", "soy", "já jsem"],
        ["tú", "eres", "ty jsi"],
        ["él / ella", "es", "on / ona je"],
      ],
      hl: ["soy", "eres", "es"],
      note: "Tvar slovesa sám řekne, kdo to je. Proto se „yo“ často vynechává: Soy una mujer.",
      bad: ["Yo es un hombre.", "Soy un hombre.", "K „yo“ patří soy, ne es."],
    },
  },
  "3_1": {
    en: {
      pat: [
        ["You are …", "Are you …?", "otázka: prohoď"],
        ["It is …", "Is it …?", "otázka: prohoď"],
        ["It is …", "It is not …", "zápor: not"],
      ],
      hl: ["Are", "Is", "not", "Yes", "No"],
      note: "Otázku uděláš tak, že sloveso dáš na začátek: You are → Are you? Zápor: za sloveso přidáš not.",
      bad: ["You are a boy?", "Are you a boy?", "V otázce jde are na začátek."],
    },
    es: {
      pat: [
        ["¿", "Eres un niño", "?"],
        ["Sí,", "es un perro.", "ano"],
        ["No,", "no es un perro.", "ne"],
      ],
      hl: ["Sí", "No", "no", "Eres", "es"],
      note: "Otázka vypadá jako běžná věta, jen má otazník na začátku (obrácený ¿) i na konci.",
      bad: ["Eres un niño?", "¿Eres un niño?", "Na začátku otázky chybí ¿."],
    },
  },
  "4_3": {
    en: {
      pat: [
        ["Where", "is the dog?", "kde je pes?"],
        ["The dog", "is here.", "je tady"],
        ["The school", "is there.", "je tam"],
      ],
      hl: ["Where", "here", "there", "is", "are"],
      note: "Kde = where. Odpovídáš celou větou s is: The dog is here.",
      bad: ["Where the dog is?", "Where is the dog?", "V otázce jde is hned za where."],
    },
    es: {
      pat: [
        ["¿Dónde", "está el perro?", "kde je pes?"],
        ["El perro", "está aquí.", "je tady"],
        ["La escuela", "está allí.", "je tam"],
      ],
      hl: ["está", "estás", "estoy", "Dónde"],
      note: "Na to, KDE něco je, se používá estar (está), ne ser (es).",
      bad: ["El perro es aquí.", "El perro está aquí.", "Místo = estar."],
    },
  },
  "4_4": {
    en: {
      pat: [
        ["Who", "is it?", "kdo je to?"],
        ["What", "is it?", "co je to?"],
        ["It", "is a shop.", "je to obchod"],
      ],
      hl: ["Who", "What", "is"],
      note: "Who se ptáš na lidi, what na věci.",
      bad: ["What is she?", "Who is she?", "Na člověka se ptáš who."],
    },
    es: {
      pat: [
        ["¿Quién", "es?", "kdo je to?"],
        ["¿Qué", "es?", "co je to?"],
        ["Es", "una tienda.", "je to obchod"],
      ],
      hl: ["Quién", "Qué", "es", "está"],
      note: "Quién = kdo (lidé), qué = co (věci). Obě slova mají v otázce čárku nad e.",
      bad: ["¿Que es?", "¿Qué es?", "V otázce se píše qué s čárkou."],
    },
  },
  "1_4": {
    en: {
      pat: [
        ["we", "are", "my jsme"],
        ["you", "are", "vy jste"],
        ["they", "are", "oni jsou"],
        ["dog", "dogs", "víc: přidej -s"],
        ["man", "men", "výjimka"],
      ],
      hl: ["are", "We", "They"],
      note: "Když je víc lidí nebo věcí, sloveso je vždy are. K podstatnému jménu přidáš -s.",
      bad: ["They is dogs.", "They are dogs.", "Víc = are."],
    },
    es: {
      pat: [
        ["nosotros", "somos", "my jsme"],
        ["vosotros", "sois", "vy jste"],
        ["ellos", "son", "oni jsou"],
        ["perro", "perros", "víc: přidej -s"],
        ["pez", "peces", "z → c + es"],
      ],
      hl: ["somos", "sois", "son", "están", "Los", "Las"],
      note: "Ve množném čísle se mění i člen: el → los, la → las.",
      bad: ["El perros", "Los perros", "Víc psů = los."],
    },
  },
  "2_3": {
    en: {
      pat: [
        ["I", "am not", "nejsem"],
        ["he", "is not (isn't)", "není"],
        ["they", "are not (aren't)", "nejsou"],
      ],
      hl: ["not", "aren't", "isn't"],
      note: "Not dáš hned za am / is / are. Krátká odpověď: Yes, they are. / No, they are not.",
      bad: ["I not am at home.", "I am not at home.", "Not jde ZA sloveso."],
    },
    es: {
      pat: [
        ["no", "estoy", "nejsem"],
        ["no", "es", "není"],
        ["no", "son", "nejsou"],
      ],
      hl: ["no", "No"],
      note: "No dáš PŘED sloveso. V odpovědi „ne“ bývá no dvakrát: No, no están.",
      bad: ["Estoy no en casa.", "No estoy en casa.", "No jde před sloveso."],
    },
  },
  "5_3": {
    en: {
      pat: [
        ["I / you / we / they", "have", "mám, máš, máme…"],
        ["he / she", "has", "má"],
      ],
      hl: ["have", "has"],
      note: "Have mají skoro všichni. Jen he a she mají has.",
      bad: ["She have a dog.", "She has a dog.", "Ona = has."],
    },
    es: {
      pat: [
        ["yo", "tengo", "mám"],
        ["tú", "tienes", "máš"],
        ["él / ella", "tiene", "má"],
        ["nosotros", "tenemos", "máme"],
      ],
      hl: ["tengo", "tienes", "tiene", "tenemos"],
      note: "Tener je nepravidelné: tengo, tienes, tiene. Zájmeno se vynechává.",
      bad: ["Yo tiene un hermano.", "Tengo un hermano.", "Já = tengo."],
    },
  },
  "5_4": {
    en: {
      pat: [
        ["Do you", "have a dog?", "máš psa?"],
        ["How many", "brothers do you have?", "kolik máš bratrů?"],
        ["What", "is your name?", "jak se jmenuješ?"],
      ],
      hl: ["Do", "How many", "What", "have"],
      note: "Otázka s have začíná do: Do you have…? Kolik = how many.",
      bad: ["Have you a dog?", "Do you have a dog?", "Na začátek otázky dej do."],
    },
    es: {
      pat: [
        ["¿Tienes", "un perro?", "máš psa?"],
        ["¿Cuántos", "hermanos tienes?", "kolik máš bratrů?"],
        ["¿Cómo", "te llamas?", "jak se jmenuješ?"],
      ],
      hl: ["Tienes", "Cuántos", "Cómo", "tienes"],
      note: "Otázka je jen věta s otazníky: ¿Tienes un perro? Kolik = cuántos (u ženských slov cuántas).",
      bad: ["¿Cuánto hermanos tienes?", "¿Cuántos hermanos tienes?", "Víc bratrů = cuántos."],
    },
  },
  "6_3": {
    en: {
      pat: [
        ["There is", "a dog.", "je tam (jeden)"],
        ["There are", "two girls.", "jsou tam (víc)"],
        ["The dog", "is in the house.", "je v domě"],
      ],
      hl: ["There is", "There are", "in", "next to", "behind", "near"],
      note: "There is / there are říká, že něco někde JE. Is pro jednu věc, are pro víc.",
      bad: ["There is two girls.", "There are two girls.", "Víc = are."],
    },
    es: {
      pat: [
        ["Hay", "un perro.", "je tam"],
        ["Hay", "dos niñas.", "jsou tam"],
        ["El perro", "está en la casa.", "je v domě"],
      ],
      hl: ["Hay", "está", "en", "al lado del", "detrás de", "cerca de"],
      note: "Hay platí pro jednu i víc věcí. de + el se spojí do del: al lado del hombre.",
      bad: ["al lado de el hombre", "al lado del hombre", "de + el = del."],
    },
  },
  "6_4": {
    en: {
      pat: [
        ["Is there", "a dog?", "je tam pes?"],
        ["How many dogs", "are there?", "kolik psů tam je?"],
        ["Where", "are the dogs?", "kde jsou psi?"],
      ],
      hl: ["Is there", "are there", "Where", "How many"],
      note: "V otázce prohodíš: there is → is there?",
      bad: ["There is a dog?", "Is there a dog?", "V otázce jde is dopředu."],
    },
    es: {
      pat: [
        ["¿Hay", "un perro?", "je tam pes?"],
        ["¿Cuántos perros", "hay?", "kolik psů tam je?"],
        ["¿Dónde", "están los perros?", "kde jsou psi?"],
      ],
      hl: ["Hay", "hay", "Dónde", "Cuántos", "están"],
      note: "Otázka s hay je stejná jako věta, jen s otazníky.",
      bad: ["¿Dónde hay los perros?", "¿Dónde están los perros?", "Kde něco je = estar."],
    },
  },
  "7_3": {
    en: {
      pat: [
        ["The dog", "is small.", "pes je malý"],
        ["a big", "house", "velký dům"],
        ["very", "happy", "velmi šťastný"],
      ],
      hl: ["small", "big", "tall", "old", "happy", "good", "very"],
      note: "Vlastnost stojí PŘED věcí (a big house) nebo za is (The house is big). Nikdy se nemění.",
      bad: ["a house big", "a big house", "V angličtině jde vlastnost před slovo."],
    },
    es: {
      pat: [
        ["una casa", "grande", "velký dům"],
        ["un perro", "pequeño", "malý pes"],
        ["está", "contenta", "je spokojená"],
      ],
      hl: ["pequeño", "grande", "alto", "vieja", "contenta", "buen", "muy"],
      note: "Vlastnost stojí ZA slovem a mění koncovku podle rodu: pequeño / pequeña.",
      bad: ["un casa viejo", "una casa vieja", "Casa je ženská, proto una a vieja."],
    },
  },
  "7_4": {
    en: {
      pat: [
        ["Is it", "big?", "je to velké?"],
        ["What is he", "like?", "jaký je?"],
        ["What color", "is the house?", "jakou barvu má dům?"],
      ],
      hl: ["Is", "What", "like", "color"],
      note: "Na vlastnost se ptáš: What is it like? Na barvu: What color is…?",
      bad: ["How is he like?", "What is he like?", "Jaký je = what … like."],
    },
    es: {
      pat: [
        ["¿Es", "grande?", "je to velké?"],
        ["¿Cómo", "es?", "jaký je?"],
        ["¿De qué color", "es la casa?", "jakou barvu má dům?"],
      ],
      hl: ["Es", "Cómo", "De qué color", "es"],
      note: "Jaký je = ¿Cómo es? Barva: ¿De qué color es…?",
      bad: ["¿Qué color es?", "¿De qué color es?", "Na barvu se ptáš de qué color."],
    },
  },
  "8_3": {
    en: {
      pat: [
        ["I", "want", "chci"],
        ["I", "like", "mám rád"],
        ["I", "don't want", "nechci"],
        ["I want", "to eat", "chci jíst"],
      ],
      hl: ["want", "like", "don't"],
      note: "Zápor uděláš přes don't: I don't like it. Chci + sloveso: I want to eat.",
      bad: ["I not want.", "I don't want.", "Zápor = don't."],
    },
    es: {
      pat: [
        ["(yo)", "quiero", "chci"],
        ["me", "gusta", "líbí se mi (jedna věc)"],
        ["me", "gustan", "líbí se mi (víc věcí)"],
        ["no", "quiero", "nechci"],
      ],
      hl: ["Quiero", "quiero", "gusta", "gustan", "No", "no"],
      note: "Me gusta = líbí se mi. U víc věcí me gustan: Me gustan los perros.",
      bad: ["Me gusta los perros.", "Me gustan los perros.", "Víc psů = gustan."],
    },
  },
  "8_4": {
    en: {
      pat: [
        ["Do you", "want a dog?", "chceš psa?"],
        ["Do you", "like dogs?", "máš rád psy?"],
        ["How much", "is it?", "kolik to stojí?"],
      ],
      hl: ["Do you", "How much", "please", "thank you"],
      note: "Otázka začíná do: Do you want…? Zdvořile: please, thank you.",
      bad: ["You want a dog?", "Do you want a dog?", "Otázka začíná do."],
    },
    es: {
      pat: [
        ["¿Quieres", "un perro?", "chceš psa?"],
        ["¿Te", "gustan los perros?", "máš rád psy?"],
        ["¿Cuánto", "cuesta?", "kolik to stojí?"],
      ],
      hl: ["Quieres", "quieres", "gustan", "Cuánto", "por favor", "gracias"],
      note: "Te gusta = líbí se ti. Kolik to stojí = ¿Cuánto cuesta?",
      bad: ["¿Cuánto es cuesta?", "¿Cuánto cuesta?", "Cuesta už je sloveso."],
    },
  },
  "9_3": {
    en: {
      pat: [
        ["I / you / we", "work", "pracuju…"],
        ["he / she", "works", "pracuje (+ s)"],
        ["I", "go", "jdu"],
        ["she", "lives", "bydlí"],
      ],
      hl: ["work", "works", "lives", "sleep", "read", "go"],
      note: "U he / she / it přidáš na konec slovesa -s: she works, he lives.",
      bad: ["She live here.", "She lives here.", "Ona = sloveso + s."],
    },
    es: {
      pat: [
        ["yo", "trabajo", "pracuju"],
        ["tú", "trabajas", "pracuješ"],
        ["él / ella", "trabaja", "pracuje"],
        ["yo", "vivo", "bydlím"],
      ],
      hl: ["Trabajo", "trabaja", "vive", "Duermo", "Leo", "Voy"],
      note: "Koncovka řekne, kdo to dělá: -o já, -as / -es ty, -a / -e on, ona.",
      bad: ["Yo trabaja.", "Trabajo.", "Já = -o."],
    },
  },
  "9_4": {
    en: {
      pat: [
        ["Do you", "work?", "pracuješ?"],
        ["Does he", "live here?", "bydlí tady?"],
        ["When", "do you work?", "kdy pracuješ?"],
      ],
      hl: ["Do", "Does", "When", "Where", "What"],
      note: "Otázka začíná do, u he / she does. Sloveso pak zůstane bez -s: Does he live…?",
      bad: ["Does he lives here?", "Does he live here?", "Po does je sloveso bez -s."],
    },
    es: {
      pat: [
        ["¿Cuándo", "trabajas?", "kdy pracuješ?"],
        ["¿Dónde", "vives?", "kde bydlíš?"],
        ["¿", "Trabajas todos los días", "?"],
      ],
      hl: ["Cuándo", "Dónde", "Qué", "trabajas", "vives"],
      note: "Stačí otazníky a správná koncovka. Kdy = cuándo, kde = dónde.",
      bad: ["¿Cuando trabajas?", "¿Cuándo trabajas?", "V otázce má cuándo čárku."],
    },
  },
  "10_3": {
    en: {
      pat: [
        ["Go", "left.", "jdi doleva"],
        ["Turn", "right.", "zahni doprava"],
        ["Go", "straight on.", "jdi rovně"],
      ],
      hl: ["Go", "Turn", "left", "right", "straight on", "near", "far"],
      note: "Rozkaz je jen sloveso bez „you“: Go left.",
      bad: ["You go left!", "Go left.", "Rozkaz = jen sloveso."],
    },
    es: {
      pat: [
        ["Gira", "a la izquierda.", "zahni doleva"],
        ["Gira", "a la derecha.", "zahni doprava"],
        ["Sigue", "todo recto.", "jdi rovně"],
      ],
      hl: ["Gira", "Sigue", "izquierda", "derecha", "cerca", "lejos"],
      note: "Blízko / daleko se říká se slovesem estar: Está cerca.",
      bad: ["Es cerca.", "Está cerca.", "Kde něco je = estar."],
    },
  },
  "10_4": {
    en: {
      pat: [
        ["Excuse me,", "where is…?", "promiňte, kde je…?"],
        ["Is it", "far?", "je to daleko?"],
        ["No,", "it is near.", "ne, je to blízko"],
      ],
      hl: ["Excuse me", "Where", "far", "near", "left"],
      note: "Na cestu se ptáš zdvořile: Excuse me, where is…?",
      bad: ["Where is station?", "Where is the station?", "Před místem je the."],
    },
    es: {
      pat: [
        ["Perdón,", "¿dónde está…?", "promiňte, kde je…?"],
        ["¿Está", "lejos?", "je to daleko?"],
        ["No,", "está cerca.", "ne, je to blízko"],
      ],
      hl: ["Perdón", "dónde", "Dónde", "lejos", "cerca", "izquierda"],
      note: "Zdvořile začni slovem perdón.",
      bad: ["¿Dónde es la estación?", "¿Dónde está la estación?", "Místo = está."],
    },
  },
  "11_3": {
    en: {
      pat: [
        ["I", "can swim", "umím plavat"],
        ["he", "can cook", "umí vařit"],
        ["I", "can't sing", "neumím zpívat"],
      ],
      hl: ["can", "can't"],
      note: "Can je pro všechny stejné (bez -s) a za ním jde sloveso: She can swim.",
      bad: ["He cans cook.", "He can cook.", "Can nikdy nemá -s."],
    },
    es: {
      pat: [
        ["(yo)", "sé nadar", "umím plavat"],
        ["él", "sabe cocinar", "umí vařit"],
        ["no", "sé cantar", "neumím zpívat"],
      ],
      hl: ["Sé", "sé", "sabe", "No", "Hablo", "Leo"],
      note: "Umím (naučil jsem se) = saber: sé nadar. Za ním sloveso v základním tvaru.",
      bad: ["Sé nado.", "Sé nadar.", "Za sé jde nadar, ne nado."],
    },
  },
  "11_4": {
    en: {
      pat: [
        ["Can you", "help me?", "můžeš mi pomoct?"],
        ["Yes,", "I can.", "ano, můžu"],
        ["No,", "I can't.", "ne, nemůžu"],
      ],
      hl: ["Can", "can", "can't"],
      note: "Otázka: can dáš na začátek. Krátká odpověď: Yes, I can. / No, I can't.",
      bad: ["Do you can swim?", "Can you swim?", "S can se do nepoužívá."],
    },
    es: {
      pat: [
        ["¿Puedes", "ayudarme?", "můžeš mi pomoct?"],
        ["¿Sabes", "nadar?", "umíš plavat?"],
        ["Sí,", "puedo.", "ano, můžu"],
      ],
      hl: ["Puedes", "Sabes", "Sabe", "puedo"],
      note: "Poder = můžu (dovolení, síla), saber = umím (naučil jsem se).",
      bad: ["¿Puedes nadar? (umíš?)", "¿Sabes nadar?", "Umět = saber."],
    },
  },
};
