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

- **Monde infini** : 407 biomes tirés d'un climat continu (altitude, température, humidité), donc fondus les uns dans les autres. 36 pays (cristal, bonbon, foudre, papier, lanternes…) croisent les climats, chacun avec sa flore, ses monstres et leurs pouvoirs, et ses monuments gardés.
- **Éléments** : le feu se propage avec le vent, l'eau éteint et conduit, la glace fait des ponts, la foudre court dans l'eau et le métal, le vent projette et attise. 12 réactions à découvrir. **Tout objet a une matière** : cheminées, lampes, meubles, étals, potagers, torches, entrées de donjon et monuments s'éteignent, brûlent, gèlent, conduisent ou poussent, et les habitants réagissent.
- **Tours** plus hautes que l'écran, à éveiller contre des gemmes. On marche au sommet et le vrai monde défile sous le rebord, en fausse 3D.
- **Paravoile** : on saute, on plane, on perd de l'altitude et on finit par toucher terre.
- **24 structures à énigmes** (cercle de braises, géant enrhumé, coffres menteurs, îlot de lave…) à résoudre avec les éléments. Aucun panneau, aucun objet prêté : on observe, et on revient avec ce qu'il faut. Dont 6 secrets qui cachent des graines : quatre graines rendent tous les objets plus solides.
- **16 drôles de monstres** qui changent chacun la règle du jeu : coffre qui avale, bombe qu'on renvoie, poule à ne surtout pas frapper, voleur, fossoyeur, sorcière qui transforme en poulet…
- **Aucun blocage** : une clé perdue est rendue, des flèches dorées guident dans les donjons, un passage s'ouvre si l'on se retrouve enfermé dehors.
- **30 monstres de plus**, chacun avec son dessin et sa mécanique, aucun ne se téléporte : le Moblok géant qui lance ses copains, la Surchauffe qui gonfle puis explose, le Fondrak qui pique du ciel (esquive, un coup suffit), la Rocaille qui roule en boule, la Vieille Branche qui brûle, les fourmis en file, la ruche et son essaim, la Gobeuse déguisée en fleur… Jamais plus d'un lanceur de sorts à la fois.
- **Seigneurs errants** : 11 boss, un par grand paysage, marchent pour de vrai sur la carte et couchent les arbres. Rares, facultatifs, on peut fuir. Et le Dormeur : des pierres ordinaires qui se lèvent quand on s'approche.
- **Bateau** : à prendre à un ponton, il traverse lacs et rivières ; caisses, bouteilles et coffres flottent au large.
- **Villages** générés un par un, dans 7 architectures selon le climat : maisons où l'on entre, forge qui répare et renforce les objets, marchand, jardins, poules, chat. Les habitants ont leur journée (travail, repas, jeux, sommeil), se parlent entre eux et réagissent aux monstres, au feu, à l'heure, à la météo et à ce que tu viens de faire.
- **Le village peut brûler** : maisons, étals, arbres, meubles. Tout le monde panique, puis prend un seau et n'arrête que lorsque la dernière flamme est éteinte. On peut aider, ou être tenu pour coupable, et les maisons noircies sont réparées au marteau.
- **628 conversations à choix** : chaque réponse mène à une suite différente, selon la personne, le lieu et ce que tu as fait.
- **Plus de 5 000 répliques parlées** en français, jouées avec une émotion, avec une voix différente par personnage : hommes, femmes, enfants, anciens. La musique s'efface pendant qu'ils parlent. Bouton « Voix » dans les options.
- **Vols** : dans certaines maisons traîne quelque chose à prendre. Encore faut-il ne pas être dans le champ de vision du propriétaire, ou attendre qu'il dorme.
- **Donjons sans fin**, chacun avec son entrée monumentale, son thème, son plan, ses pièges et ses salles à énigmes, dont la solution est vérifiée à la génération.
- **12 gardiens** avec leurs propres attaques, annoncées avant de partir, et une difficulté qui suit la progression.
- 4 donjons de quête, donjons oubliés, camps, ruines, sources, secrets.
- Jour, nuit, pluie, orages, lune de sang qui ranime les monstres.
- **Musique adaptative** composée en direct : un thème par monde, réharmonisé selon le biome, l'heure, la météo, le combat et le donjon.
- Sauvegarde automatique, « Nouvelle quête + » après la victoire.

Le jeu utilise des flashs plein écran très contrastés. Le bouton **Flashs** (titre et options) les coupe.

## Développer

Le jeu est en JavaScript pur, sans dépendance ni étape de build, dans `app/src/main/assets/`. Ouvrir `index.html` dans un navigateur suffit. `MainActivity.java` l'affiche en plein écran et gère vibrations et bouton retour.

| Fichier | Rôle |
| --- | --- |
| `biomes.js`, `pays.js` | Les 36 pays, leur flore, leurs monstres et leurs monuments |
| `worldgen.js` | Monde infini par régions de 48 x 48 cases, donjons, grottes |
| `elements.js` | Feu, eau, glace, foudre, vent, météo et leurs réactions |
| `matiere.js` | Réaction des meubles, foyers, lampes, décors et façades aux éléments |
| `incendie.js` | Incendies du village : maisons en feu, chaîne de seaux, réparations |
| `sky.js` | Sommet des tours et vol, en perspective du monde réel |
| `dungeon.js` | Garantie que chaque donjon reste finissable |
| `puzzles.js` | Structures à énigmes et secrets |
| `mobs.js` | Les 16 monstres à mécanique propre |
| `bestiaire.js`, `bestiaire2.js` | Les 30 monstres suivants, et le Dormeur de pierre |
| `titans.js` | Les seigneurs errants : ronde, attaques, portraits |
| `bateau.js` | Pontons, navigation, trésors flottants |
| `terres.js` | Composition des paysages (bois, clairières, plateaux), sol calme, décor adouci, essences d'arbres |
| `lieux.js` | Lieux à découvrir, objets qui réagissent, animaux |
| `usages.js` | À quoi sert chaque objet : rouler, basculer, s'asseoir, dormir, pousser, scènes qui se réveillent, compagnons, meubles |
| `entrees.js` | Façades des donjons, une par thème |
| `donjons.js`, `enigmes.js`, `boss.js` | Thèmes et plans de donjons, salles à énigmes, gardiens |
| `village.js`, `vie.js`, `maison.js` | Plans des villages, vie des habitants, intérieurs et dialogues |
| `dialogues.js`, `dialogue.js` | Conversations à choix et leur déroulement |
| `repliques.js`, `voix.js`, `voix/` | Phrases lancées en passant, lecture des voix, enregistrements (fabriqués par `tools/voix/`) |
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
node tests/bestiaire.test.js  # idem pour la suite du bestiaire, équité, aucune téléportation
node tests/bestiaire2.test.js # la seconde fournée
node tests/titans.test.js     # chaque seigneur errant : combat entier, fuite, ronde ; le Dormeur
node tests/bateau.test.js     # embarquer, traverser, débarquer, sauvegarder en mer
node tests/lieux.test.js      # lieux, coffrets atteignables, objets, animaux, relief
node tests/pinceau.test.js    # barque et grands monstres : aucun dessin ne déborde sur le suivant
node tests/enigmes.test.js    # chaque énigme de donjon résolue avec les vraies commandes
node tests/boss.test.js       # un joueur moyen affronte chaque gardien à chaque niveau (MAL=1 : un joueur maladroit)
node tests/matiere.test.js    # chaque meuble, foyer, lampe, façade réagit aux éléments
node tests/incendie.test.js   # tout feu du village finit éteint, dedans comme dehors
node tests/biomes.test.js     # 407 biomes, leurs monstres et leurs monuments
node tests/dialogues.test.js  # chaque conversation se tient et se termine
node tests/village.test.js    # plans, dialogues, forge, boutique, vols, journée des habitants
node tests/voix.test.js       # chaque réplique a un enregistrement lisible
node tests/allure.test.js     # le poids du héros : départ, virage, freinage, demi-tour
node tests/bot.js 11 22 33    # un robot joue des parties entières (Playwright requis)
```

`app/dev.keystore` est une clé de développement publique, à remplacer par une clé privée avant toute publication sur le Play Store.

## Voix

Les voix sont synthétisées avec [Supertonic 3](https://github.com/supertone-inc/supertonic) de Supertone (code MIT, modèle sous licence OpenRAIL-M), redessinées selon l'émotion de chaque réplique (`tools/voix/emotion.py`), puis réécoutées par une reconnaissance vocale : une phrase mal comprise est refaite. Aucun comédien n'a prononcé ces textes.

| Rôle | Voix | Rôle | Voix |
|---|---|---|---|
| Jardinier | M1 | Voisin prudent | M4 |
| Fermière | F1 | Savante | F4 |
| Ancien aventurier | M5 | Pâtissière | F5 |
| Garçon | F4, un peu plus haute | Fille | F2, un peu plus haute |
| Forge | M2 | Marchande | F3 |

Pour les refaire : `tools/voix/jouer.py`, puis `tools/voix/paquet.py`.
