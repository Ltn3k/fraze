// Minihry: poslouchej a ukaž, poskládej slovo, najdi, kam to patří (vykreslení hry).

function renderGame() {
  if (!GM) {
    view = "map";
    return renderMap();
  }
  const g = GAMES.find((x) => x.id === GM.id),
    Lg = L();
  const head = topHead(
    `${g.e} ${g.en}`,
    `${g.cs} · ${(GB[GM.bid] || { cs: "Startovní slova" }).cs}${GM.dev && GM.bid !== "starter" ? " · dev" : ""}`,
  );
  const sayW = (w) => A.say && A.say(w.label);
  if (GM.id === "listen") {
    const it = GM.items[GM.k];
    if (!it)
      return gEnd(
        GM.err <= 1 ? 3 : GM.err <= 3 ? 2 : 1,
        `${GM.items.length - Math.min(GM.items.length, GM.err)}/${GM.items.length} napoprvé`,
      );
    let miss = false;
    body().innerHTML = `${head}<div class="gq"><button class="ib" id="gs">🔊</button><b>${esc(it.w.label)}</b><span class="wk">${GM.k + 1}/${GM.items.length}</span></div><div class="g4">${it.opts.map((w, i) => `<button class="gopt" data-i="${i}">${picHTML(w.pic, "gimg")}</button>`).join("")}</div><p class="small" style="text-align:center">Poslechni si slovo a klepni na správný obrázek.</p>`;
    sayW(it.w);
    body().querySelector("#gs").onclick = () => sayW(it.w);
    body()
      .querySelectorAll("[data-i]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            const w = it.opts[+b.dataset.i];
            if (w === it.w) {
              b.classList.add("ok");
              gRes(it.w, !miss, b);
              setTimeout(() => {
                GM.k++;
                renderGame();
              }, 600);
            } else {
              if (!miss) {
                GM.err++;
                miss = true;
              }
              b.classList.remove("no");
              void b.offsetWidth;
              b.classList.add("no");
              A.toast(`To je ${w.label} (${w.cs})`);
            }
          }),
      );
    return;
  }
  if (GM.id === "clock") return clockGame(head);
  if (GM.id === "spell") {
    const it = GM.items[GM.k];
    if (!it)
      return gEnd(GM.err <= 2 ? 3 : GM.err <= 6 ? 2 : 1, `${nSlov(GM.items.length)}, ${GM.err} chyb`);
    const s = [...it.s],
      tiles = shuffle(s.map((ch, i) => ({ ch, i })));
    let pos = 0,
      miss = false;
    body().innerHTML = `${head}<div class="gsp"><div class="gspp">${picHTML(it.w.pic, "gimg") || `<span class="cemo gimg">❔</span>`}</div><div><b class="gcs">${esc(it.w.cs)}</b><span class="wk">${GM.k + 1}/${GM.items.length}</span></div></div><div class="slots">${s.map((_, i) => `<span class="slot" data-s="${i}"></span>`).join("")}</div><div class="tiles">${tiles.map((t, i) => `<button class="tile" data-t="${i}">${esc(t.ch)}</button>`).join("")}</div><p class="small" style="text-align:center">Klepni na písmena ve správném pořadí. Špatné písmeno se vrátí.</p>`;
    body()
      .querySelectorAll("[data-t]")
      .forEach(
        (b) =>
          (b.onclick = () => {
            const t = tiles[+b.dataset.t];
            if (t.ch === s[pos]) {
              body().querySelector(`[data-s="${pos}"]`).textContent = t.ch;
              b.disabled = true;
              b.classList.add("used");
              pos++;
              if (pos === s.length) {
                A.say && A.say(it.w.label);
                gRes(it.w, !miss);
                body().querySelector(".slots").classList.add("ok");
                sparkle(body().querySelector(".slots"));
                setTimeout(() => {
                  GM.k++;
                  renderGame();
                }, 800);
              }
            } else {
              GM.err++;
              miss = true;
              b.classList.remove("no");
              void b.offsetWidth;
              b.classList.add("no");
            }
          }),
      );
    return;
  }
  if (GM.id === "find") {
    const it = GM.items[GM.k];
    if (!it)
      return gEnd(
        GM.err <= 1 ? 3 : GM.err <= 3 ? 2 : 1,
        `${GM.items.length} věcí, ${GM.err} omylů`,
      );
    const w = it.w;
    let miss = false;
    const sc =
      GM.bid === "house"
        ? w.room === 0
          ? roomSVG(C().own || {}, false, C().paint, 0)
          : sceneImg(["living", "kitchen", "bedroom", "bathroom"][w.room] || "living")
        : GM.bid === "me"
          ? meScene(P().g, w.lvl === 2 ? TOPIC.body[2].wardrobe : null)
          : petScene((C().pet && C().pet.kind) || "dog");
    const q =
      Lg === "es"
        ? `¡Busca ${esc(String(w.es || w.label).split("|")[0])}!`
        : `Find the ${esc(w.label)}!`;
    body().innerHTML = `${head}<div class="gq"><button class="ib" id="gs">🔊</button><b>${q}</b><span class="wk">${GM.k + 1}/${GM.items.length}</span>${devAreaBtn()}</div><div class="scene" style="aspect-ratio:3/4;max-width:min(640px,calc((100vh - 170px)*.75))"><svg viewBox="0 0 300 400">${sc}</svg></div><p class="small" style="text-align:center">${esc(w.cs)} – klepni na to v obrázku.</p>`;
    const say = () =>
      A.say && A.say(Lg === "es" ? String(w.es || w.label).split("|")[0] : `Find the ${w.label}`);
    say();
    body().querySelector("#gs").onclick = say;
    const img =
      GM.bid === "house"
        ? ["living", "kitchen", "bedroom", "bathroom"][w.room] || "living"
        : GM.bid === "me"
          ? P().g === "f"
            ? "me-girl"
            : "me-boy"
          : (C().pet && C().pet.kind) === "cat"
            ? "pet-cat"
            : "pet-dog";
    const sv = body().querySelector(".scene svg");
    devAreaWire(body(), sv, img);
    sv.onclick = (e) => {
      const pt = sv.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const p = pt.matrixTransform(sv.getScreenCTM().inverse());
      const mark = (ok, x, y) =>
        sv.insertAdjacentHTML(
          "beforeend",
          `<circle cx="${x}" cy="${y}" r="22" fill="none" stroke="${ok ? "#2f9e6a" : "#e0614f"}" stroke-width="5"/>`,
        );
      let hit = areaHit(img, w.k, p.x, p.y, svTol(sv));
      if (hit == null) hit = Math.hypot(p.x - w.ax, p.y - w.ay) <= 36;
      if (hit) {
        sv.querySelectorAll(".amk").forEach((n) => n.remove());
        mark(true, p.x, p.y);
        A.say && A.say(w.label);
        gRes(w, !miss);
        sv.onclick = null;
        setTimeout(() => {
          GM.k++;
          renderGame();
        }, 700);
      } else {
        mark(false, p.x, p.y);
        SND.play("wrong");
        if (!miss) {
          GM.err++;
          miss = true;
        }
        const sh = areaMark(sv, img, w.k);
        A.toast(sh ? "Tady to není – správná místa svítí zeleně." : "Tady to není");
        setTimeout(
          () => sv.querySelectorAll("circle[stroke='#e0614f']").forEach((n) => n.remove()),
          600,
        );
      }
    };
    return;
  }
  if (GM.id === "sort") {
    const it = GM.items[GM.k];
    if (!it)
      return gEnd(
        GM.err <= 1 ? 3 : GM.err <= 3 ? 2 : 1,
        `${GM.items.length} obrázků, ${GM.err} omylů`,
      );
    let miss = false;
    body().innerHTML = `${head}<div class="gq"><b>${bi({ en: "Where does it go?", es: "¿Dónde va?", cs: "Kam to patří?" })}</b><span class="wk">${GM.k + 1}/${GM.items.length}</span></div>
<div class="sortc" id="scard">${picHTML(it.w.pic, "gimg")}<b>${esc(it.w.label)}</b><small>${esc(it.w.cs)}</small></div>
<div class="bins">${GM.groups.map((g, i) => `<button class="bin" data-b="${i}"><b>${esc(g[Lg] || g.en)}</b><small>${esc(g.cs)}</small></button>`).join("")}</div><p class="pokyn" style="text-align:center">Klepni na správnou skupinu (nebo obrázek přetáhni).</p>`;
    A.say && A.say(it.w.label);
    const choose = (i) => {
      const b = body().querySelector(`[data-b="${i}"]`);
      if (i === it.g) {
        b.classList.add("ok");
        gRes(it.w, !miss, b);
        setTimeout(() => {
          GM.k++;
          renderGame();
        }, 450);
      } else {
        if (!miss) {
          GM.err++;
          miss = true;
        }
        b.classList.remove("no");
        void b.offsetWidth;
        b.classList.add("no");
      }
    };
    body()
      .querySelectorAll("[data-b]")
      .forEach((b) => (b.onclick = () => choose(+b.dataset.b)));
    const card = body().querySelector("#scard");
    card.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const g = card.cloneNode(true);
      g.classList.add("drag");
      document.body.appendChild(g);
      const mv = (ev) => {
        g.style.left = ev.clientX + "px";
        g.style.top = ev.clientY + "px";
      };
      mv(e);
      const up = (ev) => {
        document.removeEventListener("pointermove", mv);
        document.removeEventListener("pointerup", up);
        g.remove();
        const el = document.elementFromPoint(ev.clientX, ev.clientY),
          b = el && el.closest("[data-b]");
        if (b) choose(+b.dataset.b);
      };
      document.addEventListener("pointermove", mv);
      document.addEventListener("pointerup", up);
    });
    return;
  }
  if (GM.id === "catch") return catchGame(head);
}
