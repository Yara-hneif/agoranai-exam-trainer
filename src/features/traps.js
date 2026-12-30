/* ═══ 🧠 الفخاخ ═══ */
let T = null;
function dealTraps(p = "all") {
  const known = new Set(TRAPS.map(t => String(t.id)));
  const extra = QUESTIONS_DB.filter(q => q.is_trap && !known.has(String(q.id))).map(q => ({ id: q.id, p: null }));
  const list = [...TRAPS.filter(t => DB.has(String(t.id)) && (OPTIONS[t.id] ? DB.get(String(t.id)).q_he.includes(OPTIONS[t.id].k) : true)), ...extra].filter(t => p === "all" || t.p === p);
  T = { p, i: 0, ok: 0, judged: null, deck: shuffle(list).map(t => ({ ...t, lie: t.myth ? Math.random() < .6 : null })) };
}
function vTraps() {
  if (!T) dealTraps();
  const chips = `<div class="flex flex-wrap gap-2 mb-5"><button class="chip" data-act="pat" data-v="all" aria-pressed="${T.p === "all"}">كل الفخاخ</button>${Object.entries(PATTERNS).map(([k, v]) => `<button class="chip" data-act="pat" data-v="${k}" aria-pressed="${T.p === k}">${v}</button>`).join("")}</div>`;
  const head = `<h1 class="h1">فكّر مثل الممتحن</h1><p class="dim mb-4">احكم على الجملة: قاعدة سليمة أم فخ؟</p>${chips}`;
  if (T.i >= T.deck.length) return `${head}<p class="score">${L(T.ok + "/" + T.deck.length)}</p><p class="mb-6">أحكام صحيحة</p><button class="btn big" data-act="pat" data-v="${T.p}">خلط البطاقات من جديد</button>`;
  const t = T.deck[T.i], q = DB.get(String(t.id)), o = OPTIONS[t.id];
  const count = `<div class="flex justify-between items-center mb-2"><span class="dim text-sm">بطاقة ${T.i + 1} من ${T.deck.length}</span>${T.judged === null ? hear("t", "اسمع البطاقة") : hear("f" + t.id, "اسمع القاعدة")}</div>`;
  if (T.judged === null) {
    const c = t.lie === null ? null : t.lie ? t.myth : o ? o.ok : [fmt(q.correct_he), fmt(q.correct_ar)];
    return `${head}${count}<article class="card"><p lang="he" class="dim">${fmt(q.q_he)}</p>${S.tr ? `<p class="dim text-sm mt-1">${fmt(q.q_ar)}</p>` : ""}
    ${c ? `<blockquote><p lang="he">${c[0]}</p><p class="ar">${c[1]}</p></blockquote><div class="grid grid-cols-2 gap-3"><button class="btn goodb" data-act="judge" data-v="0">✓ قاعدة سليمة</button><button class="btn badb" data-act="judge" data-v="1">🪤 فخ</button></div>` : `<button class="btn big mt-4" data-act="judge" data-v="x">اكشف القاعدة</button>`}</article>`;
  }
  return `${head}${count}<article class="card turn"><h2 class="verdict ${T.right ? "good" : "bad"}">${t.lie === null ? "القاعدة" : T.right ? "حكم صحيح" : t.lie ? "وقعت في الفخ" : "كانت القاعدة السليمة"}</h2>
  ${t.myth ? `<div class="vs bad"><h3>${NOTES_OLD.has(+t.id) ? "إجابة الكراسة القديمة" : "خطأ شائع"}</h3><p lang="he" class="line-through">${t.myth[0]}</p><p class="ar">${t.myth[1]}</p></div>` : ""}
  <div class="vs good"><h3>قاعدة الأمان</h3><p lang="he" class="font-bold">${fmt(q.correct_he)}</p><p class="ar">${fmt(q.correct_ar)}</p></div>
  ${t.why ? `<div class="why"><h3>لماذا يسألها الممتحن؟ ${t.p ? `<span class="dim">نمط: ${PATTERNS[t.p]}</span>` : ""}</h3><p>${t.why}</p></div>` : ""}${noteHtml(t.id)}</article>
  <div class="stick"><button class="btn big" data-act="tnext">البطاقة التالية</button></div>`;
}
const NOTES_OLD = new Set([17, 30]);

