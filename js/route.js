/* Bricole : la grande route, de Vinci à Amboise et au-delà. Terrain tiré d'une graine. */
var Route = (function () {
  'use strict';
  const VILLES = [[0, 'Vinci'], [120, 'Florence'], [300, 'Bologne'], [550, 'Parme'], [850, 'Milan'], [1200, 'les Alpes'], [1700, 'Lyon'], [2300, 'Amboise'], [3000, 'l’inconnu']], FIN = 5000;
  const ville = (x) => VILLES.filter((v) => x >= v[0]).pop(), suivante = (x) => VILLES.find((v) => x < v[0]);
  function fabrique(graine) {
    let g = graine | 0; const al = () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, r = (a, b) => a + al() * (b - a);
    const P = [[-12, 3], [-6, 0], [14, 0]], eau = [], cles = [], blocs = []; let x = 14, y = 0, cle = 60, avant = ''; const p = (dx, dy) => { x += dx; y += dy; P.push([+x.toFixed(2), +y.toFixed(2)]); };
    const doux = (l, h, n) => { const x0 = x, y0 = y; for (let i = 1; i <= n; i++) { const t = i / n, s = t * t * (3 - 2 * t); x = x0 + l * t; y = y0 + h * s; P.push([+x.toFixed(2), +y.toFixed(2)]); } };
    const T = {
      colline: (d) => { const h = r(1.5, 3 + d * 5), l = r(12, 18) + h * 2; doux(l, h, 8); doux(l * r(.8, 1.2), -h * r(.7, 1.2), 8); }, bosses: (d) => { for (let i = 0; i < 3 + d * 4; i++) { const h = r(.25, .5 + d * .45); p(r(1.6, 2.6), h); p(r(1.4, 2.4), -h); } p(5, 0); }, montee: (d) => { doux(r(16, 26), r(4, 7 + d * 6), 6); p(4, 0); }, descente: (d) => { doux(r(18, 30), -r(5, 9 + d * 8), 7); p(5, 0); }, plat: () => p(r(6, 14), 0),
      saut: (d) => { doux(14, -3, 4); p(4, 1); const l = r(2.5, 4 + d * 5); p(.05, -9); p(l, 0); p(.05, 7.6 - d); p(12, 0); }, mare: (d) => { const l = r(9, 14 + d * 22), h = y; p(4, -1.2); p(4, -2.2); const x0 = x - 6.4; p(l, 0); p(5, 2.1); p(5, 1.2); eau.push([x0, x - 2.6, h - 1.1]); p(5, 0); }, marche: (d) => { p(6, 0); p(.05, r(.3, .42 + d * .5)); p(8, 0); }, caisses: (d) => { p(8, 0); for (let i = 0; i < 2 + d * 3; i++) blocs.push([x + 3, y + .5 + i * 1, 1, 1, .4, 0]); p(14, 0); }
    };
    const MENU = [[0, ['colline', 'plat', 'bosses', 'descente', 'montee']], [120, ['colline', 'bosses', 'marche', 'caisses', 'descente', 'montee']], [300, ['colline', 'saut', 'mare', 'bosses', 'montee', 'descente']], [850, ['montee', 'saut', 'mare', 'marche', 'caisses', 'colline', 'descente', 'bosses']]];
    while (x < FIN) { const d = Math.min(1, x / 2600), L = MENU.filter((m) => x >= m[0]).pop()[1]; let k; do k = L[Math.floor(al() * L.length)]; while (k === avant || k === 'montee' && y > 26 || k === 'descente' && y < -14); avant = k; T[k](d); if (x > cle) { cles.push([+(x - 3).toFixed(1), +y.toFixed(1) + 1.6]); cle = x + 62 + d * 50; } }
    return { id: 'route', n: 'La grande route', libre: 1, grille: [8, 6], depart: [0, .05], sol: P, eau, cles, blocs: blocs.slice(0, 60), fond: -80 };
  }
  const prix = (k, am) => (am && am.pales && k === 'motrice' ? 1 : Engin.PIECES[k].p);
  const budget = (faits, am) => 10 + Math.floor(faits / 2) + (am && am.atelier ? 5 : 0); /* faits : objectifs atteints dans les niveaux */
  const cout = (L, am) => L.reduce((s, p) => s + prix(p.k, am), 0);
  return { fabrique, VILLES, ville, suivante, budget, cout, prix };
})();
if (typeof module !== 'undefined') module.exports = Route;
