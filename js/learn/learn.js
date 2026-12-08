// Učení nové látky v levelu (renderLearn): kroky kartičky → poznej → spoj → doplň → napiš.

// Z-83: učení (1/3 Uč se, 2/3 Spoj) se nepřeskakuje jen proto, že slova mají body z dev režimu nebo z jiné části hry
function renderLearn() {
  const c = C(),
    Lg = L(),
    SR = SRC(),
    lv = SR.lv,
    nw = lv.w,
    isW = nw[0].t !== "s",
    k = SR.key;
  const S3 = isW
      ? [
          ["🃏", "Kartičky"],
          ["👂", "Poznej"],
          ["🔀", "Spoj"],
          ["↔️", "Doplň"],
          [MICI, "Řekni"],
          ["✏️", "Napiš"],
        ]
      : [
          ["📖", "Uč se"],
          ["🔀", "Spoj"],
          ["👂", "Poznej"], // 6. 12. (Jakub): 2 mezikroky navíc (5 → 7)
          ["↔️", "Doplň"],
          ["🧩", "Slož"],
          [MICI, "Řekni"],
          ["✏️", "Napiš"],
        ],
    step = LS.learn;
  if (step > S3.length - 1) {
    LS.learn = 1;
    return renderLearn();
  }
  if (!LS.practice) {
    const ls = c.lstep || (c.lstep = {});
    if (ls[k] !== step) {
      ls[k] = step;
      save();
    }
  }
  const bar = `<div class="stepbar">${step > 1 ? `<button class="stback" type="button" data-lstback="1" aria-label="Předchozí krok">‹ Zpět</button>` : ""}<div class="segs">${S3.map((_, i) => `<i class="${i < step - 1 ? "ok" : i === step - 1 ? "on" : ""}"></i>`).join("")}</div><span><b>${step}/${S3.length}</b> ${S3[step - 1][0]} ${S3[step - 1][1]}</span></div>`;
  const head = `<div class="thead">${backBtn('id="lBack"', "Mapa")}<div class="tt"><b>${esc(lv.t[Lg])}</b><small>${isW ? "nová slova" : "nové věty"}</small></div>${gData(lv) || xFor(lv) || xTopics().length ? `<button class="ib gbulb" data-act="gram" aria-label="Jak se to tvoří">💡</button>` : ""}${helpBtn}</div>`;
  // 5. 12. (Jakub): před psaním vždy krok jen na mluvení (🎤 Řekni), předposlední krok učení
  const SPK = S3.length - 1;
  const done = () => {
    if (step < SPK) {
      LS.learn = SPK;
      return render();
    }
    c.learned = c.learned || {};
    c.learned[k] = 1;
    if (c.lstep) delete c.lstep[k];
    save();
    LS.learn = 0;
    render();
  };
  lstepBackBind();
  body()._bind = () => {
    const b = $("#lBack");
    if (b)
      b.onclick = () => {
        view = LS && LS.src ? LS.src.back : "map";
        LS = null;
        render();
      };
  };
  if (step === SPK) return drillSpeak(body(), head + bar, nw.map(dItemLV), isW, done);
  // Z-152 velký výklad „Jak se to tvoří“ před první lekcí tématu (pak už se karta Z-81 neukazuje)
  const xid = xFor(lv);
  if (step === 1 && !LS.tipOk && xid && !xSeen(xid))
    return explainShow(body(), xid, {
      auto: true,
      sub: lv.ch ? `Kapitola ${lv.ch} · ${lv.t.cs}` : lv.t.cs,
      onBack: () => {
        view = LS && LS.src ? LS.src.back : "map";
        LS = null;
        render();
      },
      onDone: () => {
        LS.tipOk = 1;
        render();
        toTop();
      },
    });
  if (step === 1 && !LS.tipOk && gData(lv)) {
    return gramCard(body(), lv, {
      practice: true,
      top: head + bar,
      onDone: () => {
        LS.tipOk = 1;
        render();
        toTop();
      },
    });
  }
  if (isW && !(step === 1 && lv.tip && lv.tip[Lg] && !LS.tipOk) && step !== 3) {
    const items = nw.map(dItemLV),
      top = head + bar;
    if (step === 1)
      return drillCards(body(), top, items, () => {
        LS.learn = 2;
        render();
      });
    if (step === 2)
      return drillRecog(body(), top, items, LS.src ? [] : dOlderLV(c.lv), () => {
        LS.learn = 3;
        render();
      });
    if (step === 4) return drillTwoSide(body(), top, items, done);
  }
  // 6. 12. (Jakub): věty – 3 Poznej větu, 4 Doplň slovo (js/learn/drills2.js)
  if (!isW && step === 3)
    return drillHearSent(body(), head + bar, nw.map(dItemLV), () => {
      LS.learn = 4;
      render();
    });
  if (!isW && step === 4)
    return drillGap(body(), head + bar, nw.map(dItemLV), () => {
      LS.learn = 5;
      render();
    });
  if (step === 5 && !isW) {
    // skládání vět z dlaždic
    const q = LS.cq || (LS.cq = { i: 0, order: shuffle(nw.map((_, i) => i)) });
    const it = nw[q.order[q.i]],
      full = tx(it, Lg)[0],
      toks = full
        .replace(/[¿¡?.!,]/g, "")
        .split(/\s+/)
        .filter(Boolean);
    // 5. 12. (Jakub): věta z 1–2 slov se neskládá ze dvou dlaždic, ale po písmenkách (Poskládej)
    if (toks.length <= 2) {
      const nx = () => {
        q.i++;
        if (q.i >= nw.length) {
          LS.cq = null;
          done();
        } else render();
      };
      drillSpell(body(), head + bar, [{ w: [toks.join(" ")], cs: tx(it, "cs"), say: full }], nx);
      const lb = $("#lBack");
      if (lb)
        lb.onclick = () => {
          view = LS && LS.src ? LS.src.back : "map";
          LS = null;
          render();
        };
      return;
    }
    if (!q.pool || q.for !== q.i) {
      q.for = q.i;
      q.pool = shuffle(toks.map((t, j) => ({ t, j })));
      q.built = [];
    }
    const paint = () => {
      body().innerHTML =
        head +
        bar +
        `<p class="pokyn" style="margin:0 4px 8px">Slož větu z dlaždic ve správném pořadí. <b>${q.i + 1}/${nw.length}</b></p>
 <div class="ccard cmp"><div class="cmpcz">${esc(tx(it, "cs"))}</div><div class="cmpline">${q.built.map((b, j) => `<button class="dchip on" data-b="${j}">${esc(b.t)}</button>`).join("") || `<span class="small">Klepni na slova dole…</span>`}</div></div>
 <div class="dtray cmptray">${q.pool
   .filter((x) => !q.built.includes(x))
   .map((x) => `<button class="dchip" data-p="${x.j}">${esc(x.t)}</button>`)
   .join("")}</div>
 <div style="text-align:center;margin-top:8px"><button class="btn ghost sm" id="cRes2">↺ ${bi({ en: "Again", es: "Otra vez", cs: "Znovu" })}</button></div>`;
      $("#lBack").onclick = () => {
        view = LS && LS.src ? LS.src.back : "map";
        LS = null;
        render();
      };
      $("#cRes2").onclick = () => {
        q.built = [];
        paint();
      };
      body()
        .querySelectorAll("[data-p]")
        .forEach(
          (b) =>
            (b.onclick = () => {
              q.built.push(q.pool.find((x) => x.j === +b.dataset.p));
              if (q.built.length === toks.length) {
                const ok =
                  q.built.map((x) => x.t.toLowerCase()).join(" ") ===
                  toks.map((t) => t.toLowerCase()).join(" ");
                if (ok) {
                  okFlash();
                  A.say(full);
                  paint();
                  setTimeout(() => {
                    q.i++;
                    if (q.i >= nw.length) {
                      LS.cq = null;
                      done();
                    } else render();
                  }, 700);
                  return;
                }
                paint();
                const ln = body().querySelector(".cmpline");
                ln.classList.add("bad");
                setTimeout(() => {
                  q.built = [];
                  paint();
                }, 650);
                return;
              }
              paint();
            }),
        );
      body()
        .querySelectorAll("[data-b]")
        .forEach(
          (b) =>
            (b.onclick = () => {
              q.built.splice(+b.dataset.b, 1);
              paint();
            }),
        );
    };
    return paint();
  }
  if (step === 1 && !LS.tipOk && gData(lv)) {
    return gramCard(body(), lv, {
      practice: true,
      top: head + bar,
      onDone: () => {
        LS.tipOk = 1;
        render();
        toTop();
      },
    });
  }
  // Z-153 tip levelu ve stylu velkého výkladu (místo malého rámečku)
  if (step === 1 && lv.tip && lv.tip[Lg] && !LS.tipOk) {
    const ok = () => {
      LS.tipOk = 1;
      render();
      toTop();
    };
    return explainTip(body(), lv, {
      sub: lv.ch ? `Kapitola ${lv.ch} · ${lv.t.cs}` : lv.t.cs,
      onBack: () => {
        view = LS && LS.src ? LS.src.back : "map";
        LS = null;
        render();
      },
      onDone: ok,
    });
  }
  if (step === 1) {
    body().innerHTML =
      head +
      bar +
      (lv.tip && lv.tip[Lg]
        ? `<details class="tipc"><summary><b>💡 Jak na to</b> <small>(znovu přečíst)</small></summary><p>${esc(lv.tip[Lg])}</p></details>`
        : "") +
      `<div class="lrn">${nw
        .map(
          (it) =>
            `<div class="lcard">${isW ? `<div class="cpic">${pic(it.pic, tx(it, "en")[0], it.t === "w" ? tx(it, "cs") : "")}</div>` : ""}<div class="lt"><span class="lcz">${esc(tx(it, "cs"))}</span><span class="lfo">${((vs) =>
              // 7. 12. (Jakub): jedna hlavní podoba výrazně, další jen menší „také správně“ – ať se začátečník soustředí na jednu
              `<span class="lmain">${esc(vs[0])}</span>${vs.length > 1 ? `<span class="lalt"><small>také:</small> ${vs.slice(1, 3).map(esc).join(" · ")}</span>` : ""}`)(tx(it, Lg))}</span></div><button class="say" data-say="${esc(tx(it, Lg)[0])}" aria-label="Přehrát">${A.SPK}</button></div>`,
        )
        .join("")}</div>
<button class="btn wide" id="lnext" style="margin-top:12px">${bi({ en: "Next: match →", es: "Siguiente: unir →", cs: "Dál → spojování" })}</button>`;
    body()
      .querySelectorAll("[data-say]")
      .forEach((b) => (b.onclick = () => A.say(b.dataset.say)));
    $("#lnext").onclick = () => {
      LS.learn = 2;
      render();
    };
  } else {
    const solved = LS.solved || (LS.solved = new Set()),
      order = LS.order || (LS.order = shuffle(nw.map((_, i) => i)));
    let sel = null;
    const paint = () => {
      body().innerHTML =
        head +
        bar +
        `<p class="pokyn" style="margin:0 4px 8px">Přetáhni ${Lg === "es" ? "španělský" : "anglický"} překlad na české ${isW ? "slovo" : "větu"} (nebo klepni na překlad a pak na ${isW ? "slovo" : "větu"}).</p>
 <div class="dlist">${nw.map((it, i) => `<div class="drow drop${solved.has(i) ? " ok" : ""}" data-i="${i}">${isW ? `<div class="cpic sm">${pic(it.pic, it.t === "w" ? tx(it, "en")[0] : "", it.t === "w" ? tx(it, "cs") : "")}</div>` : ""}<span class="cz">${esc(tx(it, "cs"))}</span><span class="slot">${solved.has(i) ? esc(tx(it, Lg)[0]) : ""}</span></div>`).join("")}</div>
 ${solved.size < nw.length ? `<p class="dhrow"><button class="hintb3" type="button" id="lHint">💡 Nápověda</button></p>` : ""}   <div class="dtray">${
   order
     .filter((i) => !solved.has(i))
     .map(
       (i) =>
         `<button class="dchip${sel === i ? " sel" : ""}" data-i="${i}">${esc(tx(nw[i], Lg)[0])}</button>`,
     )
     .join("") ||
   `<button class="btn" id="lgo">${isW ? "✏️ " + bi({ en: "Now write it", es: "Ahora escríbelo", cs: "Teď to napiš" }) : "👂 " + bi({ en: "Next: listen", es: "Siguiente: escucha", cs: "Dál → poznej větu" })}</button>`
 }</div>`;
      bindL();
      {
        const hb = body().querySelector("#lHint");
        if (hb)
          hb.onclick = () => {
            if (sel == null) sel = order.find((i) => !solved.has(i));
            paint();
            const r = body().querySelector(`.drop[data-i="${sel}"]`);
            if (r) {
              r.classList.add("hint");
              r.scrollIntoView({ block: "center", behavior: "smooth" });
            }
          };
      }
    };
    const tryDrop = (i, row) => {
      if (!row || row.classList.contains("ok")) return false;
      const j = +row.dataset.i;
      if (i === j || tx(nw[i], Lg)[0] === tx(nw[j], Lg)[0]) {
        solved.add(j);
        expSee(nw[j]);
        if (i !== j) {
          const oi = LS.order.indexOf(i),
            oj = LS.order.indexOf(j);
          LS.order[oi] = j;
          LS.order[oj] = i;
        }
        sel = null;
        okFlash();
        A.say(tx(nw[j], Lg)[0]);
        paint();
        return true;
      }
      row.classList.add("bad");
      setTimeout(() => row.classList.remove("bad"), 400);
      sel = null;
      return false;
    };
    const bindL = () => {
      const el = body();
      $("#lBack").onclick = () => {
        view = LS && LS.src ? LS.src.back : "map";
        LS = null;
        render();
      };
      const g = $("#lgo");
      if (g)
        g.onclick = isW
          ? () => {
              LS.learn = 4;
              render();
            }
          : () => {
              LS.learn = 3;
              render();
            };
      el.querySelectorAll(".drop").forEach(
        (r) =>
          (r.onclick = () => {
            if (sel != null && !tryDrop(sel, r)) paint();
          }),
      );
      el.querySelectorAll(".dchip").forEach((ch) => {
        const i = +ch.dataset.i;
        let gh = null,
          sx = null,
          moved = false;
        ch.addEventListener("pointerdown", (e) => {
          sx = e.clientX;
          sy0 = e.clientY;
          moved = false;
          ch.setPointerCapture(e.pointerId);
        });
        ch.addEventListener("pointermove", (e) => {
          if (sx == null) return;
          if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy0) < 8) return;
          if (!moved) {
            moved = true;
            gh = ch.cloneNode(true);
            gh.classList.add("ghostchip");
            document.body.appendChild(gh);
          }
          gh.style.left = e.clientX + "px";
          gh.style.top = e.clientY + "px";
          el.querySelectorAll(".drop.hov").forEach((x) => x.classList.remove("hov"));
          gh.style.display = "none";
          const r = document.elementFromPoint(e.clientX, e.clientY);
          gh.style.display = "";
          const row = r && r.closest(".drop");
          if (row) row.classList.add("hov");
        });
        ch.addEventListener("pointerup", (e) => {
          sx = null;
          if (!moved) {
            sel = sel === i ? null : i;
            paint();
            return;
          }
          gh.style.display = "none";
          const r = document.elementFromPoint(e.clientX, e.clientY);
          gh.remove();
          if (!tryDrop(i, r && r.closest(".drop"))) paint();
        });
      });
    };
    let sy0 = 0;
    paint();
    return;
  }
  $("#lBack").onclick = () => {
    view = LS && LS.src ? LS.src.back : "map";
    LS = null;
    render();
  };
}

// 6. 12. (Jakub): „‹ Zpět“ v řádku kroků – na předchozí krok učení (i z Napiš zpět na Řekni)
function lstepBackBind() {
  const bd = body();
  if (bd._lstback) return;
  bd._lstback = 1;
  bd.addEventListener("click", (e) => {
    if (!e.target.closest("[data-lstback]") || !LS || LS.practice) return;
    e.stopPropagation();
    clearTimeout(typeof nextT !== "undefined" ? nextT : 0);
    if (!LS.learn) {
      const lv = SRC().lv;
      LS.learn = lv.w[0].t === "w" ? 5 : 6;
      // 8. 12.: s „🙊 Teď nemůžu mluvit“ se krok Řekni sám přeskočí – Zpět z Napiš proto rovnou na krok před ním
      if (typeof speakCan === "function" && !speakCan()) LS.learn--;
    } else if (LS.learn > 1) LS.learn--;
    else return;
    LS.solved = null;
    LS.order = null;
    LS.cq = null;
    LS.tipOk = 1;
    render();
    toTop();
  });
}
