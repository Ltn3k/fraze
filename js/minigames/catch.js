// Minihra Chytej.

// chytej do košíku: padají 3–4 obrázky, košík se ovládá tahem prstu nebo šipkami, 60 s
function catchGame(head) {
  const G = GM,
    pool = G.pool;
  let target = pickWords(1, pool)[0] || pool[0],
    items = [],
    last = 0,
    raf = 0,
    bx = 0.5,
    shake = 0;
  body().innerHTML = `${head}<div class="gq"><button class="ib" id="gs">🔊</button><b id="cw">${esc(target.label)}</b><small id="ccs">${esc(target.cs)}</small><span class="wk"><span id="csc">0</span> · <span id="ctm">60</span> s</span></div><div class="carea" id="carea"><div class="basket" id="bsk">🧺</div></div><p class="small" style="text-align:center">Chytej jen to, co je napsané nahoře. Košík posouvej prstem nebo šipkami.</p>`;
  const area = body().querySelector("#carea"),
    bsk = body().querySelector("#bsk"),
    say = () => A.say && A.say(target.label);
  say();
  body().querySelector("#gs").onclick = say;
  const setT = () => {
    target =
      (G.dev
        ? pool[Math.floor(Math.random() * pool.length)]
        : pickWords(3, pool)[Math.floor(Math.random() * 3)]) || pool[0];
    body().querySelector("#cw").textContent = target.label;
    body().querySelector("#ccs").textContent = target.cs;
    say();
  };
  const mvX = (x) => {
    const r = area.getBoundingClientRect();
    bx = Math.max(0.08, Math.min(0.92, (x - r.left) / r.width));
  };
  area.addEventListener("pointerdown", (e) => mvX(e.clientX));
  area.addEventListener("pointermove", (e) => {
    if (e.buttons || e.pointerType !== "mouse") mvX(e.clientX);
  });
  const key = (e) => {
    if (e.key === "ArrowLeft") bx = Math.max(0.08, bx - 0.08);
    if (e.key === "ArrowRight") bx = Math.min(0.92, bx + 0.08);
  };
  document.addEventListener("keydown", key);
  const spawn = () => {
    const live = items.filter((i) => !i.done);
    if (live.length >= 4) return;
    const w =
      Math.random() < 0.45 || !live.some((i) => i.w === target)
        ? target
        : (() => {
            // Z-114 nepadá nic, co se dá splést s hledaným (muž/táta…)
            const ok = pool.filter((x) => !confuses(x, target));
            return (ok.length ? ok : pool)[Math.floor(Math.random() * (ok.length || pool.length))];
          })();
    const el = document.createElement("div");
    el.className = "fall";
    el.innerHTML = picHTML(w.pic, "gimg");
    area.appendChild(el);
    items.push({ w, el, x: 0.1 + Math.random() * 0.8, y: -70, v: 55 + Math.random() * 25 });
  };
  let t0 = performance.now();
  const tick = (now) => {
    if (GM !== G || !document.body.contains(area)) {
      document.removeEventListener("keydown", key);
      return;
    }
    const dt = Math.min(0.05, (now - t0) / 1000);
    t0 = now;
    const H = area.clientHeight,
      W = area.clientWidth;
    if (now - last > 1300) {
      spawn();
      last = now;
    }
    items.forEach((i) => {
      if (i.done) return;
      i.y += i.v * dt;
      i.el.style.transform = `translate(${i.x * W - 32}px,${i.y}px)`;
      if (i.y > H - 110 && i.y < H - 50 && Math.abs(i.x - bx) * W < 56) {
        i.done = 1;
        i.el.remove();
        if (i.w === target) {
          G.score++;
          gRes(i.w, true, bsk);
          body().querySelector("#csc").textContent = G.score;
          setT();
        } else {
          shake = now;
          bsk.classList.remove("no");
          void bsk.offsetWidth;
          bsk.classList.add("no");
        }
      } else if (i.y > H) {
        i.done = 1;
        i.el.remove();
      }
    });
    bsk.style.left = bx * 100 + "%";
    const left = Math.max(0, Math.ceil((G.end - CLOCK.now()) / 1000));
    body().querySelector("#ctm").textContent = left;
    if (left <= 0) {
      document.removeEventListener("keydown", key);
      return gEnd(G.score >= 8 ? 3 : G.score >= 5 ? 2 : 1, `chyceno ${G.score}`, G.score);
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
