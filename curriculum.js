// Hlavní budova – úroveň A1: 11 kapitol × 4 levely (6 položek, u slov max. 8), na konci kapitoly test. Z-158: kap. 1–4 nové pořadí.
// Level: {id?, t, tip? (Jak na to), it}. Level s „art“ nebo bez tipu = slova/fráze, s tipem = věty.
// Položka: [česky, "anglicky|varianta", "španělsky|varianta", obrázek]. Levely s větami mají tip „Jak na to“.
window.A1 = [
  {
    t: ["Me and you", "Yo y tú", "Já a ty"],
    story: [
      "Welcome to your new town! First: say hello and talk about people.",
      "¡Bienvenido a tu nuevo pueblo! Primero: saluda y habla de personas.",
      "Vítej ve svém novém městě! Nejdřív se pozdravíš a naučíš se mluvit o lidech.",
    ],
    lv: [
      {
        // Z-158 L1 krátké naučené fráze bez gramatiky; hello / bye už jsou ve startovní kapitole 0
        id: 1,
        t: ["Hello and name", "Hola y nombre", "Ahoj a jméno"],
        it: [
          ["Dobré ráno!", "Good morning!", "¡Buenos días!", "🌅"],
          ["Dobré odpoledne!", "Good afternoon!", "¡Buenas tardes!", "☀️"],
          [
            "Jmenuji se {name}.",
            "My name is {name}.",
            "Me llamo {name}.|Mi nombre es {name}.",
            "🙋",
          ],
          ["Jak se jmenuješ?", "What is your name?|What's your name?", "¿Cómo te llamas?", "❓"],
          ["Těší mě.", "Nice to meet you.", "Mucho gusto.|Encantado.|Encantada.", "🤝"],
          ["Jak se máš?", "How are you?", "¿Cómo estás?|¿Qué tal?", "🙂"],
        ],
      },
      {
        id: 2,
        t: ["I, you, he, she…", "Yo, tú, él, ella…", "Já, ty, on, ona…"],
        it: [
          ["já", "I", "yo", "🙋"],
          ["ty", "you", "tú", "👉"],
          ["on", "he", "él", "👨"],
          ["ona", "she", "ella", "👩"],
          ["to", "it|this|that", "esto|eso", "📦"],
          ["my", "we", "nosotros|nosotras", "👥"],
          ["vy", "you", "vosotros|vosotras|ustedes", "🫵"],
          ["oni / ony", "they", "ellos|ellas", "👫"],
        ],
      },
      {
        id: 3,
        t: ["To be: I, you, he, she", "Ser: yo, tú, él, ella", "Být – já, ty, on, ona"],
        tip: {
          en: "I am (já jsem), you are (ty jsi), he / she / it is (on / ona / to je). Víc pod 💡 Jak se to tvoří.",
          es: "Yo soy, tú eres, él / ella es. Zájmeno se často vynechá: Soy = jsem. Víc pod 💡 Jak se to tvoří.",
        },
        it: [
          [
            "Jsem kluk.",
            "I am a boy.",
            "Soy un niño.|Yo soy un niño.|Soy niño.|Yo soy niño.",
            "👦",
          ],
          [
            "Ty jsi holka.",
            "You are a girl.",
            "Tú eres una niña.|Eres una niña.|Tú eres niña.|Eres niña.",
            "👧",
          ],
          ["On je muž.", "He is a man.", "Él es un hombre.|Es un hombre.|Él es hombre.", "m"],
          [
            "Ona je žena.",
            "She is a woman.",
            "Ella es una mujer.|Es una mujer.|Ella es mujer.",
            "f",
          ],
          [
            "To je pes.",
            "It is a dog.|This is a dog.|That is a dog.",
            "Es un perro.|Esto es un perro.|Eso es un perro.",
            "🐶",
          ],
          [
            "To je dům.",
            "It is a house.|This is a house.|That is a house.",
            "Es una casa.|Esto es una casa.|Eso es una casa.",
            "house",
          ],
        ],
      },
      {
        id: 4,
        t: ["To be: we, you, they", "Ser: nosotros, vosotros, ellos", "Být – my, vy, oni"],
        tip: {
          en: "Pro víc lidí je vždycky are: we are, you are, they are. Víc pod 💡 Jak se to tvoří.",
          es: "Pro víc lidí: somos (my jsme), sois (vy jste), son (oni jsou). Víc pod 💡 Jak se to tvoří.",
        },
        it: [
          [
            "Jsme kamarádi.",
            "We are friends.",
            "Somos amigos.|Nosotros somos amigos.|Somos amigas.",
            "👥",
          ],
          ["Jste kluci.", "You are boys.", "Sois niños.|Vosotros sois niños.|Son niños.", "👦"],
          ["Jsou to holky.", "They are girls.", "Son niñas.|Ellas son niñas.", "👧"],
          ["To jsou kočky.", "They are cats.|These are cats.", "Son gatos.|Son gatas.", "cat*3"],
          ["Oni jsou kamarádi.", "They are friends.", "Son amigos.|Ellos son amigos.", "👫"],
          ["Jste holky.", "You are girls.", "Sois niñas.|Vosotras sois niñas.|Son niñas.", "👧"],
        ],
      },
    ],
  },
  {
    t: ["No, one and many", "No, uno y muchos", "Ne a jeden / víc"],
    story: [
      "One dog or three dogs? And how to say no.",
      "¿Un perro o tres perros? Y cómo decir que no.",
      "Jeden pes, nebo tři psi? A jak říct, že něco není.",
    ],
    lv: [
      {
        // Z-156 jiná slova než ve výkladu a v zoo (tam psi, domy, kluci, lišky), stejná pravidla; nové slovo s dvojicí „jedno → víc“
        id: 1,
        t: ["One and many", "Uno y muchos", "Jeden a víc"],
        it: [
          [
            "kočky",
            "cats",
            "gatos|los gatos",
            "cat*3",
            { en: "1 cat → 3 cats (+s)", es: "1 gato → 3 gatos (+s)" },
          ],
          [
            "nosy",
            "noses",
            "narices|las narices",
            "nose*3",
            { en: "1 nose → 3 noses (+s)", es: "1 nariz → 3 narices (z → ces)" },
          ],
          [
            "šaty (víc kusů)",
            "dresses",
            "vestidos|los vestidos",
            "dress*3",
            { en: "1 dress → 3 dresses (po s → +es)", es: "1 vestido → 3 vestidos (+s)" },
          ],
          [
            "rajčata",
            "tomatoes",
            "tomates|los tomates",
            "tomato*3",
            { en: "1 tomato → 3 tomatoes (po o → +es)", es: "1 tomate → 3 tomates (+s)" },
          ],
          [
            "jahody",
            "strawberries",
            "fresas|las fresas",
            "strawberry*3",
            {
              en: "1 strawberry → 3 strawberries (souhláska + y → -ies)",
              es: "1 fresa → 3 fresas (+s)",
            },
          ],
          [
            "muži",
            "men",
            "hombres|los hombres",
            "man*3",
            { en: "1 man → 3 men (výjimka)", es: "1 hombre → 3 hombres (+s)" },
          ],
          [
            "ženy",
            "women",
            "mujeres|las mujeres",
            "woman*3",
            { en: "1 woman → 3 women (výjimka)", es: "1 mujer → 3 mujeres (souhláska → +es)" },
          ],
          [
            "ovce",
            "sheep",
            "ovejas|las ovejas",
            "sheep*3",
            { en: "1 sheep → 3 sheep (beze změny)", es: "1 oveja → 3 ovejas (+s)" },
          ],
        ],
      },
      {
        id: "art",
        t: ["A and the", "Un, una, el, la", "Členy"],
        tip: {
          en: "A (před samohláskou an) = nějaký: a dog. The = ten, o kterém už víte: the dog. Víc pod 💡 Jak se to tvoří.",
          es: "Un / una = nějaký, el / la = ten: un perro, la casa. Víc věcí: los, las. Víc pod 💡 Jak se to tvoří.",
        },
        it: [
          ["pes (nějaký)", "a dog", "un perro", "🐶"],
          ["ten pes", "the dog", "el perro", "🐕"],
          ["žena (nějaká)", "a woman", "una mujer", "f"],
          ["ta žena", "the woman", "la mujer", "f"],
          ["vejce (nějaké)", "an egg", "un huevo", "egg"],
          ["ty kočky", "the cats", "los gatos", "cat*3"],
        ],
      },
      {
        id: 3,
        t: ["I'm not, you aren't", "No soy, no eres", "Nejsem, nejsi"],
        tip: {
          en: "Zápor: not za am / are – I am not (I'm not), you are not (you aren't). Víc pod 💡 Jak se to tvoří.",
          es: "Zápor: no před sloveso – no soy, no eres, no somos. Víc pod 💡 Jak se to tvoří.",
        },
        it: [
          [
            "Nejsem kluk.",
            "I am not a boy.|I'm not a boy.",
            "No soy un niño.|Yo no soy un niño.",
            "👦",
          ],
          [
            "Nejsem pes.",
            "I am not a dog.|I'm not a dog.",
            "No soy un perro.|Yo no soy un perro.",
            "🐶",
          ],
          [
            "Nejsi holka.",
            "You are not a girl.|You aren't a girl.|You're not a girl.",
            "No eres una niña.|Tú no eres una niña.",
            "👧",
          ],
          [
            "Nejsi muž.",
            "You are not a man.|You aren't a man.|You're not a man.",
            "No eres un hombre.|Tú no eres un hombre.",
            "m",
          ],
          [
            "Nejsme kočky.",
            "We are not cats.|We aren't cats.|We're not cats.",
            "No somos gatos.|No somos gatas.",
            "cat*3",
          ],
          [
            "Nejste ženy.",
            "You are not women.|You aren't women.",
            "No sois mujeres.|No son mujeres.",
            "woman*3",
          ],
        ],
      },
      {
        id: 4,
        t: ["He isn't, they aren't", "No es, no son", "Není, nejsou"],
        tip: {
          en: "He / she / it is not (isn't), they are not (aren't). Víc pod 💡 Jak se to tvoří.",
          es: "No es (není), no son (nejsou). Zájmeno se zase může vynechat. Víc pod 💡 Jak se to tvoří.",
        },
        it: [
          [
            "On není kluk.",
            "He is not a boy.|He isn't a boy.|He's not a boy.",
            "Él no es un niño.|No es un niño.",
            "👦",
          ],
          [
            "Ona není máma.",
            "She is not a mum.|She isn't a mum.|She is not a mom.|She isn't a mom.",
            "Ella no es una mamá.|No es una mamá.|Ella no es mamá.|No es mamá.",
            "👩",
          ],
          [
            "To není pes.",
            "It is not a dog.|It isn't a dog.|It's not a dog.",
            "No es un perro.|Esto no es un perro.",
            "🐶",
          ],
          [
            "To není dům.",
            "It is not a house.|It isn't a house.|It's not a house.",
            "No es una casa.|Esto no es una casa.",
            "house",
          ],
          [
            "Oni nejsou muži.",
            "They are not men.|They aren't men.",
            "Ellos no son hombres.|No son hombres.",
            "man*3",
          ],
          [
            "Ony nejsou kočky.",
            "They are not cats.|They aren't cats.",
            "Ellas no son gatas.|No son gatas.|No son gatos.",
            "cat*3",
          ],
        ],
      },
    ],
  },
  {
    t: ["Yes or no?", "¿Sí o no?", "Otázky ano / ne"],
    story: [
      "Now you can ask: Are you…? Is it…?",
      "Ahora puedes preguntar: ¿Eres…? ¿Es…?",
      "Teď se naučíš ptát: Jsi…? Je to…?",
    ],
    lv: [
      {
        id: 1,
        t: ["Are you…?", "¿Eres…?", "Jsi…?"],
        tip: {
          en: "Otázka prohozením: You are → Are you? We are → Are we? Víc pod 💡 Jak se to tvoří.",
          es: "Otázka má otazníky na začátku i na konci: ¿Eres un niño? Slova zůstanou stejně. Víc pod 💡 Jak se to tvoří.",
        },
        it: [
          [
            "Jsi kluk?",
            "Are you a boy?",
            "¿Eres un niño?|¿Tú eres un niño?|¿Eres tú un niño?",
            "👦",
          ],
          [
            "Jsi holka?",
            "Are you a girl?",
            "¿Eres una niña?|¿Tú eres una niña?|¿Eres tú una niña?",
            "👧",
          ],
          [
            "Jsi kamarád?",
            "Are you a friend?",
            "¿Eres un amigo?|¿Eres amigo?|¿Tú eres un amigo?|¿Eres una amiga?|¿Eres amiga?",
            "👥",
          ], // 8. 12. (beta) místo nepřirozeného „Am I a man?“
          [
            "Jste muži?",
            "Are you men?",
            "¿Sois hombres?|¿Son ustedes hombres?|¿Son hombres?",
            "man*3",
          ],
          [
            "Jste ženy?",
            "Are you women?",
            "¿Sois mujeres?|¿Son ustedes mujeres?|¿Son mujeres?",
            "woman*3",
          ],
          ["Jsme kamarádi?", "Are we friends?", "¿Somos amigos?|¿Somos amigas?", "👥"],
        ],
      },
      {
        id: 2,
        t: ["Is it…?", "¿Es…?", "Je to…?"],
        tip: {
          en: "He / she / it is → Is he? Is she? Is it? Víc pod 💡 Jak se to tvoří.",
          es: "¿Es…? = Je…? Stejná slova jako ve větě, jen otazníky. Víc pod 💡 Jak se to tvoří.",
        },
        it: [
          [
            "Je to pes?",
            "Is it a dog?|Is this a dog?|Is that a dog?",
            "¿Es un perro?|¿Es esto un perro?|¿Eso es un perro?",
            "🐶",
          ],
          [
            "Je to dům?",
            "Is it a house?|Is this a house?|Is that a house?",
            "¿Es una casa?|¿Es esto una casa?|¿Esto es una casa?",
            "house",
          ],
          ["Je to kočka?", "Is it a cat?|Is this a cat?", "¿Es un gato?|¿Es esto un gato?", "cat"],
          ["Je on muž?", "Is he a man?", "¿Es un hombre?|¿Es él un hombre?|¿Él es un hombre?", "m"],
          [
            "Je ona žena?",
            "Is she a woman?",
            "¿Es ella una mujer?|¿Ella es una mujer?|¿Es una mujer?",
            "f",
          ],
          [
            "Je ona máma?",
            "Is she a mum?|Is she a mom?",
            "¿Es ella una mamá?|¿Ella es una mamá?|¿Es una mamá?",
            "👩",
          ],
        ],
      },
      {
        id: 3,
        t: ["Are they…?", "¿Son…?", "Jsou to…?"],
        tip: {
          en: "They are → Are they? Víc věcí, takže na konci slova -s. Víc pod 💡 Jak se to tvoří.",
          es: "¿Son…? = Jsou…? Víc věcí: perros, gatos. Víc pod 💡 Jak se to tvoří.",
        },
        it: [
          [
            "Jsou to psi?",
            "Are they dogs?|Are these dogs?|Are those dogs?",
            "¿Son perros?|¿Son ellos perros?",
            "dog*3",
          ],
          ["Jsou to kočky?", "Are they cats?|Are these cats?", "¿Son gatos?|¿Son gatas?", "cat*3"],
          ["Jsou to kluci?", "Are they boys?", "¿Son niños?|¿Son ellos niños?", "boy*3"],
          ["Jsou to holky?", "Are they girls?", "¿Son niñas?|¿Son ellas niñas?", "girl*3"],
          ["Jsou to ženy?", "Are they women?", "¿Son mujeres?|¿Son ellas mujeres?", "woman*3"],
          ["Jsou to kamarádi?", "Are they friends?", "¿Son amigos?|¿Son ellos amigos?", "👫"],
        ],
      },
      {
        id: 4,
        t: ["Yes, I am. No, it isn't.", "Sí, lo soy. No, no es.", "Krátké odpovědi"],
        tip: {
          en: "Krátká odpověď zopakuje slova z otázky: Are you…? – Yes, I am. / No, I am not. Is it…? – Yes, it is. / No, it isn't.",
          es: "Ano = sí, ne = no. Zápor má no dvakrát: No, no soy. Krátce: Sí, lo soy.",
        },
        it: [
          ["(Jsi kluk?) Ano, jsem.", "Yes, I am.", "Sí, lo soy.|Sí, soy un niño.", "👦"],
          [
            "(Jsi holka?) Ne, nejsem.",
            "No, I am not.|No, I'm not.",
            "No, no lo soy.|No, no soy una niña.",
            "👧",
          ],
          ["(Je to pes?) Ano, je.", "Yes, it is.", "Sí, es un perro.|Sí, lo es.", "🐶"],
          [
            "(Je to kočka?) Ne, není.",
            "No, it is not.|No, it isn't.|No, it's not.",
            "No, no es un gato.|No, no lo es.",
            "cat",
          ],
          ["(Jsou to psi?) Ano, jsou.", "Yes, they are.", "Sí, son perros.|Sí, lo son.", "dog*3"],
          [
            "(Jsou to muži?) Ne, nejsou.",
            "No, they are not.|No, they aren't.",
            "No, no son hombres.|No, no lo son.",
            "man*3",
          ],
        ],
      },
    ],
  },
  {
    t: ["Who, what, where", "Quién, qué, dónde", "Kdo, co, kde"],
    story: ["Now let's ask questions.", "Ahora vamos a preguntar.", "Teď se naučíš ptát."],
    lv: [
      {
        t: ["Question words", "Palabras para preguntar", "Tázací slova"],
        it: [
          ["kdo", "who", "quién", "🧑"],
          ["co", "what", "qué", "❓"],
          ["kde", "where", "dónde", "📍"],
          ["kdy", "when", "cuándo", "🕐"],
          ["jak", "how", "cómo", "🤔"],
          ["proč", "why", "por qué", "💭"],
        ],
      },
      {
        t: ["Places", "Lugares", "Místa"],
        it: [
          ["tady", "here", "aquí", "👇"],
          ["tam", "there", "allí|ahí|allá", ""], // 8. 12. bez obrázku (stejný 👉 jako „tvůj“)
          ["škola", "school", "la escuela|el colegio", "🏫"],
          ["obchod", "shop|store", "la tienda", "🏪"],
          ["ulice", "street", "la calle", "🛣️"],
          ["město", "town|city", "el pueblo|la ciudad", "🏘️"],
        ],
      },
      {
        t: ["Where is…?", "¿Dónde está…?", "Kde je…?"],
        tip: {
          en: "Kde je…? = Where is…? Zkráceně Where's. Odpověď: The dog is here. Doma = at home.",
          es: "Na místo se ptáš slovesem estar: ¿Dónde está…? Odpověď: El perro está aquí. Ser = co to je, estar = kde to je. Doma = en casa.",
        },
        it: [
          ["Kde je pes?", "Where is the dog?", "¿Dónde está el perro?", "🐶"],
          ["Pes je tady.", "The dog is here.", "El perro está aquí.", "🐶"],
          [
            "Kde je škola?",
            "Where is the school?",
            "¿Dónde está la escuela?|¿Dónde está el colegio?",
            "🏫",
          ],
          [
            "Škola je tam.",
            "The school is there.",
            "La escuela está allí.|La escuela está ahí.|El colegio está allí.",
            "🏫",
          ],
          ["Kde jsi?", "Where are you?", "¿Dónde estás?|¿Dónde estás tú?", "📍"],
          ["Jsem doma.", "I am at home.|I am home.", "Estoy en casa.", "house"],
        ],
      },
      {
        t: ["Who and what", "Quién y qué", "Kdo a co"],
        tip: {
          en: "Who = kdo, what = co. Who is she? What is it? Odpovídej celou větou: It is a shop.",
          es: "¿Quién es? = kdo je? ¿Qué es? = co je? Kde někdo je: ¿Quién está aquí?",
        },
        it: [
          [
            "Kdo je to?",
            "Who is it?|Who is this?|Who is that?",
            "¿Quién es?|¿Quién es este?|¿Quién es ese?",
            "🧑",
          ],
          ["Kdo je ona?", "Who is she?", "¿Quién es ella?", "👩"],
          [
            "Co je to?",
            "What is it?|What is this?|What is that?",
            "¿Qué es?|¿Qué es esto?|¿Qué es eso?",
            "❓",
          ],
          [
            "To je obchod.",
            "It is a shop.|It is a store.|This is a shop.",
            "Es una tienda.|Esto es una tienda.",
            "🏪",
          ],
          [
            "Je to škola?",
            "Is it a school?|Is this a school?",
            "¿Es una escuela?|¿Es un colegio?",
            "🏫",
          ],
          ["Kdo je tady?", "Who is here?", "¿Quién está aquí?", "👇"],
        ],
      },
    ],
  },
  {
    t: ["Family and have", "Familia y tener", "Rodina a mít"],
    story: [
      "Family – and the verb have. Soon a shop for your home!",
      "La familia y el verbo tener. ¡Pronto una tienda para tu casa!",
      "Rodina a sloveso mít. Brzy i obchod pro tvůj dům!",
    ],
    lv: [
      {
        t: ["Family", "Familia", "Rodina"],
        it: [
          ["matka", "mother|mom|mum", "la madre|la mamá", "👩"],
          ["otec", "father|dad", "el padre|el papá", "👨"],
          ["bratr", "brother", "el hermano", "👦"],
          ["sestra", "sister", "la hermana", "👧"],
          ["kamarád", "friend", "el amigo|la amiga", "🤝"],
          ["rodina", "family", "la familia", "👪"],
        ],
      },
      {
        t: ["My, your", "Mi, tu", "Můj, tvůj"],
        it: [
          ["můj", "my", "mi", ""], // 8. 12. zájmena bez obrázku
          ["tvůj", "your", "tu", ""],
          ["jeho", "his", "su", "👨"],
          ["její", "her", "su", "👩"],
          ["náš", "our", "nuestro|nuestra", "👥"],
          ["jméno", "name", "el nombre", "🏷️"],
        ],
      },
      {
        t: ["To have", "Tener", "Mít"],
        tip: {
          en: "Mít: I have, you have, we have – ale he / she has. Mám dva bratry = I have two brothers.",
          es: "Tener: tengo, tienes, tiene, tenemos. Mám bratra = Tengo un hermano.",
        },
        it: [
          ["Mám bratra.", "I have a brother.", "Tengo un hermano.|Yo tengo un hermano.", "👦"],
          ["Mám dva bratry.", "I have two brothers.", "Tengo dos hermanos.", "👦"],
          ["Ona má psa.", "She has a dog.", "Ella tiene un perro.|Tiene un perro.", "🐶"],
          [
            "Můj otec má dům.",
            "My father has a house.|My dad has a house.",
            "Mi padre tiene una casa.|Mi papá tiene una casa.",
            "house",
          ],
          ["Moje sestra má psa.", "My sister has a dog.", "Mi hermana tiene un perro.", "🐶"],
          ["Mám kamaráda.", "I have a friend.", "Tengo un amigo.|Tengo una amiga.", "🤝"],
        ],
      },
      {
        t: ["Questions with have", "Preguntas con tener", "Otázky s mít"],
        tip: {
          en: "Otázka s mít: Do you have…? Kolik? = How many…? – How many brothers do you have? (kolik máš bratrů?). Jméno: What is your name? – My name is Ana.",
          es: "¿Tienes…? = máš? ¿Cuántos…? = kolik? – ¿Cuántos hermanos tienes? ¿Cómo te llamas? = jak se jmenuješ? – Me llamo Ana.",
        },
        it: [
          ["Jak se jmenuješ?", "What is your name?", "¿Cómo te llamas?|¿Cuál es tu nombre?", "🏷️"],
          [
            "Jmenuji se Ana.",
            "My name is Ana.|I am Ana.",
            "Me llamo Ana.|Mi nombre es Ana.|Soy Ana.",
            "🏷️",
          ],
          [
            "Máš psa?",
            "Do you have a dog?|Have you got a dog?",
            "¿Tienes un perro?|¿Tienes perro?",
            "🐶",
          ],
          [
            "Máš sestru?",
            "Do you have a sister?|Have you got a sister?",
            "¿Tienes una hermana?|¿Tienes hermana?",
            "👧",
          ],
          [
            "Kolik máš bratrů?",
            "How many brothers do you have?|How many brothers have you got?",
            "¿Cuántos hermanos tienes?",
            "👦",
          ],
          [
            "Kdo je tvoje matka?",
            "Who is your mother?|Who is your mom?|Who is your mum?",
            "¿Quién es tu madre?|¿Quién es tu mamá?",
            "👩",
          ],
        ],
      },
    ],
  },
  {
    t: ["Where is it?", "¿Dónde está?", "Kde to je"],
    story: [
      "In, on, under – where things are.",
      "En, sobre, debajo – dónde están las cosas.",
      "V, na, pod – kde co je.",
    ],
    lv: [
      {
        t: ["In, on, under", "En, sobre, debajo", "V, na, pod"],
        it: [
          ["v", "in", "en", "📥"],
          ["na", "on", "sobre|en", "⬆️"],
          ["pod", "under", "debajo de|bajo", "⬇️"],
          ["je tam (jedna věc)", "there is", "hay", "☝️"],
          ["jsou tam (víc věcí)", "there are", "hay", "✌️"],
          ["to je (někde)", "it is", "está", "📍"],
        ],
      },
      {
        t: ["Next to, behind", "Al lado, detrás", "Vedle, za"],
        it: [
          ["vedle", "next to", "al lado de", "↔️"],
          ["za", "behind", "detrás de", "behind"],
          ["před", "in front of", "delante de", "front"],
          ["mezi", "between", "entre", ""], // Z-162 b ⇕ se plete – jen text
          ["blízko", "near|close to", "cerca de", "📍"],
          ["uvnitř", "inside|in", "dentro|dentro de", "🏠"],
        ],
      },
      {
        t: ["What is where", "Qué hay dónde", "Co kde je"],
        tip: {
          en: "There is = je tam (jedna věc), there are = jsou tam (víc). Kde něco je: The dog is in the house.",
          es: "Hay = je / jsou tam. Kde něco je: estar – El perro está en la casa. de + el = del: al lado del hombre.",
        },
        it: [
          ["V domě je pes.", "There is a dog in the house.", "Hay un perro en la casa.", "🐶"],
          [
            "Ve škole jsou dvě holky.",
            "There are two girls in the school.",
            "Hay dos niñas en la escuela.",
            "🏫",
          ],
          ["Pes je v domě.", "The dog is in the house.", "El perro está en la casa.", "house"],
          [
            "Dívka je vedle muže.",
            "The girl is next to the man.",
            "La niña está al lado del hombre.",
            "👧",
          ],
          [
            "Pes je za domem.",
            "The dog is behind the house.",
            "El perro está detrás de la casa.",
            "🐶",
          ],
          [
            "Obchod je blízko školy.",
            "The shop is near the school.|The store is near the school.|The shop is close to the school.|The store is close to the school.",
            "La tienda está cerca de la escuela.",
            "🏪",
          ],
        ],
      },
      {
        t: ["Where is…?", "¿Dónde está…?", "Kde je…?"],
        tip: {
          en: "Where is…? – It is next to… Je tam…? = Is there…? Kolik jich tam je? = How many … are there?",
          es: "¿Dónde está…? – Está al lado de… Je tam…? = ¿Hay…? Kolik jich tam je? = ¿Cuántos … hay?",
        },
        it: [
          ["Kde je holka?", "Where is the girl?", "¿Dónde está la niña?", "👧"],
          [
            "Ona je vedle domu.",
            "She is next to the house.",
            "Ella está al lado de la casa.|Está al lado de la casa.",
            "house",
          ],
          ["Je tam pes?", "Is there a dog?", "¿Hay un perro?", "🐶"],
          ["Ano, je tam pes.", "Yes, there is a dog.", "Sí, hay un perro.", "🐶"],
          ["Kolik je tam psů?", "How many dogs are there?", "¿Cuántos perros hay?", "🔢"],
          ["Kde jsou psi?", "Where are the dogs?", "¿Dónde están los perros?", "🐶"],
        ],
      },
    ],
  },
  {
    t: ["Describing", "Describir", "Popis"],
    story: [
      "Big, small, new, old – describe things.",
      "Grande, pequeño, nuevo, viejo – describe las cosas.",
      "Velký, malý, nový, starý – popiš věci.",
    ],
    lv: [
      {
        t: ["Big and small", "Grande y pequeño", "Velký a malý"],
        it: [
          ["velký", "big", "grande", "🐘"],
          ["malý", "small|little", "pequeño|pequeña", "🐭"],
          ["vysoký", "tall", "alto|alta", "🦒"],
          ["velmi", "very", "muy", "❗"],
          ["hezký", "beautiful|pretty|nice", "bonito|bonita", "🌸"],
          ["šťastný", "happy", "contento|contenta|feliz", "😊"],
        ],
      },
      {
        t: ["New and old", "Nuevo y viejo", "Nový a starý"],
        it: [
          ["dlouhý", "long", "largo|larga", ""], // Z-169 a: přídavná jména bez jednoznačného obrázku – jen slovo
          ["krátký", "short", "corto|corta", ""],
          ["nový", "new", "nuevo|nueva", ""],
          ["starý", "old", "viejo|vieja", ""],
          ["dobrý", "good", "bueno|buena|buen", ""],
          ["špatný", "bad", "malo|mala", ""],
        ],
      },
      {
        t: ["Describing things", "Describir cosas", "Popis věcí"],
        tip: {
          en: "Vlastnost po slovese: The dog is small. Před slovem: a big house. Velmi = very.",
          es: "Vlastnost stojí za slovem a mění koncovku: una casa grande, un perro pequeño. Nálada se říká s estar: está contenta. Bueno před slovem = buen: un buen amigo.",
        },
        it: [
          ["Pes je malý.", "The dog is small.|The dog is little.", "El perro es pequeño.", "🐶"],
          ["Je to velký dům.", "It is a big house.", "Es una casa grande.", "house"],
          ["Žirafa je vysoká.", "The giraffe is tall.", "La jirafa es alta.", "🦒"],
          ["Dům je starý.", "The house is old.", "La casa es vieja.", "🏚️"],
          [
            "Moje sestra je velmi šťastná.",
            "My sister is very happy.",
            "Mi hermana está muy contenta.|Mi hermana es muy feliz.|Mi hermana está muy feliz.",
            "😊",
          ],
          ["Je to dobrý kamarád.", "He is a good friend.", "Es un buen amigo.", "🤝"],
          ["Je to dobrá kamarádka.", "She is a good friend.", "Es una buena amiga.", "🤝"], // Z-143 b
        ],
      },
      {
        t: ["What is it like?", "¿Cómo es?", "Jaké to je?"],
        tip: {
          en: "Is it big? = je to velké? What is he like? = jaký je? Barva: What color is…?",
          es: "¿Es grande? = je to velké? ¿Cómo es? = jaký je? Barva: ¿De qué color es…?",
        },
        it: [
          ["Je to velké?", "Is it big?", "¿Es grande?", "🐘"],
          ["Jaký je?", "What is he like?|What is it like?", "¿Cómo es?|¿Cómo es él?", "🤔"],
          [
            "Je tvůj dům nový?",
            "Is your house new?",
            "¿Tu casa es nueva?|¿Es nueva tu casa?",
            "✨",
          ],
          [
            "Jakou barvu má dům?",
            "What color is the house?|What colour is the house?",
            "¿De qué color es la casa?",
            "🎨",
          ],
          ["Ne, je starý.", "No, it is old.", "No, es viejo.|No, es vieja.", "🏚️"],
          [
            "Je ten pes malý?",
            "Is the dog small?|Is the dog little?",
            "¿El perro es pequeño?|¿Es pequeño el perro?",
            "🐶",
          ],
        ],
      },
    ],
  },
  {
    t: ["I want, I like", "Quiero, me gusta", "Chci a mám rád"],
    story: [
      "Say what you want and what you like.",
      "Di lo que quieres y lo que te gusta.",
      "Řekni, co chceš a co máš rád.",
    ],
    lv: [
      {
        t: ["Verbs", "Verbos", "Slovesa"],
        it: [
          ["chtít", "want|to want", "querer", "🙏"],
          ["mít rád", "like|to like", "gustar", "❤️"],
          ["potřebovat", "need|to need", "necesitar", "❗"],
          ["koupit", "buy|to buy", "comprar", "🛒"],
          ["jíst", "eat|to eat", "comer", "🍽️"],
          ["pít", "drink|to drink", "beber|tomar", "🥤"],
        ],
      },
      {
        t: ["And, but, please", "Y, pero, por favor", "A, ale, prosím"],
        it: [
          ["a", "and", "y", "➕"],
          ["ale", "but", "pero", "↩️"],
          ["nebo", "or", "o", "🔀"],
          ["ne (zápor)", "not|don't", "no", "🚫"],
          ["prosím", "please", "por favor", "🙏"],
          ["děkuji", "thank you|thanks", "gracias", "💐"],
        ],
      },
      {
        t: ["I want, I don't want", "Quiero, no quiero", "Chci, nechci"],
        tip: {
          en: "Chci = I want, mám rád = I like. Zápor: I don't want, I don't like. Chci jíst = I want to eat.",
          es: "Quiero = chci. Me gusta = líbí se mi (mám rád), u více věcí me gustan. Zápor: no quiero, no me gusta.",
        },
        it: [
          ["Chci psa.", "I want a dog.", "Quiero un perro.", "🐶"],
          ["Mám rád psy.", "I like dogs.", "Me gustan los perros.", "❤️"],
          ["Chci jíst.", "I want to eat.", "Quiero comer.", "🍽️"],
          ["Nechci pít.", "I don't want to drink.", "No quiero beber.|No quiero tomar.", "🥤"],
          ["Nemám to rád.", "I don't like it.", "No me gusta.", "👎"],
          ["Chci koupit dům.", "I want to buy a house.", "Quiero comprar una casa.", "house"],
        ],
      },
      {
        t: ["Do you want…?", "¿Quieres…?", "Chceš…?"],
        tip: {
          en: "Do you want…? = chceš? Do you like…? = máš rád? How much is it? = kolik to stojí?",
          es: "¿Quieres…? = chceš? ¿Te gusta…? = líbí se ti? ¿Cuánto cuesta? = kolik to stojí?",
        },
        it: [
          ["Chceš psa?", "Do you want a dog?", "¿Quieres un perro?", "🐶"],
          ["Máš rád psy?", "Do you like dogs?", "¿Te gustan los perros?", "❤️"],
          [
            "Kolik to stojí?",
            "How much is it?|How much does it cost?",
            "¿Cuánto cuesta?|¿Cuánto es?",
            "💰",
          ],
          ["Ano, prosím.", "Yes, please.", "Sí, por favor.", "🙏"],
          ["Ne, děkuji.", "No, thank you.|No, thanks.", "No, gracias.", "💐"],
          ["Co chceš jíst?", "What do you want to eat?", "¿Qué quieres comer?", "🍽️"],
        ],
      },
    ],
  },
  {
    t: ["My day", "Mi día", "Můj den"],
    story: [
      "Today, tomorrow – what you do every day.",
      "Hoy, mañana – lo que haces cada día.",
      "Dnes, zítra – co děláš každý den.",
    ],
    lv: [
      {
        t: ["Time", "Tiempo", "Čas"],
        it: [
          ["dnes", "today", "hoy", "📅"],
          [
            "zítra",
            "tomorrow",
            "mañana",
            "➡️",
            { es: "Mañana = zítra. Ráno se řekne por la mañana." },
          ],
          ["den", "day", "el día", "☀️"],
          ["noc", "night", "la noche", "🌙"],
          [
            "ráno",
            "morning",
            "por la mañana|la mañana",
            "🌅",
            { es: "Pozor: mañana = zítra, por la mañana = ráno. Stejné slovo, jiný význam." },
          ],
          ["týden", "week", "la semana", "🗓️"],
          ["každý", "every", "cada|todos", "🔁"],
          ["čas (kolik je hodin)", "time", "la hora", "⏰"],
        ],
      },
      {
        t: ["Every day", "Cada día", "Každý den"],
        it: [
          ["jít", "go|to go", "ir", "🚶"],
          ["pracovat", "work|to work", "trabajar", "💼"],
          ["spát", "sleep|to sleep", "dormir", "😴"],
          ["bydlet", "live|to live", "vivir", "🏠"],
          ["číst", "read|to read", "leer", "📖"],
          ["hrát", "play|to play", "jugar", "🎲"],
        ],
      },
      {
        t: ["What I do", "Qué hago", "Co dělám"],
        tip: {
          en: "Přítomný čas: I work, you work – ale he / she works (přidej -s). Ráno = in the morning, v noci = at night.",
          es: "Koncovky podle osoby: trabajo, trabajas, trabaja; vivo, vives, vive. Nepravidelné: duermo (spím), voy (jdu).",
        },
        it: [
          [
            "Každý den pracuji.",
            "I work every day.|Every day I work.",
            "Trabajo todos los días.|Todos los días trabajo.",
            "💼",
          ],
          ["Ona tady bydlí.", "She lives here.", "Ella vive aquí.|Vive aquí.", "🏠"],
          [
            "V noci spím.",
            "I sleep at night.|At night I sleep.",
            "Duermo por la noche.|Por la noche duermo.",
            "🌙",
          ],
          [
            "Ráno čtu.",
            "I read in the morning.|In the morning I read.",
            "Leo por la mañana.|Por la mañana leo.",
            "📖",
          ],
          [
            "Každý den chodím do školy.",
            "I go to school every day.|Every day I go to school.",
            "Voy a la escuela todos los días.|Todos los días voy a la escuela.",
            "🏫",
          ],
          [
            "Můj otec pracuje v obchodě.",
            "My father works in a shop.|My dad works in a shop.|My father works in a store.",
            "Mi padre trabaja en una tienda.",
            "🏪",
          ],
        ],
      },
      {
        t: ["When?", "¿Cuándo?", "Kdy?"],
        tip: {
          en: "Otázka: Do you work? Does she live here? (u he / she does). Kdy = when, kde = where.",
          es: "Otázka jen s otazníky: ¿Trabajas todos los días? Kdy = cuándo, kde = dónde.",
        },
        it: [
          ["Kdy pracuješ?", "When do you work?", "¿Cuándo trabajas?", "🕐"],
          ["Kde bydlíš?", "Where do you live?", "¿Dónde vives?", "🏠"],
          ["Kolik je hodin?", "What time is it?", "¿Qué hora es?", "⏰"],
          ["Pracuješ každý den?", "Do you work every day?", "¿Trabajas todos los días?", "💼"],
          ["Bydlí tady?", "Does he live here?|Does she live here?", "¿Vive aquí?", "🏠"],
          [
            "Co čteš?",
            "What do you read?|What are you reading?",
            "¿Qué lees?|¿Qué estás leyendo?",
            "📖",
          ],
        ],
      },
    ],
  },
  {
    t: ["In town", "En la ciudad", "Ve městě"],
    story: [
      "Find your way around town.",
      "Encuentra el camino por la ciudad.",
      "Najdi cestu po městě.",
    ],
    lv: [
      {
        t: ["Places in town", "Lugares", "Místa ve městě"],
        it: [
          ["nádraží", "station", "la estación", "🚉"],
          ["park", "park", "el parque", "🌳"],
          ["nemocnice", "hospital", "el hospital", "🏥"],
          ["kavárna", "café|cafe|coffee shop", "la cafetería|el café", "☕"],
          ["autobus", "bus", "el autobús", "🚌"],
          ["auto", "car", "el coche|el carro|el auto", "🚗"],
        ],
      },
      {
        t: ["Directions", "Direcciones", "Směry"],
        it: [
          ["vlevo", "left|on the left", "a la izquierda|izquierda", "⬅️"],
          ["vpravo", "right|on the right", "a la derecha|derecha", "➡️"],
          ["rovně", "straight on|straight ahead|straight", "todo recto|recto", "⬆️"],
          ["daleko", "far|far away", "lejos", "🏔️"],
          ["zahnout", "turn|to turn", "girar", "↪️"],
          ["promiňte", "excuse me", "perdón|disculpe", "🙇"],
        ],
      },
      {
        t: ["Which way", "Por dónde", "Kudy kam"],
        tip: {
          en: "Rozkaz = jen sloveso: Go left. Turn right. Go straight on.",
          es: "Rozkaz: Gira a la izquierda. Sigue todo recto. Blízko / daleko se říká s estar: está cerca.",
        },
        it: [
          [
            "Park je blízko.",
            "The park is near.|The park is close.",
            "El parque está cerca.",
            "🌳",
          ],
          [
            "Nemocnice je daleko.",
            "The hospital is far.|The hospital is far away.",
            "El hospital está lejos.",
            "🏥",
          ],
          ["Jdi doleva.", "Go left.|Turn left.", "Gira a la izquierda.|Ve a la izquierda.", "⬅️"],
          ["Zahni doprava.", "Turn right.", "Gira a la derecha.", "➡️"],
          [
            "Jdi rovně.",
            "Go straight on.|Go straight ahead.|Go straight.",
            "Sigue todo recto.|Ve todo recto.|Sigue recto.",
            "⬆️",
          ],
          [
            "Autobus je vedle kavárny.",
            "The bus is next to the café.|The bus is next to the cafe.",
            "El autobús está al lado de la cafetería.|El autobús está al lado del café.",
            "🚌",
          ],
        ],
      },
      {
        t: ["Asking the way", "Preguntar el camino", "Ptát se na cestu"],
        tip: {
          en: "Excuse me, where is…? Is it far? – No, it is near.",
          es: "Perdón, ¿dónde está…? ¿Está lejos? – No, está cerca.",
        },
        it: [
          [
            "Promiňte, kde je nádraží?",
            "Excuse me, where is the station?",
            "Perdón, ¿dónde está la estación?|Disculpe, ¿dónde está la estación?",
            "🚉",
          ],
          ["Je to daleko?", "Is it far?", "¿Está lejos?", "🏔️"],
          ["Ne, je to blízko.", "No, it is near.|No, it is close.", "No, está cerca.", "📍"],
          ["Kde je autobus?", "Where is the bus?", "¿Dónde está el autobús?", "🚌"],
          [
            "Je park vlevo?",
            "Is the park on the left?",
            "¿El parque está a la izquierda?|¿Está el parque a la izquierda?",
            "⬅️",
          ],
          [
            "Je nemocnice blízko?",
            "Is the hospital near?|Is the hospital close?",
            "¿El hospital está cerca?|¿Está cerca el hospital?",
            "🏥",
          ],
        ],
      },
    ],
  },
  {
    t: ["I can", "Sé y puedo", "Umím a můžu"],
    story: [
      "What can you do? The last chapter of A1!",
      "¿Qué sabes hacer? ¡El último capítulo de A1!",
      "Co umíš? Poslední kapitola A1!",
    ],
    lv: [
      {
        t: ["Free time", "Tiempo libre", "Volný čas"],
        it: [
          ["hudba", "music", "la música", "🎵"],
          ["sport", "sport|sports", "el deporte", "⚽"],
          ["film", "film|movie", "la película", "🎬"],
          ["kniha", "book", "el libro", "📕"],
          ["hra", "game", "el juego", "🎮"],
          ["oslava", "party", "la fiesta", "🎉"],
        ],
      },
      {
        t: ["What I can do", "Lo que sé hacer", "Co umím"],
        it: [
          ["plavat", "swim|to swim", "nadar", "🏊"],
          ["zpívat", "sing|to sing", "cantar", "🎤"],
          ["vařit", "cook|to cook", "cocinar", "🍳"],
          ["mluvit", "speak|to speak|talk", "hablar", "🗣️"],
          ["pomoct", "help|to help", "ayudar", "🤝"],
          ["moct", "can|be able to", "poder", "💪"],
        ],
      },
      {
        t: ["I can swim", "Sé nadar", "Umím plavat"],
        tip: {
          en: "Umím / můžu = I can + sloveso: I can swim. Zápor: I can't.",
          es: "Umím = sé (saber): Sé nadar. Můžu = puedo (poder). Zápor: no sé, no puedo.",
        },
        it: [
          ["Umím plavat.", "I can swim.", "Sé nadar.", "🏊"],
          ["On umí vařit.", "He can cook.", "Él sabe cocinar.|Sabe cocinar.", "🍳"],
          ["Neumím zpívat.", "I can't sing.|I cannot sing.", "No sé cantar.", "🎤"],
          [
            "Mluvím česky.",
            "I speak Czech.|I can speak Czech.",
            "Hablo checo.|Sé hablar checo.|Puedo hablar checo.",
            "🗣️",
          ], // 13. 12. (Jakub): hovorově „mluvím“ = „umím mluvit“, uznává se obojí
          ["Mám rád hudbu.", "I like music.", "Me gusta la música.", "🎵"],
          [
            "Čtu knihu.",
            "I read a book.|I am reading a book.",
            "Leo un libro.|Estoy leyendo un libro.",
            "📕",
          ],
        ],
      },
      {
        t: ["Can you…?", "¿Puedes…?", "Můžeš…?"],
        tip: {
          en: "Can you…? = můžeš? / umíš? Odpověď: Yes, I can. / No, I can't. Can je pro všechny stejné: I can, she can, they can. Otázka prohozením: Can she swim?",
          es: "¿Puedes…? = můžeš? ¿Sabes…? = umíš (něco se naučit). Odpověď: Sí, puedo. / No, no puedo.",
        },
        it: [
          ["Můžeš mi pomoct?", "Can you help me?", "¿Puedes ayudarme?|¿Me puedes ayudar?", "🤝"],
          ["Umíš plavat?", "Can you swim?", "¿Sabes nadar?", "🏊"],
          ["Ano, můžu.", "Yes, I can.", "Sí, puedo.", "👍"],
          ["Ne, nemůžu.", "No, I can't.|No, I cannot.", "No, no puedo.", "👎"],
          ["Umí plavat?", "Can she swim?|Can he swim?", "¿Sabe nadar?", "🏊"],
          ["Umíš číst?", "Can you read?", "¿Sabes leer?", "📖"],
        ],
      },
    ],
  },
];
