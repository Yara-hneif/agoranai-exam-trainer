const glossOf = id => { const o = OPTIONS[id], q = DB.get(String(id)), t = [q.q_he, ...(o ? [o.ok, ...o.no].map(x => x[0]) : [q.correct_he, ...(q.wrong_he || [])])].join(" "); return GLOSS.map(([re, ar]) => { const m = !(NOGLOSS[id] || []).includes(re) && t.match(new RegExp("(?<![א-ת])[ובכלמשה]{0,3}(" + re + ")(?![א-ת])")); return m && [m[1], ar, m.index]; }).filter(Boolean).sort((a, b) => a[2] - b[2]).slice(0, 8); };
const plainHtml = id => S.tr && PLAIN[id] ? `<p class="plain"><b>المطلوب:</b> ${PLAIN[id]}</p>` : "";
function helpHtml() {
  const g = glossOf(M.id);
  return `<div id="hold" class="hold" role="status"><h2>لنفهم السؤال</h2><p>${fmt(DB.get(M.id).q_ar)}</p>${PLAIN[M.id] ? `<p><b>المطلوب:</b> ${PLAIN[M.id]}</p>` : ""}${g.length ? `<ul class="gloss">${g.map(x => `<li><b lang="he">${x[0]}</b><span>${x[1]}</span></li>`).join("")}</ul>` : ""}<p class="dim text-sm">سجّلنا أن السؤال غير واضح لك، ولم يُحسب خطأ. يمكنك إرسال القائمة من صفحة «خطتي».</p><button class="btn" data-act="${M.pause === "help" ? "resume" : "helpok"}">فهمت، أكمل السؤال</button></div>`;
}
function sendUnclear() {
  const ids = Object.keys(S.unclear), text = "أسئلة لم أفهمها في تطبيق امتحان الرافعة:\n\n" + ids.map(id => { const q = DB.get(id); return `${id}. ${q.q_he}\n${q.q_ar}`; }).join("\n\n");
  const copy = () => navigator.clipboard?.writeText(text).then(() => { sent = "نُسخت القائمة. الصقها في رسالة."; render(); }, () => { sent = "تعذّر النسخ."; render(); });
  if (navigator.share) navigator.share({ text }).catch(e => { if (e.name !== "AbortError") copy(); }); else copy();
}
let sent = "";
const unclearHtml = () => { const n = Object.keys(S.unclear).length; return n ? `<section class="hold" style="margin-top:1.5rem"><h2>أسئلة لم تفهمها: ${n}</h2><p>أرسلها في واتساب أو أي رسالة، لنوضّح صياغتها.</p><button class="btn" data-act="sendunclear">إرسال القائمة</button><button class="link" data-act="clearunclear">مسح القائمة</button><p role="status" class="dim text-sm">${sent}</p></section>` : ""; };

