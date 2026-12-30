/* ═══ 📝 الامتحان التجريبي ═══ */
const MOCK = 40, PASS = .7;
function mockIds() { // عيّنة موزّعة على المواضيع بحسب حجم كل موضوع
  const by = {}; for (const id of shuffle([...DB.keys()].filter(id => optionsFor(DB.get(id))))) (by[DB.get(id).category] ||= []).push(id);
  return Object.values(by).flatMap(l => l.map((id, i) => [id, (i + Math.random()) / l.length])).sort((a, b) => a[1] - b[1]).slice(0, MOCK).map(x => x[0]);
}
function mockResult(ok, n) {
  const bad = Object.keys(M.first).filter(id => !M.first[id]), pass = ok / n >= PASS;
  return `<h1 class="h1">نتيجة الامتحان التجريبي</h1><p class="score">${L(ok + "/" + n)}</p><p class="mb-1">${Math.round(ok / n * 100)}%، ${pass ? "تبلغ" : "دون"} علامة النجاح ${PASS * 100}</p>
  <p class="dim mb-6">${bad.length ? "الأسئلة التي أخطأت فيها دخلت خزنة الأخطاء، وهذه إجاباتها:" : "كل الإجابات صحيحة."}</p>
  ${bad.map(id => entry(id)).join("")}
  ${bad.length ? `<button class="btn big mt-6" data-act="fix">تدرّب على أخطائك</button>` : ""}<button class="btn ghost mt-3" data-act="plan">العودة إلى خطتي</button>`;
}

