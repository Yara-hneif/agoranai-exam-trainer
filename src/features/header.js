/* ── الرأس ── */
function header() {
  const d = examNo() - dayNo();
  $("#days").innerHTML = d > 2 ? `باقي <b>${d}</b> ${d > 10 ? "يوماً" : "أيام"} للامتحان` : d === 2 ? "باقي <b>يومان</b> للامتحان" : d === 1 ? "الامتحان <b>غداً</b>" : d === 0 ? "الامتحان <b>اليوم</b>. بالتوفيق!" : "وضع المراجعة";
  const m = [...DB.keys()].filter(mastered).length;
  $("#stats").innerHTML = `<span title="إجابات صحيحة متتالية">🔥 <b>${S.streak}</b></span><span title="نقاط"><b>${S.xp}</b> XP</span><span title="أسئلة متقنة">✅ <b>${L(m + "/" + DB.size)}</b></span>`;
  $("#theme").textContent = S.theme === "dark" ? "☀️" : "🌙";
  document.documentElement.dataset.theme = S.theme; document.documentElement.dataset.skin = S.skin;
  const v = vaultIds().length; $("#vb").textContent = v || ""; $("#vb").hidden = !v;
}

