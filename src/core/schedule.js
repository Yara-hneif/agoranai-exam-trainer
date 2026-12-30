/* ── الأيام والتكرار المتباعد ── كل يوم رقم صحيح بالتوقيت المحلي */
const dayNo = (d = new Date()) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
const examNo = () => Date.parse(S.exam) / 864e5;
const isDue = id => !!S.seen[id] && (S.seen[id].due ?? 0) <= dayNo();
const unseen = () => [...DB.keys()].filter(id => !S.seen[id]);
const dueIds = () => [...DB.keys()].filter(isDue);
/* خطة اليوم: تُحسب مرة كل يوم، ويُترك اليوم الأخير قبل الامتحان للمراجعة */
function today(force) {
  const k = dayNo();
  if (S.day?.k !== k || force) {
    const old = S.day?.k === k ? S.day : { n: 0, r: 0, x: 0 }, left = examNo() - k, u = unseen().length + old.n;
    S.day = { k, n: old.n, r: old.r, x: old.x, tn: Math.min(u, Math.max(5, left > 0 ? Math.ceil(u / Math.max(1, left - 1)) : 10)), tr: Math.min(15, dueIds().filter(id => S.seen[id].at !== k).length + old.r) };
    save();
  }
  return S.day;
}
/* يسجّل إجابة في التقدم: الجواب الصحيح يباعد موعد المراجعة (1، 3، 7، 16 يوماً)، ولا يتجاوز عشية الامتحان */
function record(id, ok) {
  const d = today(), k = d.k, s = S.seen[id];
  if (!s) d.n++; else if (s.at !== k) d.r++;
  const e = S.seen[id] || (S.seen[id] = { c: 0, w: 0 }), first = e.at !== k;
  e[ok ? "c" : "w"]++; e.last = ok ? 1 : 0;
  if (!ok) { if (S.miss.k !== k) S.miss = { k, n: {} }; S.miss.n[id] = (S.miss.n[id] || 0) + 1; }
  if (!ok) e.gap = 0; else if (first || !e.gap) e.gap = { 0: 1, 1: 3, 3: 7, 7: 16 }[e.gap || 0] || 30;
  e.at = k; e.due = k + e.gap;
  const eve = examNo() - 1; if (k < eve && e.due > eve) e.due = eve;
  S.log[k] = (S.log[k] || 0) + 1;
  S.recent = [...S.recent.filter(x => x !== String(id)), String(id)].slice(-RECENT);
}
const didDecision = () => { const d = today(); d.x++; S.log[d.k] = (S.log[d.k] || 0) + 1; };
const timed = () => M.mode === "press" || S.timer && !M.mock && M.mode !== "oral";

