// Nákup jako rozhovor (obchod a trh).

// ── nákup jako rozhovor ──
const STAGES = [
  "výběr ze 3 s překladem",
  "výběr ze 4",
  "doplň slovo",
  "napiš s nápovědou",
  "napiš sám",
];
function converse(item, onBought, practice) {
  const c = C(),
    Lg = L();
  if (!c.b.shop)
    return info(
      bi({ en: "You need a shop", es: "Necesitas una tienda", cs: "Potřebuješ obchod" }),
      bi({
        en: "Build a shop first (level 6).",
        es: "Primero construye una tienda (nivel 6).",
        cs: "Nejdřív postav obchod (level 6).",
      }),
    );
  if (!practice && c.coins < item.price)
    return info(
      bi({ en: "Not enough coins", es: "No tienes suficientes monedas", cs: "Málo mincí" }),
      `${item.price} 🪙 · ${bi({ en: `You have ${c.coins}.`, es: `Tienes ${c.coins}.`, cs: `Máš ${c.coins}.` })}<br>${shortTxt(item.price)}`, // Z-175 g
    );
  const stage = Math.min(c.buys || 0, 4),
    nm = item[Lg],
    NAMES = nm.map((x) => noAcc(norm(x).t));
  const full =
    Lg === "en"
      ? `${item.enA || (/^[aeiou]/i.test(nm[0]) ? "an" : "a")} ${nm[0]}` // Z-166 „some blue curtains“
      : `${item.esA} ${nm[0]}`;
  const re = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    NM = `(${NAMES.map(re).join("|")})`;
  const n = (s) => noAcc(norm(s).t);
  const T1 =
    Lg === "en"
      ? new RegExp(
          `^((hello|hi|good morning|good afternoon|good evening) )?(i want to buy|i would like to buy|id like to buy|i want|i would like|id like|can i have|can i buy|i need)( (a|an|the|some))? ${NM}( please)?$`,
        )
      : new RegExp(
          `^((hola|buenos dias|buenas tardes|buenas) )?(quiero comprar|quisiera comprar|me gustaria comprar|quiero|quisiera|me gustaria|necesito)( (un|una|unos|unas|el|la|los|las))? ${NM}( por favor)?$`,
        );
  const T2 =
    Lg === "en"
      ? /^(here you are|here you go|here it is|thank you|thanks)( (thank you|thanks|here you are|here you go))?$/
      : /^(aqui tiene|aqui tienes|aqui esta|gracias)( (gracias|aqui tiene|aqui tienes))?$/;
  const T3r = Lg === "en" ? /(goodbye|bye|see you)/ : /(adios|hasta luego|hasta pronto|chao)/;
  const SK =
    Lg === "en"
      ? [
          ["Hello! Can I help you?", "Dobrý den! Můžu vám pomoct?"],
          [`Here you are. It is ${item.price} coins.`, `Tady máte. Stojí to ${item.price} mincí.`],
          ["Thank you! Goodbye!", "Děkuji! Na shledanou!"],
        ]
      : [
          ["¡Hola! ¿En qué puedo ayudarle?", "Dobrý den! Můžu vám pomoct?"],
          [`Aquí tiene. Son ${item.price} monedas.`, `Tady máte. Stojí to ${item.price} mincí.`],
          ["¡Gracias! ¡Adiós!", "Děkuji! Na shledanou!"],
        ];
  const U =
    Lg === "en"
      ? [
          {
            t: `Hello! I want to buy ${full}.`,
            cs: `Dobrý den! Chci koupit ${item.cs4}.`,
            pre: `Hello! I want to buy ${full.split(" ")[0]} `,
            post: ".",
            blank: (x) => NAMES.includes(n(x).replace(/^(a|an|the) /, "")),
            test: (x) => T1.test(n(x)),
            d: [
              [`Goodbye! I want to sell ${full}.`, `Na shledanou! Chci prodat ${item.cs4}.`],
              [`Hello! I am ${full}.`, `Ahoj! Já jsem ${item.cs}.`],
              [`Where is the ${nm[0]}?`, `Kde je ${item.cs}?`],
            ],
          },
          {
            t: "Here you are.",
            cs: "Tady máte (podávám peníze).",
            pre: "Here you ",
            post: ".",
            blank: (x) => ["are", "go"].includes(n(x)),
            test: (x) => T2.test(n(x)),
            d: [
              ["I am hungry.", "Mám hlad."],
              ["Where is the shop?", "Kde je obchod?"],
              ["How old are you?", "Kolik ti je let?"],
            ],
          },
          {
            t: "Goodbye!",
            cs: "Na shledanou!",
            pre: "",
            post: "!",
            blank: (x) => ["goodbye", "bye"].includes(n(x)),
            test: (x) => T3r.test(n(x)),
            d: [
              ["Hello!", "Ahoj!"],
              ["How much is it?", "Kolik to stojí?"],
              ["I want a dog.", "Chci psa."],
            ],
          },
        ]
      : [
          {
            t: `¡Hola! Quiero comprar ${full}.`,
            cs: `Dobrý den! Chci koupit ${item.cs4}.`,
            pre: `¡Hola! Quiero comprar ${item.esA} `,
            post: ".",
            blank: (x) => NAMES.includes(n(x).replace(/^(un|una|el|la) /, "")),
            test: (x) => T1.test(n(x)),
            d: [
              [`¡Adiós! Quiero vender ${full}.`, `Na shledanou! Chci prodat ${item.cs4}.`],
              [`¡Hola! Soy ${full}.`, `Ahoj! Já jsem ${item.cs}.`],
              [`¿Dónde está ${item.esD} ${nm[0]}?`, `Kde je ${item.cs}?`],
            ],
          },
          {
            t: "Aquí tiene.",
            cs: "Tady máte (podávám peníze).",
            pre: "Aquí ",
            post: ".",
            blank: (x) => ["tiene", "tienes"].includes(n(x)),
            test: (x) => T2.test(n(x)),
            d: [
              ["Tengo hambre.", "Mám hlad."],
              ["¿Dónde está la tienda?", "Kde je obchod?"],
              ["¿Cuántos años tienes?", "Kolik ti je let?"],
            ],
          },
          {
            t: "¡Adiós!",
            cs: "Na shledanou!",
            pre: "¡",
            post: "!",
            blank: (x) => ["adios", "hasta luego"].includes(n(x)),
            test: (x) => T3r.test(n(x)),
            d: [
              ["¡Hola!", "Ahoj!"],
              ["¿Cuánto cuesta?", "Kolik to stojí?"],
              ["Quiero un perro.", "Chci psa."],
            ],
          },
        ];
  // Z-178 b: rozhovor roste s levely trhu – prodavač se ptá víc (jen gramatika, kterou hráč už má)
  const mk = (i) => tDone("market", i),
    xS = [],
    xU = [];
  const step2 = (seller, user) => (xS.push(seller), xU.push(user));
  if (mk(5))
    step2(
      Lg === "en" ? ["How many?", "Kolik?"] : ["¿Cuántos?", "Kolik?"],
      Lg === "en"
        ? {
            t: "One, please.",
            cs: "Jeden, prosím.",
            pre: "One, ",
            post: ".",
            blank: (x) => n(x) === "please",
            test: (x) => /^(one|1|just one)( please)?$/.test(n(x)),
            d: [
              ["Two dogs.", "Dva psi."],
              ["I am fine.", "Mám se dobře."],
              ["Where is it?", "Kde to je?"],
            ],
          }
        : {
            t: "Uno, por favor.",
            cs: "Jeden, prosím.",
            pre: "Uno, por ",
            post: ".",
            blank: (x) => n(x) === "favor",
            test: (x) => /^(uno|una|1|solo uno|solo una)( por favor)?$/.test(n(x)),
            d: [
              ["Dos perros.", "Dva psi."],
              ["Estoy bien.", "Mám se dobře."],
              ["¿Dónde está?", "Kde to je?"],
            ],
          },
    );
  if (mk(8))
    step2(
      Lg === "en"
        ? ["Do you want a bag?", "Chcete tašku?"]
        : ["¿Quiere una bolsa?", "Chcete tašku?"],
      Lg === "en"
        ? {
            t: "No, thank you.",
            cs: "Ne, děkuju.",
            pre: "No, thank ",
            post: ".",
            blank: (x) => n(x) === "you",
            test: (x) => /^(no|yes)( please| thank you| thanks)+$|^(no|yes)$/.test(n(x)),
            d: [
              ["I am a bag.", "Jsem taška."],
              ["Where is the bag?", "Kde je taška?"],
              ["Good morning!", "Dobré ráno!"],
            ],
          }
        : {
            t: "No, gracias.",
            cs: "Ne, děkuju.",
            pre: "No, ",
            post: ".",
            blank: (x) => n(x) === "gracias",
            test: (x) => /^(no|si)( por favor| gracias)*$/.test(n(x)),
            d: [
              ["Soy una bolsa.", "Jsem taška."],
              ["¿Dónde está la bolsa?", "Kde je taška?"],
              ["¡Buenos días!", "Dobré ráno!"],
            ],
          },
    );
  if (mk(9))
    step2(
      Lg === "en" ? ["Anything else?", "Ještě něco?"] : ["¿Algo más?", "Ještě něco?"],
      Lg === "en"
        ? {
            t: "No, that is all.",
            cs: "Ne, to je všechno.",
            pre: "No, that is ",
            post: ".",
            blank: (x) => n(x) === "all",
            test: (x) => /^no( that is all| thats all| thank you| thanks)*$/.test(n(x)),
            d: [
              ["Yes, I am all.", "Ano, jsem všechno."],
              ["How old are you?", "Kolik ti je let?"],
              ["It is a cat.", "To je kočka."],
            ],
          }
        : {
            t: "No, eso es todo.",
            cs: "Ne, to je všechno.",
            pre: "No, eso es ",
            post: ".",
            blank: (x) => n(x) === "todo",
            test: (x) => /^no( eso es todo| es todo| gracias)*$/.test(n(x)),
            d: [
              ["Sí, soy todo.", "Ano, jsem všechno."],
              ["¿Cuántos años tienes?", "Kolik ti je let?"],
              ["Es un gato.", "To je kočka."],
            ],
          },
    );
  if (xS.length) {
    SK.splice(1, 0, ...xS);
    U.splice(1, 0, ...xU);
  }
  // po L10 (Rozhovor u stánku) prodavač vrací drobné
  if (mk(9)) {
    const L_ = SK.length - 1;
    SK[L_] =
      Lg === "en"
        ? ["Here is your change. Thank you! Goodbye!", "Tady máte drobné. Děkuji! Na shledanou!"]
        : ["Aquí tiene su cambio. ¡Gracias! ¡Adiós!", "Tady máte drobné. Děkuji! Na shledanou!"];
  }
  let step = 0,
    tries = 0;
  const log = [];
  const skB = (k) =>
    `<div class="cb k"><span>${esc(SK[k][0])}</span>${stage <= 1 ? `<small>${esc(SK[k][1])}</small>` : ""}</div>`;
  log.push(skB(0));
  function draw() {
    const u = U[step];
    let inp = "";
    if (stage <= 1) {
      const opts = shuffle(
        [[u.t, u.cs, 1]].concat(shuffle(u.d.slice()).slice(0, stage === 0 ? 2 : 3)),
      );
      inp = `<div class="opts">${opts.map((o) => `<button class="opt" data-ok="${o[2] || 0}">${esc(o[0])}${stage === 0 ? `<small>${esc(o[1])}</small>` : ""}</button>`).join("")}</div>`;
    } else if (stage === 2)
      inp = `<div class="fill">${esc(u.pre)}<input class="bl ain" autocomplete="off" autocapitalize="off" spellcheck="false" lang="${Lg}">${esc(u.post)}</div><button class="btn wide" id="cOk">${ui("ok")}</button>`;
    else
      inp = `${
        stage === 3
          ? `<p class="pokyn">Nápověda: <b>${esc(
              u.t
                .split(" ")
                .map((w) => w.replace(/^([¡¿]?.).*?([.!?]?)$/, "$1…$2"))
                .join(" "),
            )}</b> · ${esc(u.cs)}</p>`
          : `<p class="pokyn" id="cHint">💡 <a href="#" id="cShow">Ukázat, co mám říct česky</a></p>`
      }<textarea rows="1" class="ain" lang="${Lg}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea><button class="btn wide" id="cOk">${ui("ok")}</button>`;
    openModal(
      `<div class="shopk"><div class="sk">${A.CRIT[1]}</div><div class="skh"><b>${bi({ en: "Shopping", es: "De compras", cs: "Nákup" })}</b><span class="small">Nákup č. ${(c.buys || 0) + 1} · ${STAGES[stage]} · ${esc(nm[0])} ${item.price} 🪙 · máš ${c.coins} 🪙</span></div></div>
 <div class="chat">${log.join("")}</div><p class="amsg"></p>${inp}<button class="btn ghost wide" data-close style="margin-top:8px">${ui("close")}</button>`,
      (b) => {
        const msg = b.querySelector(".amsg");
        const good = (text) => {
          log.push(`<div class="cb u">${esc(text)}</div>`);
          step++;
          tries = 0;
          if (step < U.length) {
            log.push(skB(step));
            A.say(SK[step][0]);
            draw();
          } else finish();
        };
        const bad = (el) => {
          tries++;
          if (el) {
            el.classList.remove("shake");
            void el.offsetWidth;
            (el.classList.add("shake"), SND.play("wrong"));
          }
          msg.innerHTML = tries >= 2 ? `Správně: <b>${esc(u.t)}</b>` : "Zkus to znovu.";
        };
        b.querySelectorAll(".opt").forEach(
          (o) =>
            (o.onclick = () => {
              if (o.dataset.ok === "1") good(u.t);
              else {
                o.classList.add("wrong");
                bad();
              }
            }),
        );
        const ok = b.querySelector("#cOk"),
          ta = b.querySelector(".ain");
        if (ok) {
          const go = () => {
            const v = ta.value;
            if (!v.trim()) return;
            if (stage === 2 ? u.blank(v) : u.test(v))
              good(stage === 2 ? u.pre + v.trim() + u.post : v.trim());
            else bad(ta);
          };
          ok.onclick = go;
          autoOk(ta, (v) => !!v.trim() && (stage === 2 ? u.blank(v) : u.test(v)), go);
          ta.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              go();
            }
          });
          setTimeout(() => ta.focus(), 50);
        }
        const sh = b.querySelector("#cShow");
        if (sh)
          sh.onclick = (e) => {
            e.preventDefault();
            b.querySelector("#cHint").textContent = "💡 " + u.cs;
          };
        const ch = b.querySelector(".chat");
        ch.scrollTop = ch.scrollHeight;
      },
    );
  }
  function finish() {
    if (practice) {
      log.push(skB(SK.length - 1));
      save();
      openModal(
        `<div class="chat">${log.join("")}</div><h2>${bi({ en: "Well done!", es: "¡Muy bien!", cs: "Výborně!" })}</h2><p>Rozhovor zvládnutý. Teď už můžeš v obchodě opravdu nakupovat.</p><button class="btn wide" data-close>${ui("close")}</button>`,
      );
      return onBought();
    }
    c.coins -= item.price;
    c.buys = (c.buys || 0) + 1;
    c.own = c.own || {};
    onBought();
    save();
    log.push(skB(SK.length - 1));
    openModal(
      `<div class="chat">${log.join("")}</div><h2>${bi({ en: "You bought it!", es: "¡Lo has comprado!", cs: "Koupeno!" })}</h2><p>${esc(nm[0])} · −${item.price} 🪙</p><p class="pokyn">Další nákup bude těžší: ${STAGES[Math.min(c.buys, 4)]}.</p><button class="btn wide" data-close>${ui("close")}</button>`,
    );
    render();
  }
  A.say(SK[0][0]);
  draw();
}
