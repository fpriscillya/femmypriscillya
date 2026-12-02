# doremi · lire les notes à voix haute

Clé de sol et clé de fa, avec les noms français.

Jeu web pour apprendre à lire les notes avec les noms français (Do, Ré, Mi, Fa, Sol, La, Si).
Une note s'affiche sur la portée : on dit son nom à voix haute, le micro la reconnaît.
Les boutons restent disponibles si la voix ne fonctionne pas.
HTML, CSS et JavaScript séparés, sans dépendance ni étape de build.

## Leçons

Onglet « Leçons » : 5 leçons courtes, illustrées (portées et clavier dessinés en SVG).

1. À quoi sert une clé ? (portée sans clé, repère, origine des clés : lettres G et F)
2. La clé de sol (ligne du Sol, lignes, interlignes)
3. La clé de fa : pourquoi ? (sons graves, clé plus ancienne que la clé de sol, ligne du Fa)
4. Le miroir et les deux mains (Do central, symétrie Sol/Fa, position des mains au piano, paires miroir)
5. Les repères : trouver le Do (les 5 Do, règle de l'octave, compter depuis le Do, sauts de ligne en ligne)

La dernière étape de chaque leçon mène au niveau d'exercice correspondant.
Contenu modifiable dans le tableau `LESSONS` de `script.js`.

Sources pour la partie historique : Larousse, article « clef » (encyclopédie de la musique) ;
correspondance des octaves (Do3 = C4) : article « Clef (musique) ».

## Niveaux

1. Clé de sol : les lignes
2. Clé de sol : les interlignes
3. Clé de sol : toute la portée
4. Clé de fa : les lignes
5. Clé de fa : les interlignes
6. Clé de fa : toute la portée
7. Deux clés : le miroir du Do central
8. Deux clés : lignes supplémentaires
9. Défi chrono (60 secondes)

Chaque niveau compte 12 notes ; 10 bonnes réponses débloquent le suivant.
Les parcours clé de sol (1 à 3) et clé de fa (4 à 6) sont indépendants : on peut commencer par la clé de fa.
Passage direct : un niveau verrouillé peut être joué tout de suite. S'il est réussi, les niveaux
qu'il demande sont validés (sauf le défi chrono, qui ne valide rien).
La progression est enregistrée dans le navigateur (localStorage).

## Reconnaissance vocale

- Utilise l'API Web Speech du navigateur (`SpeechRecognition`), en français (`fr-FR`).
- Navigateurs : Chrome (ordinateur et Android) et Safari (macOS, iOS).
  Firefox ne la propose pas : le jeu passe alors en mode boutons.
- Safari : Siri doit être activé ; ne fonctionne pas depuis une page ajoutée à l'écran d'accueil.
- Le site doit être servi en HTTPS (GitHub Pages convient) ou depuis `localhost`.
  En ouvrant `index.html` directement depuis le disque, le micro peut être refusé.
- Chrome envoie le son à un service en ligne de Google pour la reconnaissance :
  une connexion Internet est nécessaire.
- Mode « mot isolé » : seule une réponse d'un mot est acceptée (do, ré, mi, fa, sol, la, si).
  Une phrase comme « c'est un sol » est refusée avec le message « dis seulement le nom de la note ».
  Les hésitations (« euh », « hum »…) sont ignorées.
- Le navigateur ne permet pas de limiter son vocabulaire (les « grammaires » de l'API sont sans effet) :
  le filtrage se fait dans `script.js` (`matchIsolated`). Les homophones fréquents sont acceptés
  (« mie », « scie », « saule », « raie »…) : liste `VOICE_WORDS`. Ce que le micro a compris
  s'affiche sous la portée, ce qui aide à compléter la liste si un mot revient souvent.
- Biais vers les noms de notes (`SpeechRecognition.phrases`, expérimental, Chrome récent) :
  activé seulement si le navigateur le propose ; sinon le jeu fonctionne sans.

Test local : `python3 -m http.server` dans le dossier, puis ouvrir `http://localhost:8000`.

## Fichiers

- `index.html` : structure des écrans
- `style.css` : mise en forme ; palette et rayons d'arrondi dans les variables `:root` en tête de fichier
- `icon.svg` : logo et favicon
- `script.js` : logique du jeu, reconnaissance vocale, dessin de la portée en SVG, son (Web Audio)

## Design

- Palette : `#18100d` (fond), `#f6efd5` / `#fcf4e9` (cartes), `#a5937d` (taupe),
  `#ea7d54` (orange), `#f6be67` (jaune, bonne réponse), `#e55066` (rose, erreur).
- Police : Nunito (Google Fonts), avec repli sur les polices système si elle ne charge pas.

## Mise en ligne avec GitHub Pages

1. Placer les fichiers dans un dossier du dépôt, par exemple `lecture-notes/`.
2. Dans le dépôt : Settings > Pages > Source : branche `main`.
3. Le jeu sera accessible à `https://<utilisateur>.github.io/<depot>/lecture-notes/`.

## Personnaliser

- Nombre de questions, seuil de réussite, durée du chrono : constantes en haut de `script.js`.
- Notes de chaque niveau : tableau `LEVELS` dans `script.js`. Une note est un degré :
  `octave × 7 + index` (Do = 0 … Si = 6). Le Do central vaut 28.
