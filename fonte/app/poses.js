// Mistura de poses no tempo. Sem dependências, para o app poder calcular durações antes de carregar o 3D.
const RAD = Math.PI / 180;
// ---------- poses e tempo ----------
const mx = a => a && [-a[0], a[1], a[2]];
const me = a => [a[0], -a[1], -a[2], -(a[3] || 0)];
const mm = m => { if (m.de) return { de: mm(m.de), para: mm(m.para), k: m.k }; const o = { ...m }; for (const k of ['w', 'p', 'f', 'n', 'b', 'u', 't', 'j']) if (Array.isArray(o[k])) o[k] = mx(o[k]); if (typeof o.t === 'number') o.t = -o.t; return o; };
export function espelhar(p) {
  return { ...p, ...(p.arco && { arco: Object.fromEntries(Object.entries(p.arco).map(([k, v]) => [{ L: 'R', R: 'L', l: 'r', r: 'l' }[k], v])) }), h: mx(p.h), hr: me(p.hr), cr: me(p.cr), nr: me(p.nr), L: mm(p.R), R: mm(p.L), l: mm(p.r), r: mm(p.l) };
}
// gira a pose inteira em torno do eixo vertical (graus) e desloca no chão
export function rodar(p, g, dx = 0, dz = 0) {
  const c = Math.cos(g * RAD), s = Math.sin(g * RAD), d = a => [a[0] * c + a[2] * s, a[1], a[2] * c - a[0] * s], q = a => { const v = d(a); return [v[0] + dx, v[1], v[2] + dz]; }, y = a => [a[0], a[1] + g, a[2], a[3] || 0];
  const m = o => { if (o.ref) return o; const n = { ...o }; for (const k of ['w', 'b', 'j']) if (o[k]) n[k] = q(o[k]); for (const k of ['p', 'f', 'n', 'u', 't']) if (Array.isArray(o[k])) n[k] = d(o[k]); return n; };
  return { ...p, h: q(p.h), hr: y(p.hr), cr: y(p.cr), nr: y(p.nr), L: m(p.L), R: m(p.R), l: m(p.l), r: m(p.r) };
}
export const lerp = (a, b, t) => a + (b - a) * t;
export const lv = (a, b, t) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => lerp(a[i] || 0, b[i] || 0, t));
export function lm(a, b, t) {
  if (a.ref !== b.ref) return { de: a, para: b, k: t };
  const o = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k], y = b[k];
    if (Array.isArray(x) && Array.isArray(y)) o[k] = lv(x, y, t);
    else if (typeof x === 'number' && typeof y === 'number') o[k] = lerp(x, y, t);
    else { const z = t < 0.5 ? x : y; if (z !== undefined) o[k] = z; }
  }
  return o;
}
export function misturar(a, b, t) {
  const o = {};
  for (const k of ['h', 'hr', 'cr', 'nr']) o[k] = lv(a[k], b[k], t);
  for (const k of ['L', 'R', 'l', 'r']) o[k] = lm(a[k], b[k], t);
  if (a.solo || b.solo) o.solo = lerp(a.solo || 0, b.solo || 0, t);
  // mão ou pé que troca de apoio levanta do chão no meio do caminho
  if (b.arco) for (const [k, alt] of Object.entries(b.arco)) { const q = 'LR'.includes(k) ? 'w' : 'b'; if (o[k].de) { o[k].alto = alt * Math.sin(Math.PI * t); continue; } o[k][q] = [o[k][q][0], o[k][q][1] + alt * Math.sin(Math.PI * t), o[k][q][2]]; }
  return o;
}
const EASE = { suave: t => t * t * (3 - 2 * t), sobe: t => 1 - (1 - t) * (1 - t), desce: t => t * t, reto: t => t };
// curva contínua: passa pelas poses do meio sem parar e só desacelera onde o movimento muda de direção
const incl = (a, b, c, d1, d2) => { const s = (b - a) / d1, r = (c - b) / d2; return d1 < 1e-3 ? r : d2 < 1e-3 ? s : s * r <= 0 ? 0 : 2 * s * r / (s + r); };
const curva = (a, b, c, e, d1, d, d3, t) => { const m = incl(a, b, c, d1, d) * d, n = incl(b, c, e, d, d3) * d, t2 = t * t, t3 = t2 * t; return b * (2 * t3 - 3 * t2 + 1) + m * (t3 - 2 * t2 + t) + c * (3 * t2 - 2 * t3) + n * (t3 - t2); };
const num = v => typeof v === 'number';
function cont(a, b, c, e, ...T) {
  if (num(b) && num(c)) return curva(num(a) ? a : b, b, c, num(e) ? e : c, ...T);
  if (Array.isArray(b) && Array.isArray(c)) return Array.from({ length: Math.max(b.length, c.length) }, (_, i) => curva(Array.isArray(a) ? a[i] || 0 : b[i] || 0, b[i] || 0, c[i] || 0, Array.isArray(e) ? e[i] || 0 : c[i] || 0, ...T));
}
export function misturar4(p0, a, b, p3, d1, d, d3, t) {
  const o = misturar(a, { ...b, arco: null }, EASE.suave(t)), T = [d1, d, d3, t];
  for (const k of ['h', 'hr', 'cr', 'nr']) o[k] = cont(p0[k], a[k], b[k], p3[k], ...T);
  for (const k of ['L', 'R', 'l', 'r']) if (!o[k].de) { const A = p0[k].ref === a[k].ref ? p0[k] : a[k], E = p3[k].ref === b[k].ref ? p3[k] : b[k]; for (const c in o[k]) { const v = cont(A[c], a[k][c], b[k][c], E[c], ...T); if (v !== undefined) o[k][c] = v; } }
  if (b.arco) for (const [k, alt] of Object.entries(b.arco)) { const s = alt * Math.sin(Math.PI * t) ** 1.5, q = 'LR'.includes(k) ? 'w' : 'b'; if (o[k].de) o[k].alto = s; else o[k][q] = [o[k][q][0], o[k][q][1] + s, o[k][q][2]]; }
  return o;
}
// quadros: [{ d: segundos até chegar nesta pose, e: curva, pose }], em laço
export function poseEm(quadros, seg) {
  const n = quadros.length, total = quadros.reduce((s, q) => s + q.d, 0); let t = seg % total;
  for (let i = 0; i < n; i++) {
    const q = quadros[i], p = quadros[(i + n - 1) % n];
    if (t < q.d) return q.e && q.e !== 'suave' ? misturar(p.pose, q.pose, EASE[q.e](t / q.d)) : misturar4(quadros[(i + n - 2) % n].pose, p.pose, q.pose, quadros[(i + 1) % n].pose, p.d, q.d, quadros[(i + 1) % n].d, t / q.d);
    t -= q.d;
  }
  return quadros[n - 1].pose;
}
// pé ou mão que muda de lugar rente ao chão dá um passo, em vez de escorregar
export function passos(quadros) {
  quadros.forEach((q, i) => { const a = quadros[(i + quadros.length - 1) % quadros.length].pose, b = q.pose;
    for (const k of ['l', 'r', 'L', 'R']) { const c = 'LR'.includes(k) ? 'w' : 'b', x = a[k]?.[c], y = b[k]?.[c]; if (!x || !y || a[k].ref || b[k].ref || b.arco?.[k]) continue;
      const d = Math.hypot(x[0] - y[0], x[2] - y[2]), rente = c === 'b' ? 0.06 : 0.1; if (d > 0.07 && x[1] < rente && y[1] < rente) q.pose = { ...q.pose, arco: { ...q.pose.arco, [k]: Math.min(0.075, 0.025 + 0.14 * d) } }; } });
  return quadros;
}
