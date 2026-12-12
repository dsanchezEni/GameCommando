# Secret Command — Clone Navigateur

Un hommage au jeu **Secret Command** (Sega Master System, 1987 — aussi titré
*Rambo: First Blood Part II* selon les régions) : un **run & gun en vue de dessus**
avec défilement vertical, jouable à **1 ou 2 joueurs simultanés**, directement dans
le navigateur.

Projet réalisé en **HTML / CSS / JavaScript vanilla**, sans aucune dépendance ni
build : pas de framework, pas de bibliothèque, pas d'assets externes (les sprites
sont des pixel-arts définis en code, les sons sont générés en WebAudio).

## Lancer le jeu

Les modules ES nécessitent de servir le dossier en HTTP (ouvrir `index.html`
en `file://` ne fonctionnera pas) :

```bash
cd Vibe
npm start            # lance un serveur sur http://localhost:8000
# ou : npx http-server -p 8000
# ou : python -m http.server 8000
```

Puis ouvrir **http://localhost:8000** dans un navigateur moderne.

## Comment jouer

| Action | Joueur 1 | Joueur 2 |
|---|---|---|
| Déplacement (8 directions) | `Z` `Q` `S` `D` (ou `WASD`) | Flèches directionnelles |
| Tirer | `Espace` | `Entrée` |
| Grenade (stock limité) | `Maj gauche` | `Maj droite` |

| Touche | Action |
|---|---|
| `1` / `2` | Écran titre : démarrer en solo ou en coop |
| `P` | Pause / reprendre |
| `M` | Activer / couper le son |

### Règles

- Les **6 niveaux** défilent automatiquement vers le haut ; survivez aux vagues
  d'ennemis de chaque zone (jungle, désert, ville, base militaire, neige, forteresse).
- En fin de niveau, la caméra se bloque et un **boss (hélicoptère)** apparaît :
  détruisez-le pour passer au niveau suivant (ses points de vie augmentent à chaque niveau).
- Après le boss du niveau 6 : écran de **victoire** avec les scores.
- Chaque joueur a **3 vies** et une invulnérabilité temporaire après chaque coup.
- En mode 2 joueurs, chacun a sa propre couleur : **J1 vert kaki**, **J2 bleu**
  (sprite, balles et libellé dans le HUD).
- Les ennemis vaincus rapportent des points au tireur ; grenades et explosions
  infligent des dégâts de zone.
- **High-scores** : top 10 persisté en `localStorage`. En fin de partie (victoire
  ou game over), si votre score le mérite, saisissez votre nom façon arcade
  (3 lettres : HAUT/BAS = lettre, GAUCHE/DROITE = curseur, ESPACE/ENTRÉE = valider).
  Le top 3 s'affiche aussi sur l'écran titre.
- L'écran **GAME OVER** affiche le score final de chaque joueur, la table des
  meilleurs scores et permet de rejouer directement (`Entrée`).

## Architecture du code

Séparation en couches, modules ES (`js/`), un fichier = une responsabilité :

```
index.html               page hôte (canvas + aide clavier)
css/style.css            mise en page "borne d'arcade"
js/config.js             constantes globales (vitesses, dégâts, scores, couleurs)
js/main.js               amorçage uniquement
js/core/
  game.js                orchestrateur : états, boucle à pas fixe (60 Hz), collisions
  input.js               clavier, bindings J1/J2 + touches système (via e.code)
  camera.js              défilement vertical et verrouillage en fin de niveau
  audio.js               effets sonores générés en WebAudio
  scores.js              high-scores persistés (localStorage, top 10)
  utils.js               helpers purs (clamp, AABB, hash déterministe...)
js/render/
  renderer.js            dessin d'une frame : décor, entités, HUD, écrans d'état
  sprites.js             sprites pixel-art définis en code (grille de caractères)
js/entities/
  entity.js              classe de base (position, vélocité, collision AABB)
  player.js  bullet.js  grenade.js  explosion.js
  enemies/               enemy.js (base) + soldier, runner, turret, boss
js/levels/
  level.js             classe Level de base + thèmes procéduraux (6 palettes)
  level1.js ... level6.js   configuration de chaque niveau (spawns, boss, vitesse)
  index.js             assemble les 6 niveaux dans l'ordre de progression
```

Conventions : coordonnées en pixels logiques (résolution Master System 256x192,
rendu agrandi x3 en `image-rendering: pixelated`), boucle de jeu à **pas fixe**
(accumulateur + `requestAnimationFrame`), commentaires en français, code en anglais.

## Ennemis du prototype

| Ennemi | Comportement | Points |
|---|---|---|
| Soldat | Avance vers le bas, tire des balles aimed | 100 |
| Coureur | Fonce sur le joueur le plus proche, sans tirer | 50 |
| Tourelle | Fixe au sol, résistante, tir fréquent | 200 |
| Boss (hélicoptère) | Vol sinusoïdal, salves aimed + bombes lentes | 5000 |

## Vérification

- Syntaxe de chaque module validée avec `node --check`.
- Simulation headless (Node, canvas/clavier factices) : 18 assertions couvrant les
  transitions d'état (titre → partie → boss → victoire / game over), la pause, les
  grenades/explosions, les collisions de tir et le score — toutes passées.

## Pistes d'évolution

- Pickups : vies, grenades, bonus de score
- Nouveaux types d'ennemis et véhicules (jeep, tank) par niveau
- Écran des options (volume, difficulté)
- Véhicules ennemis (jeep, tank) et bunkers destructibles
- Table des high-scores (localStorage)
- Écran "GAME OVER" avec score final et possibilité de rejouer
