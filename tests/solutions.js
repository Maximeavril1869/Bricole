/* Solutions de référence, rejouées par les tests. Dessin de l'engin : deux signes par case, ligne du haut d'abord.
   C chat, # cadre, F ferré, o roue, O motrice, H horloge, r détente, s soufflet, f fusée, v vis, b ballon, a aile, t toile, T tonneau, S sable, B balancier ; chiffre = sens (0 droite, 1 haut, 2 gauche, 3 bas).
   ordres : [condition, commande, valeur] ; condition {t} secondes, {x} position du chat, {y} hauteur dépassée, {d} descendu sous. */
global.Physique = require('../js/physique.js'); const E = require('../js/engin.js'), N = require('../js/niveaux.js');
const K = { C: 'chat', '#': 'caisse', F: 'fer', o: 'roue', O: 'motrice', H: 'horloge', r: 'ressort', s: 'soufflet', f: 'fusee', v: 'vis', b: 'ballon', a: 'aile', t: 'toile', T: 'tonneau', S: 'sable', B: 'balancier' };
const lit = (L) => { const P = []; L.forEach((l, i) => { for (let x = 0; x * 2 < l.length; x++) { const c = l[x * 2]; if (c === ' ' || c === '.') continue; P.push({ k: K[c], x, y: L.length - 1 - i, o: +(l[x * 2 + 1] || 0) || 0 }); } }); return P; };
const S = {
  pente: { e: ['# C # ', 'o   o '] }, trou: { e: ['F C F ', 'o   o '] }, horloge: { e: ['H C # ', 'O   O '], o: [[{ t: 0 }, 'pedale', 1]] },
  detente: { e: ['H C # ', 'O r3O '], o: [[{ t: 0 }, 'pedale', 1], [{ x: 11.6 }, 'ressort'], [{ x: 24.7 }, 'ressort']] },
  marais: { e: ['s0C s0', 'T T T ', 'o   o '], o: Array.from({ length: 24 }, (_, i) => [{ t: 4 + i * 1.6 }, 'soufflet']) },
  gouffre: { e: ['b b b ', 's0C s0', '  S   '], o: [] },
  vis: { e: ['v1  v1', '# H # ', 's0C B '], o: [] }, planeur: { e: [], o: [] }, rempart: { e: [], o: [] }, grotte: { e: [], o: [] }, tour: { e: [], o: [] }, dome: { e: [], o: [] }
};
function joue(n, e, o, T, trace) {
  const J = E.neuf(n, lit(e)), O = (o || []).map((q) => q.slice()); let hm = -1e9; const X = [];
  for (let i = 0; i < T * 120 && !J.fin; i++) { const [x, y] = E.pos(J.chat), t = i / 120; hm = Math.max(hm, y); for (const q of O) { if (q.f) continue; const c = q[0]; if (c.t != null && t < c.t || c.x != null && x < c.x || c.y != null && y < c.y || c.d != null && y > c.d) continue; q.f = 1; if (q[1] in J.cmd) J.cmd[q[1]] = q[2]; else E.actionne(J, q[1]); } E.pas(J); if (trace && i % trace === 0) X.push(t.toFixed(1) + ':' + x.toFixed(1) + ',' + y.toFixed(1) + (J.casse ? '!' + J.casse : '')); }
  return { J, X };
}
module.exports = { S, joue, lit, E, N };
if (require.main === module) for (const n of N.L) { if (process.argv[2] && !process.argv.slice(2).includes(n.id)) continue; const s = S[n.id]; if (!s.e.length) continue; const { J, X } = joue(n, s.e, s.o, s.T || 40, 60); const sac = {}; for (const p of lit(s.e)) sac[p.k] = (sac[p.k] || 0) + 1; const trop = Object.keys(sac).filter((k) => k !== 'chat' && sac[k] > (n.sac[k] || 0)); console.log(n.id, J.fin === 1 ? 'GAGNÉ' : 'perdu ' + J.fin, J.t.toFixed(1) + ' s', 'casse', J.casse, 'plume', J.plume, 'défi', J.fin === 1 && N.defiOk(n, J), trop.length ? 'TROP ' + trop : ''); if (J.fin !== 1 || process.argv[2]) console.log('  ', X.slice(0, 46).join(' ')); }
