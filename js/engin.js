/* Bricole : pièces, assemblage de l'engin, forces, casse. */
var Engin = (function () {
  'use strict';
  const F = Physique;
  /* n nom, m masse, r résistance au choc (vitesse), o orientable, act famille de commande, p prix en mode route, d description */
  const PIECES = {
    chat: { n: 'Panier du chat', m: .9, r: 13, p: 0, d: 'Alucard, 4,5 kg, et son panier. Il voulait un câlin, il a eu un panier.' },
    caisse: { n: 'Cadre de bois', m: .5, r: 10, p: 1, d: 'Léger. Relie les pièces entre elles.' },
    fer: { n: 'Cadre ferré', m: 1.1, r: 18, p: 2, d: 'Lourd, encaisse les gros chocs.' },
    roue: { n: 'Roue libre', m: .5, r: 14, roue: 1, p: 1, d: 'Tourne toute seule dans les descentes.' },
    motrice: { n: 'Roue motrice', m: .7, r: 14, roue: 1, mot: 1, p: 2, act: 'pedale', d: 'Tourne si l’engin porte un mouvement d’horlogerie.' },
    horloge: { n: 'Mouvement d’horlogerie', m: 1.4, r: 11, p: 3, d: 'Donne la force aux roues motrices et aux vis. Il se détend : son énergie est limitée.' },
    ressort: { n: 'Détente', m: .6, r: 12, o: 1, act: 'ressort', p: 2, d: 'Un ressort qui repousse ce qu’il touche. Se réarme.' },
    soufflet: { n: 'Soufflet', m: .5, r: 10, o: 1, act: 'soufflet', p: 2, d: 'Un coup de vent qui pousse l’engin. Se regonfle.' },
    fusee: { n: 'Fusée de fête', m: .6, r: 10, o: 1, act: 'fusee', p: 3, d: 'Très forte, une seule fois, deux secondes.' },
    vis: { n: 'Vis aérienne', m: .8, r: 9, o: 1, act: 'vis', p: 4, d: 'Tire dans son sens tant qu’on appuie. Demande un mouvement d’horlogerie.' },
    ballon: { n: 'Ballon', m: .2, r: 9, act: 'ballon', p: 3, d: 'Tire vers le haut. On les lâche un par un.' },
    aile: { n: 'Aile', m: .35, r: 9, o: 1, p: 2, d: 'Porte l’engin quand il va vite.' },
    toile: { n: 'Parachute', m: .3, r: 9, act: 'toile', p: 2, d: 'S’ouvre et freine la chute.' },
    tonneau: { n: 'Tonneau', m: .5, r: 11, p: 1, flot: 1, d: 'Flotte très bien.' },
    sable: { n: 'Sac de sable', m: 2.6, r: 14, act: 'sable', p: 1, d: 'Du poids, qu’on peut lâcher.' },
    balancier: { n: 'Balancier', m: 1, r: 12, act: 'balancier', p: 2, d: 'Fait basculer l’engin en avant ou en arrière.' }
  };
  const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]], VX = [1, 0, -1, 0], ORDRE = Object.keys(PIECES);
  const H = .48;
  /* une unité de masse = 10 kg : le panier et Alucard (4,5 kg) font 9 kg */
  const KG = 10;
  /* poids total et centre de gravité d'un plan, roues comprises, en cases depuis le coin bas gauche */
  function balance(P, am) { const seul = new Set(isole(P)); let m = 0, x = 0, y = 0; for (const p of P) { if (seul.has(p)) continue; const q = masse(p.k, am); m += q; x += q * (p.x + .5); y += q * (p.y + .5); } return m ? { kg: Math.round(m * KG), x: x / m, y: y / m } : null; }
  /* poids d'une pièce, améliorations comprises : il compte dans l'inertie, l'élan et le centre de gravité */
  function masse(k, am) {
    const q = PIECES[k]; let m = q.m; am = am || {}; if (am.sec && (k === 'caisse' || k === 'fer')) m *= .7; if (am.chene && !q.roue && k !== 'chat') m *= 1.2;
    if (k === 'horloge') m += am.ressort ? .7 : 0; if (k === 'motrice') m += (am.nerf ? .25 : 0) + (am.pales ? .2 : 0); if (q.roue) m += (am.cuir ? .12 : 0) + (am.lames ? .15 : 0); if (k === 'vis' && am.vis) m += .3; if (k === 'fusee' && am.meche) m += .4; return m;
  }
  /* p : liste {k,x,y,o} ; x0,y0 position monde du coin bas gauche de la grille */
  /* am : améliorations (grande route seulement) */
  function neuf(niv, P, am) {
    am = am || {}; const ajuste = (k) => { const q = PIECES[k]; return Object.assign({}, q, { m: masse(k, am), r: q.r * (am.chene ? 1.3 : 1) }); };
    const m = F.monde(F.indexSol(niv.sol)); m.muSol = 1; const J = { m, niv, am, cel: [], amas: [], casse: 0, en: 0, enMax: 0, cmd: { pedale: 0, balancier: 0, vis: 0 }, ev: [], fin: 0, t: 0, plume: 0, cles: (niv.cles || []).map((c) => ({ x: c[0], y: c[1], pris: 0 })), blocs: [], utilise: 0, maxX: 0 };
    for (const b of niv.blocs || []) { const [x, y, w, h, mode, a] = b, mass = mode ? w * h * mode : 0; J.blocs.push(F.corps(m, { x, y, a: (a || 0) * Math.PI / 180, m: mass, I: mass ? F.inertieBoite(mass, w / 2, h / 2) : 0, mu: .6, f: [{ b: 1, x: 0, y: 0, w: w / 2, h: h / 2 }], bloc: 1 })); }
    const [x0, y0] = niv.depart; J.cel = P.map((p, i) => { const q = ajuste(p.k); return { i, k: p.k, q, gx: p.x, gy: p.y, o: p.o || 0, ox: x0 + p.x + .5, oy: y0 + p.y + .5, liens: new Set(), vie: 1, c: null, cd: 0, on: 0, serv: 0, roue: null }; });
    const en = (x, y) => J.cel.find((c) => c.gx === x && c.gy === y); for (const c of J.cel) for (const [dx, dy] of [[1, 0], [0, 1]]) { const d = en(c.gx + dx, c.gy + dy); if (d && !(c.q.roue && d.q.roue)) { c.liens.add(d.i); d.liens.add(c.i); } }
    for (const c of J.cel) if (c.k === 'horloge') J.en += am.ressort ? 30 : 22; J.enMax = J.en;
    /* roues : corps à part, posées sur un voisin (dessus d'abord) */
    for (const c of J.cel) if (c.q.roue) { c.roue = F.corps(m, { x: c.ox, y: c.oy, m: c.q.m, I: c.q.m * .125 * 1.4, mu: am.cuir ? 1.7 : 1.25, f: [{ x: 0, y: 0, r: .5, rb: .12, cel: c }], groupe: 0, cel: c }); }
    amas(J); for (const c of J.cel) if (c.q.roue) accroche(J, c);
    m.forces = (dt) => forces(J, dt); m.lies = (a, b) => { const c = a.cel && a.cel.roue === a ? a : b.cel && b.cel.roue === b ? b : null; if (!c) return false; const o = c === a ? b : a; return !!(c.cel.jt && c.cel.jt.a === o) || (!!c.cel.libre && m.t - c.cel.libre < .4); };
    J.chat = J.cel.find((c) => c.k === 'chat'); return J;
  }
  /* regroupe les cases liées en corps rigides */
  function amas(J, vieux) {
    const m = J.m, vu = new Set(); if (vieux) m.corps = m.corps.filter((c) => !vieux.includes(c)); const neufs = [];
    for (const c of J.cel) { if (!c.vie || c.q.roue || vu.has(c.i) || vieux && !vieux.includes(c.c)) continue; const L = [], F0 = [c]; vu.add(c.i); while (F0.length) { const d = F0.pop(); L.push(d); for (const i of d.liens) { const e = J.cel[i]; if (!vu.has(i) && e.vie && !e.q.roue) { vu.add(i); F0.push(e); } } }
      let M = 0, X = 0, Y = 0; const src = vieux ? c.c : null; for (const d of L) { M += d.q.m; const gx = src ? d.lx : d.ox, gy = src ? d.ly : d.oy; X += gx * d.q.m; Y += gy * d.q.m; } X /= M; Y /= M; let I = 0; for (const d of L) { const gx = (src ? d.lx : d.ox) - X, gy = (src ? d.ly : d.oy) - Y; I += d.q.m * (gx * gx + gy * gy + .17); }
      const occ = new Set(L.map((d) => d.gx + ',' + d.gy)), f = L.map((d) => { const a = (x, y) => occ.has((d.gx + x) + ',' + (d.gy + y)); return { b: 1, x: (src ? d.lx : d.ox) - X, y: (src ? d.ly : d.oy) - Y, w: H, h: H, cel: d, mu: d.k === 'chat' ? .5 : .45, coins: [!(a(-1, 0) && a(0, -1) && a(-1, -1)), !(a(1, 0) && a(0, -1) && a(1, -1)), !(a(-1, 0) && a(0, 1) && a(-1, 1)), !(a(1, 0) && a(0, 1) && a(1, 1))] }; });
      const o = { m: M, I, f, mu: .45 }; if (src) { const [x, y] = F.versMonde(src, X, Y), [vx, vy] = F.vitesse(src, x, y); Object.assign(o, { x, y, a: src.a, vx, vy, w: src.w }); } else { o.x = X; o.y = Y; } const n = F.corps(m, o); neufs.push([n, L, f]); }
    for (const [n, L, f] of neufs) L.forEach((d, i) => { d.c = n; d.lx = f[i].x; d.ly = f[i].y; }); m.mem.clear(); J.amas = [...new Set(J.cel.filter((c) => c.vie && c.c && !c.q.roue).map((c) => c.c))];
  }
  function accroche(J, c) { const V = [...c.liens].map((i) => J.cel[i]).filter((d) => d.vie && !d.q.roue && d.c).sort((a, b) => (b.gy - a.gy) || a.i - b.i), d = V[0]; if (c.jt) J.m.joints = J.m.joints.filter((j) => j !== c.jt); c.jt = null; if (!d) { if (!c.libre) c.libre = J.m.t || .001; return; } c.libre = 0; const x = d.lx + c.gx - d.gx, y = d.ly + c.gy - d.gy; c.jt = F.essieu(d.c, x, y, c.roue, J.am.lames ? { hz: 5.6, z: .95 } : { hz: 6.5, z: .7 }); c.port = d; J.m.joints.push(c.jt); }
  function delie(J, c, tout) { for (const i of [...c.liens]) { c.liens.delete(i); J.cel[i].liens.delete(c.i); } if (tout) c.vie = 0; }
  function brise(J, L) { const v = new Set(); for (const [c, tout] of L) { if (!c.vie) continue; J.casse++; const [x, y] = pos(c); J.ev.push(['casse', x, y, c.k, tout ? 1 : 0]); if (c.q.roue) { delie(J, c); accroche(J, c); continue; } v.add(c.c); delie(J, c, tout); } if (v.size) { amas(J, [...v]); for (const c of J.cel) if (c.q.roue && c.jt && v.has(c.jt.a)) accroche(J, c); } }
  const pos = (c) => c.q.roue ? [c.roue.x, c.roue.y] : F.versMonde(c.c, c.lx, c.ly), corpsDe = (c) => c.q.roue ? c.roue : c.c;
  const sens = (c) => { const b = c.c, k = Math.cos(b.a), s = Math.sin(b.a), [x, y] = DIR[c.o]; return [x * k - y * s, x * s + y * k]; };
  const relie = (J, c, k) => J.cel.some((d) => d.k === k && d.vie && d.c === c);

  /* ---------- forces d'un pas ---------- */
  function forces(J, dt) {
    const m = J.m, vivant = J.cel.filter((c) => c.vie), ped = J.cmd.pedale, eau = J.niv.eau || []; let dep = 0; const amoteur = (b) => vivant.some((c) => c.k === 'horloge' && c.c === b);
    for (const c of vivant) {
      if (c.cd > 0) c.cd -= dt; const b = corpsDe(c), [x, y] = pos(c), [vx, vy] = F.vitesse(b, x, y), v = Math.hypot(vx, vy);
      F.pousse(b, -vx * v * .006 * dt, -vy * v * .006 * dt, x, y);
      for (const [a, z, h] of eau) if (x > a && x < z && y - .5 < h) { const im = Math.min(1, (h - y + .5)), por = c.q.flot ? 3.1 : c.q.roue ? .75 : .52; F.pousse(b, -vx * im * 1.1 * dt, (por * im * -F.G - vy * im * 2.2) * dt, x, y); if (c.q.roue && !c.eau) { c.eau = 1; J.ev.push(['plouf', x, h]); } if (c.k === 'motrice' && c.jt) F.pousse(b, -b.w * im * (J.am.pales ? 1.5 : .55) * dt, 0, x, y); b.w *= 1 - .8 * im * dt; }
      if (c.k === 'motrice' && c.jt) { const j = c.jt, on = ped && J.en > 0 && amoteur(j.a); j.cible = on ? -ped * (J.am.nerf ? 19.5 : 17) : null; if (on) { j.couple = J.am.nerf ? 8.8 : 8; dep = 1; } }
      else if (c.k === 'vis') { c.on = J.cmd.vis && J.en > 0 && amoteur(b) ? 1 : 0; if (c.on) { const [dx, dy] = sens(c); F.pousse(b, dx * 62 * dt, dy * 62 * dt, x, y); dep = Math.max(dep, J.am.vis ? .6 : 1.2); } }
      else if (c.k === 'soufflet' && c.serv > 0) { const [dx, dy] = sens(c); c.serv -= dt; F.pousse(b, dx * 85 * dt, dy * 85 * dt, x, y); }
      else if (c.k === 'fusee' && c.serv > 0) { const [dx, dy] = sens(c); c.serv -= dt; F.pousse(b, dx * 95 * dt, dy * 95 * dt, x, y); if (c.serv <= 0) { c.serv = 0; if (J.am.meche && !c.deux) c.deux = 1; else c.vide = 1; } }
      else if (c.k === 'ballon' && !c.vide) { const [px, py] = F.versMonde(b, c.lx, c.ly + .5); F.pousse(b, 0, ((J.am.toile ? 40 : 32) - vy * 4.5) * dt, px, py); F.pousse(b, -vx * .8 * dt, 0, px, py); }
      else if (c.k === 'aile') { const [dx, dy] = sens(c), nx = -dy, ny = dx, vn = vx * nx + vy * ny, vt = vx * dx + vy * dy; let f = -vn * Math.min(v, 16) * 1.05 + Math.min(vt * vt, 200) * .055 * (vt > 0 ? 1 : 0); f = Math.max(-60, Math.min(60, f)); F.pousse(b, nx * f * dt, ny * f * dt, x, y); }
      else if (c.k === 'toile' && c.on) { const [px, py] = F.versMonde(b, c.lx, c.ly + .8), k = Math.min(9, 1.5 * v); F.pousse(b, -vx * k * .5 * dt, -vy * k * dt, px, py); }
      else if (c.k === 'balancier' && J.cmd.balancier) b.w += -J.cmd.balancier * 42 * b.ii * dt;
    }
    if (dep) J.en = Math.max(0, J.en - dt * dep); else if (J.am.ronron && !ped && !J.cmd.vis) J.en = Math.min(J.enMax, J.en + dt * .35);
  }
  /* commandes ponctuelles : la famille entière, sauf les ballons et sacs, un par un */
  function actionne(J, act) {
    let n = 0; const L = J.cel.filter((c) => c.vie && c.q.act === act && (c.q.roue || c.c)); if (act === 'ressort') for (const c of L) { if (c.cd > 0) continue; const [dx, dy] = sens(c), [x, y] = pos(c), b = c.c; c.cd = 1.6; c.t0 = J.m.t; n++; const r = F.rayon({ sol: J.m.sol, corps: J.m.corps.filter((q) => q !== b && !(q.cel && q.cel.jt && q.cel.jt.a === b)) }, x + dx * .45, y + dy * .45, dx, dy, .85); if (r) { F.pousse(b, -dx * 32, -dy * 32, x, y); if (r.b && r.b.im) F.pousse(r.b, dx * 30, dy * 30, r.x, r.y); } }
    if (act === 'soufflet') for (const c of L) if (c.cd <= 0) { c.cd = 1.5; c.serv = .3; n++; } if (act === 'fusee') for (const c of L) if (!c.vide && !c.serv) { c.serv = 2; n++; } if (act === 'toile') for (const c of L) { c.on = c.on ? 0 : 1; n++; }
    if (act === 'ballon') { const c = L.filter((q) => !q.vide).sort((a, b) => a.gx - b.gx)[0]; if (c) { c.vide = 1; n = 1; const [x, y] = pos(c); J.ev.push(['paf', x, y + 1.5]); } } if (act === 'sable') { const c = L.filter((q) => q.liens.size).sort((a, b) => a.gy - b.gy || a.gx - b.gx)[0]; if (c) { const b = c.c; delie(J, c); amas(J, [b]); for (const d of J.cel) if (d.q.roue && d.jt && d.jt.a === b) accroche(J, d); n = 1; } }
    if (n) { J.ev.push([act]); J.utilise++; } return n;
  }
  const reste = (J, act) => J.cel.filter((c) => c.vie && c.q.act === act && (act === 'ballon' || act === 'fusee' ? !c.vide && !c.serv : act === 'sable' ? c.liens.size : 1)).length;
  const pret = (J, act) => J.cel.some((c) => c.vie && c.q.act === act && (act === 'ressort' || act === 'soufflet' ? c.cd <= 0 : act === 'ballon' || act === 'fusee' ? !c.vide && !c.serv : act === 'sable' ? c.liens.size : 1));

  /* ---------- un pas de jeu ---------- */
  function pas(J) {
    const m = J.m; m.chocs.length = 0; F.pas(m); J.t += F.DT; const L = []; for (const h of m.chocs) { let max = 0; for (const [f, autre, ma, mb] of [[h.fa, h.b, h.ma, h.mb], [h.fb, h.a, h.mb, h.ma]]) { if (!f || !f.cel || !f.cel.vie) continue; const v = h.v * Math.min(1, Math.sqrt(2 * mb / (ma + mb))); const c = f.cel; max = Math.max(max, v); if (v > c.q.r && c.liens.size && !(autre && autre.cel)) L.push([c, v > c.q.r * 1.6 && c.k !== 'chat' && !c.q.roue]); } if (max > 5) J.ev.push(['choc', h.x, h.y, max]); }
    for (const c of J.cel) if (c.jt && c.jt.ec > (J.am.lames ? .95 : .62)) L.push([c, 0]); if (L.length) brise(J, L);
    const [x, y] = pos(J.chat), n = J.niv; if (x > J.maxX) J.maxX = x; if (n.plume && !J.plume && J.cel.some((c) => { if (!c.vie || !c.liens.size && c.k !== 'chat') return false; const [a, b] = pos(c); return Math.hypot(a - n.plume[0], b - n.plume[1]) < 1.05; })) { J.plume = 1; J.ev.push(['plume', ...n.plume]); }
    for (const k of J.cles) if (!k.pris && J.cel.some((c) => { if (!c.vie || !c.liens.size) return false; const [a, b] = pos(c); return Math.hypot(a - k.x, b - k.y) < (J.am.flair ? 5 : 1.2); })) { k.pris = 1; J.en = Math.min(J.enMax, J.en + J.enMax * (J.am.cle ? 1 : .5)); J.ev.push(['cle', k.x, k.y]); }
    if (n.but && !J.fin && Math.abs(x - n.but[0]) < 1.25 && y > n.but[1] - .4 && y < n.but[1] + 2.7) { J.dansBut = (J.dansBut || 0) + F.DT; if (J.dansBut > .25) { J.fin = 1; J.ev.push(['fin', x, y]); } } else J.dansBut = 0;
    if (!J.fin && (y < (n.fond == null ? -60 : n.fond) || x < n.sol[0][0] - 2)) { J.fin = 2; }
  }
  /* « Sur ses pattes » : l'engin repart à neuf, au sol praticable le plus proche en arrière */
  function repart(J, P) {
    const n = J.niv, S = J.m.sol, w = n.grille[0]; let x = Math.max(0, J.maxX - w / 2); for (; x > 0; x -= .5) { let a = 1e9, b = -1e9, loin = -1e9; for (let u = -1; u <= w + 1; u += .5) { const h = F.hauteur(S, x + u); a = Math.min(a, h); b = Math.max(b, h); } for (let u = -12; u <= 12; u += 1) loin = Math.max(loin, F.hauteur(S, x + u)); if (b - a < 2.2 && loin - b < 5.5 && !(n.eau || []).some((e) => x + w + 1 > e[0] && x - 1 < e[1])) break; }
    x = Math.max(0, x); let y = -1e9; for (let u = -.5; u <= w + .5; u += .25) y = Math.max(y, F.hauteur(S, x + u)); const K = neuf(Object.assign({}, n, { depart: [x, y + .05], blocs: (n.blocs || []).filter((b) => b[0] < x - 3 || b[0] > x + w + 3) }), P, J.am); K.niv = n; K.t = J.t; K.maxX = J.maxX; K.en = K.enMax * .6; K.repris = 1; J.cles.forEach((c, i) => { K.cles[i].pris = c.pris; }); K.humeur = 1; return K;
  }
  /* pièces reliées au chat */
  function isole(P) { const c = P.find((p) => p.k === 'chat'); if (!c) return P.slice(); const S = new Set([c]), F0 = [c]; while (F0.length) { const a = F0.pop(); for (const b of P) if (!S.has(b) && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1 && !(PIECES[a.k].roue && PIECES[b.k].roue) && !PIECES[a.k].roue) { S.add(b); F0.push(b); } } return P.filter((p) => !S.has(p)); }
  return { masse, balance, KG, PIECES, ORDRE, DIR, neuf, repart, pas, actionne, reste, pret, pos, corpsDe, sens, isole, H };
})();
if (typeof module !== 'undefined') module.exports = Engin;
