// 5. 12. záložní rozpoznávání řeči pro prohlížeče bez SpeechRecognition (Firefox, Safari bez Siri):
// model Whisper (tiny, vícejazyčný) běží přímo v prohlížeči (transformers.js z jsDelivr, model z Hugging Face).
// Stáhne se jen jednou při prvním použití (~40 MB), pak ho prohlížeč drží v mezipaměti. Zvuk nikam neodchází.
const WH = { pipe: null, loading: null };
const whisperCan = () =>
  !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.WebAssembly && window.AudioContext);
function whisperLoad(onProgress) {
  if (WH.pipe) return Promise.resolve(WH.pipe);
  if (WH.loading) return WH.loading;
  WH.loading = import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.1")
    .then((T) => {
      T.env.allowLocalModels = false;
      let seen = {};
      return T.pipeline("automatic-speech-recognition", "Xenova/whisper-tiny", {
        dtype: "q8",
        progress_callback: (p) => {
          if (p && p.status === "progress" && p.file) {
            seen[p.file] = [p.loaded || 0, p.total || 0];
            const v = Object.values(seen),
              done = v.reduce((a, x) => a + x[0], 0),
              all = v.reduce((a, x) => a + x[1], 0);
            onProgress && all && onProgress(Math.round((done / all) * 100));
          }
        },
      });
    })
    .then((p) => (WH.pipe = p))
    .catch((e) => {
      WH.loading = null;
      throw e;
    });
  return WH.loading;
}
// nahraje max. 5 s (konec dříve po 1,2 s ticha po řeči), vrátí Float32Array 16 kHz
async function whisperRecord(onLevel) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const ac = new AudioContext(),
    src = ac.createMediaStreamSource(stream),
    proc = ac.createScriptProcessor(4096, 1, 1),
    chunks = [];
  let spoke = false,
    quiet = 0;
  const t0 = performance.now();
  await new Promise((res) => {
    proc.onaudioprocess = (e) => {
      const d = e.inputBuffer.getChannelData(0);
      chunks.push(new Float32Array(d));
      let s = 0;
      for (let i = 0; i < d.length; i += 8) s += d[i] * d[i];
      const rms = Math.sqrt(s / (d.length / 8));
      onLevel && onLevel(rms);
      if (rms > 0.02) (spoke = true), (quiet = 0);
      else if (spoke) quiet += d.length / ac.sampleRate;
      const t = (performance.now() - t0) / 1000;
      if ((spoke && quiet > 1.2) || t > 5 || (!spoke && t > 4)) res();
    };
    src.connect(proc);
    proc.connect(ac.destination);
  });
  proc.disconnect();
  src.disconnect();
  stream.getTracks().forEach((t) => t.stop());
  const len = chunks.reduce((a, c) => a + c.length, 0),
    all = new Float32Array(len);
  let o = 0;
  chunks.forEach((c) => (all.set(c, o), (o += c.length)));
  const rate = ac.sampleRate;
  ac.close();
  if (!spoke) return null;
  // převzorkování na 16 kHz
  const off = new OfflineAudioContext(1, Math.ceil((len * 16000) / rate), 16000),
    buf = off.createBuffer(1, len, rate);
  buf.copyToChannel(all, 0);
  const s = off.createBufferSource();
  s.buffer = buf;
  s.connect(off.destination);
  s.start();
  const r = await off.startRendering();
  return r.getChannelData(0);
}
async function whisperListen(lang, ui) {
  if (!WH.pipe) {
    ui.msg("⏬ Připravuji rozpoznávání řeči (jen poprvé, chvilku to trvá)…");
    await whisperLoad((p) => ui.msg(`⏬ Připravuji rozpoznávání řeči… ${p} %`));
  }
  ui.msg("Poslouchám… mluv teď.");
  const audio = await whisperRecord();
  if (!audio) return "";
  ui.msg("Chvilku, poslouchám, co jsi řekl…");
  const out = await WH.pipe(audio, { language: lang === "es" ? "spanish" : "english", task: "transcribe" });
  return String((out && out.text) || "").trim();
}
