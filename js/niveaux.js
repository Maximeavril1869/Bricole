/* Bricole : les niveaux. sol : ligne brisée [x,y] ; blocs [x,y,l,h,densité (0 fixe),angle] ; eau [x0,x1,y] ; sac : pièces fournies. */
var Niveaux = (function () {
  'use strict';
  const L = [
    { id: 'pente', n: 'La pente', t: 'Première commande du duc : transporter Alucard, mon chat. À l’envers, dans mon miroir, son nom fait trembler les gens. À l’endroit, il veut des câlins.', aide: 'Le panier, un cadre de chaque côté, une roue sous chaque cadre. La pente fait le reste.',
      grille: [5, 4], depart: [0, 6.75], sol: [[-9, 8], [0, 6.7], [6, 5.6], [20, 2], [30, 0], [60, 0]], but: [38, 0], plume: [22, 4.9], sac: { caisse: 5, roue: 2 }, defi: { k: 'pieces', v: 5 } },
    { id: 'trou', n: 'Le trou', t: 'Le pont est « provisoirement absent » depuis onze ans. Prendre de l’élan.', aide: 'Un engin bas et long garde sa vitesse. Le cadre ferré supporte mieux l’atterrissage.',
      grille: [6, 4], depart: [0, 12.6], sol: [[-9, 14], [0, 12.5], [5, 11.3], [19, 4.6], [23, 4.2], [26, 5.2], [26.05, -4], [31, -4], [31.05, 3.2], [70, 3.2]], but: [48, 3.2], plume: [28.8, 8], sac: { caisse: 4, fer: 2, roue: 3 }, defi: { k: 'casse' } },
    { id: 'horloge', n: 'Le mouvement', t: 'Cette fois, ça monte. J’ai démonté l’horloge de l’église. Personne ne sait plus quand se mettre à table.', aide: 'Le mouvement d’horlogerie entraîne toutes les roues motrices de l’engin. Garde la pédale enfoncée.',
      grille: [6, 4], depart: [0, .05], sol: [[-9, 0], [8, 0], [18, 3], [22, 3], [23, 3.4], [24, 3], [27, 3], [28, 3.5], [29, 3], [40, 8], [44, 8], [50, 7], [70, 7]], but: [58, 7], plume: [42, 10.6], sac: { caisse: 5, roue: 1, motrice: 2, horloge: 1 }, defi: { k: 'temps', v: 11 } },
    { id: 'detente', n: 'La détente', t: 'Un mur. Puis un autre mur. L’architecte était payé au mur.', aide: 'La détente pousse contre ce qu’elle touche : orientée vers le bas, l’engin saute. Déclenche juste avant le mur.',
      grille: [6, 4], depart: [0, .05], sol: [[-9, 0], [15, 0], [15.05, 1.3], [28, 1.3], [28.05, 2.7], [44, 2.7], [44.05, 0], [70, 0]], but: [56, 0], plume: [36, 6], sac: { caisse: 5, motrice: 2, roue: 1, horloge: 1, ressort: 2 }, defi: { k: 'gestes', v: 2 } },
    { id: 'marais', n: 'Le marais', t: 'Le marais ne figure sur aucune carte. Le cartographe non plus, depuis.', aide: 'Les tonneaux flottent. Sur l’eau, un soufflet tourné vers l’avant pousse l’engin.',
      grille: [7, 4], depart: [0, 6.75], sol: [[-9, 8], [0, 6.7], [5, 5.8], [16, 1.6], [19, -1], [22, -4], [38, -4], [45, -.7], [53, .4], [75, .4]], eau: [[17.4, 50.1, 0]], but: [60, .4], plume: [34, 2.3], sac: { caisse: 4, roue: 3, tonneau: 3, soufflet: 2 }, defi: { k: 'pieces', v: 9 } },
    { id: 'gouffre', n: 'Le gouffre', t: 'On m’assure qu’il a un fond. On me l’assure de loin.', aide: 'Les ballons soulèvent l’engin, les soufflets le poussent. Lâche les ballons un par un pour redescendre.',
      grille: [6, 5], depart: [0, .05], sol: [[-9, 0], [8, 0], [8.05, -30], [30, -30], [30.05, 1], [70, 1]], fond: -22, but: [40, 1], plume: [19, 8.5], sac: { caisse: 3, ballon: 3, soufflet: 2, sable: 1 }, defi: { k: 'pieces', v: 5 } },
    { id: 'vis', n: 'La vis aérienne', t: 'Mes voisins disent que l’homme ne volera jamais. J’ai donc pris Alucard.', aide: 'La vis tire dans le sens de sa flèche. Penche-la vers l’avant avec le balancier, ou aide-toi des soufflets.',
      grille: [6, 5], depart: [0, .05], sol: [[-9, 0], [16, 0], [18, 1], [18.05, 12], [60, 12]], but: [34, 12], plume: [12, 9], sac: { caisse: 5, vis: 2, horloge: 1, balancier: 1, soufflet: 1, roue: 2 }, defi: { k: 'temps', v: 12 } },
    { id: 'planeur', n: 'Le planeur', t: 'Vol d’essai depuis la colline. Le chat a demandé par écrit à qui adresser les réclamations.', aide: 'Les ailes portent quand l’engin va vite. Du poids à l’avant l’empêche de se cabrer.',
      grille: [7, 5], depart: [0, 30.1], sol: [[-9, 32], [0, 30], [7, 28.4], [22, 21], [28, 20.4], [28.05, -10], [72, -10], [72.05, 2], [130, 2]], fond: -8, but: [90, 2], plume: [54, 16], sac: { caisse: 5, aile: 3, roue: 2, fusee: 1, sable: 1 }, defi: { k: 'sansfusee' } },
    { id: 'rempart', n: 'Le rempart', t: 'Le duc a muré la route pour voir. Il regarde de son balcon, avec des gâteaux.', aide: 'Les caisses cèdent si on arrive vite et lourd. Une fusée aide, du fer protège.',
      grille: [7, 4], depart: [0, .05], sol: [[-9, 0], [40, 0], [48, 2], [75, 2]], blocs: [[24, .6, 1.2, 1.2, .5, 0], [24, 1.8, 1.2, 1.2, .5, 0], [24, 3, 1.2, 1.2, .5, 0], [25.25, .6, 1.2, 1.2, .5, 0], [25.25, 1.8, 1.2, 1.2, .5, 0], [25.25, 3, 1.2, 1.2, .5, 0], [31, .6, 1.2, 1.2, .5, 0], [31, 1.8, 1.2, 1.2, .5, 0], [31, 3, 1.2, 1.2, .5, 0]], but: [60, 2], plume: [44, 4.6], sac: { caisse: 4, fer: 4, motrice: 3, roue: 1, horloge: 1, fusee: 2 }, defi: { k: 'casse' } },
    { id: 'grotte', n: 'La grotte', t: 'Il y fait noir, humide, et quelqu’un y a déjà gravé « première ! ».', aide: 'Lâcher du sable fait monter, lâcher un ballon fait descendre. Le plafond aide à avancer droit.',
      grille: [6, 5], depart: [0, .05], sol: [[-9, 0], [10, 0], [10.05, 5], [15, 5], [15.05, -20], [30, -20], [30.05, 2], [60, 2]], blocs: [[20, 13, 34, 2, 0, 0], [31, 9.6, 2, 6, 0, 0]], fond: -15, but: [42, 2], plume: [12.5, 10.6], sac: { caisse: 3, ballon: 3, sable: 2, soufflet: 2 }, defi: { k: 'pieces', v: 7 } },
    { id: 'tour', n: 'La tour penchée', t: 'Elle penche parce qu’elle attend. Nous partons du sommet, pour gagner du temps.', aide: 'Ouvre le parachute assez tôt, mais pas trop : il freine aussi l’élan.',
      grille: [6, 5], depart: [0, 40.05], sol: [[-9, 40], [12, 40], [14, 39.4], [14.05, 0], [60, 0], [60.05, 8], [66, 8], [66.05, 0], [100, 0]], blocs: [[33, 9.5, 8, 1, 0, 0]], but: [33, 10], plume: [25, 24], sac: { caisse: 4, motrice: 2, horloge: 1, toile: 2, aile: 1, sable: 1 }, defi: { k: 'casse' } },
    { id: 'dome', n: 'Le dôme', t: 'Le coussin est en haut du dôme de Florence. J’ignore qui l’y a mis. Le chat, je pense, avait tout prévu.', aide: 'Il y a plus d’une façon de monter. La plus belle est rarement la plus sûre.',
      grille: [7, 6], depart: [0, .05], sol: [[-9, 0], [12, 0], [12.05, 1.2], [20, 1.2], [26, 5], [32, 5], [32.05, 12], [36, 12], [38, 16], [41, 19], [45, 21], [49, 21.6], [53, 21], [57, 19], [60, 16], [62, 12], [66, 12], [66.05, 0], [90, 0]], but: [49, 21.6], plume: [34, 19], sac: { caisse: 6, fer: 2, motrice: 2, horloge: 2, vis: 1, ballon: 2, ressort: 2, balancier: 1, fusee: 1, soufflet: 2 }, defi: { k: 'pieces', v: 8 } }
  ];
  const DEFIS = { pieces: (d) => d.v + ' pièces au plus', casse: () => 'Ne rien casser', temps: (d) => 'En moins de ' + d.v + ' secondes', gestes: (d) => d.v + ' déclenchements au plus', sansfusee: () => 'Sans fusée' };
  const defiDit = (n) => DEFIS[n.defi.k](n.defi);
  const defiOk = (n, J) => { const d = n.defi; return d.k === 'pieces' ? J.cel.length <= d.v : d.k === 'casse' ? J.casse === 0 : d.k === 'temps' ? J.t < d.v : d.k === 'gestes' ? J.utilise <= d.v : !J.cel.some((c) => c.k === 'fusee'); };
  /* pièces connues en mode route : celles des niveaux atteints */
  const connues = (faits) => { const S = new Set(['chat']); L.forEach((n, i) => { if (i === 0 || faits.includes(L[i - 1].id)) for (const k in n.sac) S.add(k); }); return S; };
  return { L, defiDit, defiOk, connues };
})();
if (typeof module !== 'undefined') module.exports = Niveaux;
