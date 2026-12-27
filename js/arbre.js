/* Bricole : améliorations de la grande route. Points gagnés une seule fois : 1 pour 3 plumes, 1 par ville atteinte. */
var Arbre = (function () {
  'use strict';
  /* chaque palier : [nom, effet, clé lue par engin.js ou route.js, poids] ; coûts 1, 2, 3 ; dans l'ordre */
  const B = {
    horloge: { n: 'Horlogerie', i: 'horloge', p: [['Long ressort', 'Énergie : +35 %', 'ressort', 'Mouvement plus lourd de moitié'], ['Du nerf', 'Roues motrices plus rapides, plus de force', 'nerf', 'Roues motrices plus lourdes'], ['Clé d’or', 'Une clé remonte l’horlogerie à fond', 'cle']] },
    bois: { n: 'Charpente', i: 'caisse', p: [['Bois sec', 'Cadres un tiers plus légers', 'sec', 'Moins de poids'], ['Chevilles de chêne', 'Tout résiste mieux aux chocs : +30 %', 'chene', 'Poids : +20 %, sauf roues et panier'], ['Grand atelier', '5 pièces de monnaie de plus', 'atelier']] },
    roue: { n: 'Roues', i: 'motrice', p: [['Bandes de cuir', 'Bien meilleure accroche', 'cuir', 'Roues un peu plus lourdes'], ['Lames souples', 'Suspension douce, essieux qui tiennent', 'lames', 'Roues plus lourdes'], ['Pales', 'Roues motrices à 1 pièce, et elles nagent', 'pales', 'Roues motrices plus lourdes']] },
    air: { n: 'Air', i: 'ballon', p: [['Toile fine', 'Ballons : +25 % de force', 'toile'], ['Pas de vis', 'La vis use deux fois moins d’énergie', 'vis', 'Vis plus lourde'], ['Double mèche', 'Chaque fusée part deux fois', 'meche', 'Fusées bien plus lourdes']] },
    chat: { n: 'Alucard', i: 'chat', p: [['Flair', 'Attire les clés de loin', 'flair'], ['Sur ses pattes', 'Une fois par trajet, l’engin repart à neuf', 'pattes'], ['Ronron', 'L’horlogerie se remonte quand tu ne l’utilises pas', 'ronron']] }
  };
  const gagnes = (plumes, loin) => Math.floor(plumes / 3) + Route.VILLES.slice(1).filter((v) => loin >= v[0]).length;
  const depense = (a) => Object.keys(B).reduce((s, k) => { const n = a[k] || 0; return s + n * (n + 1) / 2; }, 0);
  const effets = (a) => { const r = {}; for (const k in B) for (let i = 0; i < (a[k] || 0); i++) r[B[k].p[i][2]] = 1; return r; };
  const TOTAL = Object.keys(B).length * 6, MAX = 12 + Route.VILLES.length - 1;
  return { B, gagnes, depense, effets, TOTAL, MAX };
})();
if (typeof module !== 'undefined') module.exports = Arbre;
