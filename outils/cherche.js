/* Cherche des ordres (et des engins) qui gagnent un niveau : node outils/cherche.js niveau [essais] [graine]
   Les candidats d'engins sont donnés ci-dessous ; les moments de déclenchement sont tirés au hasard puis affinés. */
const { joue, lit, N } = require('../tests/solutions.js');
const C = {
  pente: [['# C # ', 'o   o '], ['  C   ', '# # # ', 'o   o '], ['  C   ', '  #   ', '# # # ', 'o   o ']],
  trou: [['F C F ', 'o   o '], ['# C F ', 'o   o '], ['# F C ', 'o   o '], ['  C   ', '# F F ', 'o   o ']],
  horloge: [['  C   ', '# H # ', 'O   O '], ['C     ', '# H # ', 'O   O '], ['H C # ', 'O   O '], ['# C H ', 'O   O '], ['# H C ', 'O O o ']],
  detente: [['H C # ', 'O r3O '], ['# C H ', 'O r3O '], ['# C H # ', 'O r3r3O '], ['# H C # ', 'O r3r3O ']],
  marais: [['s0C s0', 'T # T ', 'o   o '], ['s0C # s0', 'T T T   ', 'o     o '], ['s0C # ', 'T T T ', 'o   o '], ['  C   ', 's0# s0', 'T T T ', 'o   o '], ['s0C   ', 's0# # ', 'T T T ', 'o   o '], ['s0C # s0', 'T T   T ', 'o     o ']],
  gouffre: [['b   b ', 's0C s0'], ['b b b ', 's0C s0', '  S   ']],
  vis: [['v1  v1', '# H # ', 's0C B '], ['v1  v1', '# H C ', 's0  B '], ['v1C v1', '# H # ', 's0  B '], ['  v1  ', '# H C ', 'o   o ']],
  planeur: [['f0a0a0a0', '# # C S ', 'o     o '], ['a0a0a0', '# C S ', 'o   o '], ['a0a0a0  ', '# # C S ', 'o     o '], ['  a0a0a0', '# # C # ', 'o     o '], ['a0C S ', 'o a0o '], ['a0a0C S ', 'o a0  o ']],
  rempart: [['f0C F F ', 'f0H F F ', '  O   O '], ['f0F C F ', 'f0H F F ', '  O   O '], ['f0H C F F ', 'f0O   O F '], ['f0H F C ', 'f0F F F ', '  O   O ']],
  grotte: [['b b b ', 's0C # ', 's0S S '], ['b b b ', 's0C s0', 'S   S '], ['b b b ', 's0C S '], ['b b b ', 's0C S ', 's0    ']],
  tour: [['  t0  ', '# C H ', 'O   O '], ['t0  t0', '# C H ', 'O   O '], ['  t0  ', 'a0C H ', 'O   O ']],
  dome: [['v1b   ', '# H C ', 's0  B '], ['b v1b ', 's0C H ', '    B '], ['  v1b ', '# H C ', 'O r3O '], ['b v1b ', '# C H ', 'O s0O ']],
};
const id = process.argv[2], NB = +process.argv[3] || 400, n = N.L.find((q) => q.id === id); let g = +process.argv[4] || 1; const al = () => { g = (g * 1103515245 + 12345) & 0x7fffffff; return g / 0x7fffffff; };
const u = (a, b) => Math.round((a + al() * (b - a)) * 10) / 10;
function tire(P) { const c = (k) => P.filter((p) => p.k === k).length, O = []; const lg = n.but[0], cond = () => al() < .75 ? { x: u(0, lg) } : { t: u(.3, 16) }; if (c('motrice')) { O.push([{ t: 0 }, 'pedale', 1]); if (al() < .4) O.push([{ x: u(lg * .5, lg) }, 'pedale', al() < .5 ? 0 : -1]); } if (c('vis')) { let on = 1; O.push([{ t: 0 }, 'vis', 1]); const h = n.but[1]; for (let i = 0, t = u(1, 4); i < 7; i++) { on = 1 - on; O.push([{ t }, 'vis', on]); t = Math.round((t + u(.15, 1.2)) * 10) / 10; } }
  if (c('balancier')) { let t = u(.3, 3); for (let i = 0; i < 5; i++) { O.push([{ t }, 'balancier', [1, 0, -1, 0][Math.floor(al() * 4)]]); t = Math.round((t + u(.1, 1.2)) * 10) / 10; } } if (c('soufflet')) { const d = u(0, 6); for (let i = 0; i < 18; i++) if (al() < .92) O.push([{ t: Math.round((d + i * 1.55) * 10) / 10 }, 'soufflet']); }
  if (c('ressort')) for (let i = 0; i < 1 + al() * 3; i++) O.push([{ x: u(5, lg) }, 'ressort']); if (c('ballon')) for (let i = 0; i < Math.floor(al() * (c('ballon') + 1)); i++) O.push([{ x: u(lg * .3, lg + 3) }, 'ballon']); if (c('sable')) for (let i = 0; i < Math.floor(al() * (c('sable') + 1)); i++) O.push([al() < .4 ? { t: u(.2, 3) } : cond(), 'sable']); if (c('fusee')) O.push([cond(), 'fusee']); if (c('toile')) O.push([cond(), 'toile']); return O; }
const note = (J) => { if (J.fin === 1) return 1000 - J.t + (J.plume ? 100 : 0) + (N.defiOk(n, J) ? 100 : 0); return -J.pres; };
function essai(e, O) { const r = joue(n, e, O, 32); const J = r.J; J.pres = Math.hypot(E0(J)[0] - n.but[0], (E0(J)[1] - n.but[1]) * 1.2); return note(J); } const E0 = (J) => require('../js/engin.js').pos(J.chat);
/* trois preuves : gagner, gagner avec la plume, gagner avec le défi */
const fs = require('fs'), F = __dirname + '/../tests/preuves.json', T = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)) : {}, Q = {}; const garde = (e, O, J) => { if (J.fin !== 1) return; const p = { e, o: O }; if (!Q.gagne) Q.gagne = p; if (J.plume && !Q.plume) Q.plume = p; if (N.defiOk(n, J) && !Q.defi) Q.defi = p; };
const fini = () => Q.gagne && Q.plume && Q.defi, sac = (e) => { const s = {}; for (const p of lit(e)) if (p.k !== 'chat') s[p.k] = (s[p.k] || 0) + 1; return Object.keys(s).every((k) => s[k] <= (n.sac[k] || 0)); };
const E = C[id].filter((e) => sac(e) || console.log('trop de pièces', JSON.stringify(e))); const T0 = Date.now(), B = E.map(() => null); let tours = 0;
const vaut = (J) => { const w = J.fin === 1; return w ? 1000 + (J.plume && !Q.plume ? 100 : 0) + (N.defiOk(n, J) && !Q.defi ? 100 : 0) : -J.pres + (J.plume && !Q.plume ? 4 : 0); };
while (!fini() && Date.now() - T0 < NB * 1000) { tours++; const i = Math.floor(al() * E.length), e = E[i], P = lit(e); const base = B[i] && al() < .6 ? B[i] : null; const O = base ? base[1].map((q) => al() < .3 ? [q[0].x != null ? { x: Math.round((q[0].x + u(-2, 2)) * 10) / 10 } : { t: Math.max(0, Math.round((q[0].t + u(-.6, .6)) * 10) / 10) }, q[1], q[2]] : q).filter(() => al() < .97) : tire(P); const J = joue(n, e, O, 32).J; J.pres = Math.hypot(E0(J)[0] - n.but[0], (E0(J)[1] - n.but[1]) * 1.2); garde(e, O, J); const v = vaut(J); if (!B[i] || v > B[i][0] || al() < .01) B[i] = [v, O]; }
console.log(id, tours, 'essais', ['gagne', 'plume', 'defi'].map((k) => k + ' ' + (Q[k] ? JSON.stringify(Q[k].e) : 'NON')).join(' | '), fini() ? '' : B.map((b, i) => b && JSON.stringify(E[i]) + b[0].toFixed(1)).join(' ')); if (Q.gagne) { const T = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)) : {}; T[id] = Q; fs.writeFileSync(F, JSON.stringify(T)); }
