// Dům: obrazovka domu a konec levelu domu.

const colName = (k) => {
  const cl = WD[k];
  return `${esc(L() === "es" ? cl[2] : cl[1])}<small>${cl[0]}</small>`;
};
function topicDone(k, i, title, sub, art) {
  // starší hry (Z-91): test kapitoly 1 hotový (t1pct), čekalo se jen na postavu
  if (k === "body" && i === 0 && C().onb === 2 && C().t1pct) {
    const c = C();
    c.onb = 3;
    const q = c.quiz || (c.quiz = {});
    q[tKey(k, i)] = true;
    LFS = null;
    save();
    return chapterDone(1, c.t1pct || 100);
  }
  SND.play("level", 0.45, { fade: 2 });
  LFS = null;
  document.body.classList.remove("lfs");
  const c = C();
  addStar(k, 1);
  dailyMark("lesson");
  c.walkPend = 1;
  const q = c.quiz || (c.quiz = {});
  q[tKey(k, i)] = true;
  finishRun(tKey(k, i));
  const got = earnL(ECO.PAY.lvB, k === "zoo" ? "zoo" : "main"); // Z-175 b, c
  c.tsel = c.tsel || {};
  delete c.tsel[k];
  save();
  render();
  party(title, `+${got} 🪙` + WAIT, sub, art, 3600);
}
function renderHouse() {
  const c = C(),
    own = c.own || (c.own = {}),
    Lg = L(),
    i = tCur("living"),
    T = TOPIC.living[i];
  const RM = T.room || T.hdr || ROOMS[0];
  body().innerHTML = `${topHead(RM[Lg], RM.cs)}${lvNav("living")}<div id="game"></div><div class="cards" id="hinfo"></div>`;
  const locked = lockCard("living"); // Z-155 zamčený level: zešedlá scéna s důvodem
  topicGame($("#game"), {
    locked,
    gb: "house",
    key: tKey("living", i),
    sents: T.sents,
    qa: T.qa,
    vb: [0, 0, 300, 400],
    targets: withLabel(i === 0 && !T.scene ? roomTargets(T.targets) : T.targets),
    svg: (g) => (T.scene ? SCENES[T.scene]() : roomSVG(own, false, g ? c.paint : null, g ? 0 : i)),
    areas: T.num ? null : T.scene && T.room ? String(T.room.en).toLowerCase() : "living",
    onDone: () =>
      topicDone(
        "living",
        i,
        `${ui("level")} ${i + 1} ✓`,
        ((N) =>
          N
            ? bi({
                en: `Next: ${N.t.en}.`,
                es: `Siguiente: ${N.t.es}.`,
                cs: `Další level: ${N.t.cs}${TGATE.living[i + 1] > (c.ch || 0) ? ` (otevře se po kapitole ${TGATE.living[i + 1]})` : ""}.`,
              })
            : bi({
                en: "Your whole house is open!",
                es: "¡Toda tu casa está abierta!",
                cs: "Celý dům je otevřený!",
              }))(TOPIC.living[i + 1]),
        A.CRIT[2],
      ),
  });
  const cards = [];
  // Z-166 d: obývák se zařizuje mimo lekci – okno s pokojem, klepnutím na kus výběr koupených stylů
  if (tDone("living", 0))
    cards.push(
      `<div class="ccard"><div><b>${cpic("sofa", "🛋️", "hico")} ${bi({ en: "Your living room", es: "Tu salón", cs: "Tvůj obývák" })}</b><span>Klepni na kus nábytku a vyber styl, nebo ho odeber. Nové styly a podlahu koupíš v obchodě.</span></div><button class="btn" data-act="room-edit">${bi({ en: "Arrange", es: "Decorar", cs: "Zařídit" })}</button></div>`,
    );
  if (tDone("living", 0))
    cards.push(
      c.b.shop
        ? `<div class="ccard"><div><b>🛒 ${bi({ en: "Shopping", es: "De compras", cs: "Nákup" })}</b><span>${shopLv() >= SHOPB.length ? "Nábytek a barvy na zeď koupíš v obchodě." : "Nábytek si v obchodě prohlédneš. Nakupovat půjde po 4. levelu obchodu."}</span></div><button class="btn" data-act="go-store">${bi({ en: "Go to the shop", es: "Ir a la tienda", cs: "Jít do obchodu" })}</button></div>`
        : `<div class="ccard"><div><b>🔒 🛒 ${bi({ en: "Shopping", es: "De compras", cs: "Nákup" })}</b><span>Nábytek koupíš v obchodě. Obchod se otevře po kapitole ${needLv({ id: "shop" })} v hlavní budově.</span></div></div>`,
    );
  $("#hinfo").innerHTML = cards.join("");
  if ((c.newFurn || []).length) {
    const nf = c.newFurn;
    c.newFurn = [];
    save();
    setTimeout(() => A.toast(`✨ ${nf.map((id) => FURN[id][L()][0]).join(", ")}`), 400);
    const sv = $("#game svg");
    if (sv) sv.classList.add("newin");
  }
}
