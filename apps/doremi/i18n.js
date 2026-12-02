/* doremi © 2026 My Little Studio. PolyForm Noncommercial 1.0.0 (code) et CC BY-NC-SA 4.0 (textes des leçons). Voir LICENSE.
 * doremi : textes en français, anglais, allemand, indonésien et japonais
 * Tout le texte affiché est ici : on peut corriger une formulation sans toucher à script.js.
 * Notes : index 0 à 6 = Do Ré Mi Fa Sol La Si (en allemand, le Si s'appelle H).
 */
window.DOREMI_I18N = (() => {
  const listJoin = (and) => (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${and} ${a[a.length - 1]}`);

  // ------------------------------------------------------------------ FRANÇAIS
  const fr = {
    meta: { htmlLang: 'fr', name: 'Français', speech: 'fr-FR', title: 'doremi, lire les notes à voix haute' },
    notes: ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'],
    // Mots acceptés à la voix (sans accents, minuscules) : homophones fréquents
    voiceWords: [
      ['do', 'ut', 'dos', 'doh', 'dot', 'deau', 'doe', 'dough'],
      ['re', 'rai', 'raie', 'raies', 'rez', 'ray', 'rey', 'rhe', 'res'],
      ['mi', 'mie', 'mies', 'mis', 'mit', 'mee', 'me', 'my'],
      ['fa', 'fat', 'fas', 'fah', 'far', 'va'],
      ['sol', 'sole', 'soles', 'sols', 'saule', 'saules', 'solle', 'sold', 'soul'],
      ['la', 'las', 'lat', 'lah', 'lac', 'lacs'],
      ['si', 'six', '6', 'scie', 'scies', 'ci', 'cie', 'sis', 'sy', 'see', 'sea']
    ],
    fillers: ['euh', 'heu', 'hum', 'hmm', 'mmh', 'bah', 'ben', 'ah', 'oh'],
    carriers: ['c', 'est', 'cest', 'un', 'une', 'note', 'alors'],
    phrases: ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'],
    clefs: {
      sol: { label: 'Clé de sol', in: 'en clé de sol' },
      fa: { label: 'Clé de fa', in: 'en clé de fa' }
    },
    groups: { sol: 'Clé de sol', fa: 'Clé de fa', both: 'Deux clés' },
    list: listJoin('et'),
    withArticle: (n) => `un ${n}`,
    ord: (n) => (n === 1 ? '1re' : `${n}e`),
    position(rel) {
      const f = (n) => (n === 1 ? '1re' : `${n}e`);  // ligne (féminin)
      const m = (n) => (n === 1 ? '1er' : `${n}e`);  // interligne (masculin)
      if (rel >= 0 && rel <= 8) return rel % 2 === 0 ? `${f(rel / 2 + 1)} ligne` : `${m((rel + 1) / 2)} interligne`;
      if (rel > 8) {
        const k = rel - 8;
        if (k % 2 === 0) return `${f(k / 2)} ligne supplémentaire au-dessus`;
        return k === 1 ? 'juste au-dessus de la portée' : `au-dessus de la ${f((k - 1) / 2)} ligne supplémentaire`;
      }
      const k = -rel;
      if (k % 2 === 0) return `${f(k / 2)} ligne supplémentaire en dessous`;
      return k === 1 ? 'juste sous la portée' : `sous la ${f((k - 1) / 2)} ligne supplémentaire`;
    },
    middleC: ', le Do central',
    levels: {
      1: { title: 'Les lignes', tip: 'De bas en haut, les 5 lignes sont Mi, Sol, Si, Ré, Fa. La clé de sol s’enroule autour de la 2e ligne, c’est le Sol.' },
      2: { title: 'Les interlignes', tip: 'De bas en haut, les 4 interlignes sont Fa, La, Do, Mi.' },
      3: { title: 'Toute la portée', tip: 'Juste sous la portée, c’est Ré. Juste au-dessus, c’est Sol.' },
      4: { title: 'Les lignes', tip: 'De bas en haut, les 5 lignes sont Sol, Si, Ré, Fa, La. Les deux points de la clé de fa entourent la 4e ligne, c’est le Fa.' },
      5: { title: 'Les interlignes', tip: 'De bas en haut, les 4 interlignes sont La, Do, Mi, Sol.' },
      6: { title: 'Toute la portée', tip: 'Juste sous la portée, c’est Fa. Juste au-dessus, c’est Si.' },
      7: { title: 'Le miroir du Do central', tip: 'Le Do central est sur la ligne supplémentaire entre les deux portées. À même distance du Do, les notes se répondent en miroir, Ré et Si, Mi et La, Fa et Sol.' },
      8: { title: 'Lignes supplémentaires', tip: 'Repère les Do, à 2 lignes supplémentaires au-dessus de la clé de sol et à 2 lignes supplémentaires sous la clé de fa. Compte à partir de là.' },
      9: { title: 'Défi chrono', tip: (s, p) => `${s} secondes pour un maximum de bonnes réponses. Chaque erreur coûte ${p} secondes.` }
    },
    ui: {
      tabLessons: 'Leçons', tabExercises: 'Exercices', tabsAria: 'Contenu',
      heroTitle: 'Salut, little musician !',
      heroText: 'Bienvenue sur doremi. Tu peux commencer par les leçons, ou passer directement aux exercices. Dans les exercices, une note apparaît sur la portée. Active le micro et dis son nom à voix haute (do, ré, mi, fa, sol, la, si), ou touche les boutons.',
      tagline: 'N’oublie pas, chaque grand talent commence par de petits pas.',
      reset: 'Réinitialiser la progression', resetConfirm: 'Cliquer encore pour tout effacer',
      privacyLink: 'Confidentialité',
      copyright: 'Utilisation commerciale interdite.',
      back: 'Retour', lang: 'Langue',
      voiceOn: 'Réponse à la voix activée', voiceOff: 'Réponse à la voix désactivée',
      voiceNone: 'Reconnaissance vocale indisponible dans ce navigateur',
      soundOn: 'Son des notes activé', soundOff: 'Son des notes coupé',
      voiceNoticeOn: 'Le micro n’écoute que pendant les exercices. Avec Chrome, le son passe par le service en ligne de Google.',
      voiceNoticeOff: 'Réponse à la voix désactivée (icône micro en haut). Réponds avec les boutons ou les touches 1 à 7.',
      voiceNoticeNone: 'Ce navigateur ne propose pas la reconnaissance vocale (c’est le cas de Firefox). Pour jouer à voix haute, ouvre la page dans Chrome ou Safari. Ici, tu peux répondre avec les boutons.',
      kbdVoice: 'Dis le nom de la note, ou utilise les boutons', kbdKeys: 'Clavier, touches 1 à 7 et I pour l’indice',
      hint: 'Indice',
      hintText: (clefIn, line, ref) => `${clefIn.charAt(0).toUpperCase() + clefIn.slice(1)}, la ${line} ligne est le <strong>${ref}</strong>. Compte à partir de là.`,
      level: (id) => `Niveau ${id}`,
      jumpTag: 'passage direct',
      eyebrow: (id, group, tag) => `Niveau ${id}, ${group}${tag ? ` (${tag})` : ''}`,
      statNote: (i, n) => `Note ${i} / ${n}`,
      statCorrect: (n) => `${n} juste${n > 1 ? 's' : ''}`,
      statChrono: (n) => `${n} bonne${n > 1 ? 's' : ''}`,
      metaNotes: (n) => `${n} notes`, metaSeconds: (n) => `${n} secondes`, metaRecord: (n) => `Record ${n} notes`,
      sectionDone: (d, t) => `${d} / ${t} terminé${d > 1 ? 's' : ''}`,
      starsAria: (n) => `${n} étoile${n > 1 ? 's' : ''} sur 3`,
      lockedAria: ' (verrouillé, possibilité de le passer directement)',
      answersAria: 'Choisis le nom de la note',
      staffAria: (clef) => `${clef}, quelle est cette note ?`,
      micListening: 'À l’écoute, dis le nom de la note', micStarting: 'Activation du micro…', micOff: 'Micro coupé',
      micRetry: 'Relancer le micro',
      micNoResponse: 'Le micro ne répond pas. Vérifie l’autorisation du micro, ou réponds avec les boutons.',
      micErrors: {
        'not-allowed': 'Micro refusé. Autorise le micro pour ce site, puis touche ici.',
        'service-not-allowed': 'Reconnaissance vocale bloquée par le navigateur. Réponds avec les boutons.',
        'audio-capture': 'Aucun micro détecté. Réponds avec les boutons.',
        'network': 'La reconnaissance vocale a besoin d’Internet. Touche ici pour réessayer.',
        'language-not-supported': 'Le français n’est pas disponible pour la voix dans ce navigateur.'
      },
      heard: (t) => `Entendu « ${t} »`,
      heardNothing: 'Je n’ai pas compris. Dis la note un peu plus fort et plus longtemps (« dooo »), ou dis « c’est do ».',
      heardSentence: ', dis seulement le nom de la note',
      heardUnknown: ', ce n’est pas un nom de note',
      yes: (n) => `Oui, c’est ${n}.`,
      no: (n) => `Non, c’est <strong>${n}</strong>.`,
      mirror: (n) => `En miroir, de l’autre côté du Do central, au même écart, on trouve ${n}.`,
      resultPerfect: 'Sans faute, little musician !',
      resultPassed: 'Niveau réussi, little musician !',
      resultFailed: (p, t) => `Il faut ${p} bonnes réponses sur ${t} pour réussir. Relis l’astuce et réessaie.`,
      validated: (list, n) => `Tu as validé ${n > 1 ? 'les niveaux' : 'le niveau'} ${list}.`,
      jumpFailed: 'Les niveaux précédents restent à faire, ou réessaie le passage direct.',
      unlocked: (list) => `Nouveau niveau débloqué, ${list}.`,
      hintsUsed: (n) => `${n} indice${n > 1 ? 's' : ''} utilisé${n > 1 ? 's' : ''}.`,
      chronoScore: (n, s) => `${n} note${n > 1 ? 's' : ''} en ${s} secondes`,
      newRecord: 'Nouveau record, little musician !', currentRecord: (n) => `Ton record actuel est de ${n} notes.`,
      missedTitle: 'Notes à revoir',
      missedItem: (name, clefIn, pos, count) => `<strong>${name}</strong> ${clefIn}, ${pos}${count > 1 ? ` (${count} fois)` : ''}`,
      retry: 'Rejouer', nextLevel: 'Niveau suivant', allLevels: 'Tous les niveaux',
      jumpEyebrow: 'Passer directement',
      jumpText: (p, t, missing) => `Tu te sens à l’aise ? Joue ce niveau directement. Si tu le réussis (${p} sur ${t}), ${missing.length > 1 ? `les niveaux ${fr.list(missing)} seront validés` : `le niveau ${missing[0]} sera validé`}.`,
      jumpChrono: 'Tu peux jouer le défi chrono tout de suite. Il ne valide pas les niveaux précédents.',
      cancel: 'Annuler', tryIt: 'Essayer',
      prev: 'Précédent', next: 'Suivant', practice: (n) => `S’entraîner au niveau ${n}`, nextLesson: 'Leçon suivante', finish: 'Terminer',
      lessonEyebrow: (id, i, n) => `Leçon ${id}, étape ${i} sur ${n}`,
      lessonRead: 'Lue', lessonSteps: (n) => `${n} étapes`,
      lessonAria: (id, title, done) => `Leçon ${id}, ${title}${done ? ' (lue)' : ''}`,
      levelAria: (id, title) => `Niveau ${id}, ${title}`,
      backToLessons: 'Retour aux leçons',
      installBtn: 'Installer doremi', installTitle: 'Installer doremi',
      installIosIntro: 'Sur iPhone et iPad, on installe doremi depuis Safari.',
      installIosSteps: ['Touche le bouton Partager', 'Choisis « Sur l’écran d’accueil ».', 'Touche « Ajouter ».'],
      installIosVoice: 'Attention, sur iPhone et iPad, la réponse à la voix risque de ne pas marcher dans l’app installée. Pour jouer à voix haute, garde doremi ouvert dans Safari.',
      ok: 'Compris', close: 'Fermer',
      voiceNoticeIosApp: 'Dans l’app installée sur iPhone ou iPad, la voix n’est pas disponible. Pour jouer à voix haute, ouvre doremi dans Safari. Ici, réponds avec les boutons.',
      browserTip: 'Pour installer doremi et répondre à la voix, ouvre-le dans Google Chrome ou Safari. Ici, les leçons et les boutons fonctionnent quand même.',
      installCardTitle: 'Emporte doremi partout !',
      installCardText: 'Ajoute l’application à ton écran d’accueil pour t’entraîner quand tu veux.',
      supportText: 'doremi est un projet indépendant et gratuit, dont le code est public. Si cette application vous aide, vous pouvez soutenir son développement et contribuer à la faire évoluer.',
      supportBtn: 'Soutenir doremi',
      supportSoon: 'Le lien de soutien arrive bientôt.',
      feedbackSoon: 'L’envoi des réponses arrive bientôt.',
      feedbackLink: 'Donne ton avis',
      feedbackTitle: 'Donne ton avis',
      feedbackText: 'Réponds à 4 petites questions en touchant un visage. Ton avis aide à améliorer doremi.',
      likertQuestions: ['doremi est facile à utiliser.', 'Les leçons m’aident à comprendre.', 'Le micro comprend bien ce que je dis.', 'J’ai envie de continuer avec doremi.'],
      likertLabels: ['Pas du tout', 'Pas trop', 'Un peu', 'Assez', 'Tout à fait'],
      commentLabel: 'Un mot de plus ? (facultatif)',
      commentPlaceholder: 'Une idée, un bug, une note mal reconnue',
      feedbackSafety: 'Demande à un adulte de t’aider. N’écris pas ton nom, ton adresse ni ton numéro de téléphone.',
      send: 'Envoyer',
      feedbackThanks: 'Merci, little musician ! Tes réponses sont envoyées.',
      feedbackThanksEmail: 'Ton application e-mail va s’ouvrir. Il reste à envoyer le message.',
      feedbackNeedOne: 'Touche au moins un visage, ou écris un mot.',
      feedbackError: 'Pas de connexion. Réessaie plus tard.',
      feedbackOutsideForm: (s) => `Tes réponses sont envoyées sans ton nom à ${s}, un service extérieur à doremi.`,
      feedbackOutsideEmail: 'Tes réponses s’ouvrent dans un e-mail, qui passe par ta messagerie, en dehors de doremi.',
      feedbackSubject: 'doremi, mon avis',
      feedbackBody: (v, lines, c) => `${lines}\n\nUn mot de plus\n${c}\n\n(doremi ${v}, en français)`
    },
    privacy: {
      title: 'Salut, little musician !',
      intro: 'doremi est là pour t’aider à apprendre à lire les notes. Ici, rien n’est enregistré et rien n’est collecté.',
      points: [
        'Tu n’as pas besoin de créer un compte ni de donner ton nom, et il n’y a pas de publicité dans doremi.',
        'Tes étoiles restent seulement sur cet appareil.',
        'Le micro écoute seulement pendant les exercices, pour reconnaître ta réponse. doremi ne garde aucun son.'
      ],
      introCounted: 'doremi est là pour t’aider à apprendre à lire les notes. Ici, rien de personnel n’est enregistré ni collecté.',
      parentsCounted: 'doremi n’a ni compte ni cookie. La progression est gardée dans le navigateur (stockage local) et s’efface avec « Réinitialiser la progression ».',
      parentsTitle: 'Pour les parents et les enseignants',
      parents: [
        'doremi n’a ni serveur, ni compte, ni cookie, ni outil de statistiques. La progression est gardée dans le navigateur (stockage local) et s’efface avec « Réinitialiser la progression ».',
        'La reconnaissance vocale est fournie par le navigateur, pas par doremi. Dans Chrome, le son est envoyé au service en ligne de Google pour être transformé en texte ; dans Safari, il peut passer par le service d’Apple. Pour l’éviter, désactivez la voix (icône micro). On répond alors avec les boutons.',
        'Le site est hébergé sur GitHub Pages. Comme pour tout site web, l’hébergeur reçoit l’adresse IP de connexion.',
        'Une fois installée, l’app garde seulement ses propres fichiers sur l’appareil, pour fonctionner sans Internet (la voix dans Chrome a toujours besoin d’Internet).'
      ],
      parentsFeedback: 'Le questionnaire « Donne ton avis » envoie les réponses, sans nom, à un service de formulaire extérieur à doremi. Merci d’accompagner l’enfant et de ne pas écrire de données personnelles dans le commentaire.',
      parentsSupport: 'Le bouton « Soutenir doremi », destiné aux adultes, ouvre une page de dons extérieure à doremi.',
      langLabel: 'Choisis ta langue',
      ok: 'C’est parti !'
    },
    fig: {
      midC: 'Do central', line: 'ligne', space: 'interligne', leftHand: 'Main gauche', rightHand: 'Main droite',
      capG: 'G est devenu la clé de sol', capF: 'F est devenu la clé de fa',
      capLowG: 'Clé de sol, 4 lignes en plus', capLowF: 'Clé de fa, dans la portée'
    },
    lessons: {
      1: {
        title: 'À quoi sert une clé ?',
        slides: [
          { title: 'Une portée sans clé', body: '<p>Une portée, ce sont <strong>5 lignes</strong> et <strong>4 interlignes</strong> (les espaces entre les lignes). Les notes se placent sur les lignes ou dans les interlignes.</p><p>Mais sans clé, on ne sait pas quelle note est où. Cette ronde peut être n’importe quelle note.</p>' },
          { title: 'La clé donne un repère', body: '<p>La clé se place au début de la portée. Elle donne le nom <strong>d’une seule ligne</strong>.</p><p>Ensuite, on compte ligne, interligne, ligne… chaque position est la note suivante. Do, ré, mi, fa, sol, la, si, puis de nouveau do.</p>' },
          { title: 'Une lettre devenue un dessin', body: '<p>Au Moyen Âge (XI<sup>e</sup> siècle), on écrivait une <strong>lettre</strong> au début d’une ligne pour dire quelle note elle portait. Avec le temps, ces lettres sont devenues des dessins. Le <strong>G</strong> est devenu la clé de sol, le <strong>F</strong> la clé de fa (et le C la clé d’ut, pour do).</p><p>En anglais, les notes ont gardé ces lettres. C D E F G A B = do ré mi fa sol la si.</p>' }
        ]
      },
      2: {
        title: 'La clé de sol',
        slides: [
          { title: 'La ligne du Sol', body: '<p>La clé de sol s’enroule autour de la <strong>2<sup>e</sup> ligne</strong> (on compte toujours les lignes <strong>du bas vers le haut</strong>).</p><p>Une note sur cette ligne est un <strong>Sol</strong>. C’est ton premier repère.</p>' },
          { title: 'Les lignes Mi, Sol, Si, Ré, Fa', body: '<p>De bas en haut, les 5 lignes sont <strong>Mi, Sol, Si, Ré, Fa</strong>.</p><p>D’une ligne à la suivante, on saute une note. Mi (fa) Sol (la) Si…</p>' },
          { title: 'Les interlignes Fa, La, Do, Mi', body: '<p>De bas en haut, les 4 interlignes sont <strong>Fa, La, Do, Mi</strong>.</p><p>Le Do du 3<sup>e</sup> interligne est un bon repère. Retiens-le.</p>' },
          { title: 'Pour les sons aigus', body: '<p>La clé de sol sert aux sons <strong>moyens et aigus</strong>, comme la main droite du piano, les voix de femmes et d’enfants, le violon, la flûte.</p><p>Juste sous la portée, c’est Ré. Juste au-dessus, c’est Sol.</p>' }
        ]
      },
      3: {
        title: 'Pourquoi la clé de fa ?',
        slides: [
          { title: 'Le problème des sons graves', body: '<p>C’est <strong>le même Do</strong>, deux fois. En clé de sol, un son grave tombe très bas. Il faut ajouter beaucoup de <strong>lignes supplémentaires</strong>, et c’est difficile à lire.</p><p>La clé de fa place la portée plus bas. Les sons graves tiennent dans les 5 lignes.</p>' },
          { title: 'Une clé plus ancienne', body: '<p>La clé de fa n’a pas été ajoutée après la clé de sol. Elle est <strong>plus ancienne</strong>. Au Moyen Âge, on utilisait surtout la clé d’ut (do), et on passait à la clé de fa quand la mélodie descendait trop bas. La clé de sol est arrivée plus tard.</p><p>Aujourd’hui, la clé de fa sert à la <strong>main gauche du piano</strong>, aux voix d’hommes graves, au violoncelle, au basson et à la contrebasse.</p>' },
          { title: 'La ligne du Fa', body: '<p>Les deux points de la clé de fa entourent la <strong>4<sup>e</sup> ligne</strong> (en comptant du bas).</p><p>Une note sur cette ligne est un <strong>Fa</strong>. C’est le repère de la clé de fa.</p>' },
          { title: 'Les lignes Sol, Si, Ré, Fa, La', body: '<p>De bas en haut, les 5 lignes sont <strong>Sol, Si, Ré, Fa, La</strong>.</p>' },
          { title: 'Les interlignes La, Do, Mi, Sol', body: '<p>De bas en haut, les 4 interlignes sont <strong>La, Do, Mi, Sol</strong>.</p><p>Le Do du 2<sup>e</sup> interligne est un bon repère.</p>' }
        ]
      },
      4: {
        title: 'Le miroir et les deux mains',
        slides: [
          { title: 'Deux portées, un Do au milieu', body: '<p>Au piano, on lit deux portées en même temps, la clé de sol en haut et la clé de fa en bas.</p><p>Entre les deux, une seule petite ligne, le <strong>Do central</strong>. Il appartient aux deux portées. (En France, on l’appelle aussi Do3 ; en anglais, C4.)</p>' },
          { title: 'Les deux repères sont symétriques', body: '<p>Pars du Do central et monte de 5 notes, Do, Ré, Mi, Fa, <strong>Sol</strong>. Tu arrives sur la ligne de la clé de sol.</p><p>Pars du Do central et descends de 5 notes, Do, Si, La, Sol, <strong>Fa</strong>. Tu arrives sur la ligne de la clé de fa.</p><p>Les deux clés sont le <strong>reflet</strong> l’une de l’autre, de chaque côté du Do.</p>' },
          { title: 'Main droite, main gauche', body: '<p>Pose tes <strong>deux pouces</strong> sur le Do central.</p><p><strong>Main droite</strong> (clé de sol), tes doigts montent Do, Ré, Mi, Fa, Sol. Le petit doigt tombe sur le <strong>Sol</strong>.</p><p><strong>Main gauche</strong> (clé de fa), tes doigts descendent Do, Si, La, Sol, Fa. Le petit doigt tombe sur le <strong>Fa</strong>.</p><p>Tes mains sont en miroir, comme les deux clés.</p>' },
          { title: 'Les paires miroir', body: '<p>À la même distance du Do central, en haut et en bas, <strong>Ré et Si</strong>, <strong>Mi et La</strong>, <strong>Fa et Sol</strong>.</p><table class="mirror-table"><thead><tr><th></th><th>Clé de sol<br><small>du bas vers le haut</small></th><th>Clé de fa<br><small>du haut vers le bas</small></th></tr></thead><tbody><tr><th>Lignes</th><td>Mi Sol Si Ré Fa</td><td>La Fa Ré Si Sol</td></tr><tr><th>Interlignes</th><td>Fa La Do Mi</td><td>Sol Mi Do La</td></tr></tbody></table>' }
        ]
      },
      5: {
        title: 'Trouver le Do',
        slides: [
          { title: 'Partir d’un repère', body: '<p>Pas besoin d’apprendre chaque note par cœur. Retiens quelques <strong>repères sûrs</strong>, puis compte à partir d’eux.</p><p>Le meilleur repère, c’est <strong>le Do</strong>. Voici les 5 Do à connaître, du grave à l’aigu.</p>' },
          { title: 'Les 5 Do', body: '<ol class="slide-list"><li><strong>Do grave</strong>, 2 lignes supplémentaires sous la clé de fa.</li><li><strong>Do de la clé de fa</strong>, 2<sup>e</sup> interligne.</li><li><strong>Do central</strong>, 1 ligne supplémentaire, entre les deux portées.</li><li><strong>Do de la clé de sol</strong>, 3<sup>e</sup> interligne.</li><li><strong>Do aigu</strong>, 2 lignes supplémentaires au-dessus de la clé de sol.</li></ol>' },
          { title: 'La règle de l’octave', body: '<p>D’un Do au Do suivant (une <strong>octave</strong>), on passe toujours d’une ligne à un interligne, ou l’inverse.</p><p>C’est vrai pour toutes les notes. Si tu connais un Do sur une ligne, le Do au-dessus est dans un interligne.</p>' },
          { title: 'Compter depuis le Do', body: '<p>Trouve le Do le plus proche, puis compte une note à la fois. En montant, Do, Ré, Mi… En descendant, Do, Si, La…</p><p>Ici, Do, Si, <strong>La</strong>. Toute note est à <strong>3 pas au plus</strong> d’un Do. Les lignes de la clé (Sol, Fa) sont des repères en plus.</p>' },
          { title: 'Sauter de ligne en ligne', body: '<p>Pour aller plus vite, d’une ligne à la ligne suivante, on saute une note.</p><p>Depuis le Do central, <strong>Do, Mi, Sol, Si, Ré, Fa</strong>. Même chose d’un interligne à l’autre.</p>' }
        ]
      }
    }
  };

  // ------------------------------------------------------------------ ENGLISH
  const en = {
    meta: { htmlLang: 'en', name: 'English', speech: 'en-US', title: 'doremi, read music notes out loud' },
    notes: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
    voiceWords: [
      ['c', 'see', 'sea', 'cee'],
      ['d', 'dee'],
      ['e', 'ee'],
      ['f', 'ef', 'eff'],
      ['g', 'gee', 'ji'],
      ['a', 'ay', 'aye'],
      ['b', 'be', 'bee']
    ],
    fillers: ['um', 'uh', 'er', 'erm', 'hmm', 'mm'],
    carriers: ['it', 's', 'its', 'is', 'note', 'the', 'thats', 'that'],
    phrases: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
    clefs: {
      sol: { label: 'Treble clef', in: 'in the treble clef' },
      fa: { label: 'Bass clef', in: 'in the bass clef' }
    },
    groups: { sol: 'Treble clef', fa: 'Bass clef', both: 'Both clefs' },
    list: listJoin('and'),
    withArticle: (n) => (['A', 'E', 'F'].includes(n) ? `an ${n}` : `a ${n}`),
    ord: (n) => `${n}${['st', 'nd', 'rd'][n - 1] || 'th'}`,
    position(rel) {
      const o = en.ord;
      if (rel >= 0 && rel <= 8) return rel % 2 === 0 ? `${o(rel / 2 + 1)} line` : `${o((rel + 1) / 2)} space`;
      if (rel > 8) {
        const k = rel - 8;
        if (k % 2 === 0) return `${o(k / 2)} ledger line above`;
        return k === 1 ? 'just above the staff' : `above the ${o((k - 1) / 2)} ledger line`;
      }
      const k = -rel;
      if (k % 2 === 0) return `${o(k / 2)} ledger line below`;
      return k === 1 ? 'just below the staff' : `below the ${o((k - 1) / 2)} ledger line`;
    },
    middleC: ', middle C',
    levels: {
      1: { title: 'The lines', tip: 'From bottom to top, the 5 lines are E, G, B, D, F. The treble clef curls around the 2nd line, which is G.' },
      2: { title: 'The spaces', tip: 'From bottom to top, the 4 spaces are F, A, C, E.' },
      3: { title: 'The whole staff', tip: 'Just below the staff is D. Just above is G.' },
      4: { title: 'The lines', tip: 'From bottom to top, the 5 lines are G, B, D, F, A. The two dots of the bass clef sit around the 4th line, which is F.' },
      5: { title: 'The spaces', tip: 'From bottom to top, the 4 spaces are A, C, E, G.' },
      6: { title: 'The whole staff', tip: 'Just below the staff is F. Just above is B.' },
      7: { title: 'The middle C mirror', tip: 'Middle C sits on the small line between the two staves. At the same distance from C, notes mirror each other, D and B, E and A, F and G.' },
      8: { title: 'Ledger lines', tip: 'Find the Cs, 2 ledger lines above the treble clef and 2 ledger lines below the bass clef. Count from there.' },
      9: { title: 'Time challenge', tip: (s, p) => `${s} seconds to get as many right as you can. Each mistake costs ${p} seconds.` }
    },
    ui: {
      tabLessons: 'Lessons', tabExercises: 'Practice', tabsAria: 'Content',
      heroTitle: 'Hey, little musician!',
      heroText: 'Welcome to doremi. You can start with the lessons, or jump straight into practice. In practice, a note appears on the staff. Turn on the microphone and say its name out loud (C, D, E, F, G, A, B), or tap the buttons.',
      tagline: 'Remember, every big talent starts with little steps.',
      reset: 'Reset progress', resetConfirm: 'Click again to erase everything',
      privacyLink: 'Privacy',
      copyright: 'Not for commercial use.',
      back: 'Back', lang: 'Language',
      voiceOn: 'Answer by voice on', voiceOff: 'Answer by voice off',
      voiceNone: 'Speech recognition is not available in this browser',
      soundOn: 'Note sounds on', soundOff: 'Note sounds off',
      voiceNoticeOn: 'The microphone only listens during exercises. In Chrome, the sound goes through Google’s online service.',
      voiceNoticeOff: 'Answer by voice is off (microphone icon at the top). Use the buttons or keys 1 to 7.',
      voiceNoticeNone: 'This browser has no speech recognition (Firefox, for example). To play out loud, open the page in Chrome or Safari. Here, you can answer with the buttons.',
      kbdVoice: 'Say the note name, or use the buttons', kbdKeys: 'Keyboard keys 1 to 7, and H for a hint',
      hint: 'Hint',
      hintText: (clefIn, line, ref) => `${clefIn.charAt(0).toUpperCase() + clefIn.slice(1)}, the ${line} line is <strong>${ref}</strong>. Count from there.`,
      level: (id) => `Level ${id}`,
      jumpTag: 'skip ahead',
      eyebrow: (id, group, tag) => `Level ${id}, ${group}${tag ? ` (${tag})` : ''}`,
      statNote: (i, n) => `Note ${i} / ${n}`,
      statCorrect: (n) => `${n} right`,
      statChrono: (n) => `${n} right`,
      metaNotes: (n) => `${n} notes`, metaSeconds: (n) => `${n} seconds`, metaRecord: (n) => `Best ${n} notes`,
      sectionDone: (d, t) => `${d} / ${t} done`,
      starsAria: (n) => `${n} star${n > 1 ? 's' : ''} out of 3`,
      lockedAria: ' (locked, you can skip to it)',
      answersAria: 'Choose the note name',
      staffAria: (clef) => `${clef}, which note is this?`,
      micListening: 'Listening, say the note name', micStarting: 'Starting the microphone…', micOff: 'Microphone off',
      micRetry: 'Restart the microphone',
      micNoResponse: 'The microphone is not responding. Check the microphone permission, or answer with the buttons.',
      micErrors: {
        'not-allowed': 'Microphone blocked. Allow the microphone for this site, then tap here.',
        'service-not-allowed': 'Speech recognition is blocked by the browser. Answer with the buttons.',
        'audio-capture': 'No microphone found. Answer with the buttons.',
        'network': 'Speech recognition needs the internet. Tap here to try again.',
        'language-not-supported': 'English is not available for voice in this browser.'
      },
      heard: (t) => `Heard “${t}”`,
      heardNothing: 'I didn’t catch that. Say the note a little louder and longer, or say “it’s C”.',
      heardSentence: ', just say the note name',
      heardUnknown: ', that’s not a note name',
      yes: (n) => `Yes, it’s ${n}.`,
      no: (n) => `No, it’s <strong>${n}</strong>.`,
      mirror: (n) => `On the other side of middle C, at the same distance, you find ${n}.`,
      resultPerfect: 'Perfect, little musician!',
      resultPassed: 'Level passed, little musician!',
      resultFailed: (p, t) => `You need ${p} right answers out of ${t} to pass. Read the tip again and have another go.`,
      validated: (list, n) => `You completed ${n > 1 ? 'levels' : 'level'} ${list}.`,
      jumpFailed: 'The earlier levels are still waiting for you, or try skipping ahead again.',
      unlocked: (list) => `New level unlocked, ${list}.`,
      hintsUsed: (n) => `${n} hint${n > 1 ? 's' : ''} used.`,
      chronoScore: (n, s) => `${n} note${n > 1 ? 's' : ''} in ${s} seconds`,
      newRecord: 'New record, little musician!', currentRecord: (n) => `Your current best is ${n} notes.`,
      missedTitle: 'Notes to review',
      missedItem: (name, clefIn, pos, count) => `<strong>${name}</strong> ${clefIn}, ${pos}${count > 1 ? ` (${count} times)` : ''}`,
      retry: 'Play again', nextLevel: 'Next level', allLevels: 'All levels',
      jumpEyebrow: 'Skip ahead',
      jumpText: (p, t, missing) => `Feeling confident? Play this level now. If you pass it (${p} out of ${t}), ${missing.length > 1 ? `levels ${en.list(missing)} will be completed` : `level ${missing[0]} will be completed`}.`,
      jumpChrono: 'You can play the time challenge right away. It doesn’t complete earlier levels.',
      cancel: 'Cancel', tryIt: 'Try it',
      prev: 'Back', next: 'Next', practice: (n) => `Practice level ${n}`, nextLesson: 'Next lesson', finish: 'Finish',
      lessonEyebrow: (id, i, n) => `Lesson ${id}, step ${i} of ${n}`,
      lessonRead: 'Done', lessonSteps: (n) => `${n} steps`,
      lessonAria: (id, title, done) => `Lesson ${id}, ${title}${done ? ' (done)' : ''}`,
      levelAria: (id, title) => `Level ${id}, ${title}`,
      backToLessons: 'Back to lessons',
      installBtn: 'Install doremi', installTitle: 'Install doremi',
      installIosIntro: 'On iPhone and iPad, you install doremi from Safari.',
      installIosSteps: ['Tap the Share button', 'Choose “Add to Home Screen”.', 'Tap “Add”.'],
      installIosVoice: 'Note that on iPhone and iPad, answering by voice may not work in the installed app. To play out loud, keep doremi open in Safari.',
      ok: 'Got it', close: 'Close',
      voiceNoticeIosApp: 'In the installed app on iPhone or iPad, voice is not available. To play out loud, open doremi in Safari. Here, answer with the buttons.',
      browserTip: 'To install doremi and answer by voice, open it in Google Chrome or Safari. Here, the lessons and buttons still work.',
      installCardTitle: 'Take doremi everywhere!',
      installCardText: 'Add the app to your home screen and practise whenever you like.',
      supportText: 'doremi is an independent, free project with public source code. If this app helps you, you can support its development and help it grow.',
      supportBtn: 'Support doremi',
      supportSoon: 'The support link is coming soon.',
      feedbackSoon: 'Sending your answers is coming soon.',
      feedbackLink: 'Tell us what you think',
      feedbackTitle: 'Tell us what you think',
      feedbackText: 'Answer 4 quick questions by tapping a face. Your answers help make doremi better.',
      likertQuestions: ['doremi is easy to use.', 'The lessons help me understand.', 'The microphone understands what I say.', 'I want to keep going with doremi.'],
      likertLabels: ['Not at all', 'Not really', 'A little', 'Quite a lot', 'Totally'],
      commentLabel: 'Anything else? (optional)',
      commentPlaceholder: 'An idea, a bug, a note that wasn’t recognised',
      feedbackSafety: 'Ask a grown-up to help you. Don’t write your name, your address or your phone number.',
      send: 'Send',
      feedbackThanks: 'Thank you, little musician! Your answers have been sent.',
      feedbackThanksEmail: 'Your e-mail app will open. You just need to send the message.',
      feedbackNeedOne: 'Tap at least one face, or write a few words.',
      feedbackError: 'No connection. Please try again later.',
      feedbackOutsideForm: (s) => `Your answers are sent without your name to ${s}, a service outside doremi.`,
      feedbackOutsideEmail: 'Your answers open in an e-mail, which goes through your e-mail app, outside doremi.',
      feedbackSubject: 'doremi feedback',
      feedbackBody: (v, lines, c) => `${lines}\n\nAnything else\n${c}\n\n(doremi ${v}, in English)`
    },
    privacy: {
      title: 'Hey, little musician!',
      intro: 'doremi is here to help you learn to read music. Nothing is recorded and nothing is collected.',
      points: [
        'You don’t need to create an account or give your name, and there are no ads in doremi.',
        'Your stars stay only on this device.',
        'The microphone only listens during exercises, to understand your answer. doremi keeps no sound.'
      ],
      introCounted: 'doremi is here to help you learn to read music. Nothing personal is recorded or collected.',
      parentsCounted: 'doremi has no accounts and no cookies. Progress is kept in the browser (local storage) and is erased with “Reset progress”.',
      parentsTitle: 'For parents and teachers',
      parents: [
        'doremi has no server, no account, no cookies and no analytics. Progress is kept in the browser (local storage) and can be erased with “Reset progress”.',
        'Speech recognition is provided by the browser, not by doremi. In Chrome, the sound is sent to Google’s online service to be turned into text; in Safari, it may go through Apple’s service. To avoid this, turn voice off (microphone icon). Answers are then given with the buttons.',
        'The site is hosted on GitHub Pages. Like any website host, it receives the visitor’s IP address.',
        'Once installed, the app only keeps its own files on the device, so it works without the internet (voice in Chrome still needs the internet).'
      ],
      parentsFeedback: 'The “Tell us what you think” questionnaire sends the answers, without a name, to a form service outside doremi. Please help the child and leave personal details out of the comment.',
      parentsSupport: 'The “Support doremi” button, meant for adults, opens a donation page outside doremi.',
      langLabel: 'Choose your language',
      ok: 'Let’s go!'
    },
    fig: {
      midC: 'Middle C', line: 'line', space: 'space', leftHand: 'Left hand', rightHand: 'Right hand',
      capG: 'G became the treble clef', capF: 'F became the bass clef',
      capLowG: 'Treble clef, 4 extra lines', capLowF: 'Bass clef, inside the staff'
    },
    lessons: {
      1: {
        title: 'What is a clef for?',
        slides: [
          { title: 'A staff without a clef', body: '<p>A staff has <strong>5 lines</strong> and <strong>4 spaces</strong> between them. Notes sit on the lines or in the spaces.</p><p>But without a clef, nobody knows which note is where. This note could be any note.</p>' },
          { title: 'The clef gives a landmark', body: '<p>The clef sits at the start of the staff. It names <strong>just one line</strong>.</p><p>Then you count line, space, line… each position is the next note. C, D, E, F, G, A, B, then C again.</p>' },
          { title: 'A letter that became a drawing', body: '<p>In the Middle Ages (11th century), people wrote a <strong>letter</strong> at the start of a line to show which note it carried. Over time, the letters became drawings. <strong>G</strong> became the treble clef (also called G clef), <strong>F</strong> became the bass clef (F clef).</p><p>That’s why English still names notes with letters. In French and Italian, they are called do, ré, mi, fa, sol, la, si.</p>' }
        ]
      },
      2: {
        title: 'The treble clef',
        slides: [
          { title: 'The G line', body: '<p>The treble clef curls around the <strong>2nd line</strong> (always count lines <strong>from the bottom up</strong>).</p><p>A note on this line is a <strong>G</strong>. That’s your first landmark.</p>' },
          { title: 'The lines E, G, B, D, F', body: '<p>From bottom to top, the 5 lines are <strong>E, G, B, D, F</strong>.</p><p>A popular way to remember is <em>Every Good Boy Deserves Fruit</em>.</p>' },
          { title: 'The spaces F, A, C, E', body: '<p>From bottom to top, the 4 spaces spell <strong>F, A, C, E</strong>, “face”.</p><p>The C in the 3rd space is a good landmark. Remember it.</p>' },
          { title: 'For high sounds', body: '<p>The treble clef is for <strong>middle and high</strong> sounds, like the right hand on the piano, women’s and children’s voices, violin, flute.</p><p>Just below the staff is D. Just above is G.</p>' }
        ]
      },
      3: {
        title: 'Why the bass clef?',
        slides: [
          { title: 'The problem with low sounds', body: '<p>This is <strong>the same C</strong>, twice. In the treble clef, a low sound falls far below the staff. You need lots of <strong>ledger lines</strong>, and it’s hard to read.</p><p>The bass clef moves the staff lower. Low sounds fit inside the 5 lines.</p>' },
          { title: 'An older clef', body: '<p>The bass clef wasn’t added after the treble clef. It is <strong>older</strong>. In the Middle Ages, people mostly used the C clef, and switched to the F clef when the melody went too low. The treble clef came later.</p><p>Today, the bass clef is used for the <strong>left hand on the piano</strong>, low men’s voices, cello, bassoon and double bass.</p>' },
          { title: 'The F line', body: '<p>The two dots of the bass clef sit around the <strong>4th line</strong> (counting from the bottom).</p><p>A note on this line is an <strong>F</strong>. That’s the bass clef’s landmark.</p>' },
          { title: 'The lines G, B, D, F, A', body: '<p>From bottom to top, the 5 lines are <strong>G, B, D, F, A</strong>.</p><p>A popular way to remember is <em>Good Boys Do Fine Always</em>.</p>' },
          { title: 'The spaces A, C, E, G', body: '<p>From bottom to top, the 4 spaces are <strong>A, C, E, G</strong> (<em>All Cows Eat Grass</em>).</p><p>The C in the 2nd space is a good landmark.</p>' }
        ]
      },
      4: {
        title: 'The mirror and your two hands',
        slides: [
          { title: 'Two staves, one C in the middle', body: '<p>On the piano, you read two staves at once, the treble clef on top and the bass clef below.</p><p>Between them is one small line, <strong>middle C</strong>. It belongs to both staves. (Its full name is C4.)</p>' },
          { title: 'The two landmarks are symmetrical', body: '<p>Start on middle C and go up 5 notes, C, D, E, F, <strong>G</strong>. You land on the treble clef line.</p><p>Start on middle C and go down 5 notes, C, B, A, G, <strong>F</strong>. You land on the bass clef line.</p><p>The two clefs are <strong>mirror images</strong> of each other, on each side of C.</p>' },
          { title: 'Right hand, left hand', body: '<p>Put your <strong>two thumbs</strong> on middle C.</p><p><strong>Right hand</strong> (treble clef), your fingers go up C, D, E, F, G. Your little finger lands on <strong>G</strong>.</p><p><strong>Left hand</strong> (bass clef), your fingers go down C, B, A, G, F. Your little finger lands on <strong>F</strong>.</p><p>Your hands are mirror images, just like the two clefs.</p>' },
          { title: 'Mirror pairs', body: '<p>At the same distance from middle C, above and below, <strong>D and B</strong>, <strong>E and A</strong>, <strong>F and G</strong>.</p><table class="mirror-table"><thead><tr><th></th><th>Treble clef<br><small>bottom to top</small></th><th>Bass clef<br><small>top to bottom</small></th></tr></thead><tbody><tr><th>Lines</th><td>E G B D F</td><td>A F D B G</td></tr><tr><th>Spaces</th><td>F A C E</td><td>G E C A</td></tr></tbody></table>' }
        ]
      },
      5: {
        title: 'Find the C',
        slides: [
          { title: 'Start from a landmark', body: '<p>No need to learn every note by heart. Remember a few <strong>safe landmarks</strong>, then count from them.</p><p>The best landmark is <strong>C</strong>. Here are the 5 Cs to know, from low to high.</p>' },
          { title: 'The 5 Cs', body: '<ol class="slide-list"><li><strong>Low C</strong>, 2 ledger lines below the bass clef.</li><li><strong>Bass clef C</strong>, 2nd space.</li><li><strong>Middle C</strong>, 1 ledger line, between the two staves.</li><li><strong>Treble clef C</strong>, 3rd space.</li><li><strong>High C</strong>, 2 ledger lines above the treble clef.</li></ol>' },
          { title: 'The octave rule', body: '<p>From one C to the next (an <strong>octave</strong>), you always go from a line to a space, or the other way round.</p><p>This works for every note. If you know a C on a line, the C above is in a space.</p>' },
          { title: 'Count from C', body: '<p>Find the nearest C, then count one note at a time. Going up, C, D, E… Going down, C, B, A…</p><p>Here, C, B, <strong>A</strong>. Every note is <strong>3 steps or fewer</strong> from a C. The clef lines (G, F) are extra landmarks.</p>' },
          { title: 'Jump from line to line', body: '<p>To go faster, from one line to the next line, you skip one note.</p><p>From middle C, <strong>C, E, G, B, D, F</strong>. Same thing from one space to the next.</p>' }
        ]
      }
    }
  };

  // ------------------------------------------------------------------ DEUTSCH
  const de = {
    meta: { htmlLang: 'de', name: 'Deutsch', speech: 'de-DE', title: 'doremi, Noten laut lesen' },
    notes: ['C', 'D', 'E', 'F', 'G', 'A', 'H'],
    voiceWords: [
      ['c', 'ce', 'zeh', 'tse', 'ze', 'cee'],
      ['d', 'de', 'deh', 'dee'],
      ['e', 'eh', 'ee'],
      ['f', 'ef', 'eff'],
      ['g', 'ge', 'geh', 'gee'],
      ['a', 'aa'],
      ['h', 'ha', 'hah', 'haa']
    ],
    // « äh » devient « ah » sans accent : on ne l'ignore pas, car ce serait trop proche de A
    fillers: ['ahm', 'hm', 'hmm', 'mmh', 'also'],
    carriers: ['das', 'ist', 'ein', 'es', 'note', 'dass'],
    phrases: ['C', 'D', 'E', 'F', 'G', 'A', 'H'],
    clefs: {
      sol: { label: 'Violinschlüssel', in: 'im Violinschlüssel' },
      fa: { label: 'Bassschlüssel', in: 'im Bassschlüssel' }
    },
    groups: { sol: 'Violinschlüssel', fa: 'Bassschlüssel', both: 'Beide Schlüssel' },
    list: listJoin('und'),
    withArticle: (n) => `ein ${n}`,
    ord: (n) => `${n}.`,
    position(rel) {
      if (rel >= 0 && rel <= 8) return rel % 2 === 0 ? `${rel / 2 + 1}. Linie` : `${(rel + 1) / 2}. Zwischenraum`;
      if (rel > 8) {
        const k = rel - 8;
        if (k % 2 === 0) return `${k / 2}. Hilfslinie oben`;
        return k === 1 ? 'direkt über den Notenlinien' : `über der ${(k - 1) / 2}. Hilfslinie`;
      }
      const k = -rel;
      if (k % 2 === 0) return `${k / 2}. Hilfslinie unten`;
      return k === 1 ? 'direkt unter den Notenlinien' : `unter der ${(k - 1) / 2}. Hilfslinie`;
    },
    middleC: ', das mittlere C',
    levels: {
      1: { title: 'Die Linien', tip: 'Von unten nach oben heißen die 5 Linien E, G, H, D, F. Der Violinschlüssel kringelt sich um die 2. Linie, das ist das G.' },
      2: { title: 'Die Zwischenräume', tip: 'Von unten nach oben heißen die 4 Zwischenräume F, A, C, E.' },
      3: { title: 'Das ganze Notensystem', tip: 'Direkt unter den Notenlinien liegt das D, direkt darüber das G.' },
      4: { title: 'Die Linien', tip: 'Von unten nach oben heißen die 5 Linien G, H, D, F, A. Die zwei Punkte des Bassschlüssels liegen um die 4. Linie, das ist das F.' },
      5: { title: 'Die Zwischenräume', tip: 'Von unten nach oben heißen die 4 Zwischenräume A, C, E, G.' },
      6: { title: 'Das ganze Notensystem', tip: 'Direkt unter den Notenlinien liegt das F, direkt darüber das H.' },
      7: { title: 'Der Spiegel am mittleren C', tip: 'Das mittlere C liegt auf der kleinen Linie zwischen den beiden Notensystemen. Im gleichen Abstand vom C spiegeln sich die Noten, D und H, E und A, F und G.' },
      8: { title: 'Hilfslinien', tip: 'Such die Cs, 2 Hilfslinien über dem Violinschlüssel und 2 Hilfslinien unter dem Bassschlüssel. Zähle von dort aus.' },
      9: { title: 'Zeit-Challenge', tip: (s, p) => `${s} Sekunden für so viele richtige Antworten wie möglich. Jeder Fehler kostet ${p} Sekunden.` }
    },
    ui: {
      tabLessons: 'Lektionen', tabExercises: 'Üben', tabsAria: 'Inhalt',
      heroTitle: 'Hallo, little musician!',
      heroText: 'Willkommen bei doremi. Du kannst mit den Lektionen anfangen oder direkt üben. Beim Üben erscheint eine Note auf den Notenlinien. Schalte das Mikrofon ein und sag ihren Namen laut (C, D, E, F, G, A, H), oder tippe auf die Tasten.',
      tagline: 'Denk daran, jedes große Talent beginnt mit kleinen Schritten.',
      reset: 'Fortschritt zurücksetzen', resetConfirm: 'Noch einmal klicken, um alles zu löschen',
      privacyLink: 'Datenschutz',
      copyright: 'Keine kommerzielle Nutzung.',
      back: 'Zurück', lang: 'Sprache',
      voiceOn: 'Antwort per Stimme an', voiceOff: 'Antwort per Stimme aus',
      voiceNone: 'Spracherkennung ist in diesem Browser nicht verfügbar',
      soundOn: 'Notenklang an', soundOff: 'Notenklang aus',
      voiceNoticeOn: 'Das Mikrofon hört nur während der Übungen zu. In Chrome läuft der Ton über den Online-Dienst von Google.',
      voiceNoticeOff: 'Antwort per Stimme ist aus (Mikrofon-Symbol oben). Antworte mit den Tasten oder den Zahlen 1 bis 7.',
      voiceNoticeNone: 'Dieser Browser hat keine Spracherkennung (zum Beispiel Firefox). Um laut zu spielen, öffne die Seite in Chrome oder Safari. Hier kannst du mit den Tasten antworten.',
      kbdVoice: 'Sag den Notennamen oder nutze die Tasten', kbdKeys: 'Tastatur mit den Zahlen 1 bis 7, T für einen Tipp',
      hint: 'Tipp',
      hintText: (clefIn, line, ref) => `${clefIn.charAt(0).toUpperCase() + clefIn.slice(1)} ist die ${line} Linie das <strong>${ref}</strong>. Zähle von dort aus.`,
      level: (id) => `Level ${id}`,
      jumpTag: 'übersprungen',
      eyebrow: (id, group, tag) => `Level ${id}, ${group}${tag ? ` (${tag})` : ''}`,
      statNote: (i, n) => `Note ${i} / ${n}`,
      statCorrect: (n) => `${n} richtig`,
      statChrono: (n) => `${n} richtig`,
      metaNotes: (n) => `${n} Noten`, metaSeconds: (n) => `${n} Sekunden`, metaRecord: (n) => `Rekord ${n} Noten`,
      sectionDone: (d, t) => `${d} / ${t} geschafft`,
      starsAria: (n) => `${n} von 3 Sternen`,
      lockedAria: ' (gesperrt, kann übersprungen werden)',
      answersAria: 'Wähle den Notennamen',
      staffAria: (clef) => `${clef}, welche Note ist das?`,
      micListening: 'Ich höre zu, sag den Notennamen', micStarting: 'Mikrofon wird gestartet…', micOff: 'Mikrofon aus',
      micRetry: 'Mikrofon neu starten',
      micNoResponse: 'Das Mikrofon antwortet nicht. Prüfe die Mikrofon-Erlaubnis oder antworte mit den Tasten.',
      micErrors: {
        'not-allowed': 'Mikrofon blockiert. Erlaube das Mikrofon für diese Seite und tippe dann hier.',
        'service-not-allowed': 'Die Spracherkennung ist im Browser blockiert. Antworte mit den Tasten.',
        'audio-capture': 'Kein Mikrofon gefunden. Antworte mit den Tasten.',
        'network': 'Die Spracherkennung braucht Internet. Tippe hier, um es noch einmal zu versuchen.',
        'language-not-supported': 'Deutsch ist für die Spracheingabe in diesem Browser nicht verfügbar.'
      },
      heard: (t) => `Gehört „${t}“`,
      heardNothing: 'Ich habe nichts verstanden. Sag die Note etwas lauter und länger, oder sag „das ist C“.',
      heardSentence: ', sag nur den Notennamen',
      heardUnknown: ', das ist kein Notenname',
      yes: (n) => `Ja, das ist ${n}.`,
      no: (n) => `Nein, das ist <strong>${n}</strong>.`,
      mirror: (n) => `Auf der anderen Seite des mittleren C, im gleichen Abstand, liegt ${n}.`,
      resultPerfect: 'Fehlerfrei, little musician!',
      resultPassed: 'Level geschafft, little musician!',
      resultFailed: (p, t) => `Du brauchst ${p} richtige Antworten von ${t}. Lies den Tipp noch einmal und versuch es wieder.`,
      validated: (list, n) => `Du hast Level ${list} geschafft.`,
      jumpFailed: 'Die vorherigen Level warten noch auf dich, oder versuch das Überspringen noch einmal.',
      unlocked: (list) => `Neues Level freigeschaltet, ${list}.`,
      hintsUsed: (n) => `${n} ${n === 1 ? 'Tipp' : 'Tipps'} benutzt.`,
      chronoScore: (n, s) => `${n} ${n === 1 ? 'Note' : 'Noten'} in ${s} Sekunden`,
      newRecord: 'Neuer Rekord, little musician!', currentRecord: (n) => `Dein aktueller Rekord liegt bei ${n} Noten.`,
      missedTitle: 'Noten zum Wiederholen',
      missedItem: (name, clefIn, pos, count) => `<strong>${name}</strong> ${clefIn}, ${pos}${count > 1 ? ` (${count}-mal)` : ''}`,
      retry: 'Nochmal', nextLevel: 'Nächstes Level', allLevels: 'Alle Level',
      jumpEyebrow: 'Überspringen',
      jumpText: (p, t, missing) => `Fühlst du dich sicher? Spiel dieses Level sofort. Wenn du es schaffst (${p} von ${t}), ${missing.length > 1 ? `zählen die Level ${de.list(missing)} als geschafft` : `zählt Level ${missing[0]} als geschafft`}.`,
      jumpChrono: 'Du kannst die Zeit-Challenge sofort spielen. Sie zählt nicht für die vorherigen Level.',
      cancel: 'Abbrechen', tryIt: 'Los',
      prev: 'Zurück', next: 'Weiter', practice: (n) => `Level ${n} üben`, nextLesson: 'Nächste Lektion', finish: 'Fertig',
      lessonEyebrow: (id, i, n) => `Lektion ${id}, Schritt ${i} von ${n}`,
      lessonRead: 'Gelesen', lessonSteps: (n) => `${n} Schritte`,
      lessonAria: (id, title, done) => `Lektion ${id}, ${title}${done ? ' (gelesen)' : ''}`,
      levelAria: (id, title) => `Level ${id}, ${title}`,
      backToLessons: 'Zurück zu den Lektionen',
      installBtn: 'doremi installieren', installTitle: 'doremi installieren',
      installIosIntro: 'Auf iPhone und iPad installierst du doremi über Safari.',
      installIosSteps: ['Tippe auf „Teilen“', 'Wähle „Zum Home-Bildschirm“.', 'Tippe auf „Hinzufügen“.'],
      installIosVoice: 'Achtung, auf iPhone und iPad funktioniert die Antwort per Stimme in der installierten App vielleicht nicht. Um laut zu spielen, öffne doremi in Safari.',
      ok: 'Verstanden', close: 'Schließen',
      voiceNoticeIosApp: 'In der installierten App auf iPhone oder iPad gibt es keine Spracheingabe. Um laut zu spielen, öffne doremi in Safari. Hier antwortest du mit den Tasten.',
      browserTip: 'Um doremi zu installieren und per Stimme zu antworten, öffne es in Google Chrome oder Safari. Hier funktionieren die Lektionen und Tasten trotzdem.',
      installCardTitle: 'Nimm doremi überallhin mit!',
      installCardText: 'Leg die App auf deinen Startbildschirm und übe, wann du willst.',
      supportText: 'doremi ist ein unabhängiges, kostenloses Projekt mit öffentlichem Quellcode. Wenn Ihnen diese App hilft, können Sie ihre Entwicklung unterstützen und sie weiterbringen.',
      supportBtn: 'doremi unterstützen',
      supportSoon: 'Der Link zum Unterstützen kommt bald.',
      feedbackSoon: 'Das Senden der Antworten kommt bald.',
      feedbackLink: 'Sag uns deine Meinung',
      feedbackTitle: 'Sag uns deine Meinung',
      feedbackText: 'Beantworte 4 kurze Fragen, indem du auf ein Gesicht tippst. Deine Antworten helfen, doremi besser zu machen.',
      likertQuestions: ['doremi ist leicht zu bedienen.', 'Die Lektionen helfen mir beim Verstehen.', 'Das Mikrofon versteht, was ich sage.', 'Ich möchte mit doremi weitermachen.'],
      likertLabels: ['Gar nicht', 'Eher nicht', 'Ein bisschen', 'Ziemlich', 'Total'],
      commentLabel: 'Noch etwas? (freiwillig)',
      commentPlaceholder: 'Eine Idee, ein Fehler, eine Note, die nicht erkannt wurde',
      feedbackSafety: 'Frag einen Erwachsenen um Hilfe. Schreib nicht deinen Namen, deine Adresse oder deine Telefonnummer.',
      send: 'Senden',
      feedbackThanks: 'Danke, little musician! Deine Antworten wurden gesendet.',
      feedbackThanksEmail: 'Deine E-Mail-App öffnet sich. Du musst die Nachricht nur noch senden.',
      feedbackNeedOne: 'Tippe auf mindestens ein Gesicht oder schreib ein paar Worte.',
      feedbackError: 'Keine Verbindung. Versuch es später noch einmal.',
      feedbackOutsideForm: (s) => `Deine Antworten werden ohne deinen Namen an ${s} gesendet, einen Dienst außerhalb von doremi.`,
      feedbackOutsideEmail: 'Deine Antworten öffnen sich in einer E-Mail, die über dein E-Mail-Programm läuft, außerhalb von doremi.',
      feedbackSubject: 'doremi Feedback',
      feedbackBody: (v, lines, c) => `${lines}\n\nNoch etwas\n${c}\n\n(doremi ${v}, auf Deutsch)`
    },
    privacy: {
      title: 'Hallo, little musician!',
      intro: 'doremi hilft dir, Noten lesen zu lernen. Hier wird nichts aufgenommen und nichts gesammelt.',
      points: [
        'Du brauchst kein Konto und musst deinen Namen nicht angeben. In doremi gibt es keine Werbung.',
        'Deine Sterne bleiben nur auf diesem Gerät.',
        'Das Mikrofon hört nur während der Übungen zu, um deine Antwort zu verstehen. doremi speichert keinen Ton.'
      ],
      introCounted: 'doremi hilft dir, Noten lesen zu lernen. Hier wird nichts Persönliches gespeichert oder gesammelt.',
      parentsCounted: 'doremi hat kein Konto und keine Cookies. Der Fortschritt wird im Browser gespeichert (lokaler Speicher) und lässt sich mit „Fortschritt zurücksetzen“ löschen.',
      parentsTitle: 'Für Eltern und Lehrkräfte',
      parents: [
        'doremi hat keinen Server, kein Konto, keine Cookies und keine Statistik-Tools. Der Fortschritt wird im Browser gespeichert (lokaler Speicher) und lässt sich mit „Fortschritt zurücksetzen“ löschen.',
        'Die Spracherkennung kommt vom Browser, nicht von doremi. In Chrome wird der Ton an den Online-Dienst von Google geschickt und in Text umgewandelt; in Safari kann er über den Dienst von Apple laufen. Wer das vermeiden möchte, schaltet die Stimme aus (Mikrofon-Symbol). Dann wird mit den Tasten geantwortet.',
        'Die Seite liegt auf GitHub Pages. Wie bei jeder Website erhält der Anbieter die IP-Adresse der Besucher.',
        'Installiert speichert die App nur ihre eigenen Dateien auf dem Gerät, damit sie ohne Internet funktioniert (die Stimme in Chrome braucht weiterhin Internet).'
      ],
      parentsFeedback: 'Der Fragebogen „Sag uns deine Meinung“ sendet die Antworten ohne Namen an einen Formular-Dienst außerhalb von doremi. Bitte begleiten Sie das Kind und lassen Sie persönliche Daten im Kommentar weg.',
      parentsSupport: 'Der Button „doremi unterstützen“ richtet sich an Erwachsene und öffnet eine Spendenseite außerhalb von doremi.',
      langLabel: 'Wähle deine Sprache',
      ok: 'Los geht’s!'
    },
    fig: {
      midC: 'mittleres C', line: 'Linie', space: 'Zwischenraum', leftHand: 'Linke Hand', rightHand: 'Rechte Hand',
      capG: 'Aus G wurde der Violinschlüssel', capF: 'Aus F wurde der Bassschlüssel',
      capLowG: 'Violinschlüssel, 4 Hilfslinien', capLowF: 'Bassschlüssel, im System'
    },
    lessons: {
      1: {
        title: 'Wozu ist ein Schlüssel da?',
        slides: [
          { title: 'Notenlinien ohne Schlüssel', body: '<p>Ein Notensystem hat <strong>5 Linien</strong> und <strong>4 Zwischenräume</strong>. Die Noten stehen auf den Linien oder in den Zwischenräumen.</p><p>Aber ohne Schlüssel weiß niemand, welche Note wo ist. Diese Note könnte jede Note sein.</p>' },
          { title: 'Der Schlüssel gibt eine Orientierung', body: '<p>Der Schlüssel steht am Anfang der Notenlinien. Er gibt <strong>einer einzigen Linie</strong> ihren Namen.</p><p>Dann zählst du Linie, Zwischenraum, Linie… jede Stelle ist die nächste Note. C, D, E, F, G, A, H, dann wieder C.</p>' },
          { title: 'Ein Buchstabe wird zum Bild', body: '<p>Im Mittelalter (11. Jahrhundert) schrieb man einen <strong>Buchstaben</strong> an den Anfang einer Linie, um zu zeigen, welche Note dort liegt. Mit der Zeit wurden die Buchstaben zu Bildern. Aus dem <strong>G</strong> wurde der Violinschlüssel (G-Schlüssel), aus dem <strong>F</strong> der Bassschlüssel (F-Schlüssel).</p><p>Im Deutschen heißen die Noten bis heute wie Buchstaben. C D E F G A H. (Statt B sagt man H.)</p>' }
        ]
      },
      2: {
        title: 'Der Violinschlüssel',
        slides: [
          { title: 'Die G-Linie', body: '<p>Der Violinschlüssel kringelt sich um die <strong>2. Linie</strong> (Linien zählt man immer <strong>von unten nach oben</strong>).</p><p>Eine Note auf dieser Linie ist ein <strong>G</strong>. Das ist deine erste Orientierung.</p>' },
          { title: 'Die Linien E, G, H, D, F', body: '<p>Von unten nach oben heißen die 5 Linien <strong>E, G, H, D, F</strong>.</p><p>Von einer Linie zur nächsten überspringst du eine Note. E (F) G (A) H…</p>' },
          { title: 'Die Zwischenräume F, A, C, E', body: '<p>Von unten nach oben heißen die 4 Zwischenräume <strong>F, A, C, E</strong>.</p><p>Das C im 3. Zwischenraum ist eine gute Orientierung. Merk es dir.</p>' },
          { title: 'Für hohe Töne', body: '<p>Der Violinschlüssel ist für <strong>mittlere und hohe</strong> Töne, wie die rechte Hand am Klavier, Frauen- und Kinderstimmen, Geige, Flöte.</p><p>Direkt unter den Notenlinien liegt das D, direkt darüber das G.</p>' }
        ]
      },
      3: {
        title: 'Warum der Bassschlüssel?',
        slides: [
          { title: 'Das Problem mit tiefen Tönen', body: '<p>Das ist <strong>zweimal dasselbe C</strong>. Im Violinschlüssel rutscht ein tiefer Ton weit nach unten. Man braucht viele <strong>Hilfslinien</strong>, und das ist schwer zu lesen.</p><p>Der Bassschlüssel legt das Notensystem tiefer. Die tiefen Töne passen in die 5 Linien.</p>' },
          { title: 'Ein älterer Schlüssel', body: '<p>Der Bassschlüssel kam nicht nach dem Violinschlüssel. Er ist <strong>älter</strong>. Im Mittelalter benutzte man vor allem den C-Schlüssel und wechselte zum F-Schlüssel, wenn die Melodie zu tief wurde. Der Violinschlüssel kam später.</p><p>Heute schreibt man im Bassschlüssel für die <strong>linke Hand am Klavier</strong>, tiefe Männerstimmen, Cello, Fagott und Kontrabass.</p>' },
          { title: 'Die F-Linie', body: '<p>Die zwei Punkte des Bassschlüssels liegen um die <strong>4. Linie</strong> (von unten gezählt).</p><p>Eine Note auf dieser Linie ist ein <strong>F</strong>. Das ist die Orientierung im Bassschlüssel.</p>' },
          { title: 'Die Linien G, H, D, F, A', body: '<p>Von unten nach oben heißen die 5 Linien <strong>G, H, D, F, A</strong>.</p>' },
          { title: 'Die Zwischenräume A, C, E, G', body: '<p>Von unten nach oben heißen die 4 Zwischenräume <strong>A, C, E, G</strong>.</p><p>Das C im 2. Zwischenraum ist eine gute Orientierung.</p>' }
        ]
      },
      4: {
        title: 'Der Spiegel und deine zwei Hände',
        slides: [
          { title: 'Zwei Systeme, ein C in der Mitte', body: '<p>Am Klavier liest du zwei Notensysteme gleichzeitig, oben den Violinschlüssel und unten den Bassschlüssel.</p><p>Dazwischen liegt eine kleine Linie, das <strong>mittlere C</strong>. Es gehört zu beiden Systemen. (Man schreibt es auch c′, „eingestrichenes c“.)</p>' },
          { title: 'Die zwei Orientierungen sind symmetrisch', body: '<p>Geh vom mittleren C aus 5 Noten nach oben, C, D, E, F, <strong>G</strong>. Du landest auf der Linie des Violinschlüssels.</p><p>Geh vom mittleren C aus 5 Noten nach unten, C, H, A, G, <strong>F</strong>. Du landest auf der Linie des Bassschlüssels.</p><p>Die beiden Schlüssel sind <strong>Spiegelbilder</strong>, auf beiden Seiten des C.</p>' },
          { title: 'Rechte Hand, linke Hand', body: '<p>Leg deine <strong>beiden Daumen</strong> auf das mittlere C.</p><p><strong>Rechte Hand</strong> (Violinschlüssel), deine Finger gehen nach oben C, D, E, F, G. Der kleine Finger landet auf dem <strong>G</strong>.</p><p><strong>Linke Hand</strong> (Bassschlüssel), deine Finger gehen nach unten C, H, A, G, F. Der kleine Finger landet auf dem <strong>F</strong>.</p><p>Deine Hände sind Spiegelbilder, genau wie die zwei Schlüssel.</p>' },
          { title: 'Spiegel-Paare', body: '<p>Im gleichen Abstand vom mittleren C, oben und unten, <strong>D und H</strong>, <strong>E und A</strong>, <strong>F und G</strong>.</p><table class="mirror-table"><thead><tr><th></th><th>Violinschlüssel<br><small>von unten nach oben</small></th><th>Bassschlüssel<br><small>von oben nach unten</small></th></tr></thead><tbody><tr><th>Linien</th><td>E G H D F</td><td>A F D H G</td></tr><tr><th>Zwischenräume</th><td>F A C E</td><td>G E C A</td></tr></tbody></table>' }
        ]
      },
      5: {
        title: 'Finde das C',
        slides: [
          { title: 'Von einer Orientierung ausgehen', body: '<p>Du musst nicht jede Note auswendig lernen. Merk dir ein paar <strong>sichere Orientierungspunkte</strong> und zähle von dort aus.</p><p>Der beste Orientierungspunkt ist <strong>das C</strong>. Hier sind die 5 Cs, von tief nach hoch.</p>' },
          { title: 'Die 5 Cs', body: '<ol class="slide-list"><li><strong>Tiefes C</strong>, 2 Hilfslinien unter dem Bassschlüssel.</li><li><strong>C im Bassschlüssel</strong>, 2. Zwischenraum.</li><li><strong>Mittleres C</strong>, 1 Hilfslinie, zwischen den beiden Systemen.</li><li><strong>C im Violinschlüssel</strong>, 3. Zwischenraum.</li><li><strong>Hohes C</strong>, 2 Hilfslinien über dem Violinschlüssel.</li></ol>' },
          { title: 'Die Oktav-Regel', body: '<p>Von einem C zum nächsten (eine <strong>Oktave</strong>) wechselst du immer von einer Linie zu einem Zwischenraum oder umgekehrt.</p><p>Das gilt für alle Noten. Wenn ein C auf einer Linie steht, liegt das C darüber in einem Zwischenraum.</p>' },
          { title: 'Vom C aus zählen', body: '<p>Such das nächste C und zähle dann Note für Note. Nach oben, C, D, E… Nach unten, C, H, A…</p><p>Hier, C, H, <strong>A</strong>. Jede Note ist <strong>höchstens 3 Schritte</strong> von einem C entfernt. Die Schlüssel-Linien (G, F) sind zusätzliche Orientierungspunkte.</p>' },
          { title: 'Von Linie zu Linie springen', body: '<p>Schneller geht es so. Von einer Linie zur nächsten Linie überspringst du eine Note.</p><p>Vom mittleren C aus, <strong>C, E, G, H, D, F</strong>. Genauso von Zwischenraum zu Zwischenraum.</p>' }
        ]
      }
    }
  };

  // ------------------------------------------------------------------ BAHASA INDONESIA
  // Nama nada: solmisasi do re mi fa sol la si (Do = C).
  const id = {
    meta: { htmlLang: 'id', name: 'Bahasa Indonesia', speech: 'id-ID', title: 'doremi, membaca not balok dengan suara' },
    notes: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'],
    voiceWords: [
      ['do', 'doh', 'dou', 'du'],
      ['re', 'reh', 'rei', 'ray', 'rey'],
      ['mi', 'mie', 'mii', 'me'],
      ['fa', 'fah', 'pa', 'va'],
      ['sol', 'sal', 'sold', 'soul', 'sul'],
      ['la', 'lah', 'laa'],
      ['si', 'sih', 'see', 'ci']
    ],
    fillers: ['eh', 'e', 'em', 'emm', 'hmm', 'anu', 'eee'],
    carriers: ['itu', 'ini', 'nada', 'not', 'adalah', 'nadanya'],
    phrases: ['do', 're', 'mi', 'fa', 'sol', 'la', 'si'],
    clefs: {
      sol: { label: 'Kunci G', in: 'pada kunci G' },
      fa: { label: 'Kunci F', in: 'pada kunci F' }
    },
    groups: { sol: 'Kunci G', fa: 'Kunci F', both: 'Dua kunci' },
    list: listJoin('dan'),
    withArticle: (n) => `nada ${n}`,
    ord: (n) => `ke-${n}`,
    position(rel) {
      if (rel >= 0 && rel <= 8) return rel % 2 === 0 ? `garis ke-${rel / 2 + 1}` : `spasi ke-${(rel + 1) / 2}`;
      if (rel > 8) {
        const k = rel - 8;
        if (k % 2 === 0) return `garis bantu ke-${k / 2} di atas`;
        return k === 1 ? 'tepat di atas paranada' : `di atas garis bantu ke-${(k - 1) / 2}`;
      }
      const k = -rel;
      if (k % 2 === 0) return `garis bantu ke-${k / 2} di bawah`;
      return k === 1 ? 'tepat di bawah paranada' : `di bawah garis bantu ke-${(k - 1) / 2}`;
    },
    middleC: ', Do tengah',
    levels: {
      1: { title: 'Garis', tip: 'Dari bawah ke atas, kelima garis adalah Mi, Sol, Si, Re, Fa. Kunci G melingkari garis ke-2, itulah Sol.' },
      2: { title: 'Spasi', tip: 'Dari bawah ke atas, keempat spasi adalah Fa, La, Do, Mi.' },
      3: { title: 'Seluruh paranada', tip: 'Tepat di bawah paranada ada Re, tepat di atasnya ada Sol.' },
      4: { title: 'Garis', tip: 'Dari bawah ke atas, kelima garis adalah Sol, Si, Re, Fa, La. Dua titik kunci F mengapit garis ke-4, itulah Fa.' },
      5: { title: 'Spasi', tip: 'Dari bawah ke atas, keempat spasi adalah La, Do, Mi, Sol.' },
      6: { title: 'Seluruh paranada', tip: 'Tepat di bawah paranada ada Fa, tepat di atasnya ada Si.' },
      7: { title: 'Cermin Do tengah', tip: 'Do tengah ada di garis bantu kecil di antara dua paranada. Dengan jarak yang sama dari Do, nada-nada saling bercermin, Re dan Si, Mi dan La, Fa dan Sol.' },
      8: { title: 'Garis bantu', tip: 'Cari nada Do, 2 garis bantu di atas kunci G dan 2 garis bantu di bawah kunci F. Hitung dari situ.' },
      9: { title: 'Tantangan waktu', tip: (s, p) => `${s} detik untuk menjawab sebanyak mungkin. Setiap salah mengurangi ${p} detik.` }
    },
    ui: {
      tabLessons: 'Pelajaran', tabExercises: 'Latihan', tabsAria: 'Isi',
      heroTitle: 'Halo, Musisi Cilik!',
      heroText: 'Selamat datang di doremi. Kamu bisa mulai dari pelajaran, atau langsung ke latihan. Dalam latihan, sebuah not muncul di paranada. Nyalakan mikrofon dan sebutkan namanya dengan suara (do, re, mi, fa, sol, la, si), atau sentuh tombolnya.',
      tagline: 'Ingat, setiap bakat besar berawal dari langkah kecil.',
      reset: 'Hapus kemajuan', resetConfirm: 'Klik sekali lagi untuk menghapus semuanya',
      privacyLink: 'Privasi',
      copyright: 'Dilarang digunakan untuk tujuan komersial.',
      back: 'Kembali', lang: 'Bahasa',
      voiceOn: 'Jawab dengan suara aktif', voiceOff: 'Jawab dengan suara nonaktif',
      voiceNone: 'Pengenalan suara tidak tersedia di browser ini',
      soundOn: 'Bunyi not aktif', soundOff: 'Bunyi not mati',
      voiceNoticeOn: 'Mikrofon hanya mendengar selama latihan. Di Chrome, suara diproses oleh layanan online Google.',
      voiceNoticeOff: 'Jawab dengan suara nonaktif (ikon mikrofon di atas). Jawab dengan tombol atau angka 1 sampai 7.',
      voiceNoticeNone: 'Browser ini tidak punya pengenalan suara (misalnya Firefox). Untuk bermain dengan suara, buka halaman ini di Chrome atau Safari. Di sini, kamu bisa menjawab dengan tombol.',
      kbdVoice: 'Sebutkan nama nadanya, atau pakai tombol', kbdKeys: 'Keyboard angka 1 sampai 7, P untuk petunjuk',
      hint: 'Petunjuk',
      hintText: (clefIn, line, ref) => `${clefIn.charAt(0).toUpperCase() + clefIn.slice(1)}, garis ${line} adalah <strong>${ref}</strong>. Hitung dari situ.`,
      level: (n) => `Level ${n}`,
      jumpTag: 'lompat langsung',
      eyebrow: (n, group, tag) => `Level ${n}, ${group}${tag ? ` (${tag})` : ''}`,
      statNote: (i, n) => `Not ${i} / ${n}`,
      statCorrect: (n) => `${n} benar`,
      statChrono: (n) => `${n} benar`,
      metaNotes: (n) => `${n} not`, metaSeconds: (n) => `${n} detik`, metaRecord: (n) => `Rekor ${n} not`,
      sectionDone: (d, t) => `${d} / ${t} selesai`,
      starsAria: (n) => `${n} dari 3 bintang`,
      lockedAria: ' (terkunci, bisa dilompati)',
      answersAria: 'Pilih nama nadanya',
      staffAria: (clef) => `${clef}, nada apa ini?`,
      micListening: 'Mendengarkan, sebutkan nama nadanya', micStarting: 'Menyalakan mikrofon…', micOff: 'Mikrofon mati',
      micRetry: 'Nyalakan ulang mikrofon',
      micNoResponse: 'Mikrofon tidak merespons. Periksa izin mikrofon, atau jawab dengan tombol.',
      micErrors: {
        'not-allowed': 'Mikrofon diblokir. Izinkan mikrofon untuk situs ini, lalu sentuh di sini.',
        'service-not-allowed': 'Pengenalan suara diblokir oleh browser. Jawab dengan tombol.',
        'audio-capture': 'Mikrofon tidak ditemukan. Jawab dengan tombol.',
        'network': 'Pengenalan suara butuh internet. Sentuh di sini untuk mencoba lagi.',
        'language-not-supported': 'Bahasa Indonesia tidak tersedia untuk suara di browser ini.'
      },
      heard: (t) => `Terdengar “${t}”`,
      heardNothing: 'Aku belum menangkapnya. Sebutkan nadanya sedikit lebih keras dan lebih panjang (“dooo”), atau katakan “itu do”.',
      heardSentence: ', sebutkan nama nadanya saja',
      heardUnknown: ', itu bukan nama nada',
      yes: (n) => `Ya, ini ${n}.`,
      no: (n) => `Bukan, ini <strong>${n}</strong>.`,
      mirror: (n) => `Di sisi lain Do tengah, dengan jarak yang sama, ada ${n}.`,
      resultPerfect: 'Sempurna, Musisi Cilik!',
      resultPassed: 'Level selesai, Musisi Cilik!',
      resultFailed: (p, t) => `Kamu perlu ${p} jawaban benar dari ${t}. Baca lagi petunjuknya dan coba sekali lagi.`,
      validated: (list, n) => `Level ${list} selesai.`,
      jumpFailed: 'Level sebelumnya masih menunggumu, atau coba melompat lagi.',
      unlocked: (list) => `Level baru terbuka, ${list}.`,
      hintsUsed: (n) => `${n} petunjuk dipakai.`,
      chronoScore: (n, s) => `${n} not dalam ${s} detik`,
      newRecord: 'Rekor baru, Musisi Cilik!', currentRecord: (n) => `Rekor kamu saat ini ${n} not.`,
      missedTitle: 'Not yang perlu diulang',
      missedItem: (name, clefIn, pos, count) => `<strong>${name}</strong> ${clefIn}, ${pos}${count > 1 ? ` (${count} kali)` : ''}`,
      retry: 'Main lagi', nextLevel: 'Level berikutnya', allLevels: 'Semua level',
      jumpEyebrow: 'Lompat langsung',
      jumpText: (p, t, missing) => `Sudah yakin? Mainkan level ini sekarang. Kalau kamu berhasil (${p} dari ${t}), ${missing.length > 1 ? `level ${id.list(missing)} akan dianggap selesai` : `level ${missing[0]} akan dianggap selesai`}.`,
      jumpChrono: 'Kamu bisa langsung memainkan tantangan waktu. Ini tidak menyelesaikan level sebelumnya.',
      cancel: 'Batal', tryIt: 'Coba',
      prev: 'Sebelumnya', next: 'Berikutnya', practice: (n) => `Latihan level ${n}`, nextLesson: 'Pelajaran berikutnya', finish: 'Selesai',
      lessonEyebrow: (n, i, total) => `Pelajaran ${n}, langkah ${i} dari ${total}`,
      lessonRead: 'Selesai dibaca', lessonSteps: (n) => `${n} langkah`,
      lessonAria: (n, title, done) => `Pelajaran ${n}, ${title}${done ? ' (selesai dibaca)' : ''}`,
      levelAria: (n, title) => `Level ${n}, ${title}`,
      backToLessons: 'Kembali ke daftar pelajaran',
      installBtn: 'Pasang doremi', installTitle: 'Pasang doremi',
      installIosIntro: 'Di iPhone dan iPad, doremi dipasang lewat Safari.',
      installIosSteps: ['Sentuh tombol Bagikan', 'Pilih “Tambah ke Layar Utama”.', 'Sentuh “Tambah”.'],
      installIosVoice: 'Perhatian, di iPhone dan iPad, menjawab dengan suara mungkin tidak berfungsi di aplikasi yang sudah dipasang. Untuk bermain dengan suara, buka doremi di Safari.',
      ok: 'Mengerti', close: 'Tutup',
      voiceNoticeIosApp: 'Di aplikasi yang dipasang di iPhone atau iPad, suara tidak tersedia. Untuk bermain dengan suara, buka doremi di Safari. Di sini, jawab dengan tombol.',
      browserTip: 'Untuk memasang doremi dan menjawab dengan suara, buka di Google Chrome atau Safari. Di sini, pelajaran dan tombol tetap bisa dipakai.',
      installCardTitle: 'Bawa doremi ke mana saja!',
      installCardText: 'Tambahkan aplikasi ke layar utama agar kamu bisa berlatih kapan saja.',
      supportText: 'doremi adalah proyek independen dan gratis, dengan kode sumber yang terbuka untuk umum. Jika aplikasi ini bermanfaat, Anda bisa mendukung pengembangannya dan membantunya terus berkembang.',
      supportBtn: 'Dukung doremi',
      supportSoon: 'Tautan dukungan segera hadir.',
      feedbackSoon: 'Pengiriman jawaban segera hadir.',
      feedbackLink: 'Beri tahu pendapatmu',
      feedbackTitle: 'Beri tahu pendapatmu',
      feedbackText: 'Jawab 4 pertanyaan singkat dengan menyentuh salah satu wajah. Jawabanmu membantu membuat doremi lebih baik.',
      likertQuestions: ['doremi mudah dipakai.', 'Pelajarannya membantuku mengerti.', 'Mikrofon mengerti apa yang aku ucapkan.', 'Aku ingin terus belajar dengan doremi.'],
      likertLabels: ['Sama sekali tidak', 'Kurang', 'Sedikit', 'Cukup', 'Sangat'],
      commentLabel: 'Ada lagi? (tidak wajib)',
      commentPlaceholder: 'Ide, kesalahan, atau nada yang tidak dikenali',
      feedbackSafety: 'Minta bantuan orang dewasa. Jangan tulis nama, alamat, atau nomor teleponmu.',
      send: 'Kirim',
      feedbackThanks: 'Terima kasih, Musisi Cilik! Jawabanmu sudah terkirim.',
      feedbackThanksEmail: 'Aplikasi e-mail akan terbuka. Tinggal kirim pesannya.',
      feedbackNeedOne: 'Sentuh minimal satu wajah, atau tulis beberapa kata.',
      feedbackError: 'Tidak ada koneksi. Coba lagi nanti.',
      feedbackOutsideForm: (s) => `Jawabanmu dikirim tanpa namamu ke ${s}, layanan di luar doremi.`,
      feedbackOutsideEmail: 'Jawabanmu terbuka di e-mail, yang lewat aplikasi e-mailmu, di luar doremi.',
      feedbackSubject: 'Masukan doremi',
      feedbackBody: (v, lines, c) => `${lines}\n\nAda lagi\n${c}\n\n(doremi ${v}, Bahasa Indonesia)`
    },
    privacy: {
      title: 'Halo, Musisi Cilik!',
      intro: 'doremi ada untuk membantumu belajar membaca not. Di sini tidak ada yang direkam dan tidak ada data yang dikumpulkan.',
      points: [
        'Kamu tidak perlu membuat akun atau memberikan namamu, dan tidak ada iklan di doremi.',
        'Bintangmu hanya tersimpan di perangkat ini.',
        'Mikrofon hanya mendengar selama latihan, untuk mengenali jawabanmu. doremi tidak menyimpan suara apa pun.'
      ],
      introCounted: 'doremi ada untuk membantumu belajar membaca not. Di sini, tidak ada data pribadi yang disimpan atau dikumpulkan.',
      parentsCounted: 'doremi tidak punya akun dan tidak memakai cookie. Kemajuan disimpan di browser (penyimpanan lokal) dan bisa dihapus dengan “Hapus kemajuan”.',
      parentsTitle: 'Untuk orang tua dan guru',
      parents: [
        'doremi tidak punya server, akun, cookie, atau alat statistik. Kemajuan disimpan di browser (penyimpanan lokal) dan bisa dihapus dengan “Hapus kemajuan”.',
        'Pengenalan suara disediakan oleh browser, bukan oleh doremi. Di Chrome, suara dikirim ke layanan online Google untuk diubah menjadi teks; di Safari, suara bisa melewati layanan Apple. Untuk menghindarinya, matikan suara (ikon mikrofon). Anak lalu menjawab dengan tombol.',
        'Situs ini dihosting di GitHub Pages. Seperti situs web lain, penyedia hosting menerima alamat IP pengunjung.',
        'Setelah dipasang, aplikasi hanya menyimpan file miliknya sendiri di perangkat, agar bisa dipakai tanpa internet (suara di Chrome tetap butuh internet).'
      ],
      parentsFeedback: 'Kuesioner “Beri tahu pendapatmu” mengirim jawaban, tanpa nama, ke layanan formulir di luar doremi. Mohon dampingi anak dan jangan menulis data pribadi di komentar.',
      parentsSupport: 'Tombol “Dukung doremi”, yang ditujukan untuk orang dewasa, membuka halaman donasi di luar doremi.',
      langLabel: 'Pilih bahasamu',
      ok: 'Ayo mulai!'
    },
    fig: {
      midC: 'Do tengah', line: 'garis', space: 'spasi', leftHand: 'Tangan kiri', rightHand: 'Tangan kanan',
      capG: 'G menjadi kunci G', capF: 'F menjadi kunci F',
      capLowG: 'Kunci G, 4 garis bantu', capLowF: 'Kunci F, di dalam paranada'
    },
    lessons: {
      1: {
        title: 'Apa gunanya kunci?',
        slides: [
          { title: 'Paranada tanpa kunci', body: '<p>Paranada terdiri dari <strong>5 garis</strong> dan <strong>4 spasi</strong> (ruang di antara garis). Not diletakkan di atas garis atau di dalam spasi.</p><p>Tapi tanpa kunci, kita tidak tahu not mana ada di mana. Not ini bisa saja nada apa pun.</p>' },
          { title: 'Kunci memberi patokan', body: '<p>Kunci diletakkan di awal paranada. Kunci memberi nama pada <strong>satu garis saja</strong>.</p><p>Setelah itu, kita menghitung garis, spasi, garis… setiap posisi adalah nada berikutnya. Do, re, mi, fa, sol, la, si, lalu do lagi.</p>' },
          { title: 'Huruf yang menjadi gambar', body: '<p>Pada Abad Pertengahan (abad ke-11), orang menulis sebuah <strong>huruf</strong> di awal garis untuk menunjukkan nada di garis itu. Lama-kelamaan huruf itu menjadi gambar. <strong>G</strong> menjadi kunci G, <strong>F</strong> menjadi kunci F (dan C menjadi kunci C).</p><p>Itulah sebabnya nada juga punya nama huruf. C D E F G A B sama dengan do re mi fa sol la si.</p>' }
        ]
      },
      2: {
        title: 'Kunci G',
        slides: [
          { title: 'Garis Sol', body: '<p>Kunci G melingkari <strong>garis ke-2</strong> (garis selalu dihitung <strong>dari bawah ke atas</strong>).</p><p>Not di garis ini adalah <strong>Sol</strong>. Itulah patokan pertamamu.</p>' },
          { title: 'Garis Mi, Sol, Si, Re, Fa', body: '<p>Dari bawah ke atas, kelima garis adalah <strong>Mi, Sol, Si, Re, Fa</strong>.</p><p>Dari satu garis ke garis berikutnya, kita melewati satu nada. Mi (fa) Sol (la) Si…</p>' },
          { title: 'Spasi Fa, La, Do, Mi', body: '<p>Dari bawah ke atas, keempat spasi adalah <strong>Fa, La, Do, Mi</strong>.</p><p>Do di spasi ke-3 adalah patokan yang bagus. Ingat baik-baik.</p>' },
          { title: 'Untuk nada tinggi', body: '<p>Kunci G dipakai untuk nada <strong>sedang dan tinggi</strong>, seperti tangan kanan di piano, suara perempuan dan anak-anak, biola, seruling.</p><p>Tepat di bawah paranada ada Re, tepat di atasnya ada Sol.</p>' }
        ]
      },
      3: {
        title: 'Kenapa ada kunci F?',
        slides: [
          { title: 'Masalah nada rendah', body: '<p>Ini <strong>Do yang sama</strong>, ditulis dua kali. Pada kunci G, nada rendah jatuh jauh ke bawah. Perlu banyak <strong>garis bantu</strong>, dan itu sulit dibaca.</p><p>Kunci F memindahkan paranada ke bawah. Nada rendah muat di dalam 5 garis.</p>' },
          { title: 'Kunci yang lebih tua', body: '<p>Kunci F tidak ditambahkan sesudah kunci G. Kunci F justru <strong>lebih tua</strong>. Pada Abad Pertengahan, orang terutama memakai kunci C, lalu berganti ke kunci F kalau melodinya turun terlalu rendah. Kunci G datang belakangan.</p><p>Sekarang, kunci F dipakai untuk <strong>tangan kiri di piano</strong>, suara laki-laki yang rendah, cello, bassoon, dan kontrabas.</p>' },
          { title: 'Garis Fa', body: '<p>Dua titik kunci F mengapit <strong>garis ke-4</strong> (dihitung dari bawah).</p><p>Not di garis ini adalah <strong>Fa</strong>. Itulah patokan kunci F.</p>' },
          { title: 'Garis Sol, Si, Re, Fa, La', body: '<p>Dari bawah ke atas, kelima garis adalah <strong>Sol, Si, Re, Fa, La</strong>.</p>' },
          { title: 'Spasi La, Do, Mi, Sol', body: '<p>Dari bawah ke atas, keempat spasi adalah <strong>La, Do, Mi, Sol</strong>.</p><p>Do di spasi ke-2 adalah patokan yang bagus.</p>' }
        ]
      },
      4: {
        title: 'Cermin dan kedua tanganmu',
        slides: [
          { title: 'Dua paranada, satu Do di tengah', body: '<p>Di piano, kita membaca dua paranada sekaligus, kunci G di atas dan kunci F di bawah.</p><p>Di antara keduanya ada satu garis kecil, <strong>Do tengah</strong>. Do ini milik kedua paranada. (Nama lengkapnya C4.)</p>' },
          { title: 'Kedua patokan simetris', body: '<p>Mulai dari Do tengah dan naik 5 nada, Do, Re, Mi, Fa, <strong>Sol</strong>. Kamu sampai di garis kunci G.</p><p>Mulai dari Do tengah dan turun 5 nada, Do, Si, La, Sol, <strong>Fa</strong>. Kamu sampai di garis kunci F.</p><p>Kedua kunci adalah <strong>bayangan cermin</strong> satu sama lain, di kiri dan kanan Do.</p>' },
          { title: 'Tangan kanan, tangan kiri', body: '<p>Letakkan <strong>kedua ibu jarimu</strong> di Do tengah.</p><p><strong>Tangan kanan</strong> (kunci G), jari-jarimu naik Do, Re, Mi, Fa, Sol. Kelingkingmu jatuh di <strong>Sol</strong>.</p><p><strong>Tangan kiri</strong> (kunci F), jari-jarimu turun Do, Si, La, Sol, Fa. Kelingkingmu jatuh di <strong>Fa</strong>.</p><p>Kedua tanganmu saling bercermin, sama seperti kedua kunci.</p>' },
          { title: 'Pasangan cermin', body: '<p>Dengan jarak yang sama dari Do tengah, di atas dan di bawah, <strong>Re dan Si</strong>, <strong>Mi dan La</strong>, <strong>Fa dan Sol</strong>.</p><table class="mirror-table"><thead><tr><th></th><th>Kunci G<br><small>dari bawah ke atas</small></th><th>Kunci F<br><small>dari atas ke bawah</small></th></tr></thead><tbody><tr><th>Garis</th><td>Mi Sol Si Re Fa</td><td>La Fa Re Si Sol</td></tr><tr><th>Spasi</th><td>Fa La Do Mi</td><td>Sol Mi Do La</td></tr></tbody></table>' }
        ]
      },
      5: {
        title: 'Temukan Do',
        slides: [
          { title: 'Mulai dari patokan', body: '<p>Kamu tidak perlu menghafal setiap not. Ingat beberapa <strong>patokan yang pasti</strong>, lalu hitung dari situ.</p><p>Patokan terbaik adalah <strong>Do</strong>. Inilah 5 Do yang perlu kamu kenal, dari rendah ke tinggi.</p>' },
          { title: '5 Do', body: '<ol class="slide-list"><li><strong>Do rendah</strong>, 2 garis bantu di bawah kunci F.</li><li><strong>Do pada kunci F</strong>, spasi ke-2.</li><li><strong>Do tengah</strong>, 1 garis bantu, di antara dua paranada.</li><li><strong>Do pada kunci G</strong>, spasi ke-3.</li><li><strong>Do tinggi</strong>, 2 garis bantu di atas kunci G.</li></ol>' },
          { title: 'Aturan oktaf', body: '<p>Dari satu Do ke Do berikutnya (satu <strong>oktaf</strong>), posisinya selalu berpindah dari garis ke spasi, atau sebaliknya.</p><p>Ini berlaku untuk semua not. Kalau sebuah Do ada di garis, Do di atasnya ada di spasi.</p>' },
          { title: 'Hitung dari Do', body: '<p>Cari Do yang paling dekat, lalu hitung satu nada demi satu nada. Naik, Do, Re, Mi… Turun, Do, Si, La…</p><p>Di sini, Do, Si, <strong>La</strong>. Setiap not berjarak <strong>paling banyak 3 langkah</strong> dari sebuah Do. Garis kunci (Sol, Fa) adalah patokan tambahan.</p>' },
          { title: 'Lompat dari garis ke garis', body: '<p>Supaya lebih cepat, dari satu garis ke garis berikutnya, kita melewati satu nada.</p><p>Dari Do tengah, <strong>Do, Mi, Sol, Si, Re, Fa</strong>. Sama juga dari satu spasi ke spasi berikutnya.</p>' }
        ]
      }
    }
  };

  // ------------------------------------------------------------------ 日本語
  // 音名はドレミ（学校で使う呼び方）。ト音記号の「ト」は G、ヘ音記号の「ヘ」は F（日本の音名ハニホヘトイロ）。
  // 子ども向けに、ひらがな多め、小学校低学年の漢字を中心にしています。
  const ja = {
    meta: { htmlLang: 'ja', name: '日本語', speech: 'ja-JP', title: 'doremi、音符を声に出して読もう' },
    notes: ['ド', 'レ', 'ミ', 'ファ', 'ソ', 'ラ', 'シ'],
    // 声の聞きとり：カタカナはひらがなに、のばす音「ー」は消してから比べる（tokenize を参照）
    voiceWords: [
      ['ど', 'どう', 'どぅ', '度', '土', 'do', 'doh'],
      ['れ', 'れい', '例', '礼', 're', 'ray'],
      ['み', 'みい', '見', '身', '実', 'mi', 'me'],
      ['ふぁ', 'ふぁあ', 'は', 'fa', 'far'],
      ['そ', 'そう', '祖', 'so', 'sol', 'soh'],
      ['ら', 'らあ', 'la', 'ra'],
      ['し', 'しい', '4', '四', '死', '詩', '市', '師', 'si', 'shi', 'ti', 'see']
    ],
    fillers: [],
    carriers: [],
    phrases: ['ド', 'レ', 'ミ', 'ファ', 'ソ', 'ラ', 'シ'],
    joiner: '',
    // 日本語は単語のあいだに空白がないので、専用の区切り方を使う
    tokenize(text) {
      let t = String(text).normalize('NFKC').toLowerCase()
        .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
        .replace(/[\s。、，．,.!！?？「」『』…・〜~]/g, '');
      t = t.replace(/^(えーっと|えーと|えっと|あのー|あの|うーん|んー)+/, '')
        .replace(/^(これは|それは|こたえは|答えは)/, '')
        .replace(/(です|でした|だよ|だね|かな|かも|のおと|の音)+$/, '')
        .replace(/ー/g, '');
      if (!t) return [];
      // 「どれ」のように音名が続けて聞こえたときは、音名ごとに分ける
      const words = ja.voiceWords.flat().sort((a, b) => b.length - a.length);
      const parts = [];
      let rest = t;
      while (rest) {
        const w = words.find((x) => rest.startsWith(x));
        if (!w) return [t];
        parts.push(w);
        rest = rest.slice(w.length);
      }
      return parts;
    },
    clefs: {
      sol: { label: 'ト音記号', in: 'ト音記号' },
      fa: { label: 'ヘ音記号', in: 'ヘ音記号' }
    },
    groups: { sol: 'ト音記号', fa: 'ヘ音記号', both: '2つの記号' },
    list: (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join('、')}と${a[a.length - 1]}`),
    withArticle: (n) => n,
    ord: (n) => `下から${n}本目の線`,
    position(rel) {
      if (rel >= 0 && rel <= 8) return rel % 2 === 0 ? `下から${rel / 2 + 1}本目の線` : `下から${(rel + 1) / 2}番目の間`;
      if (rel > 8) {
        const k = rel - 8;
        if (k % 2 === 0) return `上の加線${k / 2}本目`;
        return k === 1 ? '五線のすぐ上' : `上の加線${(k - 1) / 2}本目の上`;
      }
      const k = -rel;
      if (k % 2 === 0) return `下の加線${k / 2}本目`;
      return k === 1 ? '五線のすぐ下' : `下の加線${(k - 1) / 2}本目の下`;
    },
    middleC: '（まん中のド）',
    levels: {
      1: { title: '線', tip: '下から上へ、5本の線はミ、ソ、シ、レ、ファ。ト音記号は下から2本目の線にうずを巻いています。それがソです。' },
      2: { title: '間', tip: '下から上へ、4つの間はファ、ラ、ド、ミ。' },
      3: { title: '五線ぜんぶ', tip: '五線のすぐ下はレ、すぐ上はソ。' },
      4: { title: '線', tip: '下から上へ、5本の線はソ、シ、レ、ファ、ラ。ヘ音記号の2つの点は、下から4本目の線をはさんでいます。それがファです。' },
      5: { title: '間', tip: '下から上へ、4つの間はラ、ド、ミ、ソ。' },
      6: { title: '五線ぜんぶ', tip: '五線のすぐ下はファ、すぐ上はシ。' },
      7: { title: 'まん中のドのかがみ', tip: 'まん中のドは、2つの五線のあいだの小さな線の上にあります。ドから同じだけはなれた音は、かがみ合わせ。レとシ、ミとラ、ファとソ。' },
      8: { title: '加線', tip: 'ドを見つけよう。ト音記号の上に加線2本、ヘ音記号の下に加線2本。そこから数えます。' },
      9: { title: 'タイムチャレンジ', tip: (s, p) => `${s}秒で、できるだけたくさん正解しよう。まちがえると${p}秒へります。` }
    },
    ui: {
      tabLessons: 'レッスン', tabExercises: '練習', tabsAria: '内容',
      heroTitle: 'こんにちは、ちいさな音楽家さん！',
      heroText: 'doremiへようこそ。レッスンから始めても、すぐに練習してもいいよ。練習では、五線に音符が出てきます。マイクをオンにして、音の名前を声に出して言ってね（ド、レ、ミ、ファ、ソ、ラ、シ）。ボタンをタップしてもいいよ。',
      tagline: 'わすれないで。大きな才能も、小さな一歩から始まるよ。',
      reset: '進み具合をリセット', resetConfirm: 'もう一度クリックすると、すべて消えます',
      privacyLink: 'プライバシー',
      copyright: '商用利用はできません。',
      back: 'もどる', lang: '言語',
      voiceOn: '声でこたえる オン', voiceOff: '声でこたえる オフ',
      voiceNone: 'このブラウザでは音声認識が使えません',
      soundOn: '音を鳴らす オン', soundOff: '音を鳴らす オフ',
      voiceNoticeOn: 'マイクは練習のときだけ聞いています。Chromeでは、音声はGoogleのオンラインサービスを通ります。',
      voiceNoticeOff: '声でこたえるはオフです（上のマイクのアイコン）。ボタンか、キーボードの1から7でこたえてね。',
      voiceNoticeNone: 'このブラウザ（たとえばFirefox）には音声認識がありません。声で遊ぶには、ChromeかSafariで開いてね。ここではボタンでこたえられます。',
      kbdVoice: '音の名前を言うか、ボタンを使ってね', kbdKeys: 'キーボードの1から7、Hでヒント',
      hint: 'ヒント',
      hintText: (clefIn, line, ref) => `${clefIn}では、${line}が<strong>${ref}</strong>。そこから数えよう。`,
      level: (id) => `レベル${id}`,
      jumpTag: 'とばして挑戦',
      eyebrow: (id, group, tag) => `レベル${id}、${group}${tag ? `（${tag}）` : ''}`,
      statNote: (i, n) => `問題 ${i} / ${n}`,
      statCorrect: (n) => `正解 ${n}`,
      statChrono: (n) => `正解 ${n}`,
      metaNotes: (n) => `${n}問`, metaSeconds: (n) => `${n}秒`, metaRecord: (n) => `記録 ${n}問`,
      sectionDone: (d, t) => `${d} / ${t} クリア`,
      starsAria: (n) => `星3つのうち${n}つ`,
      lockedAria: '（ロック中、とばして挑戦できます）',
      answersAria: '音の名前をえらんでね',
      staffAria: (clef) => `${clef}、この音はなに？`,
      micListening: '聞いているよ。音の名前を言ってね', micStarting: 'マイクを起動中…', micOff: 'マイク オフ',
      micRetry: 'マイクをもう一度オンにする',
      micNoResponse: 'マイクが反応しません。マイクの許可を確認するか、ボタンでこたえてね。',
      micErrors: {
        'not-allowed': 'マイクがブロックされています。このサイトでマイクを許可して、ここをタップしてね。',
        'service-not-allowed': 'ブラウザが音声認識をブロックしています。ボタンでこたえてね。',
        'audio-capture': 'マイクが見つかりません。ボタンでこたえてね。',
        'network': '音声認識にはインターネットが必要です。ここをタップして、もう一度ためしてね。',
        'language-not-supported': 'このブラウザでは、日本語の音声認識が使えません。'
      },
      heard: (t) => `聞こえた言葉「${t}」`,
      heardNothing: 'うまく聞きとれなかったよ。もう少し大きな声で、長めに言ってみてね（「ドー」）。',
      heardSentence: '、音の名前だけを言ってね',
      heardUnknown: '、音の名前ではないよ',
      yes: (n) => `そう、${n}だよ。`,
      no: (n) => `ちがうよ、<strong>${n}</strong>だよ。`,
      detail: (clef, pos) => `${clef}、${pos}。`,
      mirror: (n) => `まん中のドの反対側、同じだけはなれたところには${n}があるよ。`,
      resultPerfect: 'パーフェクト、ちいさな音楽家さん！',
      resultPassed: 'レベルクリア、ちいさな音楽家さん！',
      resultFailed: (p, t) => `クリアするには、${t}問中${p}問の正解が必要です。ヒントを読みなおして、もう一度やってみよう。`,
      validated: (list) => `レベル${list}をクリアしたよ。`,
      jumpFailed: 'まえのレベルが待っているよ。または、もう一度とばして挑戦してみてね。',
      unlocked: (list) => `新しいレベルが開いたよ、${list}。`,
      hintsUsed: (n) => `ヒントを${n}回使いました。`,
      chronoScore: (n, s) => `${s}秒で${n}問`,
      newRecord: '新記録だよ、ちいさな音楽家さん！', currentRecord: (n) => `いまの記録は${n}問です。`,
      missedTitle: 'ふくしゅうする音',
      missedItem: (name, clefIn, pos, count) => `<strong>${name}</strong>（${clefIn}、${pos}）${count > 1 ? `${count}回` : ''}`,
      retry: 'もう一度', nextLevel: '次のレベル', allLevels: 'すべてのレベル',
      jumpEyebrow: 'とばして挑戦',
      jumpText: (p, t, missing) => `自信がある？ このレベルに今すぐ挑戦しよう。クリアすると（${t}問中${p}問）、レベル${ja.list(missing)}もクリアになります。`,
      jumpChrono: 'タイムチャレンジはすぐに遊べます。まえのレベルはクリアになりません。',
      cancel: 'やめる', tryIt: 'やってみる',
      prev: 'もどる', next: '次へ', practice: (n) => `レベル${n}を練習する`, nextLesson: '次のレッスン', finish: 'おわり',
      lessonEyebrow: (id, i, n) => `レッスン${id}、${n}ステップ中${i}`,
      lessonRead: '読んだ', lessonSteps: (n) => `${n}ステップ`,
      lessonAria: (id, title, done) => `レッスン${id}、${title}${done ? '（読んだ）' : ''}`,
      levelAria: (id, title) => `レベル${id}、${title}`,
      backToLessons: 'レッスン一覧へもどる',
      installBtn: 'doremiをインストール', installTitle: 'doremiをインストール',
      installIosIntro: 'iPhoneとiPadでは、Safariからdoremiをインストールします。',
      installIosSteps: ['共有ボタンをタップ', '「ホーム画面に追加」をえらぶ。', '「追加」をタップ。'],
      installIosVoice: 'iPhoneとiPadでは、インストールしたアプリで声でこたえる機能が動かないことがあります。声で遊ぶときは、Safariでdoremiを開いたままにしてね。',
      ok: 'わかった', close: 'とじる',
      voiceNoticeIosApp: 'iPhoneやiPadのインストールしたアプリでは、声は使えません。声で遊ぶには、Safariでdoremiを開いてね。ここではボタンでこたえてね。',
      browserTip: 'doremiをインストールしたり声でこたえたりするには、Google ChromeかSafariで開いてね。ここでもレッスンとボタンは使えます。',
      installCardTitle: 'doremiをいつでもどこでも！',
      installCardText: 'ホーム画面にアプリを追加して、好きなときに練習しよう。',
      supportText: 'doremiは、独立した無料のプロジェクトで、ソースコードは公開されています。このアプリが役に立ったら、開発を応援して、これからの成長を支えていただけます。',
      supportBtn: 'doremiを応援する',
      supportSoon: '応援用のリンクは準備中です。',
      feedbackSoon: 'こたえの送信は準備中です。',
      feedbackLink: '感想を教えてね',
      feedbackTitle: '感想を教えてね',
      feedbackText: '顔をタップして、4つのかんたんな質問にこたえてね。あなたのこたえが、doremiをもっとよくします。',
      likertQuestions: ['doremiは使いやすい。', 'レッスンでよくわかる。', 'マイクがわたしの言うことをわかってくれる。', 'doremiをこれからも続けたい。'],
      likertLabels: ['ぜんぜん', 'あまり', 'すこし', 'けっこう', 'とても'],
      commentLabel: 'ほかに何かある？（自由に）',
      commentPlaceholder: 'アイデア、不具合、聞きとってもらえなかった音など',
      feedbackSafety: 'おとなの人に手伝ってもらってね。名前、住所、電話番号は書かないでね。',
      send: '送る',
      feedbackThanks: 'ありがとう、ちいさな音楽家さん！こたえを送りました。',
      feedbackThanksEmail: 'メールアプリが開きます。あとはメッセージを送るだけです。',
      feedbackNeedOne: '顔を1つ以上タップするか、ひとこと書いてね。',
      feedbackError: 'インターネットにつながっていません。あとでもう一度ためしてね。',
      feedbackOutsideForm: (s) => `こたえは名前なしで、doremiの外のサービス（${s}）に送られます。`,
      feedbackOutsideEmail: 'こたえはメールで開かれ、doremiの外にあるメールアプリから送られます。',
      feedbackSubject: 'doremiの感想',
      feedbackBody: (v, lines, c) => `${lines}\n\nほかに\n${c}\n\n(doremi ${v}、日本語)`
    },
    privacy: {
      title: 'こんにちは、ちいさな音楽家さん！',
      intro: 'doremiは、音符を読む練習をお手伝いします。ここでは何も録音せず、何も集めません。',
      points: [
        'アカウントを作ったり、名前を入れたりする必要はありません。doremiには広告もありません。',
        'あなたの星は、この端末の中だけに残ります。',
        'マイクは練習のときだけ、こたえを聞きとるために使います。doremiは音を保存しません。'
      ],
      introCounted: 'doremiは、音符を読む練習をお手伝いします。ここでは、個人的なことは何も記録せず、集めません。',
      parentsCounted: 'doremiにはアカウントもクッキーもありません。進み具合はブラウザ（ローカルストレージ）に保存され、「進み具合をリセット」で消せます。',
      parentsTitle: '保護者と先生へ',
      parents: [
        'doremiにはサーバー、アカウント、クッキー、アクセス解析がありません。進み具合はブラウザ（ローカルストレージ）に保存され、「進み具合をリセット」で消せます。',
        '音声認識はdoremiではなくブラウザが行います。Chromeでは、音声はテキストに変換するためにGoogleのオンラインサービスへ送られます。Safariでは、Appleのサービスを通ることがあります。これを避けたい場合は、声の機能をオフにしてください（マイクのアイコン）。その場合はボタンでこたえます。',
        'このサイトはGitHub Pagesで公開されています。一般的なウェブサイトと同じく、ホスティング会社には接続元のIPアドレスが届きます。',
        'インストールすると、アプリはオフラインで動くように自分のファイルだけを端末に保存します（Chromeの声の機能にはインターネットが必要です）。'
      ],
      parentsFeedback: '「感想を教えてね」のアンケートは、こたえを名前なしでdoremiの外のフォームサービスに送ります。お子さまを手伝ってあげて、コメントには個人情報を書かないようにしてください。',
      parentsSupport: '「doremiを応援する」ボタンは大人向けで、doremiの外の寄付ページを開きます。',
      langLabel: '言語をえらんでね',
      ok: 'はじめよう！'
    },
    fig: {
      midC: 'まん中のド', line: '線', space: '間', leftHand: '左手', rightHand: '右手',
      capG: 'G がト音記号に', capF: 'F がヘ音記号に',
      capLowG: 'ト音記号、加線4本', capLowF: 'ヘ音記号、五線の中'
    },
    lessons: {
      1: {
        title: '音部記号は何のため？',
        slides: [
          { title: '記号のない五線', body: '<p>五線には<strong>5本の線</strong>と、そのあいだの<strong>4つの間（かん）</strong>があります。音符は線の上か、間に書きます。</p><p>でも、音部記号がないと、どの音かわかりません。この音符は、どの音にもなれるのです。</p>' },
          { title: '記号が目じるしになる', body: '<p>音部記号は五線のはじめに書きます。記号が名前をつけるのは<strong>1本の線だけ</strong>です。</p><p>あとは、線、間、線…と数えます。ひとつ進むごとに次の音です。ド、レ、ミ、ファ、ソ、ラ、シ、そしてまたド。</p>' },
          { title: '文字が絵になった', body: '<p>中世（11世紀ごろ）、人びとは線のはじめに<strong>アルファベット</strong>を書いて、その線の音を示しました。やがて文字は絵になりました。<strong>G</strong>はト音記号に、<strong>F</strong>はヘ音記号になりました。</p><p>日本の音名では、G は「ト」、F は「ヘ」。だから<strong>ト音記号</strong>、<strong>ヘ音記号</strong>という名前なのです。ドレミは、イタリア語から来た呼び方です。</p>' }
        ]
      },
      2: {
        title: 'ト音記号',
        slides: [
          { title: 'ソの線', body: '<p>ト音記号は<strong>下から2本目の線</strong>にうずを巻いています（線はいつも<strong>下から</strong>数えます）。</p><p>この線の上の音符は<strong>ソ</strong>。これが最初の目じるしです。</p>' },
          { title: '線はミ、ソ、シ、レ、ファ', body: '<p>下から上へ、5本の線は<strong>ミ、ソ、シ、レ、ファ</strong>です。</p><p>線から次の線へは、音をひとつとばします。ミ（ファ）ソ（ラ）シ…</p>' },
          { title: '間はファ、ラ、ド、ミ', body: '<p>下から上へ、4つの間は<strong>ファ、ラ、ド、ミ</strong>です。</p><p>下から3番目の間のドは、よい目じるしです。おぼえておこう。</p>' },
          { title: '高い音のために', body: '<p>ト音記号は<strong>中くらいから高い</strong>音に使います。ピアノの右手、女の人や子どもの声、バイオリン、フルートなどです。</p><p>五線のすぐ下はレ、すぐ上はソです。</p>' }
        ]
      },
      3: {
        title: 'どうしてヘ音記号があるの？',
        slides: [
          { title: '低い音のこまりごと', body: '<p>これは<strong>同じド</strong>を2回書いたものです。ト音記号では、低い音は五線のずっと下になります。<strong>加線</strong>がたくさん必要で、読みにくいのです。</p><p>ヘ音記号を使うと、五線が低い音の場所に移ります。低い音が5本の線の中におさまります。</p>' },
          { title: 'もっと古い記号', body: '<p>ヘ音記号は、ト音記号のあとにできたのではありません。じつは<strong>もっと古い</strong>のです。中世の人びとはおもにハ音記号を使い、メロディーが低くなるとヘ音記号に切りかえました。ト音記号はそのあとに広まりました。</p><p>今、ヘ音記号は<strong>ピアノの左手</strong>、男の人の低い声、チェロ、ファゴット、コントラバスなどに使われます。</p>' },
          { title: 'ファの線', body: '<p>ヘ音記号の2つの点は、<strong>下から4本目の線</strong>をはさんでいます。</p><p>この線の上の音符は<strong>ファ</strong>。これがヘ音記号の目じるしです。</p>' },
          { title: '線はソ、シ、レ、ファ、ラ', body: '<p>下から上へ、5本の線は<strong>ソ、シ、レ、ファ、ラ</strong>です。</p>' },
          { title: '間はラ、ド、ミ、ソ', body: '<p>下から上へ、4つの間は<strong>ラ、ド、ミ、ソ</strong>です。</p><p>下から2番目の間のドは、よい目じるしです。</p>' }
        ]
      },
      4: {
        title: 'かがみと両手',
        slides: [
          { title: '2つの五線と、まん中のド', body: '<p>ピアノでは、2つの五線をいっしょに読みます。上がト音記号、下がヘ音記号です。</p><p>そのあいだに、小さな線が1本あります。それが<strong>まん中のド</strong>。どちらの五線のものでもあります。</p>' },
          { title: '2つの目じるしは上と下で対称', body: '<p>まん中のドから5つ上がります。ド、レ、ミ、ファ、<strong>ソ</strong>。ト音記号の線に着きます。</p><p>まん中のドから5つ下がります。ド、シ、ラ、ソ、<strong>ファ</strong>。ヘ音記号の線に着きます。</p><p>2つの記号は、ドをはさんで<strong>かがみ合わせ</strong>になっています。</p>' },
          { title: '右手と左手', body: '<p><strong>両手の親指</strong>をまん中のドに置きます。</p><p><strong>右手</strong>（ト音記号）は、ド、レ、ミ、ファ、ソと上がります。小指は<strong>ソ</strong>に来ます。</p><p><strong>左手</strong>（ヘ音記号）は、ド、シ、ラ、ソ、ファと下がります。小指は<strong>ファ</strong>に来ます。</p><p>両手も、2つの記号と同じようにかがみ合わせです。</p>' },
          { title: 'かがみのペア', body: '<p>まん中のドから同じだけ上と下にある音は、<strong>レとシ</strong>、<strong>ミとラ</strong>、<strong>ファとソ</strong>です。</p><table class="mirror-table"><thead><tr><th></th><th>ト音記号<br><small>下から上へ</small></th><th>ヘ音記号<br><small>上から下へ</small></th></tr></thead><tbody><tr><th>線</th><td>ミ ソ シ レ ファ</td><td>ラ ファ レ シ ソ</td></tr><tr><th>間</th><td>ファ ラ ド ミ</td><td>ソ ミ ド ラ</td></tr></tbody></table>' }
        ]
      },
      5: {
        title: 'ドを見つけよう',
        slides: [
          { title: '目じるしから始める', body: '<p>すべての音をまる暗記しなくても大丈夫。<strong>たしかな目じるし</strong>をいくつかおぼえて、そこから数えます。</p><p>いちばんの目じるしは<strong>ド</strong>です。低い方から高い方へ、おぼえておきたい5つのドを見てみよう。</p>' },
          { title: '5つのド', body: '<ol class="slide-list"><li><strong>低いド</strong>、ヘ音記号の下に加線2本。</li><li><strong>ヘ音記号のド</strong>、下から2番目の間。</li><li><strong>まん中のド</strong>、2つの五線のあいだの加線1本。</li><li><strong>ト音記号のド</strong>、下から3番目の間。</li><li><strong>高いド</strong>、ト音記号の上に加線2本。</li></ol>' },
          { title: 'オクターブのきまり', body: '<p>あるドから次のドへ（<strong>オクターブ</strong>）進むと、線から間へ、または間から線へと、かならず変わります。</p><p>これはどの音でも同じです。線の上にドがあれば、ひとつ上のドは間にあります。</p>' },
          { title: 'ドから数える', body: '<p>いちばん近いドを見つけて、ひとつずつ数えます。上がるときはド、レ、ミ…、下がるときはド、シ、ラ…</p><p>ここでは、ド、シ、<strong>ラ</strong>。どの音も、ドから<strong>3つ以内</strong>にあります。記号の線（ソとファ）も目じるしになります。</p>' },
          { title: '線から線へジャンプ', body: '<p>もっと速く読むには、線から次の線へ、音をひとつとばします。</p><p>まん中のドからは、<strong>ド、ミ、ソ、シ、レ、ファ</strong>。間から間でも同じです。</p>' }
        ]
      }
    }
  };

  return { fr, en, de, id, ja };
})();
