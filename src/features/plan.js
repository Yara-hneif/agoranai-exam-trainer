/* ═══ 🎯 خطتي ═══ */
const RANKS = [[0, "متدرّب جديد"], [20, "متدرّب"], [45, "متمكّن"], [70, "جاهز تقريباً"], [90, "متقن المادة كلها"]];
const barHtml = (a, b) => `<div class="bar plain ${a >= b ? "full" : ""}"><i style="width:${b ? Math.min(100, a / b * 100) : 100}%"></i></div>`;
function vPlan() {
  const d = today(), left = examNo() - d.k, m = [...DB.keys()].filter(mastered).length, pc = m / DB.size * 100;
  const rank = [...RANKS].reverse().find(r => pc >= r[0]), next = RANKS.find(r => pc < r[0]);
  const tasks = [
    ["review", "مراجعة ما حان موعده", d.tr ? "أخطاؤك أولاً، ثم ما قد تنساه" : "لا شيء حان موعده اليوم", d.r, d.tr],
    ["fresh", "أسئلة جديدة", d.tn ? "لتُنهي كل المواد قبل يوم من الامتحان" : "مررت على كل الأسئلة", d.n, d.tn],
    ["final", "محاكاة شفهي وعملي", "أجب بصوتك وبالعبرية كأنك أمام الممتحن", d.x, 10]
  ];
  const all = tasks.every(t => t[3] >= t[4]), nx = tasks.find(t => t[3] < t[4]);
  const wk = [...Array(7)].map((_, i) => d.k - 6 + i); let run = 0; for (let k = S.log[d.k] ? d.k : d.k - 1; S.log[k]; k--) run++;
  const cats = [...new Set(QUESTIONS_DB.map(q => q.category))].map(c => { const p = pool(c); return [c, p.filter(mastered).length, p.length]; }).sort((a, b) => a[1] / a[2] - b[1] / b[2]);
  const last = S.mocks.at(-1), rl = readyList();
  return `<h1 class="h1">${all ? "اكتملت خطة اليوم 👏" : left === 0 ? "اليوم امتحانك" : left === 1 ? "غداً امتحانك: راجع ولا ترهق نفسك" : "خطة اليوم"}</h1>
  <p class="dim">${rank[1]}: أتقنت ${L(m + "/" + DB.size)} سؤالاً${next ? `، والمستوى التالي عند ${Math.ceil(next[0] / 100 * DB.size)}` : ""}</p>${barHtml(m, DB.size)}
  <div class="mt-4">${tasks.map(t => { const ok = t[3] >= t[4]; return `<button class="task ${ok ? "done" : ""}" data-act="${t[0]}"><span class="ic">${ok ? "✓" : ""}</span><span class="tx"><b>${t[1]}</b><small class="dim block">${t[2]}</small></span><span class="ct">${t[4] ? L(Math.min(t[3], t[4]) + "/" + t[4]) : ""}</span></button>`; }).join("")}</div>
  <button class="btn big mt-3" data-act="${nx ? nx[0] : "mock"}">${nx ? (d.n + d.r + d.x ? "أكمل خطة اليوم" : "ابدأ خطة اليوم") : "جرّب امتحاناً كاملاً"}</button>
  ${S.skinAsk ? `<div class="note mt-4"><b>شكل جديد للتطبيق</b><p class="mb-3">المحتوى والتقدم نفسهما. جرّبه، ويمكنك العودة في أي وقت.</p><div class="grid4"><button data-act="skin" data-v="pro"><b>جرّب الجديد</b></button><button data-act="skin" data-v=""><b>أبقِ الحالي</b></button></div></div>` : ""}
  <div class="hero"><b class="text-lg">🎓 محاكاة الامتحان النهائي</b><p class="dim mb-3">مقابلة محكية: التطبيق يسأل بصوته، ثم العملي على الرافعة${S.finals.length ? `. نجحت ${S.finals.filter(x => x[3]).length} من ${S.finals.length}` : ""}</p><button class="btn ghost" data-act="final">ادخل إلى الممتحن</button></div>
  <h2 class="h2">تدريب مكثّف</h2><div class="grid4"><button data-act="weak"><b>🎯 نقاط ضعفك</b><small>10 أسئلة مختارة من أخطائك</small></button><button data-act="press"><b>🔥 وضع الضغط</b><small>${S.press ? `أفضل رقم: ${S.press}` : "3 فرص، والوقت يتناقص"}</small></button><button data-act="twins"><b>👯 المتشابهات</b><small>قواعد يسهل الخلط بينها</small></button><button data-act="oral"><b>🎤 أسئلة الممتحن</b><small>أجب بصوتك وبالعبرية</small></button></div>
  <h2 class="h2">هل أنت جاهز؟ ${L(rl.filter(x => x[2]).length + "/" + rl.length)}</h2><ul class="ready">${rl.map(x => `<li class="${x[2] ? "y" : ""}"><span>${x[0]}</span><span class="dim">${x[1] ? (/^\d+\/\d+$/.test(x[1]) ? L(x[1]) : x[1]) : ""}</span></li>`).join("")}</ul><button class="btn ghost mt-3" data-act="night">مراجعة الليلة الأخيرة</button>
  <h2 class="h2">${run > 1 ? run === 2 ? "يومان متتاليان" : `${run} ${run > 10 ? "يوماً متتالياً" : "أيام متتالية"}` : "أيامك الأخيرة"}</h2><ul class="week">${wk.map(k => `<li class="${S.log[k] ? "on" : ""} ${k === d.k ? "now" : ""}"><i>${S.log[k] ? "✓" : ""}</i>${["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"][(k + 4) % 7]}</li>`).join("")}</ul>
  <h2 class="h2">امتحان تجريبي</h2><p class="dim mb-3">${MOCK} سؤالاً من كل المواضيع، دون تصحيح حتى النهاية. علامة النجاح في برنامج وزارة العمل ${PASS * 100}، أما عدد الأسئلة فتقديري.${last ? ` آخر نتيجة: ${L(last[1] + "/" + last[2])}.` : ""}</p><button class="btn ghost" data-act="mock">ابدأ الامتحان التجريبي</button>
  ${unclearHtml()}<div class="mt-6">${fold("topics", "تقدمك حسب الموضوع", `<p class="dim text-sm mb-2">الأضعف أولاً. اضغط على موضوع لتتدرّب عليه.</p>${cats.map(c => `<button class="topic" data-act="topic" data-v="${esc(c[0])}"><span class="row"><span>${esc(CAT_AR[c[0]] || "")} <small lang="he" class="dim">${esc(c[0])}</small></span><small>${L(c[1] + "/" + c[2])}</small></span>${barHtml(c[1], c[2])}</button>`).join("")}`)}
  ${fold("set", "الإعدادات: الصوت، موعد الامتحان، التذكير، الشكل، نسخة احتياطية", `<h2 class="h2">الصوت بدون إنترنت</h2><p class="dim mb-3">نزّل كل التسجيلات العبرية مرة واحدة، ويفضّل على الواي فاي (نحو 17 ميغابايت). الصوت مولّد بالحاسوب.</p><button class="btn ghost" data-act="saveaudio"><span id="saveaudio" role="status">${saving || "تنزيل كل الصوت"}</span></button>
  <h2 class="h2">موعد الامتحان والتذكير</h2><label class="block mb-3">تاريخ الامتحان<input class="field" type="date" id="exam" value="${S.exam}"></label>
  ${left > 0 ? `<p class="dim mb-3">أضف تذكيراً يومياً الساعة 19:00 إلى تقويم هاتفك حتى يوم الامتحان.</p><button class="btn ghost" data-act="ics">تنزيل التذكير لتقويم الهاتف</button><a class="btn ghost mt-3 text-center" target="_blank" rel="noopener" href="${esc(gcal())}">إضافته إلى تقويم Google</a>` : ""}
  <h2 class="h2">شكل التطبيق</h2><div class="flex gap-2"><button class="chip" data-act="skin" data-v="" aria-pressed="${!S.skin}">الأصلي</button><button class="chip" data-act="skin" data-v="pro" aria-pressed="${S.skin === "pro"}">الجديد</button></div>
  <h2 class="h2">نسخة احتياطية من تقدمك</h2><p class="dim mb-3">التقدم محفوظ على هذا الجهاز فقط. احفظ نسخة لتنقله إلى جهاز آخر.</p><button class="btn ghost" data-act="backup">حفظ نسخة</button><button class="btn ghost mt-3" data-act="restore">استرجاع من نسخة</button><input type="file" id="file" accept=".json,application/json" hidden><p id="msg" class="mt-3" role="status">${note}</p>`)}</div>`;
}
let note = "";
const download = (name, type, text) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); };
const ymd = k => new Date(k * 864e5).toISOString().slice(0, 10).replace(/-/g, "");
const remindFrom = () => dayNo() + (new Date().getHours() >= 19 && examNo() - dayNo() > 1 ? 1 : 0);
const rule = () => `RRULE:FREQ=DAILY;UNTIL=${ymd(examNo() - 1)}T235959`;
const APP_URL = location.origin + location.pathname;
const gcal = () => { const f = ymd(remindFrom()); return "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: "تدريب امتحان الرافعة", details: APP_URL, dates: `${f}T190000/${f}T192000`, recur: rule() + "Z" }); };
const ics = () => { const f = ymd(remindFrom()); return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//agoranai-exam-trainer//AR", "BEGIN:VEVENT", `UID:study-${f}@agoranai-exam-trainer`, `DTSTAMP:${ymd(dayNo())}T000000Z`, `DTSTART:${f}T190000`, `DTEND:${f}T192000`, rule(), "SUMMARY:تدريب امتحان الرافعة", `URL:${APP_URL}`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:خطة اليوم بانتظارك", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n"); };

