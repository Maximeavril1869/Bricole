# Architecture de Bricole

Application web statique, sans bibliothèque, sans compilation, sans image : tout est dessiné par le code.

| Chemin | Rôle |
|---|---|
| `index.html` | Page unique, `APP_VERSION` |
| `sw.js` | Hors ligne ; `VERSION` = `APP_VERSION` ; liste produite par `outils/liste.py` |
| `js/physique.js` | Moteur physique : corps rigides (carrés, disques), terrain en ligne brisée, contacts, frottement, essieux suspendus |
| `js/engin.js` | Pièces (`PIECES`), assemblage, forces, commandes, casse, victoire |
| `js/niveaux.js` | Les douze niveaux et leurs défis |
| `js/route.js` | La grande route : terrain tiré d'une graine, villes, budget |
| `js/arbre.js` | Améliorations de la grande route : branches, points gagnés, dépense, effets actifs |
| `js/dessin.js` | Tout le dessin (pièces en vignettes, chat, fonds, terrain, effets) |
| `js/son.js` | Luth et bruitages synthétisés |
| `js/app.js` | Établi, doigts, essai, caméra, résultats, sauvegarde |
| `tests/preuves.json` | Une solution par objectif, **produite** par `outils/cherche.js` : contient les solutions |
| `tests/bricole.test.js` | `node --test tests/bricole.test.js` |
| `tests/e2e.py` | Partie au doigt sur cinq écrans |
| `outils/cherche.js` | Cherche des solutions : `node outils/cherche.js <niveau> <secondes>` |
| `outils/icone.py` | Icônes |

## Règles à connaître

- y vers le haut, une case = 1, 120 pas par seconde. Le calcul est déterministe : mêmes gestes, même résultat.
- Les cases reliées forment **un seul corps rigide** (`amas`). Un choc plus rapide que la résistance `r` d'une pièce coupe ses liens ; beaucoup plus rapide, il la détruit. Les roues sont des corps à part sur un essieu souple.
- **Toute retouche de `physique.js`, `engin.js` ou d'un niveau peut rendre un objectif impossible** : relancer les tests, et `cherche.js` pour le niveau en cause.

## Améliorations

`Arbre.effets(profil.arbre)` donne un objet `am` (`{ ressort: 1, … }`) passé à `Engin.neuf`, `Route.prix`, `Route.budget`. Il est **vide hors de la grande route** : les preuves des niveaux ne changent pas. Une clé est lue là où elle agit (`J.am.<clé>`). `Engin.balance` donne le poids total (en kg, `KG` = 10 par unité) et le centre de gravité affichés dans l'atelier. `Engin.masse` donne le poids d'une pièce, améliorations comprises ; l'inertie et le centre de gravité en découlent dans `amas`. `Engin.repart` remet l'engin sur un sol sûr (« Sur ses pattes »).

## Sauvegarde

`bricole:v1:profil` (plumes, record, route du jour, notes déjà lues, `loin` = plus loin atteint, `arbre` = paliers), `bricole:v1:plan:<niveau ou route>` (engins), `bricole:v1:son`.

## Ajouter

- Une pièce : `PIECES` (et `forces` ou `actionne`) dans `engin.js`, son dessin dans `PIECE` de `dessin.js`, son signe dans `tests/solutions.js`.
- Un niveau : une entrée dans `niveaux.js`, des engins candidats dans `outils/cherche.js`, puis chercher ses preuves.
- L'éditeur de niveaux (prévu plus tard) n'a qu'à produire ce même objet niveau.
