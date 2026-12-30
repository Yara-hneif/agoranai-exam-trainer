let query = "";
const norm = s => String(s).toLowerCase().replace(/<[^>]*>/g, " ").replace(/[\u0591-\u05c7\u064b-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/(\d),(?=\d)/g, "$1");
let INDEX = null;
function search(q) {
  INDEX ||= [...DB].map(([id, x]) => [id, norm([x.q_he, x.q_ar, x.category, CAT_AR[x.category]].join(" ")), norm([x.correct_he, x.correct_ar, NOTES[id]?.t || "", x.source].join(" "))]);
  const w = norm(q).split(/\s+/).filter(Boolean).map(t => t.length > 4 ? t.replace(/^ال/, "") : t);
  return INDEX.filter(e => w.every(t => e[1].includes(t) || e[2].includes(t))).sort((a, b) => w.filter(t => b[1].includes(t)).length - w.filter(t => a[1].includes(t)).length).map(e => e[0]);
}
const unsourced = id => NOTES[id] ? "" : `<p class="note warn">لم نطابق هذه الإجابة مع مصدر رسمي بعد. تأكد من تعليمات المصنّع أو المدرّب.</p>`;
const entry = id => { const q = DB.get(String(id)); return `<details class="sit"><summary><span lang="he">${fmt(q.q_he)}</span><span class="ar">${fmt(q.q_ar)}</span></summary><div class="item"><div class="mb-3">${hear("q" + q.id, "اسمع السؤال")}</div>${answerHtml(q)}${unsourced(id)}</div></details>`; };
function refBody() {
  if (query.trim()) { const r = search(query); return `<p class="dim mb-2" role="status">${r.length ? `النتائج: ${r.length}` : "لا نتيجة. جرّب كلمة أقصر، بالعربية أو بالعبرية."}</p>${r.map(entry).join("")}`; }
  return `<h2 class="h2">اتصال طوارئ</h2><div class="calls"><a href="tel:101"><b>101</b>إسعاف</a><a href="tel:102"><b>102</b>إطفاء</a><a href="tel:103"><b>103</b>شركة الكهرباء</a><a href="tel:100"><b>100</b>شرطة</a></div>
  <h2 class="h2">ماذا أفعل الآن؟</h2>${SITUATIONS.map(s => `<details class="sit"><summary>${s[0]}</summary><p class="act">${s[1]}</p>${s[2].map(id => { const q = DB.get(String(id)); return `<div class="item"><p class="dim mb-2">${fmt(q.q_ar)}</p><div class="mb-2">${hear("q" + q.id, "اسمع السؤال")}</div>${answerHtml(q)}${unsourced(id)}</div>`; }).join("")}</details>`).join("")}
  <p class="note warn mt-4">هذا ملخص للتدريب، وليس النص الرسمي للقانون ولا خطة طوارئ. في الموقع تُلزمك تعليمات المصنّع ومدير العمل وخطة الطوارئ الخاصة بالموقع. قاعدة ملامسة خط الكهرباء مأخوذة من ورقة عن معدّات الرفع عموماً، لا عن الرافعة البرجية تحديداً. اسأل المدرّب ماذا تفعل إذا اندلع حريق وأنت في الأعلى، فلم نجد لذلك مصدراً رسمياً للبرجية.</p>
  <div class="mt-6">${vSheet()}</div>`;
}
const vRef = () => `<h1 class="h1">المرجع السريع</h1><label class="block mb-4"><span class="dim">ابحث في كل القواعد، بالعربية أو بالعبرية</span><input class="field" type="search" id="find" value="${esc(query)}" placeholder="مثلاً: رياح، גובל، 22000" autocomplete="off"></label><div id="results">${refBody()}</div>`;

