# Legend

Jeu d'action-aventure en pixel art pour Android, vertical et jouable **à un doigt**, inspiré du tout premier Zelda et des systèmes de Breath of the Wild. Le monde est infini, généré au fil de la marche.

**APK prêt à installer : [`dist/Legend.apk`](dist/Legend.apk)** (Android 7.0 ou plus récent).

## Commandes

| Geste | Action |
| --- | --- |
| Glisser le doigt, n'importe où | Marcher (le stick apparaît sous le doigt) |
| S'approcher d'un ennemi | L'épée frappe toute seule, le 3ᵉ coup est un tourbillon |
| Geste vif | Ruée invincible. Près d'une flamme ou après une rafale : envol en paravoile |
| Toucher | Coup d'épée manuel, qui renvoie aussi les projectiles |
| Boutons du bas | Bombe, bougie, gourde, boule à neige, éclair en bocal, éventail. Chaque objet s'use |
| Mini-carte | Grande carte : glisser, pincer pour zoomer, toucher un lieu. Réglages dans « Options » |
| Rester sur une dalle de tour | Verser des gemmes jusqu'à ce que la tour jaillisse, puis entrer par la porte. Au sommet : marcher pour regarder, pousser contre le bord pour sauter |

Au clavier (navigateur) : flèches ou ZQSD, Espace, Maj, 1 à 6, Échap.

## Contenu

- **Monde infini** : 11 biomes tirés d'un climat continu (altitude, température, humidité), donc fondus les uns dans les autres.
- **Éléments** : le feu se propage avec le vent, l'eau éteint et conduit, la glace fait des ponts, la foudre court dans l'eau et le métal, le vent projette et attise. 12 réactions à découvrir.
- **Tours** plus hautes que l'écran, à éveiller contre des gemmes. On marche au sommet et le vrai monde défile sous le rebord, en fausse 3D.
- **Paravoile** : on saute, on plane, on perd de l'altitude et on finit par toucher terre.
- **24 structures à énigmes** (cercle de braises, géant enrhumé, coffres menteurs, îlot de lave…) à résoudre avec les éléments, dont 6 secrets qui cachent des graines : quatre graines rendent tous les objets plus solides.
- **16 drôles de monstres** qui changent chacun la règle du jeu : coffre qui avale, bombe qu'on renvoie, poule à ne surtout pas frapper, voleur, fossoyeur, sorcière qui transforme en poulet…
- **Aucun blocage** : une clé perdue est rendue, des flèches dorées guident dans les donjons, un passage s'ouvre si l'on se retrouve enfermé dehors.
- 4 donjons de quête et leurs boss, donjons oubliés, camps, ruines, boutiques, sources, secrets.
- Jour, nuit, pluie, orages, lune de sang qui ranime les monstres.
- **Musique adaptative** composée en direct : un thème par monde, réharmonisé selon le biome, l'heure, la météo, le combat et le donjon.
- Sauvegarde automatique, « Nouvelle quête + » après la victoire.

Le jeu utilise des flashs plein écran très contrastés. Le bouton **Flashs** (titre et options) les coupe.

## Développer

Le jeu est en JavaScript pur, sans dépendance ni étape de build, dans `app/src/main/assets/`. Ouvrir `index.html` dans un navigateur suffit. `MainActivity.java` l'affiche en plein écran et gère vibrations et bouton retour.

| Fichier | Rôle |
| --- | --- |
| `worldgen.js` | Monde infini par régions de 48 x 48 cases, donjons, grottes |
| `elements.js` | Feu, eau, glace, foudre, vent, météo et leurs réactions |
| `sky.js` | Sommet des tours et vol, en perspective du monde réel |
| `dungeon.js` | Garantie que chaque donjon reste finissable |
| `puzzles.js` | Structures à énigmes et secrets |
| `mobs.js` | Les 16 monstres à mécanique propre |
| `fx.js` | Gel d'image, impact frames, ralenti, secousses, particules |
| `entities.js` | Ennemis, boss, projectiles, calcul des coups |
| `player.js` | Contrôles tactiles, épée, ruée |
| `game.js`, `ui.js` | Boucle, caméra, tours, rendu, interface, carte |
| `audio.js` | Bruitages et musique adaptative |
| `sprites.js`, `tiles.js`, `font.js` | Graphismes, tout est en code |

```sh
./gradlew assembleRelease     # APK dans app/build/outputs/apk/release/
node tests/gen.test.js 20     # chaque région est-elle reliée, chaque monde finissable ?
node tests/dungeon.test.js    # chaque donjon se finit, même saboté
node tests/puzzles.test.js    # chaque énigme résolue avec les vrais objets
node tests/mobs.test.js       # la mécanique de chaque nouveau monstre
node tests/bot.js 11 22 33    # un robot joue des parties entières (Playwright requis)
```

`app/dev.keystore` est une clé de développement publique, à remplacer par une clé privée avant toute publication sur le Play Store.
