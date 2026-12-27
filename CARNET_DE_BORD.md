# Carnet de bord de Bricole

Version en ligne : **1.4.0**

## 27/12/2026 — 1.4.0 : poids et centre de gravité dans l'atelier

Demande de Maxime : voir le poids total et le centre de gravité en construisant ; Alucard pèse 4 à 5 kg.

- Échelle : une unité de masse = 10 kg. Alucard 4,5 kg + panier 4,5 kg = les 0,9 déjà utilisés par le moteur : aucun réglage physique ne change.
- `Engin.balance(plan, am)` : poids et centre de gravité, roues et améliorations comprises, pièces détachées exclues. Repère rond et fil à plomb, dans les niveaux aussi. Le poids de chaque pièce s'affiche quand on la choisit.
- La force de la branche Alucard n'est pas modifiée (en attente de sa réponse).

Vérifié : 11 tests (dont affichage = moteur), partie au doigt sur cinq écrans. Non vérifié : vrai appareil.

## 27/12/2026 — 1.3.0 : marche arrière à gauche, améliorations pesantes

Demandes de Maxime : la marche arrière à gauche (la marche avant reste à droite) ; une amélioration plus lourde doit peser sur la vitesse et le centre de gravité.

- Commandes : reculer en bas à gauche, même taille qu'avancer ; les boutons du balancier passent au-dessus.
- Poids : `Engin.masse(k, am)`. Long ressort +50 % sur le mouvement ; chêne +20 % sauf roues et panier ; nerf, cuir, lames et pales sur les roues ; pas de vis sur la vis ; double mèche sur les fusées. Bois sec allège. Rien pour Alucard, la toile fine, la clé d'or et le grand atelier. Le poids est écrit dans chaque case.
- Mesure (pilote automatique, 4 routes) : sans rien 200 m ; long ressort 186 ; chêne 178 ; bois sec 215 ; cuir 233 ; toile fine 193 ; Ronron 298. Les branches sont donc des compromis, voulus. Alucard, sans poids, est la plus forte : à surveiller.

Vérifié : 10 tests, partie au doigt sur cinq écrans, aucun bouton superposé. Non vérifié : vrai appareil.

## 27/12/2026 — 1.2.0 : améliorations de la grande route

Demande de Maxime : un développement avec des points. Ses choix : seulement pour la grande route (les niveaux restent sans amélioration), et on ne peut pas tout avoir.

- Points : 1 toutes les 3 plumes (12 au plus), 1 par ville atteinte (8). 20 points en tout, l'arbre en coûte 30. Reprise libre à tout moment.
- Cinq branches de trois paliers (1, 2, 3 points) : horlogerie, charpente, roues, air, Alucard.
- Réglage : mesuré par un pilote automatique sur 8 routes. La première version des effets rendait certains engins moins bons (cabrage, enlisement) : adoucie. En moyenne, avec ce pilote, un palier de l'horlogerie, de la charpente ou des roues va de -2 % à +12 % ; les branches air et Alucard n'ont pas été remesurées après réglage.

Vérifié : 9 tests, partie au doigt sur cinq écrans. Non vérifié : vrai appareil, équilibre ressenti.

## 27/12/2026 — 1.1.0 : Alucard

Le chat devient Alucard, le chat de Maxime : robe grise tigrée, oreilles dorées, queue annelée (d'après une photo, non conservée dans le dépôt) ; textes adaptés ; il dort en boule sur la page de victoire. Couleur des yeux supposée jaune, à confirmer.

## 27/12/2026 — 1.0.1

Retouches de dessin : contour et corde du ballon, bandeau « Tourne l'appareil » qui cachait le titre en vertical.

## 27/12/2026 — 1.0.0 : première version jouable

Demande de Maxime : il aime Bad Piggies et RoverCraft, mais il y a trop de publicités. Ses choix : niveaux courts et mode distance ; univers de l'atelier de Léonard de Vinci ; pièces débloquées par les niveaux, jamais à force de répéter ; conduite selon les pièces montées ; construction sur grille ; iPhone couché et iPad à égalité ; éditeur de niveaux plus tard.

Décidé sans lui, à confirmer :
- Le passager est un chat (Ficelle, devenu Alucard) ; le but est un coussin. Il ne se blesse jamais.
- Trois plumes par niveau : arriver, attraper la plume, réussir le défi.
- La grande route (de Vinci à Amboise) s'ouvre après le niveau 3 ; le budget de l'engin vient des plumes gagnées. Une route du jour en plus.

Fait : moteur physique maison, 16 pièces, 12 niveaux, route sans fin, dessins et sons par le code.

Vérifié : 36 objectifs prouvés par la machine ; 90 engins au hasard sans anomalie ; partie au doigt sur cinq écrans ; hors ligne.
Non vérifié : vrai appareil (fluidité), sons, plaisir et difficulté ressentis.

À suivre : retours de Maxime sur les sensations, puis davantage de niveaux ; éditeur de niveaux.
