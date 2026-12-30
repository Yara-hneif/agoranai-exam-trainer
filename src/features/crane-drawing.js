/* ── رسم الرافعة ── */
const lattice = (x1, x2, y1, y2, n) => { let d = `M${x1} ${y1}H${x2}M${x1} ${y2}H${x2}`; const s = (x2 - x1) / n; for (let i = 0; i < n; i++) d += `M${x1 + i * s} ${y2}L${x1 + (i + .5) * s} ${y1}L${x1 + (i + 1) * s} ${y2}`; return d; };
function crane(inner = "", h = 150) {
  let mast = `M300 40V${h}M318 40V${h}`; for (let y = 48; y < h - 8; y += 16) mast += `M300 ${y}L318 ${y + 16}M318 ${y}L300 ${y + 16}`;
  return `<path class="steel" d="${lattice(20, 300, 28, 40, 20)}${lattice(318, 352, 30, 40, 3)}"/><path class="steel" d="${mast}M300 28L309 8L318 28M309 8L90 28M309 8L350 30"/><rect class="cw" x="334" y="40" width="18" height="17"/><rect class="cab" x="283" y="42" width="15" height="14"/>${inner}`;
}
const load = (x, len, txt, cls = "") => `<g class="load ${cls}" transform="translate(${x} 0)"><rect class="trolley" x="-8" y="40" width="16" height="5"/><path class="rope" d="M0 45V${45 + len}"/><rect class="box" x="-17" y="${45 + len}" width="34" height="22"/><text x="0" y="${61 + len}" text-anchor="middle">${txt}</text></g>`;
const picture = k => {
  const w = (b, h = 130) => `<svg class="pic" viewBox="0 0 360 ${h}" role="img" aria-hidden="true">${b}</svg>`;
  if (k === "ab") return w(crane(load(262, 26, "A", "a") + load(38, 26, "B", "b"), 130));
  if (k === "mast") return w(crane(`<circle class="ring" cx="309" cy="92" r="16"/>`, 130));
  if (k === "slew") return w(crane(`<ellipse class="ring" cx="309" cy="42" rx="22" ry="8"/>`, 130));
  if (k === "wind") return w(crane(`<path class="windl" d="M350 74H336M280 74H190l8-6m-8 6l8 6M270 92H160l8-6m-8 6l8 6M280 110H200l8-6m-8 6l8 6"/>`, 130));
  return "";
};

