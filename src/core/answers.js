function optionsFor(q) {
  if (q.wrong_he?.length) return shuffle([{ he: q.correct_he, ar: q.correct_ar, ok: 1 }, ...q.wrong_he.map((h, i) => ({ he: h, ar: q.wrong_ar?.[i] || "", ok: 0 }))]);
  const o = OPTIONS[q.id];
  if (!o || !q.q_he.includes(o.k) || !q.correct_he.includes(o.a)) return null;
  return shuffle([{ he: o.ok[0], ar: o.ok[1], ok: 1 }, ...o.no.map(n => ({ he: n[0], ar: n[1], ok: 0 }))]);
}
function noteHtml(id) {
  const n = NOTES[id]; if (!n) return "";
  const src = n.src.startsWith("bank") ? `<a href="${BANK_URL}" target="_blank" rel="noopener">بنك أسئلة وزارة العمل، سؤال ${L(n.src.slice(5))}</a>` : n.src;
  return `<aside class="note ${n.lvl}"><b>${{ conflict: "⚠️ تعارض بين المصادر", warn: "⚠️ دقّق", ok: "✔ تأكيد" }[n.lvl]}</b><p>${n.t}</p><small>${src}</small></aside>`;
}
const isConflict = id => NOTES[id]?.lvl === "conflict";
const answerHtml = (q, note = true) => `${note && isConflict(q.id) ? noteHtml(q.id) : ""}<div class="full"><p lang="he" class="font-bold">${fmt(q.correct_he)}</p><p class="mt-2">${fmt(q.correct_ar)}</p><div class="mt-2">${hear("f" + q.id, "اسمع الجواب")}</div><small lang="he" class="dim block mt-2">מקור: ${esc(q.source)}</small>${SRC_AR[q.source] ? `<small class="dim block">المصدر: ${SRC_AR[q.source]}</small>` : ""}</div>${note && !isConflict(q.id) ? noteHtml(q.id) : ""}`;

