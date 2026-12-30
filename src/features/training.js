/* ═══ 🎯 التدريب المكثّف ═══ */
/* المتشابهات: كل مجموعة أسئلة يخلط بينها الممتحَن، وخيارات كل سؤال هي أجوبة أخواته */
const TWINS = [["مسافات الكهرباء", [141, 142, 143]], ["مدد الترخيص والفحص الطبي", [105, 106, 107, 108]], ["محدد أي رافعة؟", [2, 3, 128]], ["من صاحب الصلاحية؟", [111, 116, 145]], ["إشارات الحمولة والتوقف", [146, 167, 169, 148, 149]], ["إشارات العربة", [147, 168]], ["أين يُفحص كل محدد؟", [5, 6]], ["العزم ونصف القطر", [15, 132]], ["أرقام المسافات القصيرة", [153, 174, 177]]];
const twinOf = id => TWINS.find(g => g[1].includes(+id));
const okOpt = id => { const q = DB.get(String(id)); return (optionsFor(q) || []).find(o => o.ok) || { he: q.correct_he, ar: q.correct_ar, ok: 1 }; };
const twinOpts = id => shuffle(twinOf(id)[1].map(x => ({ ...okOpt(x), ok: +(x === +id) })));
const twinTable = id => { const g = twinOf(id); return `<table class="cmp"><caption class="h2 text-start">الفرق: ${g[0]}</caption>${g[1].map(x => { const q = DB.get(String(x)), o = okOpt(x); return `<tr class="${x === +id ? "me" : ""}"><td><span lang="he">${fmt(q.q_he)}</span><span class="ar">${fmt(q.q_ar)}</span></td><td><span lang="he">${fmt(o.he)}</span><span class="ar">${fmt(o.ar)}</span></td></tr>`; }).join("")}</table>`; };
/* نقاط الضعف: الخزنة أولاً، ثم نسبة الخطأ في السؤال وفي موضوعه */
function weakIds() {
  const cat = {}; for (const [id, s] of Object.entries(S.seen)) { const q = DB.get(id); if (!q) continue; const c = cat[q.category] ||= [0, 0]; c[0] += s.w; c[1] += s.w + s.c; }
  const score = id => { const s = S.seen[id], c = cat[DB.get(id).category]; return (S.recent.slice(-GAP).includes(id) ? -10 : 0) + (id in S.vault ? 3 : 0) + (s ? s.w / Math.max(1, s.w + s.c) * 2 : .5) + (c?.[1] ? c[0] / c[1] : .3); };
  return shuffle([...DB.keys()].filter(id => !resting(id))).sort((a, b) => score(b) - score(a)).slice(0, 10);
}
