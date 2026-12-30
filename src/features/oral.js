const followHtml = k => FOLLOW[k] ? `<h2 class="h2">قد يتابع الممتحن بسؤال</h2><p class="dim text-sm">أجب بصوتك أولاً، ثم اضغط لترى الجواب.</p>${FOLLOW[k].map(id => { const q = DB.get(String(id)); return `<details class="sit"><summary><span lang="he">${fmt(q.q_he)}</span><span class="ar">${fmt(q.q_ar)}</span></summary><div class="mb-2">${hear("q" + q.id, "اسمع السؤال")}</div>${shortHtml(q)}</details>`; }).join("")}` : "";
const sayBtn = v => `<div class="mb-3">${hear(v, "اسمع الجواب وكرّره")}</div>`;
const shortHtml = q => { const o = okOpt(q.id); return `<div class="short"><small class="dim">قلها هكذا</small><b lang="he">${fmt(o.he)}</b><span class="ar">${fmt(o.ar)}</span></div>${sayBtn("a" + q.id)}${isConflict(q.id) ? noteHtml(q.id) : ""}`; };
let O = null;
function vOral() {
  if (O && O.i < ORAL.length) {
    const c = ORAL[O.i], n = O.on.size;
    return `<div class="flex justify-between items-center text-sm mb-2"><span class="dim">سؤال ${O.i + 1} من ${ORAL.length}</span><button class="link" data-act="oralend">إنهاء</button></div>
    <div class="flex justify-between items-center mb-3"><span class="tag">الممتحن يسأل</span>${hear("o" + O.i, "اسمع السؤال")}</div><h1 class="q" lang="he">${c.q[0]}</h1>
    ${O.open ? `<p class="qar">${c.q[1]}</p><p class="dim">علّم كل نقطة ذكرتها فعلاً:</p><div class="pts">${c.p.map((x, i) => `<label><input type="checkbox" data-pt="${i}" ${O.on.has(i) ? "checked" : ""}><span><span lang="he" class="font-bold">${x[0]}</span><span class="ar">${x[1]}</span></span></label>`).join("")}</div>
    ${sayBtn("p" + O.i)}${followHtml(c.k)}<p class="note mt-4"><small>نموذج للتدريب من ملفات الدراسة، وليس إجابة رسمية. ${c.s.map(k => `<a href="${ORAL_SRC[k][1]}" target="_blank" rel="noopener">${ORAL_SRC[k][0]}</a>`).join("، ")}</small></p><div class="stick"><button class="btn big" data-act="oralnext"><span id="cnt">${n}</span> من ${c.p.length}، التالي</button></div>`
    : `${O.tr ? `<p class="qar">${c.q[1]}</p>` : `<button class="link mb-3" data-act="oraltr">لم أفهم السؤال، أظهر العربية</button>`}<p class="mb-4">أجب بصوت عالٍ وبالعبرية، كأن الممتحن أمامك. حاول أن تذكر ${c.p.length} نقاط.</p><button class="btn big" data-act="oralopen">انتهيت، قارن إجابتي</button>`}`;
  }
  const d = ORAL.filter(c => S.oral[c.k]).length;
  return `<h1 class="h1">أسئلة الممتحن</h1><p class="dim mb-4">الامتحان يبدأ شفهياً وبالعبرية، ومن لا ينجح لا يصعد إلى الرافعة. تدرّب على الإجابة بصوتك، لا على اختيار جواب.</p><div class="mb-4">${talkBtn()}<p class="dim text-sm mt-2">التطبيق يسأل بصوته، تجيب أنت بصوتك، ثم تسمع الجواب النموذجي.</p></div>
  ${ORAL.map((c, i) => `<button class="task ${S.oral[c.k] ? "done" : ""}" data-act="oralgo" data-v="${i}"><span class="ic">${S.oral[c.k] ? "✓" : ""}</span><span class="tx"><span lang="he">${c.q[0]}</span><small class="dim block">${c.q[1]}</small></span></button>`).join("")}
  <button class="btn big mt-4" data-act="oralgo" data-v="0">${d === ORAL.length ? "أعد كل الأسئلة" : "ابدأ من الأول"}</button><button class="btn ghost mt-3" data-act="norec">10 أسئلة من البنك دون خيارات</button><button class="btn ghost mt-3" data-act="plan">العودة إلى خطتي</button>`;
}

