# Secret Command — Clone Navigateur

Un hommage au jeu **Secret Command** (Sega Master System, 1987 — aussi titré
*Rambo: First Blood Part II* selon les régions) : un **run & gun en vue de dessus**
avec défilement vertical, jouable à **1 ou 2 joueurs simultanés**, directement dans
le navigateur.

Projet réalisé en **HTML / CSS / JavaScript vanilla**, sans aucune dépendance ni
build : pas de framework, pas de bibliothèque, pas d'assets externes (les sprites
sont des pixel-arts définis en code, les sons sont générés en WebAudio). Tout le
code est commenté (en-têtes de module, JSDoc, commentaires inline en français).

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

## Fonctionnalités

- **6 niveaux** avec thèmes procéduraux distincts et **défilement piloté par le joueur**
  (style Commando) : le joueur démarre en bas de l'écran ; quand il monte vers le haut
  de l'écran, la vue progresse vers le haut du niveau (le décor défile vers le bas,
  les ennemis arrivent par le haut) ; sinon l'écran reste fixe
- **6 types d'ennemis** (soldat, coureur, tourelle, bunker destructible, jeep, tank) + un **boss hélicoptère** en fin de chaque niveau
- **Mode 2 joueurs simultané**, chacun avec sa propre couleur (J1 vert kaki, J2 bleu)
- Grenades à dégâts de zone, explosions, tirs aimed ennemis
- **Pickups** lâchés par les ennemis vaincus (18 % de chance) : `$` = +500 points,
  `G` = +3 grenades, `V` = +1 vie (rare) — ils apparaissent **dans la zone visible de
  l'écran** (position ramenée dans le viewport) puis sont **attirés vers le joueur** le
  plus proche (effet aimant) : toujours atteignables, même lâchés en haut de l'écran
- **High-scores** : top 10 persisté en `localStorage`. La saisie de nom façon arcade
  (3 lettres) est proposée **à chaque fin de partie** (game over ou victoire) ; seuls
  les scores qui entrent dans le top 10 sont enregistrés
- Écrans : titre (top 3 des records), intro de niveau, pause, **GAME OVER** avec score
  final + table des records + rejouer, **VICTOIRE** après le niveau 6
- Effets sonores générés en WebAudio (tir, explosion, hit), touche M pour couper le son
- **Musique d'ambiance procédurale par niveau** (séquenceur chiptune WebAudio :
  basse + lead en doubles croches, motif et tempo propres à chaque niveau,
  du lent/aérien neige au rapide/sombre forteresse) — respecte volume et muet
- **Écran d'options** (`3` ou `O` au titre) : volume 0-10 et difficulté
  FACILE / NORMAL / DIFFICILE, persistés en `localStorage`. La difficulté agit
  sur les HP des ennemis (dont le boss) et la vitesse des balles ennemies.

## Comment jouer

| Action | Joueur 1 | Joueur 2 |
|---|---|---|
| Déplacement (8 directions) | `Z` `Q` `S` `D` (ou `WASD`) | Flèches directionnelles |
| Tirer | `Espace` | `Entrée` |
| Grenade (stock limité) | `Maj gauche` | `Maj droite` |

| Touche | Action |
|---|---|
| `1` / `2` | Écran titre : démarrer en solo ou en coop |
| `3` ou `O` | Écran titre : options (volume, difficulté) |
| `P` | Pause / reprendre |
| `M` | Activer / couper le son |
| `Échap` | Retour au titre depuis les options |
| `Entrée` / `Espace` | Valider (niveau suivant, rejouer, nom de record...) |

### Règles

- Montez vers le haut de l'écran pour faire progresser la vue vers le haut du niveau ;
  en haut de niveau, la caméra se bloque et le **boss** apparaît — détruisez-le pour
  passer au niveau suivant.
- Chaque joueur a **3 vies** et une invulnérabilité temporaire après chaque coup.
- Les ennemis vaincus rapportent des points au tireur.
- En fin de partie (victoire ou game over), si votre score entre dans le top 10,
  saisissez votre nom : `HAUT/BAS` = lettre suivante/précédente, `GAUCHE/DROITE` =
  curseur, `ESPACE`/`ENTRÉE` = valider.

### Les 6 niveaux

| # | Nom | Thème | Vitesse | Boss (HP) | Musique | Spécificité |
|---|---|---|---|---|---|
| 1 | Jungle | vert | 30 | 60 | niveau d'origine, vagues mixtes |
| 2 | Désert | sable | 32 | 80 | plus de coureurs |
| 3 | City | gris urbain | 34 | 100 | soldats en rangs, tourelles |
| 4 | Base militaire | kaki | 36 | 120 | niveau plus long, assaut soutenu |
| 5 | Neige | blanc/bleu | 38 | 150 | nombreux coureurs rapides |
| 6 | Forteresse | rouge sombre | 42 | 200 | le plus dense, victoire à la clé |

## Architecture du code

Séparation en couches, modules ES (`js/`), un fichier = une responsabilité :

```
index.html               page hôte (canvas + aide clavier)
css/style.css            mise en page "borne d'arcade"
js/config.js             constantes globales (vitesses, dégâts, scores, couleurs)
js/main.js               point d'entrée : assemble les dépendances et lance la boucle
js/core/
  game.js                orchestrateur : machine à états, boucle à pas fixe (60 Hz),
                         entités, collisions, progression des niveaux, high-scores
  input.js               clavier, bindings J1/J2 + touches système (via e.code)
  camera.js              caméra en axe monde inversé (y=0 en bas du niveau) : défilement
                         piloté par le joueur (ligne de déclenchement en haut d'écran),
                         verrouillage en haut de niveau pour le boss
  audio.js               effets sonores générés en WebAudio
  scores.js              high-scores persistés (localStorage, top 10 + repli mémoire)
  options.js             options persistées (volume 0-10, difficulté) + multiplicateurs
  utils.js               helpers purs (clamp, AABB, hash déterministe...)
js/render/
  renderer.js            dessin d'une frame : décor, entités, HUD, écrans d'état
  sprites.js             sprites pixel-art définis en code (grille de caractères)
js/entities/
  entity.js              classe de base (position, vélocité, collision AABB)
  player.js  bullet.js  grenade.js  explosion.js  pickup.js
  enemies/               enemy.js (base) + soldier, runner, turret, bunker, jeep, tank, boss
js/levels/
  level.js               classe Level de base + 6 thèmes procéduraux + helper pack()
  level1.js ... level6.js  configuration de chaque niveau (spawns, boss, vitesse)
  index.js               LEVEL_CONFIGS + createLevel() (instance neuve par chargement)
tests/                   tests headless Node (un fichier par suite) + run-all.mjs (npm test)
```

Conventions : coordonnées en pixels logiques (résolution Master System 256x192,
rendu agrandi x3 en `image-rendering: pixelated`), boucle de jeu à **pas fixe**
(accumulateur + `requestAnimationFrame`), code en anglais, commentaires en français.

## Ennemis

| Ennemi | Comportement | Points |
|---|---|---|
| Soldat | Avance vers le bas, tire des balles aimed | 100 |
| Coureur | Fonce sur le joueur le plus proche, sans tirer | 50 |
| Tourelle | Fixe au sol, résistante (5 HP), tir fréquent | 200 |
| Bunker | Fortification fixe en sacs de sable, destructible (8 HP), tir aimed | 150 |
| Jeep | Véhicule rapide en zigzag, tir aimed | 300 |
| Tank | Véhicule lent et très résistant (12 HP), salves de 3 balles en éventail | 500 |
| Boss (hélicoptère) | Vol sinusoïdal, salves aimed + bombes lentes | 5000 |

## Vérification

Les tests headless (Node, canvas/clavier factices) vivent dans **`tests/`**, un fichier
par suite, rejouables à tout moment :

```bash
npm test                 # lance toutes les suites (tests/run-all.mjs)
node tests/smoke-test.mjs   # ou une suite individuellement
```

Suites disponibles : `smoke` (partie complète, 6 niveaux, régression relance),
`camera` (défilement piloté), `pickup` / `pickup-spawn` (bonus), `nameentry`
(saisie de nom à chaque fin de partie), `vehicle` (jeep/tank), `bunker`,
`options` (volume/difficulté), `music` (séquenceur), `color` (couleurs J1/J2).

- Syntaxe de chaque module validée avec `node --check`.
- 10/10 suites passent en l'état.

## Pistes d'évolution

- Nouveaux patterns d'attaque pour le boss selon le niveau
- Les bunkers bloquent les déplacements (collision solide)
- Mode "attract" (démo auto) sur l'écran titre
