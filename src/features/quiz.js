/* ═══ ⚡ الماراثون ═══ */
let M = { phase: "start", filter: "all", size: 10 };
let tick = null;
const stopTick = () => { clearInterval(tick); tick = null; };
function pool(f) { const all = [...DB.keys()]; return f === "all" ? all : f === "vault" ? vaultIds() : all.filter(id => DB.get(id).category === f); }
/* ids: جولة جاهزة. mode: mock امتحان دون تصحيح حتى النهاية، press ثلاث أرواح ووقت يتناقص، twins المتشابهات، oral دون خيارات */
function startRound(ids, mode = "") {
  if (ids?.length) { tab = "marathon"; M = { ...M, phase: "ask", queue: mode === "press" ? fresher(ids) : shuffle(ids), back: new Set(), first: {}, gained: 0, freed: 0, plan: true, mode, mock: mode === "mock", lives: 3, run: 0 }; return nextQ(); }
  // ثلث الجولة على الأكثر من الأخطاء السابقة، ثم الجديد، ثم ما لم يُتقن، ثم المتقن. وما ظهر قبل قليل يأتي أخيراً
  const all = pool(M.filter), size = M.size || all.length, rank = id => (resting(id) ? 20 : 0) + (isRecent(id) ? 10 : 0) + (!S.seen[id] ? 1 : id in S.vault ? 4 : mastered(id) ? 3 : 2);
  const old = M.filter === "vault" ? [] : fresher(all.filter(id => id in S.vault && !isRecent(id) && !resting(id))).slice(0, Math.ceil(size / 3));
  const q = [...old, ...fresher(all.filter(id => !old.includes(id))).sort((a, b) => rank(a) - rank(b))].slice(0, size);
  if (!q.length) { M.filter = "all"; return ACT.home(); }
  M = { ...M, phase: "ask", queue: shuffle(q), back: new Set(), first: {}, gained: 0, freed: 0, plan: false, mode: "", mock: false }; nextQ();
}
function nextQ() {
  if (!M.queue.length) { M.phase = "end"; stopTick(); if (M.mock) { const f = Object.values(M.first); S.mocks = [...S.mocks, [dayNo(), f.filter(Boolean).length, f.length]].slice(-10); save(); } header(); render(); return scrollTo(0, 0); }
  M.id = M.queue.shift(); M.opts = M.mode === "oral" ? null : M.mode === "twins" ? twinOpts(M.id) : optionsFor(DB.get(M.id)); M.secs = M.mode === "press" ? Math.max(10, 25 - Math.floor(M.run / 2)) : S.secs; M.left = M.secs; M.phase = "ask"; M.pick = null; M.pause = ""; M.help = 0;
  hush(); render(); runTimer(); window.scrollTo(0, 0);
  if (S.auto || M.mode === "oral" && S.talk) say(voiceText("q" + M.id), "q" + M.id, true);
}
/* إيقاف المؤقت: me بالزر، away عند الخروج من التطبيق أو إطفاء الشاشة، time عند انتهاء الوقت. لا يُحسب السؤال خطأ إلا إذا اختار المستخدم ذلك */
function hold(why) {
  if (!timed() || M.phase !== "ask" || M.pause) return;
  hush(); stopTick(); M.pause = why; if (tab === "marathon") { render(); if (why === "time") $("#hold")?.scrollIntoView({ block: "nearest" }); }
}
function setTimer(n) { // أثناء السؤال يبدأ العدّ من جديد بالمدة المختارة
  S.timer = !!n; if (n) S.secs = n; save(); M.pause = ""; M.help = 0; stopTick();
  if (M.phase === "ask" && M.mode !== "press") { M.secs = M.left = S.secs; } render(); runTimer();
}
const secsChips = () => `<div class="flex flex-wrap gap-2">${SECS.map(([n, t]) => `<button class="chip" data-act="secs" data-v="${n}" aria-pressed="${S.timer && S.secs === n}">${t}</button>`).join("")}<button class="chip" data-act="timer" data-v="off" aria-pressed="${!S.timer}">بدون مؤقت</button></div>`;
function holdHtml() {
  const press = M.mode === "press";
  if (M.pause === "time") return `<div id="hold" class="hold" role="status"><h2>انتهى الوقت</h2><p>${press ? "هل شغلك أحد؟ خذ سؤالاً آخر دون أن تخسر فرصة." : "لم يُحسب خطأ. أجب الآن على مهلك، أو اكشف الجواب."}</p>${press ? `<button class="btn" data-act="swap">كنت مشغولاً، سؤال آخر</button><button class="btn ghost" data-act="giveup">لم أعرف، اكشف الجواب</button>` : `<button class="btn ghost" data-act="giveup">لا أعرف، اكشف الجواب</button>`}</div>`;
  return `<div id="hold" class="hold" role="status"><h2>المؤقت متوقف</h2><p>${M.pause === "away" ? "أوقفناه لأنك خرجت من السؤال. " : ""}${press ? "السؤال مخفي حتى تتابع." : "خذ وقتك. يمكنك الإجابة والمؤقت متوقف."}</p><button class="btn" data-act="resume">▶ متابعة، بقي ${Math.ceil(M.left)} ث</button>${press ? "" : `<p class="dim text-sm">مدة كل سؤال:</p>${secsChips()}`}</div>`;
}
function runTimer() {
  stopTick(); if (!timed() || M.phase !== "ask" || M.pause) return;
  let last = performance.now();
  tick = setInterval(() => {
    const n = performance.now(); if (!document.hidden && !talking && tab === "marathon") M.left -= Math.min(1, (n - last) / 1000); last = n;
    if (M.left <= 0) { M.left = 0; return hold("time"); }
    paintTimer();
  }, 100);
}
function paintTimer() {
  const g = $("#jib .load"); if (!g) return;
  const x = 262 - (1 - M.left / M.secs) * 224;
  g.setAttribute("transform", `translate(${x.toFixed(1)} 0)`); g.querySelector("text").textContent = Math.ceil(M.left);
  $("#jib").classList.toggle("hot", M.left <= 8);
}
function answer(i, self) {
  if (M.pause && M.mode === "press" && i >= 0) return; // السؤال مخفي
  hush(); M.pause = "";
  if (M.phase !== "ask" && M.phase !== "recall") return;
  stopTick();
  const id = M.id, ok = self !== undefined ? self : i >= 0 && !!M.opts[i].ok;
  M.pick = i; M.ok = ok; M.phase = "fb"; M.msg = "";
  if (!(id in M.first)) M.first[id] = ok;
  record(id, ok);
  if (M.mode === "press") {
    if (ok) { M.run++; S.streak++; S.best = Math.max(S.best, S.streak); S.xp += 15; M.gained += 15; if (id in S.vault && ++S.vault[id] >= 2) delete S.vault[id]; S.press = Math.max(S.press, M.run); save(); header(); return nextQ(); }
    S.streak = 0; S.vault[id] = 0; M.msg = --M.lives ? `بقيت ${M.lives === 1 ? "فرصة واحدة" : "فرصتان"}` : "انتهت الفرص"; if (!M.lives) M.queue = [];
    save(); header(); render(); $("#fb")?.focus({ preventScroll: true }); $("#fb")?.scrollIntoView({ block: "nearest" }); return;
  }
  if (M.mock) { if (ok) S.xp += 10; else S.vault[id] = 0; save(); return nextQ(); }
  // يعود السؤال مرة واحدة على الأكثر في الجولة، وبعد 15 سؤالاً آخر على الأقل. الجولات القصيرة لا إعادة فيها: يبقى في الخزنة لجولة قادمة
  const again = () => { if (resting(id) || M.back.has(id) || M.queue.length < GAP) return false; M.back.add(id); M.queue.splice(Math.min(GAP + 5, M.queue.length), 0, id); return true; };
  if (ok) {
    S.streak++; S.best = Math.max(S.best, S.streak);
    const g = 10 + (timed() ? Math.ceil(M.left / 3) : 0) + Math.min(S.streak, 10); S.xp += g; M.gained += g; M.msg = `+${g} XP`;
    if (id in S.vault) { if (++S.vault[id] >= 2) { delete S.vault[id]; M.freed++; M.msg += "، خرج من الخزنة 🔓"; } else M.msg += "، بقيت إجابة صحيحة واحدة في جولة قادمة ليخرج من الخزنة"; }
  } else { S.streak = 0; S.vault[id] = 0; M.msg = again() ? "دخل خزنة الأخطاء. سيعود مرة واحدة لاحقاً في هذه الجولة" : resting(id) ? "أخطأت فيه 3 مرات اليوم، فسيرتاح حتى الغد. اقرأ الجواب واسمعه الآن بهدوء" : "بقي في خزنة الأخطاء. سيعود في جولة قادمة"; }
  save(); header(); render();
  const f = $("#fb"); if (f) { f.focus({ preventScroll: true }); f.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }
}
function vMarathon() {
  if (M.phase === "start") {
    const cats = [...new Set(QUESTIONS_DB.map(q => q.category))], v = vaultIds();
    const chip = (f, t, n) => `<button class="chip" data-act="filter" data-v="${esc(f)}" aria-pressed="${M.filter === f}" ${n ? "" : "disabled"}><span>${t}</span> <small>${n}</small></button>`;
    if (M.filter === "vault" && !v.length) M.filter = "all";
    const n = pool(M.filter).length, size = M.size ? Math.min(M.size, n) : n;
    return `<h1 class="h1">${S.timer ? SECS.find(x => x[0] === S.secs)[1] + " لكل سؤال" : "أسئلة بدون مؤقت"}</h1><p class="dim mb-4">${S.timer ? "أجب قبل أن تصل الحمولة إلى طرف الذراع. إذا شغلك أحد فاضغط ⏸، ويتوقف المؤقت وحده إذا خرجت من التطبيق. " : ""}السؤال الذي تخطئ فيه يعود بعد أسئلة كثيرة غيره، حتى تتقنه.</p>
    <svg class="pic" viewBox="0 0 360 100" aria-hidden="true"><rect class="danger" x="20" y="24" width="60" height="20"/>${crane(load(170, 16, S.timer ? S.secs : "∞"), 100)}</svg>
    <button class="btn big" data-act="start">ابدأ: ${size} ${size > 10 ? "سؤالاً" : size > 2 ? "أسئلة" : size === 2 ? "سؤالان" : "سؤال"}</button>
    <div class="flex flex-wrap gap-2 mt-3"><button class="chip" data-act="size" data-v="10" aria-pressed="${M.size === 10}">جولة سريعة</button><button class="chip" data-act="size" data-v="0" aria-pressed="${!M.size}">كل الأسئلة</button><button class="chip" data-act="auto" aria-pressed="${S.auto}">🔊 قراءة كل سؤال تلقائياً</button></div>
    <h2 class="h2">⏱ وقت كل سؤال</h2>${secsChips()}
    <h2 class="h2">اختر الموضوع</h2><div class="flex flex-wrap gap-2">${chip("all", "الكل", DB.size)}${chip("vault", "🔒 خزنة الأخطاء", v.length)}${cats.map(c => chip(c, heb(esc(c)) + ar(CAT_AR[c]), pool(c).length)).join("")}</div>
    ${v.length ? `<h2 class="h2">خزنة الأخطاء</h2><ul class="vault">${v.map(id => `<li><span><span lang="he">${fmt(DB.get(id).q_he)}</span><span class="ar">${fmt(DB.get(id).q_ar)}</span></span><span class="dots" aria-label="${S.vault[id]} من 2">${"●".repeat(S.vault[id])}${"○".repeat(2 - S.vault[id])}</span></li>`).join("")}</ul>` : ""}
    <button class="link mt-8" data-act="reset">${M.sure ? "اضغط مرة أخرى للتأكيد: مسح كل التقدم" : "مسح كل التقدم"}</button>`;
  }
  if (M.phase === "end") {
    const f = Object.values(M.first), ok = f.filter(Boolean).length;
    if (M.mock) return mockResult(ok, f.length);
    if (M.mode === "press") return `<h1 class="h1">وضع الضغط</h1><p class="score">${M.run}</p><p class="mb-1">إجابة صحيحة قبل ثلاثة أخطاء</p><p class="dim mb-6">${M.run && M.run >= S.press ? "هذا أفضل رقم لك." : `أفضل رقم لك: ${S.press}`}</p><button class="btn big" data-act="press">حاول كسر الرقم</button>${vaultIds().length ? `<button class="btn ghost mt-3" data-act="fix">تدرّب على أخطائك</button>` : ""}<button class="btn ghost mt-3" data-act="plan">العودة إلى خطتي</button>`;
    return `<h1 class="h1">انتهت الجولة</h1><p class="score">${L(ok + "/" + f.length)}</p><p class="mb-1">صحيحة من أول محاولة</p><p class="dim mb-6">${L("+" + M.gained)} XP. أفضل سلسلة: ${S.best}. في الخزنة الآن: ${vaultIds().length}</p>
    ${M.plan ? `<button class="btn big" data-act="plan">العودة إلى خطتي</button>` : `<button class="btn big" data-act="start">جولة جديدة</button><button class="btn ghost mt-3" data-act="home">تغيير الموضوع</button>`}`;
  }
  const q = DB.get(M.id), fb = M.phase === "fb";
  let body;
  if (M.opts) {
    body = `<div class="opts">${M.opts.map((o, i) => {
      if (fb && !o.ok && i !== M.pick) return "";
      const c = fb ? (o.ok ? "good" : "bad") : "";
      return `<button class="opt ${c}" data-act="pick" data-v="${i}" ${fb ? "disabled" : ""}><span class="n">${fb ? (o.ok ? "✓" : "✗") : i + 1}</span><span><span lang="he">${fmt(o.he)}</span>${S.tr && o.ar ? `<span class="ar">${fmt(o.ar)}</span>` : ""}</span></button>`;
    }).join("")}</div>`;
  } else if (M.phase === "recall") body = `${answerHtml(q)}<div class="grid grid-cols-2 gap-3 mt-4"><button class="btn goodb" data-act="self" data-v="1">عرفتها</button><button class="btn badb" data-act="self" data-v="0">لم أعرفها</button></div>`;
  else if (!fb) body = `<p class="dim mb-3">قل الجواب بصوت عالٍ، ثم اكشف.</p><button class="btn big" data-act="recall">اكشف الجواب</button>`;
  else body = "";
  return `<div class="flex justify-between items-center text-sm mb-1"><span class="dim"><span lang="he">${esc(q.category)}</span>${ar(CAT_AR[q.category])}</span><span class="dim">${M.mode === "press" ? `<span aria-label="بقيت ${M.lives} فرص">${"❤️".repeat(M.lives)}</span> ${M.run} صحيحة` : `باقي ${M.queue.length + (fb ? 0 : 1)}`}</span><button class="link" data-act="home">إنهاء</button></div>
  ${timed() ? `<svg id="jib" class="pic" viewBox="0 0 360 92" role="img" aria-label="المؤقت"><rect class="danger" x="20" y="24" width="60" height="20"/>${crane(load(262 - (1 - M.left / M.secs) * 224, 14, Math.ceil(M.left)), 92)}</svg>` : ""}
  <div class="flex justify-between items-center mt-2 mb-2"><span class="tag"><span lang="he">שאלת מבחן</span> سؤال امتحان</span><button class="chip" data-act="ar" aria-pressed="${S.tr}">${S.tr ? "إخفاء العربية" : "شرح بالعربية"}</button></div>
  ${!fb && M.phase === "ask" && !M.pause ? timed() ? `<button class="chip mb-3" data-act="pause">⏸ إيقاف المؤقت</button>` : !M.mock && M.mode !== "oral" ? `<button class="chip mb-3" data-act="timer">⏱ تشغيل المؤقت</button>` : "" : ""}${M.help && M.phase === "ask" ? helpHtml() : M.pause ? holdHtml() : ""}${M.pause && M.mode === "press" ? "" : `
  <h1 class="q" lang="he">${fmt(q.q_he)}</h1>${S.tr ? `<p class="qar">${fmt(q.q_ar)}</p>` : ""}${fb ? "" : plainHtml(M.id)}<div class="flex flex-wrap gap-2 mb-3">${hear("q" + M.id, "اسمع السؤال")}${M.opts && !fb ? hear("c" + M.id, "مع الخيارات") : ""}${M.phase === "ask" && M.mode !== "press" && !M.help ? `<button class="chip" data-act="unclear">❓ لم أفهم السؤال</button>` : ""}</div>${body}`}
  ${fb ? `<div id="fb" tabindex="-1" role="status" class="fb ${M.ok ? "good" : "bad"}"><h2>${M.ok ? "صحيح" : M.pick === -1 && M.opts ? "انتهى الوقت" : "خطأ"}</h2><p class="dim">${M.msg}</p>${M.mode === "twins" ? twinTable(M.id) : ""}${answerHtml(q)}</div><div class="stick"><button class="btn big" data-act="next">${M.queue.length ? "السؤال التالي" : "عرض النتيجة"}</button></div>` : ""}`;
}

