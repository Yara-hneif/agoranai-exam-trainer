/* ═══ التوجيه والأحداث ═══ */
let tab = "plan";
const VIEWS = { plan: vPlan, marathon: vMarathon, traps: vTraps, sim: vSim, ref: vRef, oral: vOral, night: vNight, final: vFinal };
const busy = () => tab === "marathon" ? !["start", "end"].includes(M.phase) : tab === "oral" ? !!O && O.i < ORAL.length : tab === "final" ? !!F && !F.end : tab === "sim" && !!X;
const opened = new Set(); document.addEventListener("toggle", e => { const k = e.target.dataset?.keep; if (k) e.target.open ? opened.add(k) : opened.delete(k); }, true);
const fold = (k, t, h) => `<details class="more" data-keep="${k}" ${opened.has(k) ? "open" : ""}><summary>${t}</summary>${h}</details>`;
const go = t => { if (tab === "marathon" && t !== tab) hold("away"); hush(); tab = t; render(); scrollTo(0, 0); };
function render() { document.body.classList.toggle("focus", busy()); $("#app").innerHTML = VIEWS[tab](); document.querySelectorAll("[data-tab]").forEach(b => b.setAttribute("aria-current", b.dataset.tab === (["oral", "night", "final"].includes(tab) ? "plan" : tab) ? "page" : "false")); }
const ACT = {
  filter: v => { M.filter = v; render(); }, size: v => { M.size = +v; render(); }, timer: v => setTimer(v === "off" ? 0 : S.secs), secs: v => setTimer(+v), pause: () => hold("me"), unclear: () => { hush(); S.unclear[M.id] = 1; sent = ""; save(); M.help = 1; if (timed() && M.pause !== "time") { stopTick(); M.pause = "help"; } render(); $("#hold")?.scrollIntoView({ block: "nearest" }); }, helpok: () => { M.help = 0; render(); }, sendunclear: () => sendUnclear(), clearunclear: () => { S.unclear = {}; sent = ""; save(); render(); }, resume: () => { M.help = 0; M.pause = ""; render(); runTimer(); }, giveup: () => answer(-1), swap: () => { M.queue.push(M.id); nextQ(); },
  start: () => startRound(), plan: () => { stopTick(); M.phase = "start"; go("plan"); },
  review: () => { const k = dayNo(), rk = id => id in S.vault ? 0 : S.seen[id].last ? 2 : 1, q = shuffle(dueIds().filter(id => S.seen[id].at !== k)).sort((a, b) => rk(a) - rk(b)).slice(0, 15); q.length ? startRound(q) : go("marathon"); },
  fresh: () => { const u = unseen(), d = today(); u.length ? startRound(shuffle(u).slice(0, d.n < d.tn ? Math.min(10, d.tn - d.n) : 10)) : go("marathon"); },
  final: () => { F = null; go("final"); }, finalgo: finalStart, finalend: () => { F = null; go("final"); }, ftr: () => { F.tr = true; render(); }, fopen: () => { F.open = true; render(); scrollTo(0, 0); talkNow(finalKey(1)); }, fmark: v => finalMark(+v),
  stage2: () => { F = { ...(F?.p1 && F.st === 1 ? F : { s1: 0, p1: false }), st: 2, i: 0, res: [], end: false, list: STATIONS.map(c => ({ c })) }; card(); go("final"); talkNow(finalKey()); },
  mock: () => startRound(mockIds(), "mock"), weak: () => startRound(weakIds()), press: () => startRound([...DB.keys()].filter(id => !resting(id) && optionsFor(DB.get(id))), "press"), twins: () => startRound(TWINS.flatMap(g => g[1].map(String)), "twins"), norec: () => startRound(fresher([...DB.keys()]).slice(0, 10), "oral"),
  oral: () => { O = null; go("oral"); }, oralgo: v => { O = { i: +v, on: new Set(), open: false }; go("oral"); talkNow("o" + O.i); }, oraltr: () => { O.tr = true; render(); }, oralopen: () => { O.open = true; didDecision(); save(); render(); scrollTo(0, 0); talkNow("p" + O.i); }, oralend: () => { O = null; go("oral"); },
  oralnext: () => { const c = ORAL[O.i]; if (O.on.size === c.p.length) { if (!S.oral[c.k]) S.xp += 20; S.oral[c.k] = 1; } save(); header(); O = O.i + 1 < ORAL.length ? { i: O.i + 1, on: new Set(), open: false } : null; go("oral"); if (O) talkNow("o" + O.i); },
  night: () => go("night"), sheet: () => { query = ""; go("ref"); [...document.querySelectorAll("#results .h1")].at(-1)?.scrollIntoView(); }, saveaudio: () => saveAudio(), hear: (v, b) => b.classList.contains("on") ? hush() : say(voiceText(v), v), heard: v => { box(""); if (v === "1") { S.heard = true; save(); } else if (!v) { hush(); voiceHelp(); } }, talk: () => { S.talk = !S.talk; if (!S.talk) hush(); save(); render(); }, auto: () => { S.auto = !S.auto; save(); render(); }, topic: v => { stopTick(); M.phase = "start"; M.filter = v; go("marathon"); }, fix: () => { M.filter = "vault"; startRound(); },
  ics: () => download("crane-study-reminder.ics", "text/calendar", ics()), restore: () => $("#file").click(),
  backup: () => { download("crane-exam-progress.json", "application/json", JSON.stringify(S)); $("#msg").textContent = "حُفظت النسخة في ملفات التنزيل."; },
  home: () => { hush(); if (M.plan && M.phase !== "start") { M.plan = false; return ACT.plan(); } stopTick(); M.sure = false; M.phase = "start"; render(); }, ar: () => { S.tr = !S.tr; save(); render(); },
  pick: v => answer(+v), recall: () => { stopTick(); M.pause = ""; M.phase = "recall"; render(); if (S.talk) say(voiceText("f" + M.id), "f" + M.id, true); }, self: v => answer(-1, v === "1"), next: nextQ,
  reset: () => { M.sure = !M.sure; if (!M.sure) { const k = { theme: S.theme, tr: S.tr, timer: S.timer, secs: S.secs, exam: S.exam, skin: S.skin, skinAsk: S.skinAsk, talk: S.talk, auto: S.auto, heard: S.heard }; S = { ...fresh(), ...k }; save(); header(); render(); } },
  pat: v => { dealTraps(v); render(); }, judge: v => { hush(); didDecision(); const t = T.deck[T.i]; T.judged = v; T.right = t.lie === null || (v === "1") === t.lie; if (T.right) { T.ok++; if (t.lie !== null) S.xp += 5; } save(); header(); render(); },
  tnext: () => { hush(); T.i++; T.judged = null; render(); scrollTo(0, 0); },
  scen: v => { openScen(v); render(); scrollTo(0, 0); }, simhome: () => { X = null; render(); }, drill: () => { X.intro = false; render(); scrollTo(0, 0); },
  step: v => { if (!X.wrong.length) didDecision(); const c = X.steps[X.i].c[v]; if (c[1]) { X.done = true; if (!X.wrong.length) { X.ok++; S.xp += 5; save(); header(); } } else X.wrong.push(+v); render(); },
  snext: () => { hush(); X.i++; X.wrong = []; X.done = false; if (X.i >= X.steps.length) { const b = S.scen[X.k]; if (!b || X.ok / X.steps.length >= b[0] / b[1]) S.scen[X.k] = [X.ok, X.steps.length]; save(); } render(); scrollTo(0, 0); },
  cover: () => { cover = !cover; render(); }, peek: (v, el) => el.classList.remove("cov"),
  skin: v => { S.skin = v; S.skinAsk = false; save(); header(); render(); },
  theme: () => { S.theme = S.theme === "dark" ? "light" : "dark"; save(); header(); }
};
document.addEventListener("click", e => {
  const t = e.target.closest("[data-tab]"); if (t) { box(""); M.sure = false; note = ""; go(t.dataset.tab); return; }
  if (!e.target.closest("#voice")) box("");
  const b = e.target.closest("[data-act]"); if (b && !b.disabled) { if (b.dataset.act !== "reset") M.sure = false; ACT[b.dataset.act](b.dataset.v, b); }
});
document.addEventListener("change", e => {
  if (e.target.dataset.fp) { const i = +e.target.dataset.fp; e.target.checked ? F.on.add(i) : F.on.delete(i); $("#cnt").textContent = F.on.size; return; }
  if (e.target.dataset.pt) { const i = +e.target.dataset.pt; e.target.checked ? O.on.add(i) : O.on.delete(i); $("#cnt").textContent = O.on.size; return; }
  if (e.target.id === "exam" && e.target.value) { S.exam = e.target.value; today(true); save(); header(); render(); }
  if (e.target.id === "file" && e.target.files[0]) e.target.files[0].text().then(t => {
    const o = JSON.parse(t); if (!o || typeof o.seen !== "object" || !o.seen) throw 0;
    const n = clean(o), old = Object.keys(S.seen).length, now = Object.keys(n.seen).length;
    if (now < old && !confirm(`في النسخة ${now} سؤالاً مُجاباً، وعلى هذا الجهاز ${old}. هل تستبدل تقدم هذا الجهاز؟`)) return;
    S = n; note = "استُرجع التقدم من النسخة."; save(); header(); render();
  }).catch(() => { $("#msg").textContent = "تعذّرت قراءة الملف. اختر ملف crane-exam-progress.json الذي حفظته من هنا."; });
});
document.addEventListener("input", e => { if (e.target.id === "find") { query = e.target.value; $("#results").innerHTML = refBody(); return; } if (e.target.id === "mw") mo.w = +e.target.value; else if (e.target.id === "mr") mo.r = +e.target.value; else return; $("#mo").innerHTML = momentRead(); });
document.addEventListener("keydown", e => { if (tab !== "marathon" || M.phase !== "ask" || !M.opts || e.ctrlKey || e.metaKey) return; const i = +e.key - 1; if (i >= 0 && i < M.opts.length) answer(i); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { hush(); if (tab === "marathon") hold("away"); } if (!document.hidden) { header(); if (tab === "plan" && S.day?.k !== dayNo()) render(); } }); // عدد الأيام الباقية بعد منتصف الليل
if ("speechSynthesis" in window) speechSynthesis.getVoices(); // بعض المتصفحات تحمّل الأصوات متأخرة
header(); render();
/* العمل دون إنترنت بعد أول فتح (sw.js). عند وصول تحديث يُعاد التحميل فقط إن لم يبدأ المستخدم بعد، وإلا يظهر في الفتح التالي */
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  let used = false; for (const type of ["pointerdown", "keydown"]) addEventListener(type, () => { used = true; }, { once: true });
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener("controllerchange", () => { if (!used) location.reload(); }, { once: true });
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
