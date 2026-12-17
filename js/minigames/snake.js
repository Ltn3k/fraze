// Minihra Had (13. 12., Jakub; návrh B): jemná plocha 32 × 42 (všude stejná), předmět 4 × 4 políčka, had 1 políčko široký
// a plynule se klouže (mezi kroky dopočítaná poloha). Nahoře je slovo, had sní jen ten správný obrázek.
// Špatný obrázek, zeď nebo vlastní ocas = konec hry. Rychlost je stále stejná (120 ms na políčko). Ovládání: čtvercový kříž (přejet prstem i klepnout),
// tah prstem po ploše, šipky na klávesnici. Rekord v C().snakeBest.
const SN_C = 32;
// 13. 12. (Jakub): plocha je na telefonu i počítači STEJNÁ (32 × 42 políček) – nikdo není znevýhodněný zařízením.
// Obrazovka mění jen velikost políčka v pixelech, ne počet políček, rychlost ani velikost předmětů.
const SN_R = 42;
const SN_I = 4, // předmět = 4 × 4 políčka
  SN_GROW = 4; // o kolik políček had povyroste po správném předmětu
const snBest = () => C().snakeBest || 0;
function snakeGame(head) {
  const G = GM,
    pool = G.pool;
  let snake, dir, queue, items, target, alive, started, score, grow, last, raf, stepMs;
  // 13. 12. (Jakub): jen jedna lišta (Zpět, slovo, body, rekord) – víc místa pro hrací plochu
  body().innerHTML = `<div class="snwrap"><div class="snhud">${backBtn('data-go="tomap"', "Mapa")}<button class="ib snspk" id="gs" aria-label="Přehrát slovo">🔊</button><b class="snword" id="snw"></b><span class="snsc"><img class="snic" src="${cardSrc("apple")}" alt=""> <b id="snsc">0</b><small>🏆 rekord <span id="snbest">${snBest()}</span></small></span></div>
<div class="snb" id="snb"><div class="snit" id="snit"></div><svg id="snsvg" viewBox="0 0 ${SN_C} ${SN_R}"></svg><div class="snstart" id="snst"><b><img class="snic" src="${cardSrc("snake")}" alt=""> Had</b><span>Sněz jen to, co je napsané nahoře.<br>Špatný obrázek, zeď nebo vlastní ocas = konec.<br><small>Ovládání: kříž dole (klepni nebo přejeď prstem), na počítači šipky.</small></span><button class="btn gold" id="sngo">Start</button></div></div>
<div class="snpad" id="snpad" aria-label="Ovládání – přejeď prstem nebo klepni na směr"><button data-d="0,-1" class="u" aria-label="Nahoru"></button><button data-d="-1,0" class="l" aria-label="Doleva"></button><i></i><button data-d="1,0" class="r" aria-label="Doprava"></button><button data-d="0,1" class="d" aria-label="Dolů"></button></div></div>`;
  const B = body().querySelector("#snb"),
    S = body().querySelector("#snsvg"),
    IT = body().querySelector("#snit");
  B._st = () => ({ snake, items, target, dir, alive, rows: SN_R }); // pro testy
  // plocha co největší, ale vždy 32 × 42 políček: šířka podle místa na šířku i na výšku (až k ovladači)
  {
    const pad = body().querySelector("#snpad"),
      top = B.getBoundingClientRect().top,
      bot = Math.min(innerHeight, (B.closest(".screen") || document.body).getBoundingClientRect().bottom || innerHeight),
      free = bot - top - pad.offsetHeight - 22, // na počítači je hra v kartě, ne přes celé okno
      W = Math.floor(Math.min(B.clientWidth, (free * SN_C) / SN_R));
    B.style.width = W + "px";
    B.style.height = (W / SN_C) * SN_R + "px";
    B.style.backgroundSize = `calc(100% / 16) ${(100 / SN_R) * 2}%`;
  }
  const say = () => target && A.say && A.say(target.label);
  body().querySelector("#gs").onclick = say;
  const inItem = (i, x, y) => x >= i.x && x < i.x + SN_I && y >= i.y && y < i.y + SN_I;
  const newRound = () => {
    const prev = target,
      cand = pool.filter((w) => w !== prev);
    target = cand[Math.floor(Math.random() * cand.length)] || pool[0];
    const others = noConf([target, ...shuffle(pool.filter((w) => w !== target && !confuses(w, target)))]).slice(1, 4);
    items = [];
    const h = snake[0];
    [target, ...others].forEach((w) => {
      let x,
        y,
        n = 0,
        ok;
      do {
        x = 1 + Math.floor(Math.random() * (SN_C - SN_I - 1));
        y = 1 + Math.floor(Math.random() * (SN_R - SN_I - 1));
        ok =
          !snake.some((s) => s.x >= x - 1 && s.x <= x + SN_I && s.y >= y - 1 && s.y <= y + SN_I) &&
          !items.some((i) => Math.abs(i.x - x) < SN_I + 2 && Math.abs(i.y - y) < SN_I + 2) &&
          Math.hypot(x + 2 - h.x, y + 2 - h.y) > 9;
      } while (!ok && ++n < 400);
      items.push({ w, x, y });
    });
    // 13. 12. obrázky přes picHTML – i čísla, hodiny a barvy (kreslené v kódu), ne jen soubory
    IT.innerHTML = items
      .map(
        (i) =>
          `<div class="sni" style="left:${(i.x / SN_C) * 100}%;top:${(i.y / SN_R) * 100}%;width:${(SN_I / SN_C) * 100}%;height:${(SN_I / SN_R) * 100}%">${picHTML(i.w.pic, "snpic")}</div>`,
      )
      .join("");
    body().querySelector("#snw").textContent = target.label;
    say();
  };
  // vykreslení: dílek pohybu t (0–1) mezi kroky → hlava i ocas se posouvají plynule
  const draw = (t = 1) => {
    const lerp = (a, b) => a + (b - a) * t;
    const pts = snake.map((s) => [s.x + 0.5, s.y + 0.5]);
    if (snake._prevHead && t < 1) pts[0] = [lerp(snake._prevHead.x, snake[0].x) + 0.5, lerp(snake._prevHead.y, snake[0].y) + 0.5];
    if (snake._prevTail && t < 1) {
      const e = snake[snake.length - 1];
      pts[pts.length - 1] = [lerp(snake._prevTail.x, e.x) + 0.5, lerp(snake._prevTail.y, e.y) + 0.5];
    }
    const P = pts.map((p) => p.map((v) => +v.toFixed(3)).join(",")).join(" "),
      [hx, hy] = pts[0],
      a = Math.atan2(dir[1], dir[0]) * (180 / Math.PI) + 90;
    S.innerHTML =
      `<defs><linearGradient id="sng" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${SN_C}" y2="${SN_R}"><stop offset="0" class="sns0"/><stop offset="1" class="sns1"/></linearGradient></defs>` +
      `<polyline points="${P}" fill="none" class="snshadow" stroke-width=".98" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 .18)"/>` +
      `<polyline points="${P}" fill="none" class="snedge" stroke-width=".98" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<polyline points="${P}" fill="none" stroke="url(#sng)" stroke-width=".72" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<g transform="translate(${hx.toFixed(3)} ${hy.toFixed(3)}) rotate(${a})"><ellipse rx=".8" ry=".92" class="snedgef"/><ellipse rx=".66" ry=".78" class="snheadf"/>` +
      `<circle cx="-.3" cy="-.28" r=".22" class="sneye"/><circle cx=".3" cy="-.28" r=".22" class="sneye"/><circle cx="-.3" cy="-.34" r=".11" class="snpup"/><circle cx=".3" cy="-.34" r=".11" class="snpup"/>` +
      `${Math.floor(performance.now() / 350) % 4 === 0 ? `<path d="M0 -.92 V-1.4 M0 -1.4 l-.18 -.18 M0 -1.4 l.18 -.18" class="sntongue" stroke-width=".12" stroke-linecap="round"/>` : ""}</g>`;
  };
  const over = (why) => {
    alive = false;
    cancelAnimationFrame(raf);
    draw(1);
    B.classList.add("snend");
    SND.play && SND.play("wrong");
    const c = C(),
      best = score > (c.snakeBest || 0);
    if (best) c.snakeBest = score;
    // 17. 12. (Jakub): odehraná hra se počítá do úkolu truhly hned po konci, ne až po tlačítku Konec
    if (!gDev()) dailyMark("pexeso");
    save();
    body().querySelector("#snbest").textContent = c.snakeBest || 0;
    const box = document.createElement("div");
    box.className = "snover";
    box.innerHTML = `<b>${best && score ? "🏆 Nový rekord!" : "Konec hry"}</b><span>${why}</span><span class="snpts">🍎 ${score} · 🏆 ${c.snakeBest || 0}</span><div class="row2"><button class="btn ghost" id="snq">Konec</button><button class="btn gold" id="sna">🔁 Znovu</button></div>`;
    B.appendChild(box);
    box.querySelector("#sna").onclick = start;
    box.querySelector("#snq").onclick = () =>
      gEnd(score >= 15 ? 3 : score >= 7 ? 2 : 1, `${score} 🍎 · rekord ${c.snakeBest || 0}`, score);
  };
  const step = () => {
    while (queue.length) {
      const d = queue.shift();
      if (!(d[0] === -dir[0] && d[1] === -dir[1]) && !(d[0] === dir[0] && d[1] === dir[1])) {
        dir = d;
        break;
      }
    }
    const h = snake[0],
      nx = h.x + dir[0],
      ny = h.y + dir[1];
    if (nx < 0 || ny < 0 || nx >= SN_C || ny >= SN_R) return over("Narazil jsi do zdi.");
    if (snake.slice(0, grow ? snake.length : -1).some((s) => s.x === nx && s.y === ny))
      return over("Had se kousl do ocasu.");
    const hit = items.find((i) => inItem(i, nx, ny));
    if (hit && hit.w !== target) {
      gRes(target, false);
      return over(
        `To bylo <b>${esc(hit.w.label)}</b> (${esc(hit.w.cs)}). Hledal jsi <b>${esc(target.label)}</b> (${esc(target.cs)}).`,
      );
    }
    snake._prevHead = { ...h };
    snake.unshift({ x: nx, y: ny });
    if (grow > 0) {
      grow--;
      snake._prevTail = null;
    } else {
      snake._prevTail = { ...snake[snake.length - 1] };
      snake.pop();
    }
    if (hit) {
      score++;
      grow += SN_GROW;
      gRes(target, true);
      SND.correct && SND.correct("match");
      body().querySelector("#snsc").textContent = score;
      // 13. 12. (Jakub): rychlost stále stejná, had jen roste
      newRound();
    }
  };
  const loop = (now) => {
    if (GM !== G || !document.body.contains(B) || !alive) return;
    if (started)
      while (alive && now - last >= stepMs) {
        last += stepMs;
        step();
      }
    if (!alive) return;
    draw(started ? Math.min(1, (now - last) / stepMs) : 1);
    raf = requestAnimationFrame(loop);
  };
  const go = () => {
    if (!started) {
      started = true;
      last = performance.now();
    }
  };
  const turn = (d) => {
    if (!alive) return;
    if (queue.length < 3) queue.push(d);
    go();
  };
  const fresh = () => {
    snake = [...Array(8)].map((_, k) => ({ x: 9 - k, y: SN_R - 8 }));
    dir = [1, 0];
    items = [];
    IT.innerHTML = "";
  };
  function start() {
    cancelAnimationFrame(raf);
    B.querySelectorAll(".snover,.snstart").forEach((e) => e.remove());
    B.classList.remove("snend");
    fresh();
    queue = [];
    score = 0;
    grow = 0;
    stepMs = 120;
    alive = true;
    started = false;
    body().querySelector("#snsc").textContent = 0;
    newRound();
    setTimeout(() => alive && go(), 1800); // had se rozjede sám, nebo hned prvním směrem
    raf = requestAnimationFrame(loop);
  }
  body().querySelector("#sngo").onclick = start;
  // ovládání: kříž (klepnout na směr i přejíždět prstem), tah po ploše, klávesnice
  const pad = body().querySelector("#snpad");
  pad.querySelectorAll("[data-d]").forEach((b) =>
    b.addEventListener("pointerdown", () => turn(b.dataset.d.split(",").map(Number))),
  );
  const swipe = (el) => {
    let sx = null,
      sy = 0;
    el.addEventListener("pointerdown", (e) => ((sx = e.clientX), (sy = e.clientY)));
    el.addEventListener("pointermove", (e) => {
      if (sx == null) return;
      const dx = e.clientX - sx,
        dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
      turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
      sx = e.clientX; // další tah navazuje (přejíždění bez zvednutí prstu)
      sy = e.clientY;
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((t) => el.addEventListener(t, () => (sx = null)));
  };
  swipe(pad);
  swipe(B);
  const key = (e) => {
    const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!m) return;
    if (GM !== G || !document.body.contains(B)) return document.removeEventListener("keydown", key);
    e.preventDefault();
    turn(m);
  };
  document.addEventListener("keydown", key);
  fresh(); // náhled před startem
  draw(1);
}
