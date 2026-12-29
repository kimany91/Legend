# Legend

Jeu d'action-aventure en pixel art pour Android, vertical et jouable **à un doigt**, inspiré du tout premier Zelda. Chaque partie génère un monde neuf.

**APK prêt à installer : [`dist/Legend.apk`](dist/Legend.apk)** (Android 7.0 ou plus récent).

## Commandes

| Geste | Action |
| --- | --- |
| Glisser le doigt, n'importe où | Marcher (le stick apparaît sous le doigt) |
| S'approcher d'un ennemi | L'épée frappe toute seule, le 3ᵉ coup est un tourbillon |
| Geste vif | Ruée invincible qui tranche ce qu'elle traverse |
| Toucher | Coup d'épée manuel, qui renvoie aussi les projectiles |
| Bouton du bas | Bombe, boomerang, arc, bâton (visée automatique) |
| Mini-carte | Pause, grande carte, réglages |

Au clavier (navigateur) : flèches ou ZQSD, Espace, Maj, 1 à 4, Échap.

## Contenu

- 64 écrans de surface dans 8 biomes, grottes, boutiques, secrets à la bombe ou au feu.
- 4 donjons générés avec clés, portes verrouillées, passages secrets, objet et boss.
- 9 familles d'ennemis avec attaques annoncées, 4 boss.
- Musique et bruitages synthétisés ; la mélodie change selon le monde.
- Sauvegarde automatique à chaque écran, « Nouvelle quête + » après la victoire.

Le jeu utilise des flashs plein écran très contrastés. Le bouton **Flashs** (titre et pause) les coupe.

## Développer

Le jeu est en JavaScript pur, sans dépendance ni étape de build, dans `app/src/main/assets/`. Ouvrir `index.html` dans un navigateur suffit. `MainActivity.java` l'affiche en plein écran et gère vibrations et bouton retour.

| Fichier | Rôle |
| --- | --- |
| `worldgen.js` | Génération du monde, des donjons et des grottes |
| `fx.js` | Gel d'image, impact frames, ralenti, secousses, particules |
| `entities.js` | Ennemis, boss, projectiles, calcul des coups |
| `player.js` | Contrôles tactiles, épée, ruée |
| `game.js`, `ui.js` | Boucle, salles, rendu, interface |
| `sprites.js`, `tiles.js`, `font.js`, `audio.js` | Graphismes et sons, tout est en code |

```sh
./gradlew assembleRelease     # APK dans app/build/outputs/apk/release/
node tests/gen.test.js 600    # chaque monde généré est-il finissable ?
node tests/bot.js 11 22 33    # un robot joue des parties entières (Playwright requis)
```

`app/dev.keystore` est une clé de développement publique, à remplacer par une clé privée avant toute publication sur le Play Store.
