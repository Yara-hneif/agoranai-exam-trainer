/* ═══ 🏗️ المحاكي ═══ */
let X = null; const MAXT = 6, MAXM = 60; let mo = { w: 2, r: 10 };
function drills() {
  const R = (a, b) => a + (Math.random() * (b - a + 1) | 0), out = [];
  const num = (ans, bad, u, why) => { const s = new Set(); bad.forEach(b => { if (b > 0 && b !== ans) s.add(b); }); let k = 1; while (s.size < 3) { if (ans + 7 * k !== ans) s.add(ans + 7 * k); k++; } return shuffle([[L(ans) + " " + u, 1, why], ...[...s].slice(0, 3).map(b => [L(b) + " " + u, 0, why])]); };
  for (let i = 0; i < 2; i++) { const w = R(2, 5), r = R(6, 12) * 2; out.push({ id: 16, he: "מה המומנט?", ar: `حمولة ${L(w)} طن على بعد ${L(r)} متر من البرج. كم العزم؟`, mv: [w, r], c: num(w * r, [w + r, w * r * 2, w * (r - 2)], "طن·متر", L(`${w} × ${r} = ${w * r}`)) }); }
  { const w = R(2, 5), r = R(5, 8), r2 = r * 2; out.push({ id: 15, he: "העגלה יוצאת", ar: `حمولة ${L(w)} طن خرجت من ${L(r)} إلى ${L(r2)} متراً. ماذا حدث للعزم؟`, mv: [w, r2], c: shuffle([["تضاعف", 1, `من ${L(w * r)} إلى ${L(w * r2)}. الوزن نفسه، لكن المسافة تضاعفت.`], ["بقي نفسه، الوزن لم يتغير", 0, "العزم يعتمد على المسافة أيضاً."], ["نزل إلى النصف", 0, "كلما ابتعد الحمل زاد العزم."]]) }); }
  { const w = [2, 3, 4, 5][R(0, 3)], r = MAXM / w; out.push({ id: 16, he: "מה הרדיוס המרבי?", ar: `رافعة التدريب تسمح بـ ${L(MAXM)} طن·متر. أقصى نصف قطر لحمولة ${L(w)} طن؟`, mv: [w, r], c: num(r, [r * 2, r + 5, MAXM - w], "متر", L(`${MAXM} ÷ ${w} = ${r}`)) }); }
  { const bad = Math.random() < .5, w = R(3, 5), r = bad ? Math.ceil(MAXM / w) + R(2, 4) : Math.floor(MAXM / w) - R(2, 4), m = w * r; out.push({ id: 15, he: "מותר או אסור?", ar: `حمولة ${L(w)} طن على ${L(r)} متراً، والحد ${L(MAXM)} طن·متر. هل ترفع؟`, mv: [w, r], c: [["أرفع", +!bad, `${L(`${w} × ${r} = ${m}`)}، ${bad ? "فوق الحد" : "تحت الحد"}.`], ["لا أرفع", +bad, `${L(`${w} × ${r} = ${m}`)}، ${bad ? "فوق الحد" : "تحت الحد"}.`]] }); }
  return out;
}
function momentSvg(w, r) {
  const m = w * r, ow = w > MAXT, om = m > MAXM, x = 294 - (r - 3) / 37 * 262;
  return `<svg class="pic ${ow || om ? "hot" : ""}" viewBox="0 0 360 140" role="img" aria-label="رافعة تحمل ${w} طن على ${r} متر">${crane(load(x, 40, w + "t"), 140)}<path class="dim-line" d="M${x} 126H309M${x} 121V131M309 121V131"/><text class="dimt" x="${(x + 309) / 2}" y="120" text-anchor="middle">${r}m</text></svg>`;
}
function momentRead() {
  const m = mo.w * mo.r, ow = mo.w > MAXT, om = m > MAXM, pc = Math.min(100, m / MAXM * 100);
  return `${momentSvg(mo.w, mo.r)}<p class="eq">${L(`${mo.w} × ${mo.r} = <b>${+m.toFixed(1)}</b>`)} طن·متر</p><div class="bar ${om ? "over" : ""}"><i style="width:${pc}%"></i></div><p class="state ${ow || om ? "bad" : "good"}">${ow ? `🛑 ${heb("גובל עומס יתר")} (محدد الوزن الزائد) يوقف الرفع: فوق ${MAXT} طن` : om ? `🛑 ${heb("גובל מומנט")} (محدد العزم) يفصل: فوق ${MAXM} طن·متر` : `مسموح. على ${L(mo.r)} متراً الحد هو ${L(+Math.min(MAXT, MAXM / mo.r).toFixed(1))} طن`}</p>`;
}
function openScen(k) {
  const s = SCENARIOS.find(x => x.key === k);
  let steps = k === "moment" ? drills() : s.steps;
  if (s.binary) steps = shuffle(steps).map(t => ({ ...t, c: [["🛑 أوقف", t.stop, t.why], ["✓ أكمل", 1 - t.stop, t.why]] }));
  X = { k, s, steps, i: 0, ok: 0, wrong: [], done: false, intro: k === "moment" };
}
function vSim() {
  if (!X) return `<h1 class="h1">وردية كاملة، من الصباح إلى الإغلاق</h1><p class="dim mb-5">اختر مهمة. تُحسب النتيجة من أول محاولة لكل قرار.</p><div class="missions">${SCENARIOS.map(s => { const b = S.scen[s.key]; return `<button data-act="scen" data-v="${s.key}"><span class="ic">${s.icon}</span><span class="grow"><b lang="he">${s.he}</b><span class="block">${s.ar}</span><small class="dim">${s.sub}</small></span><span class="best">${b ? L(b[0] + "/" + b[1]) : "جديد"}</span></button>`; }).join("")}</div>`;
  const back = `<div class="flex justify-between items-center mb-3"><b>${X.s.icon} <span lang="he">${X.s.he}</span><span class="ar">${X.s.ar}</span></b><button class="link" data-act="simhome">كل المهام</button></div>`;
  if (X.intro) return `${back}<div id="mo">${momentRead()}</div>
    <label class="sl">الوزن <input type="range" id="mw" min="1" max="8" step="0.5" value="${mo.w}"></label><label class="sl">البعد عن البرج <input type="range" id="mr" min="4" max="40" step="1" value="${mo.r}"></label>
    <p class="dim text-sm my-4">أرقام رافعة تدريب افتراضية (${L(MAXT)} طن، ${L(MAXM)} طن·متر). في الموقع اعتمد فقط على ${heb("טבלת העומסים")} (جدول الأحمال) الخاص برافعتك.</p><button class="btn big" data-act="drill">ابدأ المسائل الخمس</button>`;
  if (X.i >= X.steps.length) { const all = X.ok === X.steps.length; return `${back}<p class="score">${L(X.ok + "/" + X.steps.length)}</p><p class="mb-6">${all ? "كل القرارات صحيحة من أول محاولة." : "كرّر المهمة حتى تصبح كلها صحيحة من أول محاولة."}</p><button class="btn big" data-act="scen" data-v="${X.k}">أعد المهمة</button><button class="btn ghost mt-3" data-act="simhome">مهمة أخرى</button>`; }
  const t = X.steps[X.i], q = DB.get(String(t.id));
  return `${back}<ol class="steps" aria-label="الخطوة ${X.i + 1} من ${X.steps.length}">${X.steps.map((_, i) => `<li class="${i < X.i ? "d" : i === X.i ? "c" : ""}"></li>`).join("")}</ol>
  ${t.pic ? picture(t.pic) : t.mv ? momentSvg(...t.mv) : ""}<h1 class="q"><span lang="he">${t.he}</span>${ar(STEP_AR[t.he])}</h1><div class="mb-2">${hear("z")}</div><p class="mb-4 text-lg">${t.ar}</p>
  <div class="opts ${X.s.binary ? "two" : ""}">${t.c.map((c, i) => { const w = X.wrong.includes(i), g = X.done && c[1]; return X.done && !g && !w ? "" : `<button class="opt ${g ? "good" : w ? "bad" : ""}" data-act="step" data-v="${i}" ${X.done || w ? "disabled" : ""}><span>${c[0]}${w || g ? `<span class="ar">${c[2]}</span>` : ""}</span></button>`; }).join("")}</div>
  ${X.done ? `${q && !t.mv ? `${isConflict(t.id) ? noteHtml(t.id) : ""}<details class="det"><summary>كيف تقولها في الامتحان</summary>${answerHtml(q, !isConflict(t.id))}</details>` : ""}<div class="stick"><button class="btn big" data-act="snext">${X.i + 1 < X.steps.length ? "التالي" : "النتيجة"}</button></div>` : X.wrong.length ? `<p class="dim mt-3" role="status">حاول مرة أخرى.</p>` : ""}`;
}

