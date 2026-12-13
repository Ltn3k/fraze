// Mazlíček: výběr klepnutím (Z-96), krmení, obrazovka mazlíčka.

// Z-96 výběr mazlíčka klepnutím na obrázek (psaní jen jako bonus); okno nejde zavřít bez výběru, jinak čeká dárek 🎁 na mapě
// Z-159 b: po pojmenování (konec kap. 1 a dne 1) krátké hezké okno s háčkem na zítřek
function petHome(kind, nm, then) {
  const f = kind === "cat";
  openModal(
    `<div class="pethome"><img src="img/anim/${kind}.webp" alt=""><h2>${f ? "🐱" : "🐶"} ${esc(nm)} je doma!</h2><p>Dnes si zvyká na nový domov. Zítra ráno bude mít hlad – nakrm ${f ? "ji" : "ho"} a pak si spolu hrajte. Těší se na tebe!</p><button class="btn wide" id="phok">Dobrou noc, ${esc(nm)}!</button></div>`,
    (b) =>
      (b.querySelector("#phok").onclick = () => {
        closeModal();
        then && then();
      }),
  );
}
function adopt() {
  const c = C(),
    Lg = L(),
    W = {
      dog: { en: "dog", es: "el perro", cs: "pes" },
      cat: { en: "cat", es: "el gato", cs: "kočka" },
    };
  const name = (kind) => {
    openModal(
      `<div class="petpick one"><img src="img/anim/${kind}.webp" alt="${kind}"></div><h2>${bi({ en: "What is its name?", es: "¿Cómo se llama?", cs: "Jak se jmenuje?" })}</h2><input class="tin" id="petName" maxlength="16" placeholder="${kind === "dog" ? "Rex" : "Micka"}"><button class="btn wide" id="petOk">${ui("ok")}</button>`,
      (b) => {
        const go = () => {
          const nm = b.querySelector("#petName").value.trim() || (kind === "dog" ? "Rex" : "Micka");
          c.pet = { kind, name: nm, h: 100, ts: 0, fed: CLOCK.today() };
          dayEndPet(); // Z-132 den 1 končí mazlíčkem
          if (c.onb && c.onb < 3) c.onb = 3; // Z-160 seznámení končí s mazlíčkem; den 2 vede ranní okno
          save();
          closeModal();
          render();
          SND.animal(kind);
          party(
            bi({ en: "NEW FRIEND", es: "NUEVO AMIGO", cs: "NOVÝ PARŤÁK" }),
            esc(nm),
            bi(
              kind === "dog"
                ? { en: "This is your dog!", es: "¡Este es tu perro!", cs: "Tohle je tvůj pes!" }
                : {
                    en: "This is your cat!",
                    es: "¡Este es tu gato!",
                    cs: "Tohle je tvoje kočka!",
                  },
            ),
            `<img src="img/cards/${kind}.webp" alt="" style="width:100%;height:100%;object-fit:contain">`,
            3200,
          ).then(() => petHome(kind, nm, () => storyModal(C().lv)));
        };
        b.querySelector("#petOk").onclick = go;
        b.querySelector("#petName").addEventListener("keydown", (e) => {
          if (e.key === "Enter") go();
        });
        setTimeout(() => b.querySelector("#petName")?.focus(), 50);
      },
      "lock",
    );
  };
  openModal(
    `<h2>🎁 ${bi({ en: "Your reward: a pet!", es: "Tu premio: ¡una mascota!", cs: "Odměna: mazlíček!" })}</h2><p class="pokyn" style="text-align:center">Klepni na toho, kterého chceš.</p>
<div class="petpick2">${["dog", "cat"].map((k) => `<button class="ppk" data-k="${k}"><img src="img/cards/${k}.webp" alt=""><b>${esc(W[k][Lg] || W[k].en)}</b><small>${W[k].cs}</small></button>`).join("")}</div>
<button class="btn ghost wide" id="ppw" style="margin-top:10px">✏️ ${bi({ en: "Try to write it", es: "Intenta escribirlo", cs: "Zkus to napsat (bonus)" })}</button>`,
    (b) => {
      b.querySelectorAll(".ppk").forEach(
        (x) =>
          (x.onclick = () => {
            SND.animal(x.dataset.k);
            x.classList.add("on");
            setTimeout(() => name(x.dataset.k), 350);
          }),
      );
      b.querySelector("#ppw").onclick = () => {
        const ans =
          Lg === "es"
            ? {
                dog: ["el perro", "perro", "quiero un perro"],
                cat: ["el gato", "gato", "la gata", "quiero un gato"],
              }
            : { dog: ["dog", "a dog", "I want a dog"], cat: ["cat", "a cat", "I want a cat"] };
        askWord({
          title: bi({
            en: "A dog or a cat?",
            es: "¿Un perro o un gato?",
            cs: "Pes, nebo kočka?",
          }),
          top: `<div class="petpick"><img src="img/cards/dog.webp" alt="dog"><img src="img/cards/cat.webp" alt="cat"></div>`,
          cs: "pes / kočka",
          srsOff: true, // 7. 12. (beta): „pes / kočka“ nepatří do opakování (krmení), jen slovo mazlíčka
          answers: ans.dog.concat(ans.cat),
          okHtml: `${ui("adopt")} 🎁`,
          onOk: (r) => {
            earn(5, "main");
            name(ans.dog.includes(r.a) ? "dog" : "cat");
          },
        });
        setTimeout(() => {
          modal.classList.add("lock");
          mbody.insertAdjacentHTML(
            "beforeend",
            `<button class="btn ghost wide" id="ppBack" style="margin-top:8px">← Vybrat klepnutím na obrázek</button>`,
          );
          mbody.querySelector("#ppBack").onclick = () => adopt();
        }, 0);
      };
    },
    "lock",
  );
}
function petModal() {
  const c = C(),
    p = c.pet;
  if (!p) return;
  const h = hunger(),
    fed = petHungry();
  const feed = (v) => {
    p.h = Math.min(100, hunger() + v);
    p.ts = CLOCK.now();
    save();
    A.toast(pick(["Mňam!", "Ňam ňam!", L() === "es" ? "¡Gracias!" : "Thank you!"]));
    petModal();
    render();
  };
  openModal(
    `<div class="petpick"><img src="img/map/${p.kind === "cat" ? "cat" : "dog"}.webp" alt="" class="${h < 40 ? "" : "happy"}"></div><h2>${esc(p.name)}</h2>
${
  fed
    ? `<p class="pokyn">${esc(p.name)} má ráno hlad. Nakrmíš ho tím, že zopakuješ 10 slov a vět (asi 5 minut).</p>
<button class="btn wide" data-f="review">🐾 Nakrmit – zopakovat 10 slov a vět</button>`
    : `<p>${bi({ en: "Your pet is happy.", es: "Tu mascota está feliz.", cs: "Mazlíček je spokojený." })}</p>`
}
<button class="btn ghost wide" data-close style="margin-top:12px">${ui("close")}</button>`,
    (b) => {
      b.querySelectorAll("[data-f]").forEach(
        (btn) =>
          (btn.onclick = () => {
            closeModal();
            petFeed(); // Z-132 krmení = opakování 10 slov a vět
          }),
      );
    },
  );
}
// ── mazlíček ──
const FURC = {
  brown: null,
  white: { fur: "#f2efe8", head: "#fffdf8", leg: "#e3ddd2", ear: "#d8cfc2", tail: "#e3ddd2" },
  black: { fur: "#3a3a3a", head: "#4a4a4a", leg: "#2a2a2a", ear: "#1a1a1a", tail: "#2a2a2a" },
};
const PAL2 = {
  ear: "#1a1a1a",
  eye: "#3b6fd8",
  paw: "#ffffff",
  tongue: "#e0614f",
  nose: "#e0614f",
  fur: "#b87a40",
  head: "#c98b4f",
  leg: "#a86f3a",
  tail: "#b87a40",
};
// Z-165 věci pro mazlíčka (content/petshop.js)
function petItem(id) {
  const k = (C().pet || {}).kind === "cat" ? "cat" : "dog";
  return petShop(k).find((x) => x.id === id) || PETSHOP[0];
}
function renderPetV() {
  const c = C(),
    own = c.own || (c.own = {}),
    p = c.pet,
    Lg = L();
  if (!p) {
    view = "map";
    return render();
  }
  const i = tCur("pet"),
    T = TOPIC.pet[i];
  hubAuto("pet");
  // Z-179 a: úvodní obrazovka – mazlíček, Level, ▶ Učit se, čipy Nakrmit / Věci a obojek / Hry
  const kk0 = p.kind === "cat" ? "cat" : "dog",
    things = petShop(p.kind).some((x) => own[x.id]);
  const chips = [
    petHungry()
      ? `<button class="hchip feedbar gold" data-act="feed" type="button">🍖<span><b>Nakrmit</b><small>${esc(p.name)} má ${missedDays() ? "velký " : ""}hlad · zopakuj ${petN()} slov a vět</small></span></button>`
      : "",
    things
      ? hubChip(
          "pet-things",
          cpic(`collar-${kk0}-default`, "🎀", "hci"),
          bi({ en: "Things", es: "Cosas", cs: "Věci a obojek" }),
        )
      : "",
    hubChip("games-pet", "🎮", bi({ en: "Games", es: "Juegos", cs: "Hry" })),
  ].join("");
  body().innerHTML = `${topHead(p.name, "", `<div class="bchips"></div>`)}${hubHTML("pet", p.name, petScene(p.kind), chips)}`;
  const locked = lockCard("pet"); // Z-155 zamčený level: zešedlá scéna s důvodem
  const tg = withLabel(T.targets(p.kind));
  topicGame($("#game"), {
    locked,
    gb: "pet",
    key: tKey("pet", i),
    sents: T.sents,
    qa: T.qa,
    vb: [0, 0, 300, 400],
    targets: tg,
    svg: () => petScene(p.kind),
    tap: nounLevel(tg),
    parts: partsOf(PETP[p.kind === "cat" ? "cat" : "dog"]),
    areas: p.kind === "cat" ? "pet-cat" : "pet-dog",
    onDone: () =>
      topicDone(
        "pet",
        i,
        `${ui("level")} ${i + 1} ✓`,
        bi(
          [
            {
              en: `Well done! ${p.name} is happy.`,
              es: `¡Muy bien! ${p.name} está contento.`,
              cs: `Výborně! ${p.name} má radost.`,
            }, // Z-147 věci pro mazlíčka jsou v Obchodě
            {
              en: `Now you can choose ${p.name}'s color!`,
              es: `¡Ya puedes elegir el color de ${p.name}!`,
              cs: `Teď můžeš vybrat barvu srsti!`,
            },
            {
              en: `${p.name} loves the new ball!`,
              es: `¡A ${p.name} le encanta la pelota!`,
              cs: `${p.name} má radost z míče!`,
            },
            {
              en: "Great! More levels soon.",
              es: "¡Genial! Pronto más niveles.",
              cs: "Výborně! Další levely brzy.",
            },
          ][i] || { en: "Great job!", es: "¡Muy bien!", cs: "Výborně!" },
        ),
        `<img src="img/map/${p.kind === "cat" ? "cat" : "dog"}.webp" alt="" style="width:100%;height:100%;object-fit:contain">`,
      ),
  });
}
// Z-179 věci a obojek jako okno z úvodní obrazovky mazlíčka
function petThingsModal() {
  const c = C(),
    own = c.own || (c.own = {}),
    p = c.pet;
  if (!p) return;
  // Z-147 nákup věcí pro mazlíčka je v Obchodě (polička „Pro mazlíčka“); tady se jen ukazují
  const cards = [];
  const got = petShop(p.kind).filter((x) => own[x.id] && !x.col);
  if (got.length)
    cards.push(
      `<div class="ccard slim"><div><b>${bi({ en: `${p.name}'s things`, es: `Cosas de ${p.name}`, cs: `Věci, které ${p.name} má` })}</b><span>${got.map((f) => esc(f.cs)).join(", ")}</span></div></div>`,
    );
  // Z-167 c koupené obojky: přepínání barev (i zpět na výchozí)
  const kk = p.kind === "cat" ? "cat" : "dog",
    cols = petShop(kk).filter((x) => x.col && own[x.id]);
  if (cols.length) {
    const cur = p.col || "",
      opt = [{ col: "", cs: COLLAR[kk].def[0], card: `collar-${kk}-default` }, ...cols];
    cards.push(
      `<div class="ccard slim"><div><b>${bi({ en: "Collar", es: "Collar", cs: "Obojek" })}</b><div class="colsw">${opt.map((x) => `<button type="button" class="colb${x.col === cur ? " on" : ""}" data-act="pcol-${x.col || "def"}"><img src="img/cards/${x.card}.webp" alt=""><small>${esc(x.cs)}</small></button>`).join("")}</div></div></div>`,
    );
  }
  hubModal(cards.join("") || "<p>Zatím nic. Věci pro mazlíčka koupíš v obchodě.</p>");
}
