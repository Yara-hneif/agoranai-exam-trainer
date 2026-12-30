/* ═══ 🔊 الصوت ═══
   لكل جملة عبرية تسجيل في مجلد audio، اسمه بصمة نص الجملة، فلا حاجة إلى صوت عبري في الهاتف. وإن غاب التسجيل نجرّب صوت الهاتف. */
const heVoice = () => "speechSynthesis" in window ? speechSynthesis.getVoices().find(v => /^(he|iw)/i.test(v.lang)) : null;
if ("speechSynthesis" in window) speechSynthesis.getVoices(); // يبدأ تحميل قائمة الأصوات مبكراً
const spoken = t => t.replace(/<[^>]*>|`/g, "").replace(/(\d),(\d{3})/g, "$1$2").replace(/ ?\([A-Za-z -]+\)/g, "").replace(/\(([^)]*)\)/g, ", $1,").replace(/ס"מ/g, "סנטימטר").replace(/קמ[״"]ש/g, "קילומטר לשעה").replace(/ק"ו/g, "קילו וולט").replace(/למ"ק/g, "למטר מעוקב")
  .replace(/(\d)%/g, "$1 אחוז").replace(/ × /g, " כפול ").replace(/ = /g, " שווה ").replace(/[|–]/g, ",").replace(/\//g, " או ").replace(/°/g, " מעלות").replace(/ ÷ /g, " חלקי ").replace(/ \+ /g, " ועוד ").replace(/\bU\b/g, "יו").replace(/\s+/g, " ").replace(/ ([,.?!;:])/g, "$1").replace(/,+(?=[,.?!;:])/g, "").replace(/[ ,]+$/, "").trim();
const clipName = t => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of t) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
const clipParts = list => list.flatMap(t => spoken(t).split(/(?<=[.?!;])\s+/)).filter(Boolean);
const clips = new Map(), player = new Audio(); // مشغّل واحد: المتصفح يسمح له بالتشغيل التلقائي بعد أول ضغطة
const clip = t => { const n = clipName(t); if (!clips.has(n)) { const c = fetch(`audio/${n}.mp3`).then(x => { if (!x.ok) throw 0; return x.blob(); }).then(URL.createObjectURL); c.catch(() => clips.delete(n)); clips.set(n, c); } return clips.get(n); };
let speech = 0, talking = false, warned = false;
function hush() { speech++; talking = false; player.pause(); if ("speechSynthesis" in window) speechSynthesis.cancel(); document.querySelectorAll(".hear.on").forEach(b => b.classList.remove("on")); }
function say(list, key = "", auto = false) {
  hush(); const parts = clipParts(list), me = speech; talking = true; mark(key);
  const end = () => { if (me === speech) hush(); };
  const step = async i => {
    if (me !== speech) return; if (i >= parts.length) return end();
    let url; try { url = await clip(parts[i]); if (parts[i + 1]) clip(parts[i + 1]).catch(() => {}); } catch { if (me === speech) phoneSay(parts.slice(i), key, auto); return; }
    if (me !== speech) return;
    player.onended = () => step(i + 1); player.onerror = () => { if (me === speech) phoneSay(parts.slice(i), key, auto); };
    player.src = url; player.play().catch(e => { if (e.name !== "AbortError") end(); });
  };
  step(0);
}
function phoneSay(parts, key, auto) { // جمل قصيرة متتابعة: بعض المتصفحات تقطع النص الطويل
  hush(); const me = speech, fail = () => { if (auto && warned) return; warned = true; voiceHelp(); }; let started = false; // القراءة التلقائية تنبّه مرة واحدة فقط
  if (!("speechSynthesis" in window)) return fail();
  talking = true; mark(key);
  const end = () => { if (me === speech) hush(); };
  const step = i => {
    if (me !== speech) return; if (i >= parts.length) return end();
    const u = new SpeechSynthesisUtterance(parts[i]), v = heVoice(); if (v) u.voice = v; u.lang = v ? v.lang.replace("_", "-") : "he-IL"; u.rate = .85;
    u.onstart = () => { if (me === speech && !started) { started = true; askHeard(); } };
    u.onend = () => step(i + 1);
    u.onerror = e => { if (me !== speech) return; end(); if (!/interrupted|canceled|not-allowed/.test(e.error)) fail(); };
    phoneSay.u = u; speechSynthesis.speak(u); // المرجع يمنع حذف الجملة قبل انتهائها
  };
  step(0); setTimeout(() => { if (me === speech && !started) { end(); fail(); } }, 6000);
}
/* تنزيل كل التسجيلات مرة واحدة ليعمل الصوت بدون إنترنت */
let saving = "";
async function saveAudio() {
  if (saving && !saving.startsWith("✓") && !saving.startsWith("تعذ")) return;
  const show = t => { saving = t; const e = $("#saveaudio"); if (e) e.textContent = t; };
  try {
    show("جارٍ التنزيل…"); const all = await (await fetch("audio/list.json")).json(); let n = 0, bad = 0, i = 0;
    await Promise.all(Array.from({ length: 6 }, async () => { while (i < all.length) { const f = all[i++]; try { const x = await fetch(`audio/${f}.mp3`); if (!x.ok) throw 0; await x.arrayBuffer(); } catch { bad++; } if (++n % 10 === 0) show(`جارٍ التنزيل… ${Math.round(n / all.length * 100)}%`); } }));
    show(bad ? "تعذّر تنزيل بعض التسجيلات، اضغط للمتابعة" : "✓ الصوت محفوظ ويعمل بدون إنترنت");
  } catch { show("تعذّر التنزيل، تأكد من الإنترنت واضغط من جديد"); }
}
const mark = k => k && document.querySelectorAll(`.hear[data-v="${k}"]`).forEach(b => b.classList.add("on"));
const box = h => { $("#voice").innerHTML = h; $("#voice").hidden = !h; };
function askHeard() { if (!S.heard) box(`<p class="mb-2"><b>هل تسمع الصوت بالعبرية؟</b></p><div class="flex gap-2"><button class="chip" data-act="heard" data-v="1">نعم</button><button class="chip" data-act="heard" data-v="">لا، أو بلغة أخرى</button></div>`); }
function voiceHelp() {
  box(`<p class="mb-2"><b>لم يعمل التسجيل الصوتي</b></p><p class="mb-2">تأكد من الإنترنت وأن صوت الوسائط مرتفع، ثم اضغط زر الصوت من جديد.</p><p class="mb-2">وإن أردت استعمال صوت الهاتف العبري على أندرويد: افتح إعدادات الهاتف، وابحث عن <b>«تحويل النص إلى كلام»</b> (Text-to-speech). على هاتف سامسونج غيّر المحرك المفضل من Samsung إلى Google، لأن العبرية قد لا تظهر في محرك سامسونج. ثم افتح إعدادات المحرك، ثم تثبيت بيانات الصوت، ثم العبرية (Hebrew). أسماء القوائم تختلف قليلاً بين الهواتف.</p><button class="chip" data-act="heard" data-v="x">إغلاق</button>`);
}
/* مفاتيح الصوت: q سؤال، c السؤال وخياراته، a الجواب المختصر، f الجواب الكامل، o/p سؤال الممتحن وجوابه، s/r المحطة وجوابها، h جملة، t/u الفخ، z خطوة المحاكي */
const ORD = ["תשובה ראשונה.", "תשובה שנייה.", "תשובה שלישית.", "תשובה רביעית."];
const voiceText = v => {
  const k = v[0], id = v.slice(1), q = DB.get(id);
  if (k === "q") return [q.q_he]; if (k === "c") return [q.q_he, ...M.opts.flatMap((o, i) => [ORD[i], o.he])];
  if (k === "a") return [okOpt(id).he]; if (k === "f") return [q.correct_he];
  if (k === "o") return [ORAL[+id].q[0]]; if (k === "p") return ORAL[+id].p.map(x => x[0] + ".");
  if (k === "s") return [STATIONS[+id].q[0]]; if (k === "r") return STATIONS[+id].p.map(x => x[0] + ".");
  if (k === "h") return [PHRASES[+id][0]]; if (k === "z") return [X.steps[X.i].he];
  const t = T.deck[T.i], o = OPTIONS[t.id], c = t.lie ? t.myth[0] : o ? o.ok[0] : DB.get(String(t.id)).correct_he;
  return t.lie === null ? [DB.get(String(t.id)).q_he] : [DB.get(String(t.id)).q_he, c];
};
const hear = (v, label = "اسمع") => `<button class="chip hear" data-act="hear" data-v="${v}">${label}</button>`;
const talkBtn = () => `<button class="chip" data-act="talk" aria-pressed="${S.talk}">🎙️ مقابلة محكية: ${S.talk ? "تعمل" : "متوقفة"}</button>`;

