/* doremi · lire les notes à voix haute (clé de sol et clé de fa)
 * Jeu sans dépendance. On répond en disant le nom de la note (reconnaissance
 * vocale du navigateur, fr-FR) ou avec les boutons. Les notes sont repérées par un "degré" diatonique :
 * degré = octave * 7 + index (Do = 0 ... Si = 6). Le Do central (Do3 en
 * notation française, C4 en notation anglaise) vaut 28.
 */
(() => {
  'use strict';

  // ---------- Constantes ----------
  const NOTE_NAMES = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  const SEMITONES = [0, 2, 4, 5, 7, 9, 11];
  const MIDDLE_C = 28;

  const QUESTIONS_PER_LEVEL = 12;
  const PASS_SCORE = 10;            // 10/12 pour réussir un niveau
  const CHRONO_SECONDS = 60;
  const CHRONO_PENALTY = 2;         // secondes perdues par erreur
  const STORAGE_KEY = 'lecture-notes-fr-v1';

  const CLEFS = {
    sol: { label: 'Clé de sol', bottom: 30, refLine: 2, refName: 'Sol' }, // 1re ligne = Mi
    fa:  { label: 'Clé de fa',  bottom: 18, refLine: 4, refName: 'Fa' }   // 1re ligne = Sol
  };

  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  const LEVELS = [
    {
      id: 1, group: 'Clé de sol', title: 'Les lignes',
      pools: [{ clef: 'sol', steps: [30, 32, 34, 36, 38] }],
      tip: 'Les 5 lignes, de bas en haut : Mi, Sol, Si, Ré, Fa. La clé de sol s’enroule autour de la 2e ligne : c’est le Sol.'
    },
    {
      id: 2, group: 'Clé de sol', title: 'Les interlignes', requires: [1],
      pools: [{ clef: 'sol', steps: [31, 33, 35, 37] }],
      tip: 'Les 4 interlignes, de bas en haut : Fa, La, Do, Mi.'
    },
    {
      id: 3, group: 'Clé de sol', title: 'Toute la portée', requires: [2],
      pools: [{ clef: 'sol', steps: range(29, 39) }],
      tip: 'Juste sous la portée : Ré. Juste au-dessus : Sol.'
    },
    {
      id: 4, group: 'Clé de fa', title: 'Les lignes',
      pools: [{ clef: 'fa', steps: [18, 20, 22, 24, 26] }],
      tip: 'Les 5 lignes, de bas en haut : Sol, Si, Ré, Fa, La. Les deux points de la clé de fa entourent la 4e ligne : c’est le Fa.'
    },
    {
      id: 5, group: 'Clé de fa', title: 'Les interlignes', requires: [4],
      pools: [{ clef: 'fa', steps: [19, 21, 23, 25] }],
      tip: 'Les 4 interlignes, de bas en haut : La, Do, Mi, Sol.'
    },
    {
      id: 6, group: 'Clé de fa', title: 'Toute la portée', requires: [5],
      pools: [{ clef: 'fa', steps: range(17, 27) }],
      tip: 'Juste sous la portée : Fa. Juste au-dessus : Si.'
    },
    {
      id: 7, group: 'Deux clés', title: 'Le miroir du Do central', requires: [3, 6], grand: true,
      pools: [{ clef: 'sol', steps: range(26, 32) }, { clef: 'fa', steps: range(24, 30) }],
      tip: 'Le Do central est sur la ligne supplémentaire entre les deux portées. À même distance du Do, les notes se répondent en miroir : Ré et Si, Mi et La, Fa et Sol.'
    },
    {
      id: 8, group: 'Deux clés', title: 'Lignes supplémentaires', requires: [7], grand: true,
      pools: [{ clef: 'sol', steps: range(26, 42) }, { clef: 'fa', steps: range(14, 30) }],
      tip: 'Repère les Do : 2 lignes supplémentaires au-dessus de la clé de sol, 2 lignes supplémentaires sous la clé de fa. Compte à partir de là.'
    },
    {
      id: 9, group: 'Deux clés', title: 'Défi chrono', requires: [8], grand: true, chrono: true,
      pools: [{ clef: 'sol', steps: range(26, 42) }, { clef: 'fa', steps: range(14, 30) }],
      tip: `${CHRONO_SECONDS} secondes pour un maximum de bonnes réponses. Chaque erreur coûte ${CHRONO_PENALTY} secondes.`
    }
  ];

  // ---------- Sauvegarde (localStorage peut être indisponible) ----------
  const storage = {
    load() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null; }
      catch (e) { return null; }
    },
    save(data) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
      catch (e) { /* mode privé ou stockage bloqué : on continue sans sauvegarde */ }
    }
  };

  const defaultProgress = () => ({ stars: {}, chronoBest: 0, sound: true, voice: true });
  let progress = Object.assign(defaultProgress(), storage.load() || {});
  const saveProgress = () => storage.save(progress);

  // ---------- Outils sur les notes ----------
  const noteIndex = (step) => ((step % 7) + 7) % 7;
  const noteName = (step) => NOTE_NAMES[noteIndex(step)];

  function frequency(step) {
    const octave = Math.floor(step / 7);
    const midi = 12 * (octave + 1) + SEMITONES[noteIndex(step)];
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // "ligne" est féminin (1re), "interligne" est masculin (1er)
  const ordF = (n) => (n === 1 ? '1re' : `${n}e`);
  const ordM = (n) => (n === 1 ? '1er' : `${n}e`);

  function positionLabel(clef, step) {
    const rel = step - CLEFS[clef].bottom;
    let txt;
    if (rel >= 0 && rel <= 8) {
      txt = rel % 2 === 0 ? `${ordF(rel / 2 + 1)} ligne` : `${ordM((rel + 1) / 2)} interligne`;
    } else if (rel > 8) {
      const k = rel - 8;
      if (k % 2 === 0) txt = `${ordF(k / 2)} ligne supplémentaire au-dessus`;
      else txt = k === 1 ? 'juste au-dessus de la portée' : `au-dessus de la ${ordF((k - 1) / 2)} ligne supplémentaire`;
    } else {
      const k = -rel;
      if (k % 2 === 0) txt = `${ordF(k / 2)} ligne supplémentaire en dessous`;
      else txt = k === 1 ? 'juste sous la portée' : `sous la ${ordF((k - 1) / 2)} ligne supplémentaire`;
    }
    if (step === MIDDLE_C) txt += ', le Do central';
    return txt;
  }

  // ---------- Son (Web Audio, créé au premier clic) ----------
  let audioCtx = null;
  function playNote(step) {
    if (!progress.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const t = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = frequency(step);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.95);
    } catch (e) { /* pas d'audio : sans importance */ }
  }

  // ---------- Reconnaissance vocale ----------
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const voiceSupported = !!SpeechRec;
  const voiceOn = () => voiceSupported && progress.voice;

  // Mots acceptés pour chaque note (sans accents, en minuscules). La
  // reconnaissance renvoie souvent un homophone : "mie", "scie", "saule"...
  const VOICE_WORDS = [
    ['do', 'ut', 'dos', 'doh', 'dot', 'deau', 'doe', 'dough'],                 // Do
    ['re', 'rai', 'raie', 'raies', 'rez', 'ray', 'rey', 'rhe', 'res'],         // Ré
    ['mi', 'mie', 'mies', 'mis', 'mit', 'mee', 'me', 'my'],                    // Mi
    ['fa', 'fat', 'fas', 'fah', 'far', 'va'],                                  // Fa
    ['sol', 'sole', 'soles', 'sols', 'saule', 'saules', 'solle', 'sold', 'soul'], // Sol
    ['la', 'las', 'lat', 'lah', 'lac', 'lacs'],                                // La
    ['si', 'six', '6', 'scie', 'scies', 'ci', 'cie', 'sis', 'sy', 'see', 'sea'] // Si
  ];
  const WORD_TO_NOTE = new Map();
  VOICE_WORDS.forEach((words, i) => words.forEach((w) => WORD_TO_NOTE.set(w, i)));

  function tokenize(text) {
    return text.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim().split(' ').filter(Boolean);
  }

  // Petits mots d'hésitation ignorés avant ou après le nom de la note
  const FILLERS = new Set(['euh', 'heu', 'hum', 'hmm', 'mmh', 'bah', 'ben', 'ah', 'oh']);

  // Mode « mot isolé » : on accepte uniquement un nom de note dit seul.
  // Un ou deux jetons au plus (deux pour « l'a » -> « la », « d'eau » -> « deau »).
  // Toute phrase (« c'est un sol ») est refusée. Renvoie l'index de la note, ou -1.
  function matchIsolated(tokens) {
    const words = tokens.filter((t) => !FILLERS.has(t));
    if (words.length === 1 && WORD_TO_NOTE.has(words[0])) return WORD_TO_NOTE.get(words[0]);
    if (words.length === 2 && WORD_TO_NOTE.has(words[0] + words[1])) return WORD_TO_NOTE.get(words[0] + words[1]);
    return -1;
  }

  const countWords = (tokens) => tokens.filter((t) => !FILLERS.has(t)).length;

  // Biais de reconnaissance vers les noms de notes (Chrome récent, expérimental).
  // Sans effet ailleurs ; si le moteur le refuse, on continue sans.
  const PhraseCtor = window.SpeechRecognitionPhrase || null;
  const NOTE_PHRASES = ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'];
  const PHRASE_BOOST = 5;

  const voice = {
    rec: null, running: false, wanted: false, errored: false,
    usePhrases: true,  // passe à false si le moteur refuse le biais
    recreate: false,   // recréer le moteur au prochain redémarrage
    consumed: [],      // nombre de mots déjà traités, par segment de résultat
    watchdog: null, restartId: null
  };

  function setMicStatus(state, text) {
    dom.micStatus.dataset.state = state;
    dom.micStatusText.textContent = text;
  }

  // reason : undefined (entendu), 'unknown' (pas une note), 'sentence' (plusieurs mots)
  function showHeard(text, reason) {
    const clean = text.trim();
    const suffix = reason === 'sentence' ? ' : dis seulement le nom de la note'
      : reason === 'unknown' ? ' : ce n’est pas un nom de note' : '';
    dom.heard.classList.toggle('unknown', !!reason);
    dom.heard.textContent = clean ? `Entendu : « ${clean} »${suffix}` : '';
  }

  function handleVoiceResult(e) {
    for (let r = e.resultIndex; r < e.results.length; r++) {
      const res = e.results[r];
      const text = res[0].transcript;
      const tokens = tokenize(text);
      const from = Math.min(voice.consumed[r] || 0, tokens.length);
      // Seuls les mots dits depuis la dernière réponse comptent
      const fresh = tokens.slice(from);
      const shown = from === 0 ? text : fresh.join(' ');
      if (fresh.length) showHeard(shown);

      // Pendant l'affichage de la correction, on ignore ce qui est dit
      if (currentScreen !== 'game' || game.locked) {
        voice.consumed[r] = tokens.length;
        continue;
      }

      let note = matchIsolated(fresh);
      // Le moteur propose parfois le bon mot en 2e ou 3e choix
      if (note < 0 && res.isFinal && from === 0) {
        for (let a = 1; a < res.length && note < 0; a++) note = matchIsolated(tokenize(res[a].transcript));
      }

      if (note >= 0) {
        voice.consumed[r] = tokens.length;
        answer(note);
      } else if (res.isFinal && fresh.length) {
        voice.consumed[r] = tokens.length;
        showHeard(shown, countWords(fresh) > 2 ? 'sentence' : 'unknown');
      }
      // Résultat provisoire sans note : on attend la suite
    }
  }

  function createRecognizer() {
    const rec = new SpeechRec();
    rec.lang = 'fr-FR';
    rec.continuous = true;
    rec.interimResults = true;   // réponse plus rapide, sans attendre la fin de phrase
    rec.maxAlternatives = 5;     // plus de chances d'avoir le nom de note parmi les choix

    if (voice.usePhrases && PhraseCtor && 'phrases' in rec) {
      try { rec.phrases = NOTE_PHRASES.map((w) => new PhraseCtor(w, PHRASE_BOOST)); }
      catch (err) { voice.usePhrases = false; }
    }

    // Les gestionnaires ignorent un ancien moteur remplacé par un nouveau
    const current = () => rec === voice.rec;

    rec.onstart = () => {
      if (!current()) return;
      clearTimeout(voice.watchdog);
      setMicStatus('on', 'À l’écoute : dis le nom de la note');
    };
    rec.onresult = (e) => { if (current()) handleVoiceResult(e); };
    rec.onerror = (e) => {
      if (!current()) return;
      if (e.error === 'phrases-not-supported') {
        // Le moteur n'accepte pas le biais : on le recrée sans, au redémarrage
        voice.usePhrases = false;
        voice.recreate = true;
        return;
      }
      const fatal = {
        'not-allowed': 'Micro refusé. Autorise le micro pour ce site, puis touche ici.',
        'service-not-allowed': 'Reconnaissance vocale bloquée par le navigateur. Réponds avec les boutons.',
        'audio-capture': 'Aucun micro détecté. Réponds avec les boutons.',
        'network': 'La reconnaissance vocale a besoin d’Internet. Touche ici pour réessayer.',
        'language-not-supported': 'Le français n’est pas disponible pour la voix dans ce navigateur.'
      };
      if (fatal[e.error]) {
        voice.wanted = false;
        voice.errored = true;
        clearTimeout(voice.watchdog);
        setMicStatus('error', fatal[e.error]);
      }
      // "no-speech" et "aborted" ne sont pas graves : onend relance l'écoute
    };
    rec.onend = () => {
      if (!current()) return;
      voice.running = false;
      if (voice.recreate) {
        voice.recreate = false;
        voice.rec = null;
      }
      if (voice.wanted) {
        // Le navigateur coupe l'écoute après un silence : on relance
        voice.restartId = setTimeout(startRecognition, 250);
      } else if (!voice.errored) {
        setMicStatus('off', 'Micro coupé');
      }
    };
    return rec;
  }

  function startRecognition() {
    if (!voice.wanted || voice.running) return;
    voice.rec = voice.rec || createRecognizer();
    voice.consumed = [];
    try {
      voice.rec.start();
      voice.running = true;
    } catch (e) {
      // start() appelé alors que l'écoute tourne déjà : sans conséquence
    }
    clearTimeout(voice.watchdog);
    voice.watchdog = setTimeout(() => {
      if (voice.wanted && dom.micStatus.dataset.state !== 'on') {
        setMicStatus('error', 'Le micro ne répond pas. Vérifie l’autorisation du micro, ou réponds avec les boutons.');
      }
    }, 6000);
  }

  function voiceStart() {
    if (!voiceOn()) return;
    voice.wanted = true;
    voice.errored = false;
    setMicStatus('wait', 'Activation du micro…');
    startRecognition();
  }

  function voiceStop() {
    voice.wanted = false;
    clearTimeout(voice.restartId);
    clearTimeout(voice.watchdog);
    if (voice.rec && voice.running) {
      try { voice.rec.abort(); } catch (e) { /* déjà arrêté */ }
    }
    voice.running = false;
  }

  // ---------- Dessin de la portée (SVG) ----------
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const S = 12;               // écart entre deux lignes, en unités SVG
  const X0 = 8;               // début des lignes
  // Largeur du dessin : plus étroite sur téléphone pour agrandir la portée
  let W = 300, X1 = W - 8, NOTE_X = W * 0.62;
  function setStaffWidth() {
    W = dom.staff.parentElement.clientWidth < 520 ? 200 : 300;
    X1 = W - 8;
    NOTE_X = W * 0.62;
  }

  // Clé de sol : origine sur la ligne du Sol, unités = 1 interligne
  const G_CLEF_PATH = [
    'M 0.25 0.55',
    'C -0.45 0.5, -0.5 -0.55, 0.15 -0.6',
    'C 0.95 -0.6, 1.05 0.95, 0.05 1.0',
    'C -0.95 1.05, -1.35 0.0, -0.75 -0.8',
    'C -0.25 -1.45, 0.55 -2.0, 0.7 -2.9',
    'C 0.8 -3.6, 0.55 -4.3, 0.2 -4.35',
    'C -0.25 -4.35, -0.45 -3.6, -0.3 -2.9',
    'L 0.45 1.75',
    'C 0.52 2.25, 0.2 2.55, -0.15 2.5'
  ].join(' ');

  // Clé de fa : origine sur la ligne du Fa
  const F_CLEF_PATH = 'M 0 -0.05 C 0.05 -0.85, 1.5 -1.15, 1.8 -0.25 C 2.1 0.75, 1.3 1.9, -0.15 2.75';

  function svgEl(name, attrs, parent) {
    const node = document.createElementNS(SVG_NS, name);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    if (parent) parent.appendChild(node);
    return node;
  }

  function layout(grand) {
    const margin = 3 * S + 4;
    if (!grand) {
      const top = margin;
      return { height: top + 4 * S + margin, tops: { sol: top, fa: top } };
    }
    const solTop = margin;
    const faTop = solTop + 4 * S + 5 * S;
    return { height: faTop + 4 * S + margin, tops: { sol: solTop, fa: faTop } };
  }

  // y de la ligne du bas de la portée
  const bottomY = (top) => top + 4 * S;
  const stepY = (clef, top, step) => bottomY(top) - (step - CLEFS[clef].bottom) * (S / 2);

  function drawClef(svg, clef, top) {
    const refY = bottomY(top) - (CLEFS[clef].refLine - 1) * S;
    if (clef === 'sol') {
      const g = svgEl('g', { transform: `translate(${X0 + 1.5 * S} ${refY}) scale(${S})` }, svg);
      svgEl('path', { d: G_CLEF_PATH, class: 'clef', 'stroke-width': 0.17 }, g);
      svgEl('circle', { cx: -0.2, cy: 2.2, r: 0.3, class: 'clef-dot' }, g);
    } else {
      const g = svgEl('g', { transform: `translate(${X0 + 0.9 * S} ${refY}) scale(${S})` }, svg);
      svgEl('path', { d: F_CLEF_PATH, class: 'clef', 'stroke-width': 0.2 }, g);
      svgEl('circle', { cx: 0.05, cy: 0, r: 0.34, class: 'clef-dot' }, g);
      svgEl('circle', { cx: 2.4, cy: -0.5, r: 0.17, class: 'clef-dot' }, g);
      svgEl('circle', { cx: 2.4, cy: 0.5, r: 0.17, class: 'clef-dot' }, g);
    }
  }

  function drawStaff(svg, clef, top, showRef) {
    for (let i = 0; i < 5; i++) {
      const y = top + i * S;
      svgEl('line', { x1: X0, x2: X1, y1: y, y2: y, class: 'staff-line' }, svg);
    }
    if (showRef) {
      const refY = bottomY(top) - (CLEFS[clef].refLine - 1) * S;
      svgEl('line', { x1: X0, x2: X1, y1: refY, y2: refY, class: 'ref-line' }, svg);
      const label = svgEl('text', { x: X1 - 2, y: refY - 4, 'text-anchor': 'end', class: 'ref-label' }, svg);
      label.textContent = CLEFS[clef].refName;
    }
    drawClef(svg, clef, top);
  }

  function drawNote(svg, clef, top, step, state, showName) {
    const g = svgEl('g', { class: `note ${state || ''}` }, svg);
    const bottom = CLEFS[clef].bottom;
    const topLine = bottom + 8;
    const ledgerHalf = 1.15 * S;

    // lignes supplémentaires
    const ledgers = [];
    for (let s = bottom - 2; s >= step; s -= 2) ledgers.push(s);
    for (let s = topLine + 2; s <= step; s += 2) ledgers.push(s);
    ledgers.forEach((s) => {
      const y = stepY(clef, top, s);
      svgEl('line', { x1: NOTE_X - ledgerHalf, x2: NOTE_X + ledgerHalf, y1: y, y2: y, class: 'ledger-line' }, g);
    });

    // ronde
    const y = stepY(clef, top, step);
    svgEl('ellipse', { cx: NOTE_X, cy: y, rx: 0.78 * S, ry: 0.52 * S, class: 'note-head' }, g);
    svgEl('ellipse', {
      cx: NOTE_X, cy: y, rx: 0.42 * S, ry: 0.26 * S,
      transform: `rotate(-40 ${NOTE_X} ${y})`, class: 'note-hole'
    }, g);

    if (showName) {
      const t = svgEl('text', { x: NOTE_X + 1.5 * S, y: y + 5, class: 'note-label' }, g);
      t.textContent = noteName(step);
    }
  }

  function renderStaff(question, opts = {}) {
    const svg = dom.staff;
    setStaffWidth();
    const grand = !!game.level.grand;
    const L = layout(grand);
    svg.innerHTML = '';
    svg.setAttribute('viewBox', `0 0 ${W} ${L.height}`);

    const clefs = grand ? ['sol', 'fa'] : [question.clef];
    clefs.forEach((c) => drawStaff(svg, c, L.tops[c], opts.hint && c === question.clef));

    if (grand) {
      // barre verticale qui relie les deux portées
      svgEl('line', { x1: X0, x2: X0, y1: L.tops.sol, y2: bottomY(L.tops.fa), class: 'staff-line' }, svg);
    }

    drawNote(svg, question.clef, L.tops[question.clef], question.step, opts.state, opts.showName);
    svg.setAttribute('aria-label', `${CLEFS[question.clef].label} : quelle est cette note ?`);
  }

  // ---------- Références DOM ----------
  const $ = (id) => document.getElementById(id);
  const dom = {
    screens: { home: $('screen-home'), game: $('screen-game'), result: $('screen-result') },
    btnHome: $('btn-home'), btnSound: $('btn-sound'), btnVoice: $('btn-voice'), btnReset: $('btn-reset'),
    voiceNotice: $('voice-notice'), voiceBar: $('voice-bar'), micStatus: $('mic-status'),
    micStatusText: $('mic-status-text'), heard: $('heard'), kbdHint: $('kbd-hint'),
    levelGrid: $('level-grid'),
    gameGroup: $('game-group'), gameTitle: $('game-title'), gameTip: $('game-tip'),
    statProgress: $('stat-progress'), statScore: $('stat-score'), statTimer: $('stat-timer'),
    progressFill: $('progress-fill'),
    staff: $('staff'), feedback: $('feedback'), answers: $('answers'), btnHint: $('btn-hint'),
    resultGroup: $('result-group'), resultTitle: $('result-title'), resultStars: $('result-stars'),
    resultScore: $('result-score'), resultMessage: $('result-message'), resultMissed: $('result-missed'),
    btnRetry: $('btn-retry'), btnNext: $('btn-next'), btnMenu: $('btn-menu')
  };

  // ---------- Navigation ----------
  let currentScreen = 'home';
  function showScreen(name) {
    currentScreen = name;
    Object.entries(dom.screens).forEach(([key, el]) => { el.hidden = key !== name; });
    dom.btnHome.hidden = name === 'home';
    window.scrollTo(0, 0);
  }

  // ---------- Progression ----------
  const levelById = (id) => LEVELS.find((l) => l.id === id);
  const isPassed = (id) => (progress.stars[id] || 0) > 0;
  const isUnlocked = (level) => (level.requires || []).every(isPassed);

  function starsFor(score) {
    if (score >= QUESTIONS_PER_LEVEL) return 3;
    if (score >= QUESTIONS_PER_LEVEL - 1) return 2;
    if (score >= PASS_SCORE) return 1;
    return 0;
  }


  // Groupes de niveaux : couleur et icône de section
  const GROUPS = [
    { name: 'Clé de sol', color: 'orange', icon: 'sol' },
    { name: 'Clé de fa', color: 'yellow', icon: 'fa' },
    { name: 'Deux clés', color: 'pink', icon: 'both' }
  ];

  const ICONS = {
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    chrono: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5M12 2.5V6"/></svg>'
  };

  // Icône de clé pour l'en-tête de section, à partir des mêmes tracés que la portée
  function clefIcon(kind) {
    const g = `<path class="clef" d="${G_CLEF_PATH}" stroke-width="0.34"/><circle class="clef-dot" cx="-0.2" cy="2.2" r="0.38"/>`;
    const f = `<path class="clef" d="${F_CLEF_PATH}" stroke-width="0.34"/><circle class="clef-dot" cx="0.05" cy="0" r="0.42"/>` +
      '<circle class="clef-dot" cx="2.4" cy="-0.5" r="0.24"/><circle class="clef-dot" cx="2.4" cy="0.5" r="0.24"/>';
    if (kind === 'sol') return `<svg viewBox="-3.9 -4.8 7.8 7.8" aria-hidden="true">${g}</svg>`;
    if (kind === 'fa') return `<svg viewBox="-1.5 -1.8 5.2 5.2" aria-hidden="true">${f}</svg>`;
    return `<svg viewBox="-1.9 -4.8 7.6 7.6" aria-hidden="true"><g transform="scale(0.85)">${g}</g><g transform="translate(2.3 -1.1) scale(0.75)">${f}</g></svg>`;
  }

  function starsHTML(n) {
    return `<span class="stars" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${'★'.repeat(n)}<span class="off">${'★'.repeat(3 - n)}</span></span>`;
  }

  function levelCard(level) {
    const unlocked = isUnlocked(level);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'level-card';
    btn.disabled = !unlocked;

    let meta;
    if (!unlocked) {
      const needs = level.requires.filter((id) => !isPassed(id)).join(' et ');
      meta = `Réussis d’abord le niveau ${needs}`;
    } else if (level.chrono) {
      meta = progress.chronoBest ? `Record : ${progress.chronoBest} notes` : `${CHRONO_SECONDS} secondes`;
    } else if (progress.stars[level.id]) {
      meta = starsHTML(progress.stars[level.id]);
    } else {
      meta = `${QUESTIONS_PER_LEVEL} notes`;
    }

    const badge = !unlocked ? ICONS.lock : level.chrono ? ICONS.chrono : level.id;
    btn.innerHTML = `
      <span class="level-badge">${badge}</span>
      <span class="level-text">
        <span class="level-name">${level.title}</span>
        <span class="level-meta">${meta}</span>
      </span>`;
    btn.setAttribute('aria-label', `Niveau ${level.id} : ${level.title}${unlocked ? '' : ' (verrouillé)'}`);
    btn.addEventListener('click', () => startLevel(level.id));
    return btn;
  }

  function renderHome() {
    dom.levelGrid.innerHTML = '';
    GROUPS.forEach((group) => {
      const levels = LEVELS.filter((l) => l.group === group.name);
      const done = levels.filter((l) => (l.chrono ? progress.chronoBest > 0 : isPassed(l.id))).length;

      const section = document.createElement('section');
      section.className = 'level-section';
      section.dataset.color = group.color;
      section.innerHTML = `
        <div class="level-section-head">
          <span class="section-icon">${clefIcon(group.icon)}</span>
          <div>
            <h2 class="section-title">${group.name}</h2>
            <p class="section-progress">${done} / ${levels.length} terminé${done > 1 ? 's' : ''}</p>
          </div>
        </div>
        <div class="level-row"></div>`;
      const row = section.querySelector('.level-row');
      levels.forEach((level) => row.appendChild(levelCard(level)));
      dom.levelGrid.appendChild(section);
    });
  }

  // ---------- Partie ----------
  const game = {
    level: null, index: 0, score: 0, question: null, lastKey: null,
    locked: false, hintShown: false, hintsUsed: 0, missed: [],
    timeLeft: 0, timerId: null, advanceId: null, lastTick: 0
  };

  function buildAnswerButtons() {
    dom.answers.innerHTML = '';
    NOTE_NAMES.forEach((name, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'answer-btn';
      btn.dataset.index = i;
      btn.innerHTML = `${name}<span class="key" aria-hidden="true">${i + 1}</span>`;
      btn.addEventListener('click', () => answer(i));
      dom.answers.appendChild(btn);
    });
  }

  function clearTimers() {
    clearInterval(game.timerId);
    clearTimeout(game.advanceId);
    game.timerId = null;
    game.advanceId = null;
  }

  function startLevel(id) {
    clearTimers();
    const level = levelById(id);
    Object.assign(game, {
      level, index: 0, score: 0, question: null, lastKey: null,
      locked: false, hintShown: false, hintsUsed: 0, missed: []
    });

    dom.gameGroup.textContent = `Niveau ${level.id} · ${level.group}`;
    dom.gameTitle.textContent = level.title;
    dom.gameTip.textContent = level.tip;
    dom.statTimer.hidden = !level.chrono;
    dom.statProgress.hidden = !!level.chrono;

    if (level.chrono) {
      game.timeLeft = CHRONO_SECONDS;
      game.lastTick = performance.now();
      game.timerId = setInterval(tickChrono, 100);
      updateTimer();
    }

    showScreen('game');
    updateVoiceUI();
    showHeard('');
    nextQuestion();
    if (voiceOn()) voiceStart();
  }

  function pickQuestion() {
    const all = [];
    game.level.pools.forEach((pool) => pool.steps.forEach((step) => all.push({ clef: pool.clef, step })));
    let q;
    do { q = all[Math.floor(Math.random() * all.length)]; }
    while (all.length > 1 && `${q.clef}${q.step}` === game.lastKey);
    game.lastKey = `${q.clef}${q.step}`;
    return q;
  }

  function nextQuestion() {
    game.question = pickQuestion();
    game.locked = false;
    game.hintShown = false;
    dom.btnHint.disabled = false;
    dom.feedback.className = 'feedback';
    dom.feedback.innerHTML = '&nbsp;';
    dom.answers.querySelectorAll('.answer-btn').forEach((b) => {
      b.disabled = false;
      b.classList.remove('is-correct', 'is-wrong');
    });
    renderStaff(game.question);
    updateStats();
  }

  function updateStats() {
    const lvl = game.level;
    if (lvl.chrono) {
      dom.statScore.textContent = `${game.score} bonne${game.score > 1 ? 's' : ''}`;
      dom.progressFill.style.width = `${(game.timeLeft / CHRONO_SECONDS) * 100}%`;
    } else {
      const shown = Math.min(game.index + 1, QUESTIONS_PER_LEVEL);
      dom.statProgress.textContent = `Note ${shown} / ${QUESTIONS_PER_LEVEL}`;
      dom.statScore.textContent = `${game.score} juste${game.score > 1 ? 's' : ''}`;
      dom.progressFill.style.width = `${(game.index / QUESTIONS_PER_LEVEL) * 100}%`;
    }
  }

  function showHint() {
    if (game.locked || game.hintShown) return;
    game.hintShown = true;
    game.hintsUsed++;
    dom.btnHint.disabled = true;
    renderStaff(game.question, { hint: true });
    const c = CLEFS[game.question.clef];
    dom.feedback.className = 'feedback';
    dom.feedback.innerHTML = `Repère : en ${c.label.toLowerCase()}, la ${ordF(c.refLine)} ligne est le <strong>${c.refName}</strong>. Compte à partir de là.`;
  }

  function answer(i) {
    if (game.locked || currentScreen !== 'game') return;
    game.locked = true;
    const { clef, step } = game.question;
    const correctIndex = noteIndex(step);
    const isCorrect = i === correctIndex;
    const buttons = dom.answers.querySelectorAll('.answer-btn');
    buttons.forEach((b) => { b.disabled = true; });
    buttons[correctIndex].classList.add('is-correct');
    dom.btnHint.disabled = true;

    playNote(step);

    if (isCorrect) {
      game.score++;
      dom.feedback.className = 'feedback good';
      dom.feedback.innerHTML = `Oui, c’est un ${noteName(step)}.`;
    } else {
      buttons[i].classList.add('is-wrong');
      game.missed.push({ clef, step });
      if (game.level.chrono) {
        game.timeLeft = Math.max(0, game.timeLeft - CHRONO_PENALTY);
        updateTimer();
      }
      let detail = `${CLEFS[clef].label}, ${positionLabel(clef, step)}.`;
      const distance = Math.abs(step - MIDDLE_C);
      if (game.level.grand && distance > 0 && distance <= 4) {
        detail += ` Miroir : de l’autre côté du Do central, au même écart, on trouve un ${noteName(2 * MIDDLE_C - step)}.`;
      }
      dom.feedback.className = 'feedback bad';
      dom.feedback.innerHTML = `Non, c’est un <strong>${noteName(step)}</strong>.<span class="detail">${detail}</span>`;
    }

    renderStaff(game.question, { state: isCorrect ? 'correct' : 'wrong', showName: true, hint: game.hintShown });

    game.index++;
    updateStats();

    const delay = game.level.chrono ? (isCorrect ? 350 : 1100) : (isCorrect ? 750 : 2000);
    game.advanceId = setTimeout(() => {
      if (!game.level.chrono && game.index >= QUESTIONS_PER_LEVEL) finishLevel();
      else if (game.level.chrono && game.timeLeft <= 0) finishChrono();
      else nextQuestion();
    }, delay);
  }

  // ---------- Chrono ----------
  function tickChrono() {
    const now = performance.now();
    game.timeLeft = Math.max(0, game.timeLeft - (now - game.lastTick) / 1000);
    game.lastTick = now;
    updateTimer();
    if (game.timeLeft <= 0 && !game.locked) finishChrono();
  }

  function updateTimer() {
    dom.statTimer.textContent = `${Math.ceil(game.timeLeft)} s`;
    dom.statTimer.classList.toggle('low', game.timeLeft <= 10);
    dom.progressFill.style.width = `${(game.timeLeft / CHRONO_SECONDS) * 100}%`;
  }

  // ---------- Résultats ----------
  function renderMissed() {
    dom.resultMissed.innerHTML = '';
    if (!game.missed.length) return;
    const seen = new Map();
    game.missed.forEach((m) => {
      const key = `${m.clef}${m.step}`;
      seen.set(key, { ...m, count: (seen.get(key)?.count || 0) + 1 });
    });
    const items = [...seen.values()]
      .map((m) => `<li><strong>${noteName(m.step)}</strong> en ${CLEFS[m.clef].label.toLowerCase()} : ${positionLabel(m.clef, m.step)}${m.count > 1 ? ` (${m.count} fois)` : ''}</li>`)
      .join('');
    dom.resultMissed.innerHTML = `<h3>Notes à revoir</h3><ul>${items}</ul>`;
  }

  function finishLevel() {
    clearTimers();
    voiceStop();
    const level = game.level;
    const stars = starsFor(game.score);
    const wasUnlockedBefore = LEVELS.filter(isUnlocked).map((l) => l.id);
    if (stars > (progress.stars[level.id] || 0)) {
      progress.stars[level.id] = stars;
      saveProgress();
    }
    const newlyUnlocked = LEVELS.filter((l) => isUnlocked(l) && !wasUnlockedBefore.includes(l.id));

    dom.resultGroup.textContent = `Niveau ${level.id} · ${level.group}`;
    dom.resultTitle.textContent = level.title;
    dom.resultStars.hidden = false;
    dom.resultStars.innerHTML = '★'.repeat(stars) + `<span class="off">${'★'.repeat(3 - stars)}</span>`;
    dom.resultScore.textContent = `${game.score} / ${QUESTIONS_PER_LEVEL}`;

    let msg;
    if (stars === 3) msg = 'Sans faute.';
    else if (stars > 0) msg = 'Niveau réussi.';
    else msg = `Il faut ${PASS_SCORE} bonnes réponses sur ${QUESTIONS_PER_LEVEL} pour réussir. Relis l’astuce et réessaie.`;
    if (newlyUnlocked.length) msg += ` Nouveau niveau débloqué : ${newlyUnlocked.map((l) => `${l.id} (${l.title})`).join(', ')}.`;
    if (game.hintsUsed) msg += ` Indices utilisés : ${game.hintsUsed}.`;
    dom.resultMessage.textContent = msg;

    const next = nextPlayableLevel(level.id);
    dom.btnNext.hidden = !(stars > 0 && next);
    dom.btnNext.onclick = next ? () => startLevel(next.id) : null;

    renderMissed();
    showScreen('result');
  }

  function finishChrono() {
    if (currentScreen !== 'game') return;
    clearTimers();
    voiceStop();
    game.locked = true;
    const isRecord = game.score > (progress.chronoBest || 0);
    if (isRecord) {
      progress.chronoBest = game.score;
      saveProgress();
    }
    dom.resultGroup.textContent = `Niveau ${game.level.id} · ${game.level.group}`;
    dom.resultTitle.textContent = game.level.title;
    dom.resultStars.hidden = true;
    dom.resultScore.textContent = `${game.score} note${game.score > 1 ? 's' : ''} en ${CHRONO_SECONDS} secondes`;
    dom.resultMessage.textContent = isRecord ? 'Nouveau record.' : `Record actuel : ${progress.chronoBest} notes.`;
    dom.btnNext.hidden = true;
    renderMissed();
    showScreen('result');
  }

  // Niveau suivant dans l'ordre, s'il est débloqué
  function nextPlayableLevel(id) {
    return LEVELS.find((l) => l.id > id && isUnlocked(l)) || null;
  }

  // ---------- Événements ----------
  function goHome() {
    clearTimers();
    voiceStop();
    renderHome();
    showScreen('home');
  }

  function updateSoundButton() {
    dom.btnSound.setAttribute('aria-pressed', String(progress.sound));
    dom.btnSound.title = progress.sound ? 'Son des notes : activé' : 'Son des notes : coupé';
  }

  function updateVoiceUI() {
    const on = voiceOn();
    dom.btnVoice.setAttribute('aria-pressed', String(on));
    dom.btnVoice.title = !voiceSupported
      ? 'Reconnaissance vocale indisponible dans ce navigateur'
      : on ? 'Réponse à la voix : activée' : 'Réponse à la voix : désactivée';
    dom.btnVoice.disabled = !voiceSupported;
    dom.voiceBar.hidden = !on;
    dom.kbdHint.textContent = on
      ? 'Dis le nom de la note, ou utilise les boutons'
      : 'Clavier : touches 1 à 7, I pour l’indice';

    if (!voiceSupported) {
      dom.voiceNotice.className = 'voice-notice warn';
      dom.voiceNotice.textContent = 'Ce navigateur ne propose pas la reconnaissance vocale (c’est le cas de Firefox). Pour jouer à voix haute, ouvre la page dans Chrome ou Safari. Ici, tu peux répondre avec les boutons.';
    } else if (on) {
      dom.voiceNotice.className = 'voice-notice';
      dom.voiceNotice.textContent = 'Le micro n’écoute que pendant les exercices. Avec Chrome, le son passe par le service en ligne de Google.';
    } else {
      dom.voiceNotice.className = 'voice-notice';
      dom.voiceNotice.textContent = 'Réponse à la voix désactivée (icône micro en haut) : réponds avec les boutons ou les touches 1 à 7.';
    }
  }

  dom.btnVoice.addEventListener('click', () => {
    progress.voice = !progress.voice;
    saveProgress();
    updateVoiceUI();
    if (currentScreen === 'game') {
      if (voiceOn()) voiceStart(); else voiceStop();
    }
  });

  // Toucher l'indicateur relance le micro avec un moteur neuf
  dom.micStatus.addEventListener('click', () => {
    if (!voiceOn() || currentScreen !== 'game' || dom.micStatus.dataset.state === 'on') return;
    voiceStop();
    voice.rec = null;
    voiceStart();
  });

  dom.btnHome.addEventListener('click', goHome);
  dom.btnMenu.addEventListener('click', goHome);
  dom.btnRetry.addEventListener('click', () => startLevel(game.level.id));
  dom.btnHint.addEventListener('click', showHint);

  dom.btnSound.addEventListener('click', () => {
    progress.sound = !progress.sound;
    saveProgress();
    updateSoundButton();
  });

  // Réinitialisation en deux clics, sans boîte de dialogue
  let resetTimer = null;
  dom.btnReset.addEventListener('click', () => {
    if (!dom.btnReset.classList.contains('confirm')) {
      dom.btnReset.classList.add('confirm');
      dom.btnReset.textContent = 'Cliquer encore pour tout effacer';
      resetTimer = setTimeout(() => {
        dom.btnReset.classList.remove('confirm');
        dom.btnReset.textContent = 'Réinitialiser la progression';
      }, 4000);
      return;
    }
    clearTimeout(resetTimer);
    progress = Object.assign(defaultProgress(), { sound: progress.sound });
    saveProgress();
    dom.btnReset.classList.remove('confirm');
    dom.btnReset.textContent = 'Réinitialiser la progression';
    renderHome();
  });

  document.addEventListener('keydown', (e) => {
    if (currentScreen !== 'game' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key >= '1' && e.key <= '7') {
      e.preventDefault();
      answer(Number(e.key) - 1);
    } else if (e.key === 'i' || e.key === 'I') {
      showHint();
    }
  });

  // Redessine la portée si la largeur de l'écran change
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (currentScreen === 'game' && game.question) {
        const answered = game.locked;
        renderStaff(game.question, answered ? {} : { hint: game.hintShown });
      }
    }, 150);
  });

  // ---------- Démarrage ----------
  buildAnswerButtons();
  updateSoundButton();
  updateVoiceUI();
  renderHome();
  showScreen('home');
})();
