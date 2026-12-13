// Minihra Had (13. 12., Jakub): nahoře je slovo, had sní jen ten správný obrázek. Špatný obrázek, zeď nebo
// vlastní ocas = konec hry. Ovládání tahem prstu, šipkami na obrazovce nebo na klávesnici. Rekord v C().snakeBest.
const SN_C = 8,
  SN_R = 10;
const snBest = () => C().snakeBest || 0;
function snakeGame(head) {
  const G = GM,
    pool = G.pool;
  let snake, dir, nextDir, items, target, timer, alive, started, score;
  body().innerHTML = `${head}<div class="gq snq"><button class="ib" id="gs" aria-label="Přehrát slovo">🔊</button><b id="snw"></b><small id="sncs"></small><span class="wk">🍎 <span id="snsc">0</span> · 🏆 <span id="snbest">${snBest()}</span></span></div>
<div class="snb" id="snb"><div class="snstart" id="snst"><b>🐍 Had</b><span>Sněz jen to, co je napsané nahoře.<br>Špatný obrázek, zeď nebo vlastní ocas = konec.</span><button class="btn" id="sngo">Start</button></div></div>
<div class="snpad" aria-label="Ovládání"><button class="ib" data-d="0,-1" aria-label="Nahoru">▲</button><div><button class="ib" data-d="-1,0" aria-label="Doleva">◀</button><button class="ib" data-d="0,1" aria-label="Dolů">▼</button><button class="ib" data-d="1,0" aria-label="Doprava">▶</button></div></div>`;
  const B = body().querySelector("#snb");
  B._st = () => ({ snake, items, target, dir, alive }); // pro testy
  const say = () => target && A.say && A.say(target.label);
  body().querySelector("#gs").onclick = say;
  const cell = () => B.clientWidth / SN_C;
  const put = (el, x, y) => {
    const c = cell();
    el.style.cssText = `width:${c}px;height:${c}px;transform:translate(${x * c}px,${y * c}px)`;
  };
  const free = (x, y) =>
    !snake.some((s) => s.x === x && s.y === y) && !items.some((i) => i.x === x && i.y === y);
  const newRound = () => {
    // cíl + 3 jiné obrázky, nic zaměnitelného (Z-114); daleko od hlavy, ať je čas se rozhodnout
    const prev = target;
    const cand = pool.filter((w) => w !== prev);
    target = cand[Math.floor(Math.random() * cand.length)] || pool[0];
    const others = noConf([target, ...shuffle(pool.filter((w) => w !== target && !confuses(w, target)))]).slice(1, 4);
    items.forEach((i) => i.el.remove());
    items = [];
    const h = snake[0];
    [target, ...others].forEach((w) => {
      let x,
        y,
        n = 0;
      do {
        x = Math.floor(Math.random() * SN_C);
        y = Math.floor(Math.random() * SN_R);
        n++;
      } while ((!free(x, y) || Math.abs(x - h.x) + Math.abs(y - h.y) < 3) && n < 200);
      const el = document.createElement("div");
      el.className = "sni";
      el.innerHTML = picHTML(w.pic, "snimg");
      B.appendChild(el);
      put(el, x, y);
      items.push({ w, x, y, el });
    });
    body().querySelector("#snw").textContent = target.label;
    // česky se neukazuje – hra procvičuje cizí slovo → obrázek (čeština až v hlášce po chybě)
    say();
  };
  const draw = () => {
    snake.forEach((s, k) => {
      if (!s.el) {
        s.el = document.createElement("div");
        B.appendChild(s.el);
      }
      s.el.className = k ? "sns" : `sns snh d${dir.join("")}`;
      put(s.el, s.x, s.y);
    });
  };
  const speed = () => Math.max(170, 330 - score * 10);
  const over = (why) => {
    alive = false;
    clearTimeout(timer);
    B.classList.add("snend");
    SND.play && SND.play("wrong");
    const c = C(),
      best = score > (c.snakeBest || 0);
    if (best) c.snakeBest = score;
    save();
    const box = document.createElement("div");
    box.className = "snover";
    box.innerHTML = `<b>${best && score ? "🏆 Nový rekord!" : "Konec hry"}</b><span>${why}</span><span class="snpts">🍎 ${score} · 🏆 ${c.snakeBest || 0}</span><div class="row2"><button class="btn ghost" id="snq">Konec</button><button class="btn" id="sna">🔁 Znovu</button></div>`;
    B.appendChild(box);
    box.querySelector("#sna").onclick = start;
    box.querySelector("#snq").onclick = () => gEnd(score >= 15 ? 3 : score >= 7 ? 2 : 1, `${score} 🍎 · rekord ${c.snakeBest || 0}`, score);
  };
  const step = () => {
    if (GM !== G || !document.body.contains(B) || !alive) return;
    if (nextDir && !(nextDir[0] === -dir[0] && nextDir[1] === -dir[1])) dir = nextDir;
    nextDir = null;
    const h = snake[0],
      nx = h.x + dir[0],
      ny = h.y + dir[1];
    if (nx < 0 || ny < 0 || nx >= SN_C || ny >= SN_R) return over("Narazil jsi do zdi.");
    if (snake.slice(0, -1).some((s) => s.x === nx && s.y === ny)) return over("Had se kousl do ocasu.");
    const hit = items.find((i) => i.x === nx && i.y === ny);
    if (hit && hit.w !== target) {
      gRes(target, false);
      return over(`To bylo <b>${esc(hit.w.label)}</b> (${esc(hit.w.cs)}). Hledal jsi <b>${esc(target.label)}</b> (${esc(target.cs)}).`);
    }
    snake.unshift({ x: nx, y: ny });
    if (hit) {
      score++;
      gRes(target, true, hit.el);
      body().querySelector("#snsc").textContent = score;
      newRound();
    } else {
      const t = snake.pop();
      t.el && t.el.remove();
    }
    draw();
    timer = setTimeout(step, speed());
  };
  const turn = (d) => {
    if (!alive) return;
    if (!started) {
      started = true;
      if (!(d[0] === -dir[0] && d[1] === -dir[1])) dir = d;
      return step();
    }
    nextDir = d;
  };
  function start() {
    clearTimeout(timer);
    B.querySelectorAll(".sns,.sni,.snover").forEach((e) => e.remove());
    B.classList.remove("snend");
    const st = B.querySelector("#snst");
    st && st.remove();
    snake = [
      { x: 2, y: 5 },
      { x: 1, y: 5 },
      { x: 0, y: 5 },
    ];
    dir = [1, 0];
    nextDir = null;
    items = [];
    target = null;
    score = 0;
    alive = true;
    started = false;
    body().querySelector("#snsc").textContent = 0;
    body().querySelector("#snbest").textContent = snBest();
    draw();
    newRound();
    timer = setTimeout(() => {
      if (!started) {
        started = true;
        step();
      }
    }, 1800); // had se rozjede sám, nebo hned prvním směrem
  }
  body().querySelector("#sngo").onclick = start;
  body()
    .querySelectorAll(".snpad [data-d]")
    .forEach((b) => (b.onclick = () => turn(b.dataset.d.split(",").map(Number))));
  let sx = 0,
    sy = 0;
  B.addEventListener("pointerdown", (e) => ((sx = e.clientX), (sy = e.clientY)));
  B.addEventListener("pointerup", (e) => {
    const dx = e.clientX - sx,
      dy = e.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
  });
  const key = (e) => {
    const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!m) return;
    if (GM !== G || !document.body.contains(B)) return document.removeEventListener("keydown", key);
    e.preventDefault();
    turn(m);
  };
  document.addEventListener("keydown", key);
}
