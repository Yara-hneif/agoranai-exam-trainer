/* ═══ 🌙 الليلة الأخيرة ═══ */
const FACTS = `<ul class="nos facts"><li>الامتحان النهائي: شفهي أولاً، ومن ينجح فيه يصعد إلى العملي.</li><li>النجاح من 70، في النظري وفي العملي.</li><li>العملي حتى ساعة لكل ممتحَن، وبالعبرية فقط.</li><li>خطأ في سؤال أو مهمة سلامة، أو ربط غير صحيح، يُسقط الامتحان العملي كله.</li><li>أحضر هويتك ومعدات الوقاية الشخصية. الهاتف ممنوع.</li></ul><p class="dim text-sm mt-2">المصدر: <a class="link" href="${ORAL_SRC.exam[1]}" target="_blank" rel="noopener">إجراء الامتحانات العملية (2011)</a> و<a class="link" href="${ORAL_SRC.prog[1]}" target="_blank" rel="noopener">برنامج وزارة العمل</a>. الإجراء قديم، فتأكد من الكلية.</p>`;
function vNight() {
  const bad = Object.keys(S.seen).filter(id => DB.has(id) && S.seen[id].w).sort((a, b) => (b in S.vault) - (a in S.vault) || S.seen[b].w - S.seen[a].w).slice(0, 15);
  return `<h1 class="h1">مراجعة الليلة الأخيرة</h1><p class="dim mb-4">قراءة هادئة لنحو 20 دقيقة. لا أسئلة جديدة الليلة.</p>
  <h2 class="h2">ما تعرفه عن الامتحان</h2>${FACTS}
  <h2 class="h2">جمل تنقذك بالعبرية</h2>${phrasesHtml()}<p class="note mt-3">قبل النوم: مرّ على محطات العملي مرة واحدة، وتخيّل يديك على المقابض.</p>
  <h2 class="h2">أكثر ما أخطأت فيه</h2>${bad.length ? bad.map(entry).join("") : `<p class="dim">لا أخطاء مسجّلة بعد.</p>`}
  <h2 class="h2">لا تخلط بينها</h2>${TWINS.map(g => `<details class="sit"><summary>${g[0]}</summary>${twinTable(g[1][0]).replace('class="me"', "")}</details>`).join("")}
  <button class="btn big mt-6" data-act="sheet">راجع الأرقام الحاسمة</button><button class="btn ghost mt-3" data-act="plan">العودة إلى خطتي</button>`;
}
/* شروط الجاهزية: أهداف تدريب واضحة، وليست ضماناً للنجاح */
function readyList() {
  const m = [...DB.keys()].filter(mastered).length, need = Math.ceil(DB.size * .9), wins = S.finals.filter(x => x[3]).length, o = ORAL.filter(c => S.oral[c.k]).length, v = vaultIds().length;
  return [["إتقان 90% من الأسئلة", `${m}/${need}`, m >= need], ["خزنة الأخطاء فارغة", v ? `${v} باقية` : "", !v && m > 0], ["النجاح في محاكاتين نهائيتين", `${Math.min(2, wins)}/2`, wins >= 2], ["20 إجابة في وضع الضغط", `${S.press}/20`, S.press >= 20], ["كل أسئلة الممتحن شفهياً", `${o}/${ORAL.length}`, o === ORAL.length]];
}

