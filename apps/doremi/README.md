# doremi : lire les notes à voix haute

Clé de sol et clé de fa. En français, anglais, allemand et indonésien (drapeau en haut à droite).

Jeu web pour apprendre à lire les notes avec les noms français (Do, Ré, Mi, Fa, Sol, La, Si).
Une note s'affiche sur la portée : on dit son nom à voix haute, le micro la reconnaît.
Les boutons restent disponibles si la voix ne fonctionne pas.
HTML, CSS et JavaScript séparés, sans dépendance ni étape de build.

## Application installable (PWA)

- `manifest.webmanifest` : nom, couleurs, icônes, captures d'écran.
- `sw.js` : garde les fichiers de l'app sur l'appareil pour qu'elle marche sans Internet
  (la voix dans Chrome a toujours besoin d'Internet ; les boutons marchent hors ligne).
- Carte « Emporte doremi partout ! » avec le bouton « Installer doremi » : visible seulement si l'installation est possible.
  Chrome, Edge et Android : fenêtre d'installation du navigateur. iPhone et iPad : explications
  (Partager, puis « Sur l'écran d'accueil »). Firefox ordinateur ne permet pas l'installation.
- Attention iPhone/iPad : dans l'app installée, la reconnaissance vocale de Safari peut ne pas
  fonctionner. L'app le signale et propose les boutons.
- Fonctionne seulement en HTTPS (GitHub Pages convient) ou sur `localhost`.
- Mises à jour : l'app s'ouvre depuis le cache puis se met à jour en arrière-plan ; une nouvelle version
  apparaît au 2e lancement. Pour une grosse mise à jour, changer `VERSION` dans `sw.js` (ex. `doremi-v2`).

### Images à fournir (à remplacer dans `icons/` et `screenshots/`, mêmes noms et tailles)

| Fichier | Taille | Règle |
|---|---|---|
| `icons/icon-192.png`, `icons/icon-512.png` | 192×192, 512×512 | logo, fond transparent autorisé |
| `icons/icon-maskable-192.png`, `icons/icon-maskable-512.png` | 192×192, 512×512 | fond plein jusqu'aux bords ; logo dans le cercle central de 80 % (Android découpe l'icône en cercle, carré arrondi…) |
| `icons/apple-touch-icon.png` | 180×180 | fond plein, sans transparence, sans coins arrondis (iOS les arrondit) |
| `screenshots/wide-home.png` | 1280×800 | capture ordinateur (fenêtre d'installation enrichie) |
| `screenshots/narrow-game.png`, `screenshots/narrow-lesson.png` | 780×1688 | captures téléphone |

Le plus simple : une image source carrée de 1024×1024, logo centré dans le cercle de 80 %, fond plein ;
toutes les icônes s'en déduisent. Les icônes et captures actuelles sont provisoires (générées à partir de `icon.svg`).

## Avis des utilisateurs (questionnaire à visages)

Le lien « Donne ton avis » (bas de l'accueil, toujours visible) ouvre 4 questions avec une échelle de 5 visages
(du plus triste au plus content) et un commentaire facultatif. Rien n'est demandé sur l'enfant.
Les réponses partent vers un formulaire Google. Tant que rien n'est configuré, le bouton « Envoyer » est
inactif et l'app affiche « L'envoi des réponses arrive bientôt ».

1. Créer un formulaire sur forms.google.com.
   - Paramètres > Réponses : ne pas collecter les adresses e-mail, ne pas limiter à une réponse
     (cela imposerait une connexion Google).
2. Ajouter, dans cet ordre :
   - 4 questions « Échelle linéaire » de 1 à 5 (mêmes phrases que dans l'app) ;
   - 1 question « Paragraphe » pour le commentaire ;
   - facultatif : 2 questions « Réponse courte » pour la langue et la version.
3. Menu ⋮ > « Obtenir le lien prérempli » : remplir n'importe quoi, puis « Obtenir le lien ».
   Le lien contient `entry.123456789=...` pour chaque question : ce sont les identifiants.
4. Adresse d'envoi : l'adresse du formulaire, en remplaçant la fin `/viewform` par `/formResponse`.
5. Recopier le tout en haut de `script.js`, dans `FEEDBACK_GOOGLE_FORM`, puis augmenter `PRIVACY_VERSION`.
6. Tester : répondre depuis l'app, puis vérifier l'onglet « Réponses » du formulaire.

Remarques :
- Cet envoi direct vers Google Forms est très utilisé mais n'est pas documenté par Google : il peut
  changer. L'app ne peut pas vérifier la réception (elle sait seulement si la connexion a marché).
- Solution de repli sans Google : `FEEDBACK_EMAIL` (les réponses sont mises dans un e-mail prérempli).
- Les résultats arrivent dans Google Sheets (bouton « Lier à Sheets ») : moyenne par question, par langue.

## Soutenir doremi (dons)

- Lien « Soutenir doremi » au bas de l'accueil : il ouvre une fenêtre (logo, texte pour les adultes, bouton de don).
  Tant que `SUPPORT_URL` est vide, le bouton est inactif et la fenêtre indique « Le lien de soutien arrive bientôt ».
- Conseillé : Ko-fi (dons ponctuels sans frais Ko-fi, donateurs sans compte, argent versé sur PayPal ou Stripe).
- GitHub Sponsors : sans frais pour les dons de comptes personnels, mais le donateur doit avoir un compte GitHub.
  Pour afficher un bouton « Sponsor » sur la page du dépôt GitHub, créer `.github/FUNDING.yml` à la racine du dépôt :
  ```
  ko_fi: ton-nom-ko-fi
  github: ton-pseudo-github
  ```
- Après avoir renseigné le lien, augmenter `PRIVACY_VERSION` (la fenêtre de confidentialité mentionne alors les dons).
- Le texte de la fenêtre dit « code public » et non « open source » : avec une licence non commerciale,
  doremi n'est pas open source au sens strict (voir « Licence et droits »).
- Icône du cœur : Lucide (licence ISC).

## Compteur de visites (GoatCounter)

Compte les ouvertures de doremi, sans cookie ni identifiant. Désactivé tant que `GOATCOUNTER_CODE` est vide.

1. Créer un compte gratuit sur goatcounter.com. Choisir un code (par exemple `doremi`) : le tableau de bord
   sera à l'adresse https://doremi.goatcounter.com.
2. Dans `script.js`, en haut : `const GOATCOUNTER_CODE = 'doremi';` (le code seul, sans https).
3. Publier sur GitHub. Ouvrir doremi depuis l'adresse GitHub Pages : les visites apparaissent dans le tableau de bord
   (rien n'est compté en local).
4. Facultatif, dans les réglages GoatCounter : désactiver les données inutiles (taille d'écran, etc.).

Ce que vous verrez :
- `/web-fr`, `/web-en`, `/web-de`, `/web-id` : ouvertures dans un navigateur, par langue ;
- `/app-fr`, `/app-en`… : ouvertures de l'app installée ;
- `installation` : installations faites avec le bouton « Installer doremi » (Chrome ; sur iPhone l'installation
  par « Sur l'écran d'accueil » ne peut pas être détectée).
- Les bloqueurs de publicité (et Brave) bloquent souvent ce genre de compteur : les chiffres sont un minimum.

Quand le code est rempli, la fenêtre de confidentialité change de texte (« rien de personnel », phrase GoatCounter
pour les parents) et s'affiche de nouveau une fois chez tout le monde. Rien d'autre à faire.

## Navigateurs

- doremi s'ouvre dans tous les navigateurs récents ; leçons et boutons fonctionnent partout.
- Installation et réponse à la voix : Google Chrome (ordinateur, Android) ou Safari (iPhone, iPad).
- Dans les autres navigateurs (DuckDuckGo, Firefox, Edge, Brave, Opera, Samsung Internet…), un conseil
  s'affiche en haut de l'accueil. Détection approximative, d'après l'identité du navigateur.

## Micro qui ne réagit pas : mode test

Ajouter `?debug` à l'adresse (par exemple `femmypriscillya.com/apps/doremi/?debug`) : un journal s'affiche
en bas de l'écran pendant les exercices, avec tout ce que renvoie la reconnaissance vocale.

- Rien après « écoute lancée » quand l'enfant parle : le navigateur n'entend pas ou ne reconnaît pas (micro, réseau,
  syllabe trop courte). L'app affiche alors « Je n'ai pas compris… » si une voix a été détectée.
- « résultat … » avec un autre mot (par exemple « dos », « raie ») : ajouter ce mot dans `voiceWords` (`i18n.js`).
- « erreur : network » : la voix de Chrome a besoin d'Internet.

Mots d'appui acceptés autour de la note (`carriers` dans `i18n.js`) : « c'est do », « it's C », « das ist C »,
« itu do ». Une note tenue (« dooo ») est aussi acceptée. Les vraies phrases restent refusées.

## Langues

- Français (do ré mi), anglais (C D E F G A B), allemand (C D E F G A **H** : en allemand, le si s'appelle H),
  indonésien (solmisasi do re mi fa sol la si ; lettres possibles en modifiant `notes` dans `i18n.js`).
- Japonais : ドレミファソラシ (noms utilisés à l'école). Reconnaissance vocale en ja-JP ; les katakana, hiragana
  et quelques kanji homophones sont acceptés (voir `voiceWords` et `tokenize` du bloc `ja`). Textes à faire relire
  par une personne de langue japonaise.
- Langue choisie au premier lancement d'après le navigateur (fr, de, id, sinon anglais), modifiable avec le drapeau.
- Tous les textes sont dans `i18n.js` : interface, niveaux, leçons, mots reconnus à la voix.
- Voix : la reconnaissance passe dans la langue choisie (fr-FR, en-US, de-DE). En anglais et en allemand,
  les noms de notes sont des lettres isolées : la reconnaissance vocale les comprend moins bien que
  « do, ré, mi ». Les homophones fréquents sont acceptés (« see », « bee », « Zeh », « ha »…).

## Confidentialité

- Une fenêtre s'affiche au premier lancement (puis via « Confidentialité » en bas de l'accueil).
- Quand son texte change, augmenter `PRIVACY_VERSION` en haut de `script.js` : la fenêtre s'affiche alors
  de nouveau une fois chez tout le monde (version actuelle : 3).
- Ce que doremi fait réellement : pas de serveur, pas de compte, pas de cookie ; la progression est dans le
  `localStorage` du navigateur. Statistiques : aucune, sauf si `GOATCOUNTER_CODE` est rempli (voir « Compteur de visites »).
- Ce que la fenêtre signale aussi aux parents : la reconnaissance vocale du navigateur (Chrome envoie
  le son à Google, Safari peut passer par Apple) et l'hébergeur (GitHub Pages reçoit l'adresse IP).
- Cette fenêtre est une information, pas une politique de confidentialité juridique.

## Police (à installer une fois)

La police Nunito n'est plus chargée depuis Google Fonts (sinon chaque visite contacterait Google).
1. Télécharger Nunito sur fonts.google.com (licence libre OFL).
2. Dans le fichier zip, prendre `Nunito-VariableFont_wght.ttf`.
3. Le placer dans un dossier `fonts/` à côté de `index.html`.
Sans ce fichier, le site utilise une police système arrondie.

## Leçons

Onglet « Leçons » : 5 leçons courtes, illustrées (portées et clavier dessinés en SVG).

1. À quoi sert une clé ? (portée sans clé, repère, origine des clés : lettres G et F)
2. La clé de sol (ligne du Sol, lignes, interlignes)
3. La clé de fa : pourquoi ? (sons graves, clé plus ancienne que la clé de sol, ligne du Fa)
4. Le miroir et les deux mains (Do central, symétrie Sol/Fa, position des mains au piano, paires miroir)
5. Les repères : trouver le Do (les 5 Do, règle de l'octave, compter depuis le Do, sauts de ligne en ligne)

La dernière étape de chaque leçon propose le niveau d'exercice correspondant, l'étape précédente
et le retour à la liste des leçons. Leçon lue : carte orange ; non lue : carte crème.
Textes dans `i18n.js` (`lessons`) ; figures dans le tableau `LESSONS` de `script.js`.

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

- Utilise l'API Web Speech du navigateur (`SpeechRecognition`), dans la langue choisie.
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
- `i18n.js` : tous les textes, en français, anglais et allemand
- `script.js` : logique du jeu, reconnaissance vocale, dessin de la portée en SVG, son (Web Audio)
- `icon.svg` : logo et favicon
- `manifest.webmanifest`, `sw.js` : application installable et hors ligne
- `icons/`, `screenshots/` : images de l'application installée
- `fonts/Nunito-VariableFont_wght.ttf` : à ajouter (voir « Police »)

## Design

- Palette : `#18100d` (fond), `#f6efd5` / `#fcf4e9` (cartes), `#a5937d` (taupe),
  `#ea7d54` (orange), `#f6be67` (jaune, bonne réponse), `#e55066` (rose, erreur).
- Police : Nunito, hébergée avec le site (voir « Police »), avec repli sur les polices système.

## Mise en ligne avec GitHub Pages

1. Placer les fichiers dans un dossier du dépôt, par exemple `lecture-notes/`.
2. Dans le dépôt : Settings > Pages > Source : branche `main`.
3. Le jeu sera accessible à `https://<utilisateur>.github.io/<depot>/lecture-notes/`.

## Personnaliser

- Nombre de questions, seuil de réussite, durée du chrono : constantes en haut de `script.js`.
- Notes de chaque niveau : tableau `LEVELS` dans `script.js`. Une note est un degré :
  `octave × 7 + index` (Do = 0 … Si = 6). Le Do central vaut 28.

## Licence et droits

doremi © 2026 My Little Studio. Usage commercial interdit sans accord écrit.

| Élément | Licence | Ce qui est permis |
|---|---|---|
| Code (`.html`, `.css`, `.js`, manifeste) | PolyForm Noncommercial 1.0.0 (`LICENSE`) | Utiliser, modifier, partager, sans but commercial. Écoles et associations : permis. |
| Textes des leçons et de l'interface (`i18n.js`) | CC BY-NC-SA 4.0 (`LICENSE-CONTENT.md`) | Réutiliser (fiche de classe…), en citant la source, sans but commercial, adaptations sous la même licence. |
| Nom « doremi » pour cette app, logo, « My Little Studio » | Tous droits réservés | Rien sans accord. Une copie modifiée doit changer de nom et de logo. |
| Icône Lucide « heart-handshake » | ISC (Lucide Contributors) | Garder la mention. |
| Police Nunito (`fonts/`) | SIL OFL 1.1 | Si la police est publiée dans le dépôt, ajouter son fichier `OFL.txt` dans `fonts/`. |

À faire sur GitHub :
1. Déposer `LICENSE` et `LICENSE-CONTENT.md` à la racine du dépôt (GitHub affiche alors la licence).
2. Ne pas utiliser le sélecteur de licences de GitHub : il ne propose que des licences open source,
   qui autoriseraient la revente.
3. Facultatif : remplacer la section « FULL LICENCE TEXT » de `LICENSE` par le texte complet copié
   depuis https://polyformproject.org/licenses/noncommercial/1.0.0.txt (le lien suffit d'après la licence).
4. Facultatif : ajouter votre nom légal après « My Little Studio » dans `LICENSE`, `index.html` et le pied de page.

Limites à connaître :
- Une licence fixe les règles ; elle n'empêche pas techniquement la copie. En cas de copie sur GitHub,
  la procédure de retrait (DMCA) s'applique ; ailleurs, il faut contacter l'hébergeur.
- « Non commercial » laisse des cas flous (professeur particulier payé, école de musique privée).
  Pour ces cas, la licence prévoit que vous pouvez accorder une autorisation au cas par cas.
- doremi n'étant plus « open source » au sens de l'OSI, vérifier que le profil GitHub Sponsors reste
  accepté (GitHub Sponsors vise les personnes qui contribuent à des projets open source).
- Pour protéger le nom et le logo : dépôt de marque à l'INPI (classes 9 et 41) ; preuve de date :
  enveloppe e-Soleau.
