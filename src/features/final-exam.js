const phrasesHtml = () => `<ul class="nos facts">${PHRASES.map(x => `<li><span><span lang="he" class="font-bold">${x[0]}</span><span class="ar">${x[1]}</span><span class="block mt-1">${hear("h" + PHRASES.indexOf(x))}</span></span></li>`).join("")}</ul>`;
/* أسئلة لا يُقبل فيها جواب خاطئ: كل الممنوعات وقرارات التوقف */
const SAFETY = new Set([22, 17, 28, 31, 115, 144, 150, 159, 161, 163, 171, 173, 178]), isSafety = id => SAFETY.has(+id) || DB.get(String(id)).category === "איסורים ובטיחות";
let F = null;
function finalStart() { // 6 من أسئلة الكراسة، 2 من البنك، 2 من أسئلة الممتحن. الأضعف له فرصة أكبر
  const w = id => (isRecent(String(id)) ? S.recent.indexOf(String(id)) / -RECENT - 2 : 0) + Math.random() + (id in S.vault ? 1 : 0) + (S.seen[id] ? 0 : .3), pick = (a, n) => a.map(id => [id, w(id)]).sort((x, y) => y[1] - x[1]).slice(0, n).map(x => ({ id: x[0] }));
  const ids = [...DB.keys()], orals = [...ORAL].sort((a, b) => (S.oral[a.k] || 0) - (S.oral[b.k] || 0) || Math.random() - .5).slice(0, 2);
  F = { st: 1, i: 0, list: shuffle([...pick(ids.filter(i => +i < 100), 6), ...pick(ids.filter(i => +i > 100), 2), ...orals.map(c => ({ c }))]), res: [], s1: 0, s2: 0 }; card(); go("final"); talkNow(finalKey());
}
const finalKey = a => { const x = F.list[F.i]; return x.id ? (a ? "a" : "q") + x.id : F.st === 1 ? (a ? "p" : "o") + ORAL.indexOf(x.c) : (a ? "r" : "s") + STATIONS.indexOf(x.c); };
/* المقابلة المحكية: التطبيق يسأل بصوته، ثم يقول الجواب النموذجي بعد إجابتك */
const talkNow = k => { if (S.talk) say(voiceText(k), k, true); };
const card = () => { F.open = false; F.tr = false; F.on = new Set(); };
function finalMark(v) { // v: 1 كاملة، 0.5 ناقصة، 0 لا
  const x = F.list[F.i]; let miss = false;
  if (x.id) { miss = v === 0 && isSafety(x.id); record(x.id, v === 1); if (v < 1) S.vault[x.id] = 0; }
  else { const p = x.c.p; v = F.on.size / p.length; miss = p.some((y, i) => y[2] && !F.on.has(i)); if (F.st === 1 && x.c.k && v === 1) S.oral[x.c.k] = 1; }
  F.res.push({ x, v, miss }); S.xp += Math.round(v * 10); didDecision();
  if (++F.i >= F.list.length) { const pc = Math.round(F.res.reduce((a, r) => a + r.v, 0) / F.res.length * 100); F["s" + F.st] = pc; F.fail = F.res.some(r => r.miss); F.pass = pc >= 70 && !F.fail; if (F.st === 1) F.p1 = F.pass; F.end = true; if (F.st === 2 ? F.p1 : !F.pass) S.finals = [...S.finals, [dayNo(), F.s1, F.st === 2 ? F.s2 : 0, F.st === 2 && F.p1 && F.pass ? 1 : 0]].slice(-10); } else card();
  save(); header(); go("final"); if (!F.end) talkNow(finalKey());
}
function vFinal() {
  if (!F) { const l = S.finals.at(-1); return `<h1 class="h1">محاكاة الامتحان النهائي</h1><p class="dim mb-4">كما في يوم الامتحان: أسئلة شفهية أولاً، ومن ينجح يصعد إلى الرافعة.</p>
    <div class="ready"><ul><li><span><b>1. شفهي:</b> 10 أسئلة بالعبرية، تجيب بصوتك دون خيارات.</span></li><li><span><b>2. عملي:</b> ${STATIONS.length} محطة مرتّبة حسب ورقة تقييم وزارة العمل. تقول ماذا ستفعل، خطوة خطوة.</span></li></ul></div>
    <p class="note warn">النجاح هنا من 70، ونسيان نقطة سلامة يُسقطك مهما كانت علامتك. كن صادقاً مع نفسك في التقييم.</p><div class="mt-3">${talkBtn()}<p class="dim text-sm mt-2">الممتحن يسأل بصوته، تجيب أنت بصوتك، ثم تسمع الجواب النموذجي.</p></div>${l ? `<p class="dim mt-3">آخر محاكاة: شفهي ${l[1]}، عملي ${l[2] || "لم تصل إليه"}.</p>` : ""}
    <button class="btn big mt-4" data-act="finalgo">ادخل إلى الممتحن</button><button class="btn ghost mt-3" data-act="stage2">تدرّب على العملي فقط</button><h2 class="h2">جمل تنقذك بالعبرية</h2>${phrasesHtml()}<button class="btn ghost mt-3" data-act="plan">العودة إلى خطتي</button>`; }
  if (F.end) {
    const bad = F.res.filter(r => r.v < 1), one = F.st === 1;
    return `<h1 class="h1">${one ? "نتيجة الشفهي" : "نتيجة العملي"}</h1><p class="score">${F["s" + F.st]}</p><p class="verdict ${F.pass ? "good" : "bad"}">${F.pass ? (one ? "نجحت. اصعد إلى الرافعة" : F.p1 ? "نجحت في المرحلتين" : "نجحت في العملي") : F.fail ? "لم تنجح: نقطة سلامة ناقصة" : "لم تنجح: العلامة دون 70"}</p>
    ${!F.pass && one ? `<p class="mb-3">في الامتحان الحقيقي يتوقف الأمر هنا. راجع النقاط، ثم أعد المحاولة.</p>` : ""}
    ${one && F.pass ? `<button class="btn big mb-3" data-act="stage2">ابدأ العملي</button>` : `<button class="btn big mb-3" data-act="${one || F.p1 ? "finalgo" : "stage2"}">أعد المحاولة</button>`}
    ${bad.length ? `<h2 class="h2">راجع هذه</h2>${bad.map(r => r.x.id ? `${r.miss ? `<p class="crit mt-3">سؤال سلامة</p>` : ""}${entry(r.x.id)}` : `<details class="sit"><summary><span lang="he">${r.x.c.q[0]}</span><span class="ar">${r.x.c.q[1]}</span></summary><ul class="nos facts">${r.x.c.p.map(y => `<li><span><span lang="he" class="font-bold">${y[0]}</span><span class="ar">${y[1]}</span>${y[2] ? `<span class="crit">نقطة سلامة</span>` : ""}</span></li>`).join("")}</ul></details>`).join("")}` : ""}
    <button class="btn ghost mt-4" data-act="plan">العودة إلى خطتي</button>`;
  }
  const x = F.list[F.i], q = x.id ? DB.get(x.id) : null, c = x.c, he = q ? fmt(q.q_he) : c.q[0], arq = q ? fmt(q.q_ar) : c.q[1];
  return `<div class="flex justify-between items-center text-sm mb-2"><span class="dim">${F.st === 1 ? "المرحلة 1: شفهي" : "المرحلة 2: عملي"}، ${F.i + 1} من ${F.list.length}</span><button class="link" data-act="finalend">إنهاء</button></div>${barHtml(F.i, F.list.length)}
  <div class="flex justify-between items-center mt-3 mb-3"><span class="tag">${F.st === 1 ? "الممتحن يسأل" : "على الرافعة"}</span>${hear(finalKey(), "اسمع السؤال")}</div><h1 class="q" lang="he">${he}</h1>
  ${F.open || F.tr ? `<p class="qar">${arq}</p>` : `<button class="link mb-3" data-act="ftr">لم أفهم السؤال، أظهر العربية</button>`}
  ${!F.open ? `${c?.n ? `<p class="note warn mb-4">${c.n}</p>` : ""}<p class="mb-4">${F.st === 1 ? "أجب بصوت عالٍ وبالعبرية." : "قل بصوت عالٍ ماذا ستفعل، بالترتيب."}</p><button class="btn big" data-act="fopen">انتهيت، قارن إجابتي</button>`
   : q ? `${isSafety(x.id) ? `<p class="crit">سؤال سلامة</p>` : ""}${shortHtml(q)}<details class="det"><summary>الجواب الكامل والمصدر</summary>${answerHtml(q, !isConflict(q.id))}</details><p class="mt-4 mb-2 font-bold">كيف كانت إجابتك؟</p><div class="three"><button class="btn goodb" data-act="fmark" data-v="1">كاملة</button><button class="btn ghost" data-act="fmark" data-v="0.5">ناقصة</button><button class="btn badb" data-act="fmark" data-v="0">لم أعرف</button></div>`
   : `<p class="dim">علّم كل نقطة ذكرتها فعلاً:</p><div class="pts">${c.p.map((y, i) => `<label><input type="checkbox" data-fp="${i}" ${F.on.has(i) ? "checked" : ""}><span><span lang="he" class="font-bold">${y[0]}</span><span class="ar">${y[1]}</span>${y[2] ? `<span class="crit">نقطة سلامة</span>` : ""}</span></label>`).join("")}</div>${sayBtn(F.st === 1 ? "p" + ORAL.indexOf(c) : "r" + STATIONS.indexOf(c))}${F.st === 1 ? followHtml(c.k) : ""}<div class="stick"><button class="btn big" data-act="fmark" data-v="1"><span id="cnt">${F.on.size}</span> من ${c.p.length}، التالي</button></div>`}
  ${F.st === 2 ? `<p class="dim text-sm mt-4">نموذج للتدريب. الترتيب من <a class="link" href="${ORAL_SRC.exam[1]}" target="_blank" rel="noopener">ورقة تقييم وزارة العمل (2011)</a>، وتعليمات المصنّع والممتحن تسبقه.</p>` : ""}`;
}

