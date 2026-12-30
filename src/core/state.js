/* ═══════════ 6) محرك التطبيق ═══════════ */
const EXAM = "2027-01-03", SECS = [[20, "20 ثانية"], [30, "30 ثانية"], [45, "45 ثانية"], [60, "دقيقة"], [90, "دقيقة ونصف"], [120, "دقيقتان"]], KEY = "agoran-exam-v1";
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = s => esc(s).replace(/`([^`]+)`/g, "<bdi>$1</bdi>");
const L = s => `<bdi dir="ltr">${s}</bdi>`;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DB = new Map(QUESTIONS_DB.map(q => [String(q.id), q]));
const ar = s => s ? `<span class="ar">${esc(s)}</span>` : "";
const heb = (s, c = "") => `<span lang="he" class="${c}">${s}</span>`;

const RECENT = 40, GAP = 15;
const fresh = () => ({ xp: 0, streak: 0, best: 0, vault: {}, seen: {}, scen: {}, traps: {}, tr: true, timer: true, secs: 30, theme: "dark", exam: EXAM, log: {}, day: null, mocks: [], press: 0, oral: {}, finals: [], recent: [], miss: { k: 0, n: {} }, skin: "", skinAsk: true, talk: true, auto: false, heard: false, unclear: {} });
let S = fresh();
/* تنظيف التقدم المحفوظ أو المستورد من ملف: أنواع معروفة فقط، ولا نص يصل إلى الصفحة */
function clean(o) {
  const f = fresh(), num = v => Number.isFinite(+v) ? Math.max(0, +v) : 0, obj = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  o = obj(o);
  for (const k of ["xp", "streak", "best", "press"]) f[k] = num(o[k]);
  for (const k of ["tr", "timer", "talk", "auto", "heard"]) if (typeof o[k] === "boolean") f[k] = o[k];
  if (o.theme === "light") f.theme = "light";
  if (Array.isArray(o.recent)) f.recent = [...new Set(o.recent.map(String))].filter(id => DB.has(id)).slice(-RECENT);
  { const m = obj(o.miss); f.miss = { k: num(m.k), n: {} }; for (const [k, v] of Object.entries(obj(m.n))) if (DB.has(k)) f.miss.n[k] = num(v); }
  for (const k of Object.keys(obj(o.unclear))) if (DB.has(k)) f.unclear[k] = 1;
  if (SECS.some(x => x[0] === o.secs)) f.secs = o.secs;
  if (o.skin === "pro") f.skin = "pro";
  if (o.skinAsk === false) f.skinAsk = false;
  if (/^\d{4}-\d\d-\d\d$/.test(o.exam) && !isNaN(Date.parse(o.exam))) f.exam = o.exam;
  for (const [k, v] of Object.entries(obj(o.vault))) if (/^\d+$/.test(k)) f.vault[k] = Math.min(1, num(v));
  for (const [k, v] of Object.entries(obj(o.seen))) if (/^\d+$/.test(k) && v && typeof v === "object") { f.seen[k] = { c: num(v.c), w: num(v.w), last: v.last === 1 ? 1 : 0 }; for (const x of ["at", "gap", "due"]) if (v[x] !== undefined) f.seen[k][x] = num(v[x]); }
  for (const [k, v] of Object.entries(obj(o.scen))) if (/^\w+$/.test(k) && Array.isArray(v) && num(v[1])) f.scen[k] = [num(v[0]), num(v[1])];
  for (const [k, v] of Object.entries(obj(o.log))) if (/^\d+$/.test(k)) f.log[k] = num(v);
  for (const [k, v] of Object.entries(obj(o.oral))) if (/^\w+$/.test(k)) f.oral[k] = Math.min(1, num(v));
  if (o.day && typeof o.day === "object") { f.day = {}; for (const k of ["k", "tn", "tr", "n", "r", "x"]) f.day[k] = num(o.day[k]); }
  if (Array.isArray(o.mocks)) f.mocks = o.mocks.filter(Array.isArray).slice(-10).map(m => [num(m[0]), num(m[1]), num(m[2])]);
  if (Array.isArray(o.finals)) f.finals = o.finals.filter(Array.isArray).slice(-10).map(m => [0, 1, 2, 3].map(i => num(m[i])));
  return f;
}
try { S = clean(JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const vaultIds = () => Object.keys(S.vault).filter(id => DB.has(id));
/* منع التكرار: آخر الأسئلة التي ظهرت تُؤجَّل في كل الأوضاع. الأقدم ظهوراً أولاً */
const fresher = a => shuffle(a).sort((x, y) => S.recent.indexOf(x) - S.recent.indexOf(y));
/* سؤال أُخطئ فيه 3 مرات اليوم يرتاح حتى الغد: لا يختاره التطبيق من نفسه إلا في محاكاة الامتحان والأسئلة المتشابهة */
const REST = 3, resting = id => S.miss.k === dayNo() && S.miss.n[id] >= REST;
const isRecent = id => S.recent.includes(id);
const mastered = id => S.seen[id]?.last === 1 && !(id in S.vault);

