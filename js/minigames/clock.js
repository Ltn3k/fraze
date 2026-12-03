// Minihra Nastav hodiny (Z-84).

// Z-84 minihra Nastav hodiny: tahem nastav velkou a malou ručičku podle zadání
function clockGame(head) {
  const it = GM.items[GM.k];
  if (!it)
    return gEnd(GM.err <= 1 ? 3 : GM.err <= 3 ? 2 : 1, `${GM.items.length} časů, ${GM.err} chyb`);
  const Lg = L(),
    [th, tm] = it;
  const txt =
    Lg === "es" ? `${th === 1 ? "Es" : "Son"} ${timeES(th, tm)}.` : `It's ${timeEN(th, tm)}.`;
  let h = 12,
    m = 0,
    miss = false;
  const draw = () => {
    const sv = body().querySelector("#cset");
    sv.innerHTML = clockFace(150, 150, 120, h, m, { still: true, sec: false });
  };
  body().innerHTML = `${head}<div class="gq"><button class="ib" id="gs">🔊</button><b><span class="hl">${esc(txt)}</span></b><span class="wk">${GM.k + 1}/${GM.items.length}</span></div>
 <p class="small" style="text-align:center">Táhni velkou ručičku (minuty) a malou ručičku (hodiny). Pak potvrď.</p><svg id="cset" viewBox="0 0 300 300" style="width:min(86vw,360px);display:block;margin:0 auto;touch-action:none"></svg>
 <div style="max-width:420px;margin:10px auto 0"><button class="btn wide" id="cok">${bi({ en: "Done", es: "Listo", cs: "Hotovo" })}</button></div><p class="amsg" style="text-align:center"></p>`;
  const say = () => A.say && A.say(txt);
  say();
  body().querySelector("#gs").onclick = say;
  draw();
  const sv = body().querySelector("#cset");
  let drag = null;
  const ang = (e) => {
    const r = sv.getBoundingClientRect(),
      x = ((e.clientX - r.left) / r.width) * 300 - 150,
      y = ((e.clientY - r.top) / r.height) * 300 - 150;
    return { a: ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360, d: Math.hypot(x, y) };
  };
  sv.addEventListener("pointerdown", (e) => {
    const p = ang(e),
      ma = m * 6,
      ha = (h % 12) * 30 + m / 2,
      dm = Math.min(Math.abs(p.a - ma), 360 - Math.abs(p.a - ma)),
      dh = Math.min(Math.abs(p.a - ha), 360 - Math.abs(p.a - ha));
    drag = p.d > 78 && dm <= dh + 25 ? "m" : dh < dm ? "h" : p.d > 78 ? "m" : "h";
    sv.setPointerCapture(e.pointerId);
    move(e);
  });
  const move = (e) => {
    if (!drag) return;
    const p = ang(e);
    if (drag === "m") {
      m = Math.round(p.a / 180) % 2 ? 30 : 0;
    } else {
      h = Math.round(((p.a - (m ? 15 : 0) + 360) % 360) / 30) % 12 || 12;
    }
    draw();
  };
  sv.addEventListener("pointermove", move);
  sv.addEventListener("pointerup", () => {
    drag = null;
  });
  body().querySelector("#cok").onclick = () => {
    const ok = h === th && m === tm,
      msg = body().querySelector(".amsg");
    if (ok) {
      SND.correct("match");
      sparkle(sv);
      okFlash();
      setTimeout(() => {
        GM.k++;
        renderGame();
      }, 900);
    } else {
      SND.play("wrong");
      if (!miss) {
        GM.err++;
        miss = true;
      }
      msg.innerHTML = `Ještě ne. ${tm ? "Velká ručička na 6 = půl." : "Velká ručička na 12 = celá hodina."} Malá ručička ukazuje hodinu.`;
      sv.classList.remove("shake");
      void sv.getBoundingClientRect();
      sv.classList.add("shake");
    }
  };
}
