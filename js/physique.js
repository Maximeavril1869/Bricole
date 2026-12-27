/* Bricole : petit moteur physique. y vers le haut, une case = 1. Corps rigides faits de carrés et de disques,
   terrain en ligne brisée, impulsions séquentielles. Entièrement déterministe. */
var Physique = (function () {
  'use strict';
  const G = -12, DT = 1 / 120, ITER = 10, JEU = .012, BETA = .22;
  function monde(sol) { return { corps: [], sol, joints: [], contacts: [], mem: new Map(), t: 0, chocs: [], n: 1 }; }
  /* formes : {b:1,x,y,w,h (demi-tailles),coins} ou {r,x,y} dans le repère du corps */
  function corps(m, o) {
    const c = Object.assign({ x: 0, y: 0, a: 0, vx: 0, vy: 0, w: 0, f: [], im: 0, ii: 0, mu: .5, groupe: 0, id: m.n++ }, o); if (c.m) { c.im = 1 / c.m; c.ii = 1 / c.I; }
    c.R = 0; for (const f of c.f) c.R = Math.max(c.R, Math.hypot(f.x, f.y) + (f.r || Math.hypot(f.w, f.h))); m.corps.push(c); return c;
  }
  const inertieBoite = (m, w, h) => m * (w * w + h * h) / 3;
  const versMonde = (c, x, y) => { const k = Math.cos(c.a), s = Math.sin(c.a); return [c.x + x * k - y * s, c.y + x * s + y * k]; };
  const vitesse = (c, px, py) => [c.vx - c.w * (py - c.y), c.vy + c.w * (px - c.x)];
  function pousse(c, fx, fy, px, py) { c.vx += fx * c.im; c.vy += fy * c.im; c.w += ((px - c.x) * fy - (py - c.y) * fx) * c.ii; }

  /* ---------- terrain ---------- */
  function indexSol(P) { const S = []; for (let i = 0; i + 1 < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], l = Math.hypot(x1 - x0, y1 - y0); if (l < 1e-6) continue; S.push({ x0, y0, x1, y1, l, tx: (x1 - x0) / l, ty: (y1 - y0) / l, nx: -(y1 - y0) / l, ny: (x1 - x0) / l }); } return { P, S }; }
  function pres(sol, x) { const S = sol.S; let a = 0, b = S.length - 1; while (a < b) { const m = (a + b) >> 1; if (S[m].x1 < x) a = m + 1; else b = m; } return a; }
  function hauteur(sol, x) { const S = sol.S; if (x <= S[0].x0) return S[0].y0; if (x >= S[S.length - 1].x1) return S[S.length - 1].y1; const s = S[pres(sol, x)], d = s.x1 - s.x0; return d < 1e-9 ? Math.max(s.y0, s.y1) : s.y0 + (s.y1 - s.y0) * (x - s.x0) / d; }
  function procheSol(sol, x, y, R) { const S = sol.S; let i = Math.max(0, pres(sol, x - R) - 1), m = null, md = 1e9; for (; i < S.length && S[i].x0 <= x + R; i++) { const s = S[i], u = Math.max(0, Math.min(s.l, (x - s.x0) * s.tx + (y - s.y0) * s.ty)), px = s.x0 + s.tx * u, py = s.y0 + s.ty * u, d = Math.hypot(x - px, y - py); if (d < md) { md = d; m = { s, px, py, d, u }; } } return m; }

  /* ---------- contacts : normale de b vers a ---------- */
  let C = null;
  function ajoute(m, a, b, px, py, nx, ny, prof, cle, fa, fb) { C.push({ a, b, px, py, nx, ny, prof, cle, fa, fb, jn: 0, jt: 0 }); }
  function disqueSol(m, c, f, i) {
    const [x, y] = versMonde(c, f.x, f.y), sol = m.sol, S = sol.S, dedans = y < hauteur(sol, x); if (dedans) { const p = procheSol(sol, x, y, 2.5); if (p) ajoute(m, c, null, p.px, p.py, p.s.nx, p.s.ny, f.r + p.d, c.id * 512 + i, f); return; }
    const V = []; for (let k = Math.max(0, pres(sol, x - f.r) - 1); k < S.length && S[k].x0 <= x + f.r; k++) { const s = S[k], u = Math.max(0, Math.min(s.l, (x - s.x0) * s.tx + (y - s.y0) * s.ty)), px = s.x0 + s.tx * u, py = s.y0 + s.ty * u, d = Math.hypot(x - px, y - py); if (d >= f.r || d < 1e-7) continue; const nx = (x - px) / d, ny = (y - py) / d; if (V.some((v) => v[0] * nx + v[1] * ny > .985)) continue; V.push([nx, ny]); ajoute(m, c, null, px, py, nx, ny, f.r - d, c.id * 512 + i + (k + 1) * 1e6, f); }
  }
  function boiteSol(m, c, f, i) {
    const sol = m.sol, [X, Y] = versMonde(c, f.x, f.y), rr = Math.hypot(f.w, f.h); if (Y - rr > hautMax(sol, X - rr, X + rr)) return;
    for (let k = 0; k < 4; k++) { if (f.coins && !f.coins[k]) continue; const sx = k & 1 ? 1 : -1, sy = k & 2 ? 1 : -1, [x, y] = versMonde(c, f.x + sx * f.w, f.y + sy * f.h); if (y < hauteur(sol, x)) { const p = procheSol(sol, x, y, 2); if (p) ajoute(m, c, null, x, y, p.s.nx, p.s.ny, p.d, c.id * 512 + i * 4 + k + 2e8, f); } }
    /* sommets du terrain qui entrent dans la boîte */
    const k = Math.cos(c.a), s = Math.sin(c.a), P = sol.P; let j = Math.max(0, pres(sol, X - rr) - 1); for (; j < P.length && P[j][0] <= X + rr; j++) { const dx = P[j][0] - X, dy = P[j][1] - Y, u = dx * k + dy * s, v = -dx * s + dy * k; if (Math.abs(u) >= f.w || Math.abs(v) >= f.h) continue; const du = f.w - Math.abs(u), dv = f.h - Math.abs(v); let nu = 0, nv = 0, d; if (du < dv) { nu = -Math.sign(u); d = du; } else { nv = -Math.sign(v); d = dv; } const nx = nu * k - nv * s, ny = nu * s + nv * k; if (ny < -.3) continue; ajoute(m, c, null, P[j][0], P[j][1], nx, ny, d, c.id * 512 + i + (j + 1) * 1e6 + 5e5, f); }
  }
  function hautMax(sol, a, b) { let h = Math.max(hauteur(sol, a), hauteur(sol, b)); const P = sol.P; for (let j = Math.max(0, pres(sol, a)); j < P.length && P[j][0] <= b; j++) if (P[j][0] >= a && P[j][1] > h) h = P[j][1]; return h; }
  function disqueDisque(m, a, fa, i, b, fb, j) { const [x, y] = versMonde(a, fa.x, fa.y), [u, v] = versMonde(b, fb.x, fb.y), dx = x - u, dy = y - v, d = Math.hypot(dx, dy); if (d >= fa.r + fb.r || d < 1e-6) return; ajoute(m, a, b, u + dx / d * fb.r, v + dy / d * fb.r, dx / d, dy / d, fa.r + fb.r - d, cle2(a, i, b, j, 0), fa, fb); }
  const cle2 = (a, i, b, j, k) => -(((a.id * 128 + i) * 4096 + b.id) * 512 + j * 4 + k);
  function disqueBoite(m, a, fa, i, b, fb, j) {
    const [x, y] = versMonde(a, fa.x, fa.y), [X, Y] = versMonde(b, fb.x, fb.y), k = Math.cos(b.a), s = Math.sin(b.a), dx = x - X, dy = y - Y, u = dx * k + dy * s, v = -dx * s + dy * k, cu = Math.max(-fb.w, Math.min(fb.w, u)), cv = Math.max(-fb.h, Math.min(fb.h, v)); let nu = u - cu, nv = v - cv, d = Math.hypot(nu, nv), p;
    if (d > fa.r) return; if (d < 1e-7) { const du = fb.w - Math.abs(u), dv = fb.h - Math.abs(v); if (du < dv) { nu = Math.sign(u) || 1; nv = 0; p = fa.r + du; } else { nu = 0; nv = Math.sign(v) || 1; p = fa.r + dv; } } else { nu /= d; nv /= d; p = fa.r - d; } ajoute(m, a, b, X + cu * k - cv * s, Y + cu * s + cv * k, nu * k - nv * s, nu * s + nv * k, p, cle2(a, i, b, j, 0), fa, fb);
  }
  function boiteBoite(m, a, fa, i, b, fb, j) {
    const [ax, ay] = versMonde(a, fa.x, fa.y), [bx, by] = versMonde(b, fb.x, fb.y), dx = ax - bx, dy = ay - by, ka = Math.cos(a.a), sa = Math.sin(a.a), kb = Math.cos(b.a), sb = Math.sin(b.a), co = Math.abs(ka * kb + sa * sb), si = Math.abs(ka * sb - sa * kb);
    /* séparation sur les quatre axes */ const L = [[ka, sa, fa.w, fb.w * co + fb.h * si, 0], [-sa, ka, fa.h, fb.w * si + fb.h * co, 0], [kb, sb, fb.w, fa.w * co + fa.h * si, 1], [-sb, kb, fb.h, fa.w * si + fa.h * co, 1]]; let m1 = null, mp = 1e9; for (const q of L) { const d = dx * q[0] + dy * q[1], p = q[2] + q[3] - Math.abs(d); if (p <= 0) return; if (p < mp * .96 - .002) { mp = p; const s = d < 0 ? -1 : 1; m1 = [q[0] * s, q[1] * s, q[4]]; } }
    const [nx, ny, qui] = m1; /* n : de b vers a */
    const ref = qui ? { x: bx, y: by, k: kb, s: sb, w: fb.w, h: fb.h, nx, ny } : { x: ax, y: ay, k: ka, s: sa, w: fa.w, h: fa.h, nx: -nx, ny: -ny }, inc = qui ? { x: ax, y: ay, k: ka, s: sa, w: fa.w, h: fa.h } : { x: bx, y: by, k: kb, s: sb, w: fb.w, h: fb.h };
    /* face incidente : la plus opposée à la normale de référence */ const u = ref.nx * inc.k + ref.ny * inc.s, v = -ref.nx * inc.s + ref.ny * inc.k; let P; if (Math.abs(u) > Math.abs(v)) { const e = -Math.sign(u); P = [[e * inc.w, inc.h], [e * inc.w, -inc.h]]; } else { const e = -Math.sign(v); P = [[inc.w, e * inc.h], [-inc.w, e * inc.h]]; }
    P = P.map(([p, q]) => [inc.x + p * inc.k - q * inc.s, inc.y + p * inc.s + q * inc.k]); const ru = ref.nx * ref.k + ref.ny * ref.s, surU = Math.abs(ru) > .5, tx = surU ? -ref.s : ref.k, ty = surU ? ref.k : ref.s, ext = surU ? ref.h : ref.w, front = surU ? ref.w : ref.h;
    for (const sg of [1, -1]) { const d0 = sg * ((P[0][0] - ref.x) * tx + (P[0][1] - ref.y) * ty) - ext, d1 = sg * ((P[1][0] - ref.x) * tx + (P[1][1] - ref.y) * ty) - ext; if (d0 > 0 && d1 > 0) return; if (d0 > 0 || d1 > 0) { const t = d0 / (d0 - d1), q = [P[0][0] + (P[1][0] - P[0][0]) * t, P[0][1] + (P[1][1] - P[0][1]) * t]; if (d0 > 0) P[0] = q; else P[1] = q; } }
    P.forEach((p, k) => { const e = front - ((p[0] - ref.x) * ref.nx + (p[1] - ref.y) * ref.ny); if (e > 0) ajoute(m, a, b, p[0], p[1], nx, ny, e, cle2(a, i, b, j, k), fa, fb); });
  }
  function collisions(m) {
    C = []; const L = m.corps; for (let p = 0; p < L.length; p++) { const a = L[p]; if (a.im) a.f.forEach((f, i) => { if (f.nul) return; f.r ? disqueSol(m, a, f, i) : boiteSol(m, a, f, i); }); for (let q = p + 1; q < L.length; q++) { const b = L[q]; if (!a.im && !b.im || a.groupe && a.groupe === b.groupe || Math.hypot(a.x - b.x, a.y - b.y) > a.R + b.R) continue; if (m.lies && m.lies(a, b)) continue;
      for (let i = 0; i < a.f.length; i++) { const f = a.f[i]; if (f.nul) continue; const ra = f.r || Math.hypot(f.w, f.h), [ax, ay] = versMonde(a, f.x, f.y); if (Math.hypot(ax - b.x, ay - b.y) > ra + b.R) continue; for (let j = 0; j < b.f.length; j++) { const h = b.f[j]; if (h.nul) continue; const [bx, by] = versMonde(b, h.x, h.y); if (Math.hypot(ax - bx, ay - by) > ra + (h.r || Math.hypot(h.w, h.h))) continue; if (f.r && h.r) disqueDisque(m, a, f, i, b, h, j); else if (f.r) disqueBoite(m, a, f, i, b, h, j); else if (h.r) { const n = C.length; disqueBoite(m, b, h, j, a, f, i); if (C.length > n) { const c = C[n]; c.a = a; c.b = b; c.nx = -c.nx; c.ny = -c.ny; c.fa = f; c.fb = h; } } else boiteBoite(m, a, f, i, b, h, j); } } } }
    m.contacts = C;
  }

  /* ---------- pas ---------- */
  function pas(m) {
    const dt = DT; m.t += dt; for (const c of m.corps) if (c.im) { c.vy += G * dt; }
    if (m.forces) m.forces(dt); collisions(m); const N = m.contacts, mem = m.mem;
    for (const c of N) { const a = c.a, b = c.b; c.ax = c.px - a.x; c.ay = c.py - a.y; c.bx = b ? c.px - b.x : 0; c.by = b ? c.py - b.y : 0; const tx = -c.ny, ty = c.nx; const k = (nx, ny) => { const ra = c.ax * ny - c.ay * nx, rb = c.bx * ny - c.by * nx; return a.im + a.ii * ra * ra + (b ? b.im + b.ii * rb * rb : 0); }; c.mn = 1 / k(c.nx, c.ny); c.mt = 1 / k(tx, ty); const v = relative(c), vn = v[0] * c.nx + v[1] * c.ny; c.biais = -BETA / dt * Math.max(0, c.prof - JEU); const rs = Math.max(c.fa.rb || 0, c.fb ? c.fb.rb || 0 : 0); if (vn < -1.5) c.biais += rs * vn; if (c.biais < -4 + (vn < -1.5 ? rs * vn : 0)) c.biais = -4 + (vn < -1.5 ? rs * vn : 0); c.mu = Math.sqrt((c.fa.mu == null ? a.mu : c.fa.mu) * (b ? (c.fb.mu == null ? b.mu : c.fb.mu) : (m.muSol || .9))); if (vn < -3) m.chocs.push({ a, b, fa: c.fa, fb: c.fb, v: -vn, x: c.px, y: c.py, nx: c.nx, ny: c.ny, mb: b && b.im ? 1 / b.im : 1e9, ma: a.im ? 1 / a.im : 1e9 });
      const o = mem.get(c.cle); if (o) { c.jn = o[0]; c.jt = o[1]; applique(c, c.jn * c.nx + c.jt * tx, c.jn * c.ny + c.jt * ty); } }
    for (const j of m.joints) j.prepare(dt);
    for (let i = 0; i < ITER; i++) { for (const j of m.joints) j.resout(dt); for (const c of N) { const tx = -c.ny, ty = c.nx; let v = relative(c), d = -c.mt * (v[0] * tx + v[1] * ty); const mx = c.mu * c.jn, o = c.jt; c.jt = Math.max(-mx, Math.min(mx, o + d)); d = c.jt - o; applique(c, d * tx, d * ty); v = relative(c); d = -c.mn * (v[0] * c.nx + v[1] * c.ny + c.biais); const p = c.jn; c.jn = Math.max(0, p + d); d = c.jn - p; applique(c, d * c.nx, d * c.ny); } }
    mem.clear(); for (const c of N) mem.set(c.cle, [c.jn, c.jt]);
    for (const c of m.corps) if (c.im) { const v = Math.hypot(c.vx, c.vy); if (v > 40) { c.vx *= 40 / v; c.vy *= 40 / v; } if (Math.abs(c.w) > 40) c.w = 40 * Math.sign(c.w); c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.w * dt; }
  }
  function relative(c) { const a = c.a, b = c.b; let x = a.vx - a.w * c.ay, y = a.vy + a.w * c.ax; if (b) { x -= b.vx - b.w * c.by; y -= b.vy + b.w * c.bx; } return [x, y]; }
  function applique(c, ix, iy) { const a = c.a, b = c.b; a.vx += ix * a.im; a.vy += iy * a.im; a.w += (c.ax * iy - c.ay * ix) * a.ii; if (b) { b.vx -= ix * b.im; b.vy -= iy * b.im; b.w -= (c.bx * iy - c.by * ix) * b.ii; } }
  /* articulation souple (essieu suspendu) avec moteur */
  function essieu(a, ax, ay, b, o) {
    const j = Object.assign({ a, b, ax, ay, hz: 7, z: .75, jx: 0, jy: 0, jm: 0, cible: null, couple: 0 }, o);
    j.prepare = (dt) => { const k = Math.cos(a.a), s = Math.sin(a.a); j.rx = ax * k - ay * s; j.ry = ax * s + ay * k; const ex = b.x - a.x - j.rx, ey = b.y - a.y - j.ry; j.ec = Math.hypot(ex, ey); const M = 1 / (a.im + b.im), om = 6.2832 * j.hz, K = M * om * om, c = 2 * M * j.z * om; j.gam = 1 / (dt * (c + dt * K)); j.bx = ex * dt * K * j.gam; j.by = ey * dt * K * j.gam; const A = a.im + b.im + a.ii * j.ry * j.ry + j.gam, B = -a.ii * j.rx * j.ry, D = a.im + b.im + a.ii * j.rx * j.rx + j.gam, det = A * D - B * B; j.A = D / det; j.B = -B / det; j.D = A / det; ap(j.jx, j.jy); j.mm = 1 / (a.ii + b.ii); a.w -= j.jm * a.ii; b.w += j.jm * b.ii; };
    const ap = (x, y) => { a.vx -= x * a.im; a.vy -= y * a.im; a.w -= (j.rx * y - j.ry * x) * a.ii; b.vx += x * b.im; b.vy += y * b.im; };
    j.resout = (dt) => { if (j.cible != null) { let d = -j.mm * (b.w - a.w - j.cible); const o = j.jm, mx = j.couple * dt; j.jm = Math.max(-mx, Math.min(mx, o + d)); d = j.jm - o; a.w -= d * a.ii; b.w += d * b.ii; } else if (j.jm) j.jm = 0; const vx = b.vx - a.vx + a.w * j.ry, vy = b.vy - a.vy - a.w * j.rx, rx = -(vx + j.bx + j.gam * j.jx), ry = -(vy + j.by + j.gam * j.jy), x = j.A * rx + j.B * ry, y = j.B * rx + j.D * ry; j.jx += x; j.jy += y; ap(x, y); };
    return j;
  }
  /* rayon contre le sol et les corps donnés */
  function rayon(m, x, y, dx, dy, L, saufGroupe) {
    const n = Math.ceil(L / .06); for (let i = 1; i <= n; i++) { const d = i * L / n, X = x + dx * d, Y = y + dy * d; if (Y < hauteur(m.sol, X)) return { d, b: null, x: X, y: Y }; for (const c of m.corps) { if (saufGroupe && c.groupe === saufGroupe || Math.hypot(c.x - X, c.y - Y) > c.R) continue; for (const f of c.f) { if (f.nul) continue; const [u, v] = versMonde(c, f.x, f.y); if (f.r ? Math.hypot(X - u, Y - v) < f.r : (() => { const k = Math.cos(c.a), s = Math.sin(c.a), p = X - u, q = Y - v; return Math.abs(p * k + q * s) < f.w && Math.abs(-p * s + q * k) < f.h; })()) return { d, b: c, x: X, y: Y }; } } } return null;
  }
  return { G, DT, monde, corps, pas, essieu, indexSol, hauteur, hautMax, versMonde, vitesse, pousse, inertieBoite, rayon };
})();
if (typeof module !== 'undefined') module.exports = Physique;
