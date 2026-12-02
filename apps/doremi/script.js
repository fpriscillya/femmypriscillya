/* doremi © 2026 My Little Studio. PolyForm Noncommercial 1.0.0, voir LICENSE. */
/* doremi : lire les notes à voix haute (clé de sol et clé de fa)
 * Jeu sans dépendance. Textes dans i18n.js (français, anglais, allemand, indonésien).
 * On répond en disant le nom de la note (reconnaissance vocale du navigateur) ou avec les boutons.
 * Les notes sont repérées par un « degré » diatonique : degré = octave * 7 + index (Do = 0 ... Si = 6).
 * Le Do central (Do3 en notation française, C4 en notation anglaise) vaut 28.
 */
(() => {
  'use strict';

  // ---------- Réglages à modifier ----------
  // Questionnaire « Donne ton avis » (4 questions à visages + commentaire).
  // Réponses envoyées à un formulaire Google : voir README, « Avis des utilisateurs ».
  // Tant que action ET FEEDBACK_EMAIL sont vides, le questionnaire s'ouvre mais l'envoi est « bientôt disponible ».
  const FEEDBACK_GOOGLE_FORM = {
    action: 'https://docs.google.com/forms/d/e/1FAIpQLSf-SmotVq3rz4TtvS1VzCQn49yAWx-zCctxwSKepI_ruLoi1A/formResponse',
    q1: 'entry.2059359699',   // doremi est facile à utiliser
    q2: 'entry.208910656',    // Les leçons m'aident à comprendre
    q3: 'entry.1135899111',   // Le micro comprend bien ce que je dis
    q4: 'entry.2123333104',   // J'ai envie de continuer avec doremi
    comment: 'entry.200581038',
    lang: 'entry.1185272571',
    version: 'entry.275736194'
  };
  const FEEDBACK_SERVICE_NAME = 'Google Forms';   // nom affiché aux enfants et aux parents
  const FEEDBACK_EMAIL = '';      // solution de repli : réponses envoyées par e-mail
  // Lien de dons (Ko-fi conseillé, ou GitHub Sponsors). Vide = « bientôt disponible » dans la fenêtre.
  const SUPPORT_URL = 'https://ko-fi.com/mamoiselle';   // page Ko-fi (ou GitHub Sponsors)
  const APP_VERSION = '1.16';
  // Compteur de visites GoatCounter (sans cookie, sans identifiant). Vide = aucun comptage.
  // Mettre seulement le code choisi sur goatcounter.com : 'doremi' pour https://doremi.goatcounter.com
  const GOATCOUNTER_CODE = 'agentp';

  // ---------- Langues ----------
  const I18N = window.DOREMI_I18N;
  const LANGS = ['fr', 'en', 'de', 'id', 'ja'];
  const HINT_KEYS = { fr: 'i', en: 'h', de: 't', id: 'p' , ja: 'h' };   // touche « indice »

  // ---------- Constantes ----------
  const SEMITONES = [0, 2, 4, 5, 7, 9, 11];
  const MIDDLE_C = 28;
  const QUESTIONS_PER_LEVEL = 12;
  const PASS_SCORE = 10;            // 10/12 pour réussir un niveau
  const CHRONO_SECONDS = 60;
  const CHRONO_PENALTY = 2;         // secondes perdues par erreur
  const STORAGE_KEY = 'lecture-notes-fr-v1';
  // Numéro de la fenêtre de confidentialité : l'augmenter quand son texte change,
  // pour qu'elle s'affiche de nouveau une fois chez tout le monde.
  const PRIVACY_VERSION = 4;

  // bottom : degré de la ligne du bas ; refLine / refStep : ligne repère de la clé
  const CLEFS = {
    sol: { bottom: 30, refLine: 2, refStep: 32 },  // 1re ligne = Mi, repère = Sol
    fa:  { bottom: 18, refLine: 4, refStep: 24 }   // 1re ligne = Sol, repère = Fa
  };

  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  const LEVELS = [
    { id: 1, group: 'sol', pools: [{ clef: 'sol', steps: [30, 32, 34, 36, 38] }] },
    { id: 2, group: 'sol', requires: [1], pools: [{ clef: 'sol', steps: [31, 33, 35, 37] }] },
    { id: 3, group: 'sol', requires: [2], pools: [{ clef: 'sol', steps: range(29, 39) }] },
    { id: 4, group: 'fa', pools: [{ clef: 'fa', steps: [18, 20, 22, 24, 26] }] },
    { id: 5, group: 'fa', requires: [4], pools: [{ clef: 'fa', steps: [19, 21, 23, 25] }] },
    { id: 6, group: 'fa', requires: [5], pools: [{ clef: 'fa', steps: range(17, 27) }] },
    { id: 7, group: 'both', requires: [3, 6], grand: true, pools: [{ clef: 'sol', steps: range(26, 32) }, { clef: 'fa', steps: range(24, 30) }] },
    { id: 8, group: 'both', requires: [7], grand: true, pools: [{ clef: 'sol', steps: range(26, 42) }, { clef: 'fa', steps: range(14, 30) }] },
    { id: 9, group: 'both', requires: [8], grand: true, chrono: true, pools: [{ clef: 'sol', steps: range(26, 42) }, { clef: 'fa', steps: range(14, 30) }] }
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

  const defaultProgress = () => ({
    stars: {}, chronoBest: 0, sound: true, voice: true, lessons: {}, tab: null, lang: null, privacySeen: false
  });
  let progress = Object.assign(defaultProgress(), storage.load() || {});
  const saveProgress = () => storage.save(progress);

  function detectLang() {
    let l = (navigator.language || '').slice(0, 2).toLowerCase();
    if (l === 'in') l = 'id';   // ancien code de l'indonésien
    return LANGS.includes(l) ? l : 'en';
  }
  let lang = LANGS.includes(progress.lang) ? progress.lang : detectLang();
  const T = () => I18N[lang];      // toute la langue
  const U = () => I18N[lang].ui;   // textes de l'interface

  // ---------- Outils sur les notes ----------
  const noteIndex = (step) => ((step % 7) + 7) % 7;
  const noteName = (step) => T().notes[noteIndex(step)];
  const clefLabel = (clef) => T().clefs[clef].label;
  const clefIn = (clef) => T().clefs[clef].in;
  const positionLabel = (clef, step) =>
    T().position(step - CLEFS[clef].bottom) + (step === MIDDLE_C ? T().middleC : '');
  const levelTitle = (level) => T().levels[level.id].title;
  const levelTip = (level) => {
    const tip = T().levels[level.id].tip;
    return typeof tip === 'function' ? tip(CHRONO_SECONDS, CHRONO_PENALTY) : tip;
  };

  function frequency(step) {
    const octave = Math.floor(step / 7);
    const midi = 12 * (octave + 1) + SEMITONES[noteIndex(step)];
    return 440 * Math.pow(2, (midi - 69) / 12);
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

  // Mots acceptés et mots d'hésitation : dépendent de la langue (voir i18n.js)
  let WORD_TO_NOTE = new Map();
  let FILLERS = new Set();
  function buildVoiceMaps() {
    WORD_TO_NOTE = new Map();
    T().voiceWords.forEach((words, i) => words.forEach((w) => WORD_TO_NOTE.set(w, i)));
    // Mots d'appui ignorés : « c'est do » compte comme « do ». Dire quelques mots autour
    // de la note aide le moteur, qui laisse parfois passer une syllabe dite seule.
    FILLERS = new Set([...T().fillers, ...(T().carriers || [])]);
  }

  function tokenize(text) {
    // Langues sans espaces entre les mots (japonais) : découpage propre à la langue
    if (typeof T().tokenize === 'function') return T().tokenize(text);
    return text.toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/([a-z])\1{2,}/g, '$1')   // « dooo », « rééé » : note tenue longtemps
      .trim().split(' ').filter(Boolean);
  }

  // Mode « mot isolé » : on accepte uniquement un nom de note dit seul.
  // Un ou deux jetons au plus (deux pour « l'a » -> « la », « d'eau » -> « deau »).
  // Les phrases (« je crois que c'est la ») sont refusées ; seuls les mots d'appui (« c'est do ») sont tolérés. Renvoie l'index de la note, ou -1.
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
  const PHRASE_BOOST = 5;

  const voice = {
    rec: null, running: false, wanted: false, errored: false,
    usePhrases: true,  // passe à false si le moteur refuse le biais
    recreate: false,   // recréer le moteur au prochain redémarrage
    consumed: [],      // nombre de mots déjà traités, par segment de résultat
    watchdog: null, restartId: null,
    speechAt: 0, resultAt: 0, quietId: null   // pour signaler une voix entendue mais non comprise
  };

  // ---------- Mode test : ?debug dans l'adresse ----------
  // Affiche tout ce que le moteur de reconnaissance renvoie (pour comprendre un micro « sourd »).
  const DEBUG = /[?&]debug\b/.test(location.search);
  let debugBox = null;
  function dlog(msg) {
    if (!DEBUG) return;
    if (!debugBox) {
      debugBox = document.createElement('pre');
      debugBox.className = 'debug-log';
      document.body.appendChild(debugBox);
    }
    const t = new Date().toTimeString().slice(0, 8);
    debugBox.textContent = `${t} ${msg}\n` + debugBox.textContent.slice(0, 4000);
  }

  // Voix détectée, mais aucun mot reconnu : on le dit, au lieu de rester muet
  function noteSpeech() {
    voice.speechAt = Date.now();
    clearTimeout(voice.quietId);
    voice.quietId = setTimeout(() => {
      if (voice.resultAt < voice.speechAt && currentScreen === 'game' && !game.locked && voice.wanted) {
        dom.heard.classList.add('unknown');
        dom.heard.textContent = U().heardNothing;
        dlog('voix détectée, aucun mot reconnu');
      }
    }, 2500);
  }

  function setMicStatus(state, text) {
    dom.micStatus.dataset.state = state;
    dom.micStatusText.textContent = text;
  }

  // reason : undefined (entendu), 'unknown' (pas une note), 'sentence' (plusieurs mots)
  function showHeard(text, reason) {
    const clean = text.trim();
    const suffix = reason === 'sentence' ? U().heardSentence : reason === 'unknown' ? U().heardUnknown : '';
    dom.heard.classList.toggle('unknown', !!reason);
    dom.heard.textContent = clean ? U().heard(clean) + suffix : '';
  }

  function handleVoiceResult(e) {
    voice.resultAt = Date.now();
    if (DEBUG) {
      for (let r = e.resultIndex; r < e.results.length; r++) {
        const res = e.results[r];
        const alts = Array.from(res).map((a) => `"${a.transcript}" ${a.confidence ? a.confidence.toFixed(2) : ''}`).join(' | ');
        dlog(`résultat #${r} ${res.isFinal ? 'FINAL' : 'provisoire'} : ${alts}`);
      }
    }
    for (let r = e.resultIndex; r < e.results.length; r++) {
      const res = e.results[r];
      const text = res[0].transcript;
      const tokens = tokenize(text);
      const from = Math.min(voice.consumed[r] || 0, tokens.length);
      // Seuls les mots dits depuis la dernière réponse comptent
      const fresh = tokens.slice(from);
      const shown = from === 0 ? text : fresh.join(T().joiner ?? ' ');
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
    rec.lang = T().meta.speech;
    rec.continuous = true;
    rec.interimResults = true;   // réponse plus rapide, sans attendre la fin de phrase
    rec.maxAlternatives = 5;     // plus de chances d'avoir le nom de note parmi les choix

    if (voice.usePhrases && PhraseCtor && 'phrases' in rec) {
      try { rec.phrases = T().phrases.map((w) => new PhraseCtor(w, PHRASE_BOOST)); }
      catch (err) { voice.usePhrases = false; }
    }

    // Les gestionnaires ignorent un ancien moteur remplacé par un nouveau
    const current = () => rec === voice.rec;

    rec.onstart = () => {
      if (!current()) return;
      clearTimeout(voice.watchdog);
      setMicStatus('on', U().micListening);
    };
    rec.onresult = (e) => { if (current()) handleVoiceResult(e); };
    rec.onspeechstart = () => { if (current()) { dlog('début de voix'); noteSpeech(); } };
    rec.onsoundstart = () => { if (current()) dlog('son détecté'); };
    rec.onspeechend = () => { if (current()) { dlog('fin de voix'); noteSpeech(); } };
    rec.onnomatch = () => { if (current()) { dlog('aucune correspondance (nomatch)'); noteSpeech(); } };
    rec.onaudiostart = () => { if (current()) dlog('micro ouvert'); };
    rec.onerror = (e) => {
      if (!current()) return;
      dlog(`erreur : ${e.error}${e.message ? ' (' + e.message + ')' : ''}`);
      if (e.error === 'phrases-not-supported') {
        // Le moteur n'accepte pas le biais : on le recrée sans, au redémarrage
        voice.usePhrases = false;
        voice.recreate = true;
        return;
      }
      const msg = U().micErrors[e.error];
      if (msg) {
        voice.wanted = false;
        voice.errored = true;
        clearTimeout(voice.watchdog);
        setMicStatus('error', msg);
      }
      // "no-speech" et "aborted" ne sont pas graves : onend relance l'écoute
    };
    rec.onend = () => {
      if (!current()) return;
      dlog('fin de session');
      voice.running = false;
      if (voice.recreate) {
        voice.recreate = false;
        voice.rec = null;
      }
      if (voice.wanted) {
        // Le navigateur coupe l'écoute après un silence : on relance
        voice.restartId = setTimeout(startRecognition, 80);
      } else if (!voice.errored) {
        setMicStatus('off', U().micOff);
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
      dlog(`écoute lancée (${voice.rec.lang}${voice.usePhrases && 'phrases' in voice.rec ? ', biais noms de notes' : ''})`);
    } catch (e) {
      // start() appelé alors que l'écoute tourne déjà : sans conséquence
    }
    clearTimeout(voice.watchdog);
    voice.watchdog = setTimeout(() => {
      if (voice.wanted && dom.micStatus.dataset.state !== 'on') setMicStatus('error', U().micNoResponse);
    }, 6000);
  }

  function voiceStart() {
    if (!voiceOn()) return;
    voice.wanted = true;
    voice.errored = false;
    setMicStatus('wait', U().micStarting);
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
      label.textContent = noteName(CLEFS[clef].refStep);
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
    svg.setAttribute('aria-label', U().staffAria(clefLabel(question.clef)));
  }

  // ---------- Références DOM ----------
  const $ = (id) => document.getElementById(id);
  const dom = {
    screens: { home: $('screen-home'), lesson: $('screen-lesson'), game: $('screen-game'), result: $('screen-result') },
    btnHome: $('btn-home'), btnSound: $('btn-sound'), btnVoice: $('btn-voice'), btnReset: $('btn-reset'),
    btnLang: $('btn-lang'), langMenu: $('lang-menu'), btnPrivacy: $('btn-privacy'),
    btnInstall: $('btn-install'), installCard: $('install-card'), browserTip: $('browser-tip'),
    installDialog: $('install-dialog'), installSteps: $('install-steps'),
    btnSupportOpen: $('btn-support-open'), supportDialog: $('support-dialog'),
    btnSupport: $('btn-support'), supportSoon: $('support-soon'),
    btnFeedback: $('btn-feedback'), feedbackDialog: $('feedback-dialog'), likert: $('likert'),
    fbComment: $('fb-comment'), fbStatus: $('fb-status'), fbSend: $('fb-send'), fbOutside: $('fb-outside'),
    tabLessons: $('tab-lessons'), tabExercises: $('tab-exercises'),
    panelLessons: $('panel-lessons'), panelExercises: $('panel-exercises'), lessonList: $('lesson-list'),
    lessonEyebrow: $('lesson-eyebrow'), lessonTitle: $('lesson-title'), lessonDots: $('lesson-dots'),
    lessonFigure: $('lesson-figure'), slideTitle: $('slide-title'), slideBody: $('slide-body'),
    btnPrevSlide: $('btn-prev-slide'), btnNextSlide: $('btn-next-slide'), btnLessonsMenu: $('btn-lessons-menu'),
    lessonNav: $('lesson-nav'),
    jumpDialog: $('jump-dialog'), jumpTitle: $('jump-title'), jumpText: $('jump-text'),
    langDialog: $('lang-dialog'), langPick: $('lang-pick'),
    privacyDialog: $('privacy-dialog'), privacyLangs: $('privacy-langs'),
    privacyTitle: $('privacy-title'), privacyIntro: $('privacy-intro'), privacyPoints: $('privacy-points'),
    privacyParentsTitle: $('privacy-parents-title'), privacyParents: $('privacy-parents'), privacyOk: $('privacy-ok'),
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
    { key: 'sol', color: 'orange', icon: 'sol' },
    { key: 'fa', color: 'yellow', icon: 'fa' },
    { key: 'both', color: 'pink', icon: 'both' }
  ];

  const ICONS = {
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    chrono: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5M12 2.5V6"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };

  // Drapeaux (dessinés en SVG : les émojis drapeaux ne s'affichent pas sous Windows)
  let flagCount = 0;
  function flagSVG(code) {
    if (code === 'fr') {
      return '<svg viewBox="0 0 3 2" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="1" height="2" fill="#0055A4"/><rect x="1" width="1" height="2" fill="#FFFFFF"/><rect x="2" width="1" height="2" fill="#EF4135"/></svg>';
    }
    if (code === 'id') {
      return '<svg viewBox="0 0 3 2" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="3" height="1" fill="#E70011"/><rect y="1" width="3" height="1" fill="#FFFFFF"/></svg>';
    }
    if (code === 'ja') {
      return '<svg viewBox="0 0 3 2" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="3" height="2" fill="#FFFFFF"/><circle cx="1.5" cy="1" r="0.6" fill="#BC002D"/></svg>';
    }
    if (code === 'de') {
      return '<svg viewBox="0 0 5 3" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="5" height="1" fill="#000000"/><rect y="1" width="5" height="1" fill="#DD0000"/><rect y="2" width="5" height="1" fill="#FFCE00"/></svg>';
    }
    // Royaume-Uni (Union Jack) ; identifiant unique pour chaque copie
    const id = `uk-clip-${++flagCount}`;
    return `<svg viewBox="0 0 60 30" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><clipPath id="${id}"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath><rect width="60" height="30" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#${id})" stroke="#C8102E" stroke-width="4"/><path d="M30,0 v30 M0,15 h60" stroke="#FFFFFF" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></svg>`;
  }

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
    return `<span class="stars" aria-label="${U().starsAria(n)}">${'★'.repeat(n)}<span class="off">${'★'.repeat(3 - n)}</span></span>`;
  }

  function levelCard(level) {
    const unlocked = isUnlocked(level);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'level-card' + (unlocked ? '' : ' is-locked');

    let meta;
    if (!unlocked) meta = '';   // niveau verrouillé : le cadenas suffit
    else if (level.chrono) meta = progress.chronoBest ? U().metaRecord(progress.chronoBest) : U().metaSeconds(CHRONO_SECONDS);
    else if (progress.stars[level.id]) meta = starsHTML(progress.stars[level.id]);
    else meta = U().metaNotes(QUESTIONS_PER_LEVEL);

    const badge = !unlocked ? ICONS.lock : level.chrono ? ICONS.chrono : level.id;
    btn.innerHTML = `
      <span class="level-badge">${badge}</span>
      <span class="level-text">
        <span class="level-name">${levelTitle(level)}</span>
        ${meta ? `<span class="level-meta">${meta}</span>` : ''}
      </span>`;
    btn.setAttribute('aria-label', U().levelAria(level.id, levelTitle(level)) + (unlocked ? '' : U().lockedAria));
    btn.addEventListener('click', () => (unlocked ? startLevel(level.id) : openJump(level)));
    return btn;
  }

  function renderHome() {
    dom.levelGrid.innerHTML = '';
    GROUPS.forEach((group) => {
      const levels = LEVELS.filter((l) => l.group === group.key);
      const done = levels.filter((l) => (l.chrono ? progress.chronoBest > 0 : isPassed(l.id))).length;

      const section = document.createElement('section');
      section.className = 'level-section';
      section.dataset.color = group.color;
      section.innerHTML = `
        <div class="level-section-head">
          <span class="section-icon">${clefIcon(group.icon)}</span>
          <div>
            <h2 class="section-title">${T().groups[group.key]}</h2>
            <p class="section-progress">${U().sectionDone(done, levels.length)}</p>
          </div>
        </div>
        <div class="level-row"></div>`;
      const row = section.querySelector('.level-row');
      levels.forEach((level) => row.appendChild(levelCard(level)));
      dom.levelGrid.appendChild(section);
    });
  }

  // ---------- Leçons ----------
  // Les textes sont dans i18n.js (lessons). Ici : l'ordre, la couleur, le niveau d'exercice
  // et la figure de chaque étape.
  //  { type: 'staff', clef | grand, notes: [{ clef, step, label, tone, col }], refs, noClef }
  //  { type: 'compare', panels: [{ clef, step?, ref?, caption }] }
  //  { type: 'keyboard' }
  // label : true = nom de la note dans la langue choisie ; '@clé' = texte de i18n.js (fig) ; sinon texte tel quel.
  // tone : 'orange' (clé de sol), 'yellow' (clé de fa), 'pink' (Do), 'muted', ou rien (noir).
  const named = (clef, steps, toneOf) => steps.map((st) => ({ clef, step: st, label: true, tone: toneOf(st) }));
  const LESSONS = [
    {
      id: 1, color: 'pink',
      figures: [
        { type: 'staff', clef: 'sol', noClef: true, notes: [{ clef: 'sol', step: 34, label: '?' }] },
        { type: 'staff', clef: 'sol', refs: ['sol'] },
        { type: 'compare', panels: [{ clef: 'sol', ref: true, caption: '@capG' }, { clef: 'fa', ref: true, caption: '@capF' }] }
      ]
    },
    {
      id: 2, color: 'orange', practice: 1,
      figures: [
        { type: 'staff', clef: 'sol', refs: ['sol'], notes: [{ clef: 'sol', step: 32, label: true, tone: 'orange' }] },
        { type: 'staff', clef: 'sol', notes: named('sol', [30, 32, 34, 36, 38], (st) => (st === 32 ? 'orange' : '')) },
        { type: 'staff', clef: 'sol', notes: named('sol', [31, 33, 35, 37], (st) => (st === 35 ? 'pink' : '')) },
        { type: 'staff', clef: 'sol', notes: named('sol', range(29, 39), (st) => (st === 32 ? 'orange' : '')) }
      ]
    },
    {
      id: 3, color: 'yellow', practice: 4,
      figures: [
        { type: 'compare', panels: [{ clef: 'sol', step: 21, caption: '@capLowG' }, { clef: 'fa', step: 21, caption: '@capLowF' }] },
        { type: 'staff', clef: 'fa', refs: ['fa'] },
        { type: 'staff', clef: 'fa', refs: ['fa'], notes: [{ clef: 'fa', step: 24, label: true, tone: 'yellow' }] },
        { type: 'staff', clef: 'fa', notes: named('fa', [18, 20, 22, 24, 26], (st) => (st === 24 ? 'yellow' : '')) },
        { type: 'staff', clef: 'fa', notes: named('fa', [19, 21, 23, 25], (st) => (st === 21 ? 'pink' : '')) }
      ]
    },
    {
      id: 4, color: 'pink', practice: 7,
      figures: [
        { type: 'staff', grand: true, notes: [{ clef: 'sol', step: 28, label: '@midC', tone: 'pink' }] },
        {
          type: 'staff', grand: true, notes: [
            { clef: 'sol', step: 28, label: true, tone: 'pink', col: 0 },
            { clef: 'sol', step: 32, label: true, tone: 'orange', col: 1 },
            { clef: 'fa', step: 24, label: true, tone: 'yellow', col: 1 }
          ]
        },
        { type: 'keyboard' },
        {
          type: 'staff', grand: true, notes: [
            { clef: 'sol', step: 29, label: true, tone: 'orange', col: 0 }, { clef: 'fa', step: 27, label: true, tone: 'yellow', col: 0 },
            { clef: 'sol', step: 30, label: true, tone: 'orange', col: 1 }, { clef: 'fa', step: 26, label: true, tone: 'yellow', col: 1 },
            { clef: 'sol', step: 31, label: true, tone: 'orange', col: 2 }, { clef: 'fa', step: 25, label: true, tone: 'yellow', col: 2 },
            { clef: 'sol', step: 32, label: true, tone: 'orange', col: 3 }, { clef: 'fa', step: 24, label: true, tone: 'yellow', col: 3 }
          ]
        }
      ]
    },
    {
      id: 5, color: 'pink', practice: 8,
      figures: [
        {
          type: 'staff', grand: true, notes: [
            { clef: 'fa', step: 14, label: true, tone: 'pink', col: 0 },
            { clef: 'fa', step: 21, label: true, tone: 'pink', col: 1 },
            { clef: 'sol', step: 28, label: true, tone: 'pink', col: 2 },
            { clef: 'sol', step: 35, label: true, tone: 'pink', col: 3 },
            { clef: 'sol', step: 42, label: true, tone: 'pink', col: 4 }
          ]
        },
        {
          type: 'staff', grand: true, notes: [
            { clef: 'fa', step: 14, label: '1', tone: 'pink', col: 0 },
            { clef: 'fa', step: 21, label: '2', tone: 'pink', col: 1 },
            { clef: 'sol', step: 28, label: '3', tone: 'pink', col: 2 },
            { clef: 'sol', step: 35, label: '4', tone: 'pink', col: 3 },
            { clef: 'sol', step: 42, label: '5', tone: 'pink', col: 4 }
          ]
        },
        {
          type: 'staff', clef: 'sol', notes: [
            { clef: 'sol', step: 28, label: '@line', tone: 'pink' },
            { clef: 'sol', step: 35, label: '@space', tone: 'pink' },
            { clef: 'sol', step: 42, label: '@line', tone: 'pink' }
          ]
        },
        {
          type: 'staff', clef: 'sol', notes: [
            { clef: 'sol', step: 35, label: true, tone: 'pink' },
            { clef: 'sol', step: 34, label: true, tone: 'muted' },
            { clef: 'sol', step: 33, label: true, tone: 'orange' }
          ]
        },
        { type: 'staff', clef: 'sol', notes: named('sol', [28, 30, 32, 34, 36, 38], (st) => (st === 28 ? 'pink' : 'orange')) }
      ]
    }
  ];
  const lessonText = (L) => T().lessons[L.id];

  // Résout un libellé de figure (voir plus haut)
  function figLabel(label, step) {
    if (label === true) return noteName(step);
    if (typeof label === 'string' && label.startsWith('@')) return T().fig[label.slice(1)];
    return label;
  }

  // ----- Dessin des figures -----
  const TONES = ['orange', 'yellow', 'pink', 'muted'];

  function figureStaffSVG(fig) {
    const width = fig.width || 320;
    const x1 = width - 8;
    const grand = !!fig.grand;
    const notes = fig.notes || [];
    const labelsBelow = !grand && notes.some((n) => n.label);
    const refs = fig.refs || [];

    // Place nécessaire au-dessus et au-dessous de chaque portée
    const extent = (clef) => {
      const b = CLEFS[clef].bottom;
      const steps = notes.filter((n) => n.clef === clef).map((n) => n.step);
      const maxS = Math.max(b + 8, ...steps);
      const minS = Math.min(b, ...steps);
      return {
        above: Math.max(1.9 * S, ((maxS - (b + 8)) / 2) * S + 1.1 * S),
        below: Math.max(1.9 * S, ((b - minS) / 2) * S + 1.1 * S)
      };
    };

    const tops = {};
    let height;
    if (grand) {
      tops.sol = extent('sol').above;
      tops.fa = tops.sol + 9 * S;
      height = tops.fa + 4 * S + extent('fa').below;
    } else {
      const e = extent(fig.clef);
      tops[fig.clef] = e.above;
      height = e.above + 4 * S + e.below + (labelsBelow ? 1.6 * S : 0);
    }

    const svg = svgEl('svg', { viewBox: `0 0 ${width} ${height}`, class: 'fig-staff', role: 'img' });
    const clefs = grand ? ['sol', 'fa'] : [fig.clef];

    clefs.forEach((c) => {
      const top = tops[c];
      for (let i = 0; i < 5; i++) {
        svgEl('line', { x1: X0, x2: x1, y1: top + i * S, y2: top + i * S, class: 'staff-line' }, svg);
      }
      if (refs.includes(c)) {
        const refY = bottomY(top) - (CLEFS[c].refLine - 1) * S;
        svgEl('line', { x1: X0, x2: x1, y1: refY, y2: refY, class: 'ref-line' }, svg);
        const t = svgEl('text', { x: x1 - 2, y: refY - 4, 'text-anchor': 'end', class: 'ref-label' }, svg);
        t.textContent = noteName(CLEFS[c].refStep);
      }
      if (!fig.noClef) drawClef(svg, c, top);
    });
    if (grand) svgEl('line', { x1: X0, x2: X0, y1: tops.sol, y2: bottomY(tops.fa), class: 'staff-line' }, svg);

    // Colonnes des notes
    const cols = notes.length ? Math.max(...notes.map((n, i) => (n.col ?? i))) + 1 : 1;
    const startX = X0 + (fig.noClef ? 2 * S : 3.6 * S);
    const endX = x1 - (grand ? 3.2 * S : 0.8 * S);
    const colW = (endX - startX) / cols;

    notes.forEach((n, i) => {
      const x = startX + colW * ((n.col ?? i) + 0.5);
      const top = tops[n.clef];
      const g = svgEl('g', { class: `fig-note${TONES.includes(n.tone) ? ` tone-${n.tone}` : ''}` }, svg);
      const b = CLEFS[n.clef].bottom;
      const ledgers = [];
      for (let st = b - 2; st >= n.step; st -= 2) ledgers.push(st);
      for (let st = b + 10; st <= n.step; st += 2) ledgers.push(st);
      ledgers.forEach((st) => {
        const ly = stepY(n.clef, top, st);
        svgEl('line', { x1: x - 1.1 * S, x2: x + 1.1 * S, y1: ly, y2: ly, class: 'ledger-line' }, g);
      });
      const y = stepY(n.clef, top, n.step);
      svgEl('ellipse', { cx: x, cy: y, rx: 0.78 * S, ry: 0.52 * S, class: 'note-head' }, g);
      svgEl('ellipse', { cx: x, cy: y, rx: 0.42 * S, ry: 0.26 * S, transform: `rotate(-40 ${x} ${y})`, class: 'note-hole' }, g);
      if (n.label) {
        const t = labelsBelow
          ? svgEl('text', { x, y: height - 0.5 * S, 'text-anchor': 'middle', class: 'fig-label' }, g)
          : svgEl('text', { x: x + 1.15 * S, y: y + 4, class: 'fig-label' }, g);
        t.textContent = figLabel(n.label, n.step);
      }
    });
    return svg;
  }

  // Clavier de Fa à Sol, mains en position « Do central »
  function figureKeyboardSVG() {
    const keys = [24, 25, 26, 27, 28, 29, 30, 31, 32];   // Fa Sol La Si Do Ré Mi Fa Sol
    const kw = 34, kh = 118, bw = 20, bh = 70, x0 = 4, y0 = 58;
    const width = x0 * 2 + kw * keys.length;
    const svg = svgEl('svg', { viewBox: `0 0 ${width} ${y0 + kh + 6}`, class: 'fig-keyboard', role: 'img' });

    const hand = (txt, x, cls) => { const t = svgEl('text', { x, y: 14, 'text-anchor': 'middle', class: `kb-hand ${cls}` }, svg); t.textContent = txt; };
    hand(T().fig.leftHand, x0 + kw * 2.5, 'lh');
    hand(T().fig.rightHand, x0 + kw * 6.5, 'rh');

    keys.forEach((step, i) => {
      const cls = i === 4 ? 'kb-do' : i < 4 ? 'kb-lh' : 'kb-rh';
      const key = i === 0 ? ' kb-ref-fa' : i === 8 ? ' kb-ref-sol' : '';
      svgEl('rect', { x: x0 + i * kw, y: y0, width: kw, height: kh, rx: 4, class: `kb-white ${cls}${key}` }, svg);
      const t = svgEl('text', { x: x0 + i * kw + kw / 2, y: y0 + kh - 10, 'text-anchor': 'middle', class: 'kb-name' }, svg);
      t.textContent = noteName(step);
    });
    // Touches noires (après Fa, Sol, La, Do, Ré, Fa)
    [0, 1, 2, 4, 5, 7].forEach((i) => {
      svgEl('rect', { x: x0 + (i + 1) * kw - bw / 2, y: y0, width: bw, height: bh, rx: 3, class: 'kb-black' }, svg);
    });
    const finger = (n, cx, cls) => {
      svgEl('circle', { cx, cy: 38, r: 10, class: `kb-finger ${cls}` }, svg);
      const t = svgEl('text', { x: cx, y: 42, 'text-anchor': 'middle', class: 'kb-finger-num' }, svg);
      t.textContent = n;
    };
    [5, 4, 3, 2].forEach((n, i) => finger(n, x0 + i * kw + kw / 2, 'lh'));
    finger(1, x0 + 4 * kw + kw / 2 - 9, 'lh');
    finger(1, x0 + 4 * kw + kw / 2 + 9, 'rh');
    [2, 3, 4, 5].forEach((n, i) => finger(n, x0 + (5 + i) * kw + kw / 2, 'rh'));
    return svg;
  }

  function renderFigure(container, fig) {
    container.innerHTML = '';
    if (!fig) { container.hidden = true; return; }
    container.hidden = false;
    if (fig.type === 'keyboard') {
      container.appendChild(figureKeyboardSVG());
    } else if (fig.type === 'compare') {
      const row = document.createElement('div');
      row.className = 'fig-compare';
      fig.panels.forEach((p) => {
        const panel = document.createElement('figure');
        panel.className = 'fig-panel';
        panel.appendChild(figureStaffSVG({
          type: 'staff', clef: p.clef, width: 190, refs: p.ref ? [p.clef] : [],
          notes: p.step != null ? [{ clef: p.clef, step: p.step, tone: 'pink' }] : []
        }));
        const cap = document.createElement('figcaption');
        cap.textContent = figLabel(p.caption);
        panel.appendChild(cap);
        row.appendChild(panel);
      });
      container.appendChild(row);
    } else {
      container.appendChild(figureStaffSVG(fig));
    }
  }

  // ----- Lecteur de leçon -----
  const lessonState = { lesson: null, index: 0 };

  function openLesson(id, index = 0) {
    lessonState.lesson = LESSONS.find((l) => l.id === id);
    lessonState.index = index;
    progress.tab = 'lessons';   // au retour, on revient sur l'onglet Leçons
    saveProgress();
    showScreen('lesson');
    renderSlide();
  }

  function renderSlide() {
    const L = lessonState.lesson;
    if (!L) return;
    const text = lessonText(L);
    const n = L.figures.length;
    const i = lessonState.index;
    const last = i === n - 1;

    dom.lessonEyebrow.textContent = U().lessonEyebrow(L.id, i + 1, n);
    dom.lessonTitle.textContent = text.title;
    dom.lessonDots.innerHTML = L.figures.map((_, k) => `<span class="dot${k === i ? ' on' : k < i ? ' done' : ''}"></span>`).join('');
    renderFigure(dom.lessonFigure, L.figures[i]);
    dom.slideTitle.textContent = text.slides[i].title;
    dom.slideBody.innerHTML = text.slides[i].body;

    dom.btnPrevSlide.textContent = U().prev;
    dom.btnPrevSlide.disabled = i === 0;
    const nextLesson = LESSONS.find((l) => l.id === L.id + 1);
    if (!last) dom.btnNextSlide.textContent = U().next;
    else if (L.practice) dom.btnNextSlide.textContent = U().practice(L.practice);
    else if (nextLesson) dom.btnNextSlide.textContent = U().nextLesson;
    else dom.btnNextSlide.textContent = U().finish;

    // Dernière étape : bouton principal en haut, puis « Précédent » et « Retour aux leçons »
    dom.lessonNav.classList.toggle('is-last', last);
    dom.btnLessonsMenu.hidden = !last;
    dom.btnLessonsMenu.textContent = U().backToLessons;

    if (last && !progress.lessons[L.id]) {
      progress.lessons[L.id] = true;
      saveProgress();
    }
  }

  function nextSlide() {
    const L = lessonState.lesson;
    if (!L) return;
    if (lessonState.index < L.figures.length - 1) {
      lessonState.index++;
      renderSlide();
      return;
    }
    // Dernière étape
    if (L.practice) {
      const level = levelById(L.practice);
      if (isUnlocked(level)) startLevel(level.id);
      else openJump(level);
    } else {
      const nextLesson = LESSONS.find((l) => l.id === L.id + 1);
      if (nextLesson) openLesson(nextLesson.id);
      else goHome();
    }
  }

  function prevSlide() {
    if (!lessonState.lesson || lessonState.index === 0) return;
    lessonState.index--;
    renderSlide();
  }

  function renderLessonList() {
    dom.lessonList.innerHTML = '';
    LESSONS.forEach((L) => {
      const done = !!progress.lessons[L.id];
      const title = lessonText(L).title;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-card lesson-card-btn' + (done ? ' is-done' : '');   // leçon lue : carte colorée
      btn.dataset.color = L.color;
      btn.innerHTML = `
        <span class="level-badge">${L.id}</span>
        <span class="level-text">
          <span class="level-name">${title}</span>
          <span class="level-meta">${done ? U().lessonRead : U().lessonSteps(L.figures.length)}</span>
        </span>`;
      btn.setAttribute('aria-label', U().lessonAria(L.id, title, done));
      btn.addEventListener('click', () => openLesson(L.id));
      dom.lessonList.appendChild(btn);
    });
  }

  dom.btnNextSlide.addEventListener('click', nextSlide);
  dom.btnLessonsMenu.addEventListener('click', () => {
    progress.tab = 'lessons';
    saveProgress();
    goHome();
  });
  dom.btnPrevSlide.addEventListener('click', prevSlide);

  // ----- Onglets Leçons / Exercices -----
  function currentTab() {
    if (progress.tab) return progress.tab;
    // Première visite : on commence par les leçons
    const started = Object.keys(progress.stars).length || Object.keys(progress.lessons).length;
    return started ? 'exercises' : 'lessons';
  }

  function setTab(name) {
    const lessons = name === 'lessons';
    dom.tabLessons.setAttribute('aria-selected', String(lessons));
    dom.tabExercises.setAttribute('aria-selected', String(!lessons));
    dom.panelLessons.hidden = !lessons;
    dom.panelExercises.hidden = lessons;
  }

  [['lessons', dom.tabLessons], ['exercises', dom.tabExercises]].forEach(([name, el]) => {
    el.addEventListener('click', () => {
      progress.tab = name;
      saveProgress();
      setTab(name);
    });
  });

  // ----- Passer directement un niveau verrouillé -----
  function allRequirements(level, acc = new Set()) {
    (level.requires || []).forEach((id) => {
      if (!acc.has(id)) {
        acc.add(id);
        allRequirements(levelById(id), acc);
      }
    });
    return acc;
  }

  // Valide (1 étoile) les niveaux requis pas encore réussis ; renvoie leurs numéros
  function validateRequirements(level) {
    const done = [];
    [...allRequirements(level)].sort((a, b) => a - b).forEach((id) => {
      if (!isPassed(id)) {
        progress.stars[id] = 1;
        done.push(id);
      }
    });
    return done;
  }

  let jumpLevel = null;
  function openJump(level) {
    jumpLevel = level;
    const missing = [...allRequirements(level)].filter((id) => !isPassed(id)).sort((a, b) => a - b);
    dom.jumpTitle.textContent = U().levelAria(level.id, levelTitle(level));
    dom.jumpText.textContent = level.chrono
      ? U().jumpChrono
      : U().jumpText(PASS_SCORE, QUESTIONS_PER_LEVEL, missing);
    if (typeof dom.jumpDialog.showModal === 'function') {
      dom.jumpDialog.returnValue = '';
      dom.jumpDialog.showModal();
    } else {
      startLevel(level.id, { jump: true });   // navigateur sans <dialog>
    }
  }

  dom.jumpDialog.addEventListener('close', () => {
    if (dom.jumpDialog.returnValue === 'go' && jumpLevel) startLevel(jumpLevel.id, { jump: true });
    jumpLevel = null;
  });

  // ---------- Partie ----------
  const game = {
    level: null, index: 0, score: 0, question: null, lastKey: null,
    locked: false, hintShown: false, hintsUsed: 0, missed: [], jump: false,
    timeLeft: 0, timerId: null, advanceId: null, lastTick: 0
  };

  function buildAnswerButtons() {
    dom.answers.innerHTML = '';
    dom.answers.setAttribute('aria-label', U().answersAria);
    T().notes.forEach((name, i) => {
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

  // En-tête de l'écran de jeu (aussi rappelé quand on change de langue)
  function renderGameHeader() {
    const level = game.level;
    dom.gameGroup.textContent = U().eyebrow(level.id, T().groups[level.group], game.jump ? U().jumpTag : '');
    dom.gameTitle.textContent = levelTitle(level);
    dom.gameTip.textContent = levelTip(level);
  }

  // opts.jump : niveau verrouillé joué directement (le réussir valide les niveaux requis)
  function startLevel(id, opts = {}) {
    clearTimers();
    const level = levelById(id);
    Object.assign(game, {
      level, index: 0, score: 0, question: null, lastKey: null,
      locked: false, hintShown: false, hintsUsed: 0, missed: [],
      jump: !!opts.jump && !isUnlocked(level)
    });
    progress.tab = 'exercises';
    saveProgress();

    renderGameHeader();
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
    if (game.level.chrono) {
      dom.statScore.textContent = U().statChrono(game.score);
      dom.progressFill.style.width = `${(game.timeLeft / CHRONO_SECONDS) * 100}%`;
    } else {
      const shown = Math.min(game.index + 1, QUESTIONS_PER_LEVEL);
      dom.statProgress.textContent = U().statNote(shown, QUESTIONS_PER_LEVEL);
      dom.statScore.textContent = U().statCorrect(game.score);
      dom.progressFill.style.width = `${(game.index / QUESTIONS_PER_LEVEL) * 100}%`;
    }
  }

  function showHintText() {
    const c = game.question.clef;
    dom.feedback.className = 'feedback';
    dom.feedback.innerHTML = U().hintText(clefIn(c), T().ord(CLEFS[c].refLine), noteName(CLEFS[c].refStep));
  }

  function showHint() {
    if (game.locked || game.hintShown) return;
    game.hintShown = true;
    game.hintsUsed++;
    dom.btnHint.disabled = true;
    renderStaff(game.question, { hint: true });
    showHintText();
  }

  // Texte de correction (aussi rappelé quand on change de langue)
  function renderFeedback(isCorrect) {
    const { clef, step } = game.question;
    const name = T().withArticle(noteName(step));
    if (isCorrect) {
      dom.feedback.className = 'feedback good';
      dom.feedback.innerHTML = U().yes(name);
      return;
    }
    let detail = U().detail ? U().detail(clefLabel(clef), positionLabel(clef, step)) : `${clefLabel(clef)}, ${positionLabel(clef, step)}.`;
    const distance = Math.abs(step - MIDDLE_C);
    if (game.level.grand && distance > 0 && distance <= 4) {
      detail += ` ${U().mirror(T().withArticle(noteName(2 * MIDDLE_C - step)))}`;
    }
    dom.feedback.className = 'feedback bad';
    dom.feedback.innerHTML = `${U().no(name)}<span class="detail">${detail}</span>`;
  }

  function answer(i) {
    if (game.locked || currentScreen !== 'game') return;
    game.locked = true;
    const { clef, step } = game.question;
    const correctIndex = noteIndex(step);
    const isCorrect = i === correctIndex;
    game.lastAnswerCorrect = isCorrect;
    const buttons = dom.answers.querySelectorAll('.answer-btn');
    buttons.forEach((b) => { b.disabled = true; });
    buttons[correctIndex].classList.add('is-correct');
    dom.btnHint.disabled = true;

    playNote(step);

    if (isCorrect) {
      game.score++;
    } else {
      buttons[i].classList.add('is-wrong');
      game.missed.push({ clef, step });
      if (game.level.chrono) {
        game.timeLeft = Math.max(0, game.timeLeft - CHRONO_PENALTY);
        updateTimer();
      }
    }
    renderFeedback(isCorrect);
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
      .map((m) => `<li>${U().missedItem(noteName(m.step), clefIn(m.clef), positionLabel(m.clef, m.step), m.count)}</li>`)
      .join('');
    dom.resultMissed.innerHTML = `<h3>${U().missedTitle}</h3><ul>${items}</ul>`;
  }

  function finishLevel() {
    clearTimers();
    voiceStop();
    const level = game.level;
    const stars = starsFor(game.score);
    const wasUnlockedBefore = LEVELS.filter(isUnlocked).map((l) => l.id);
    let validated = [];
    if (stars > 0 && game.jump) validated = validateRequirements(level);
    if (stars > (progress.stars[level.id] || 0)) progress.stars[level.id] = stars;
    saveProgress();
    const newlyUnlocked = LEVELS.filter((l) => isUnlocked(l) && !wasUnlockedBefore.includes(l.id)
      && l.id !== level.id && !validated.includes(l.id));

    dom.resultGroup.textContent = U().eyebrow(level.id, T().groups[level.group]);
    dom.resultTitle.textContent = levelTitle(level);
    dom.resultStars.hidden = false;
    dom.resultStars.innerHTML = '★'.repeat(stars) + `<span class="off">${'★'.repeat(3 - stars)}</span>`;
    dom.resultScore.textContent = `${game.score} / ${QUESTIONS_PER_LEVEL}`;

    let msg;
    if (stars === 3) msg = U().resultPerfect;
    else if (stars > 0) msg = U().resultPassed;
    else msg = U().resultFailed(PASS_SCORE, QUESTIONS_PER_LEVEL);
    if (validated.length) msg += ` ${U().validated(T().list(validated), validated.length)}`;
    else if (game.jump && stars === 0) msg += ` ${U().jumpFailed}`;
    if (newlyUnlocked.length) msg += ` ${U().unlocked(newlyUnlocked.map((l) => `${l.id} (${levelTitle(l)})`).join(', '))}`;
    if (game.hintsUsed) msg += ` ${U().hintsUsed(game.hintsUsed)}`;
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
    dom.resultGroup.textContent = U().eyebrow(game.level.id, T().groups[game.level.group]);
    dom.resultTitle.textContent = levelTitle(game.level);
    dom.resultStars.hidden = true;
    dom.resultScore.textContent = U().chronoScore(game.score, CHRONO_SECONDS);
    dom.resultMessage.textContent = isRecord ? U().newRecord : U().currentRecord(progress.chronoBest);
    dom.btnNext.hidden = true;
    renderMissed();
    showScreen('result');
  }

  // Niveau suivant dans l'ordre, s'il est débloqué
  function nextPlayableLevel(id) {
    return LEVELS.find((l) => l.id > id && isUnlocked(l)) || null;
  }

  // ---------- Compteur de visites (GoatCounter) ----------
  // Une ouverture = un passage compté, rangé par type (web ou app installée) et par langue,
  // par exemple « /web-fr » ou « /app-de ». Plus un événement « installation ».
  // Rien n'est envoyé si GOATCOUNTER_CODE est vide, hors ligne, ou en local.
  const statsOn = () => !!GOATCOUNTER_CODE && /^https?:$/.test(location.protocol);
  // La fenêtre de confidentialité réapparaît une fois quand le compteur est activé
  const privacyStamp = statsOn() ? `${PRIVACY_VERSION}s` : PRIVACY_VERSION;

  function statCount(path, event) {
    try {
      if (window.goatcounter && typeof window.goatcounter.count === 'function') {
        window.goatcounter.count({ path, title: path, event: !!event });
      }
    } catch (e) { /* le comptage ne doit jamais gêner l'app */ }
  }

  function loadStats() {
    if (!statsOn()) return;
    window.goatcounter = { no_onload: true, no_events: true };
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;
    s.addEventListener('load', () => statCount(`/${isStandalone() ? 'app' : 'web'}-${lang}`));
    document.head.appendChild(s);
  }

  // ---------- Confidentialité ----------
  function renderPrivacy() {
    const P = T().privacy;
    dom.privacyTitle.textContent = P.title;
    dom.privacyIntro.textContent = statsOn() ? P.introCounted : P.intro;
    dom.privacyPoints.innerHTML = P.points.map((p) => `<li><span class="privacy-check" aria-hidden="true">${ICONS.check}</span><span>${p}</span></li>`).join('');
    dom.privacyParentsTitle.textContent = P.parentsTitle;
    const parents = [...P.parents];
    if (statsOn()) parents[0] = P.parentsCounted;
    if (feedbackConfigured()) parents.push(P.parentsFeedback);
    if (SUPPORT_URL) parents.push(P.parentsSupport);
    dom.privacyParents.innerHTML = parents.map((p) => `<p>${p}</p>`).join('');
    dom.privacyOk.textContent = P.ok;
    dom.privacyLangs.setAttribute('aria-label', P.langLabel);
    dom.privacyLangs.innerHTML = '';
    LANGS.forEach((code) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'flag-choice';
      b.setAttribute('aria-pressed', String(code === lang));
      b.setAttribute('aria-label', I18N[code].meta.name);
      b.title = I18N[code].meta.name;
      b.innerHTML = `<span class="flag">${flagSVG(code)}</span>`;
      b.addEventListener('click', () => setLang(code));
      dom.privacyLangs.appendChild(b);
    });
  }

  function openPrivacy() {
    renderPrivacy();
    if (typeof dom.privacyDialog.showModal === 'function') dom.privacyDialog.showModal();
  }

  dom.privacyDialog.addEventListener('close', () => {
    if (progress.privacySeen !== privacyStamp) {
      progress.privacySeen = privacyStamp;
      saveProgress();
    }
  });
  dom.btnPrivacy.addEventListener('click', openPrivacy);

  // ---------- Choix de la langue au tout premier lancement ----------
  // Seulement les 4 drapeaux, sans texte. Ensuite vient la fenêtre de confidentialité.
  function openLangPicker() {
    dom.langPick.innerHTML = '';
    LANGS.forEach((code) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lang-pick-btn';
      b.setAttribute('aria-label', I18N[code].meta.name);
      b.title = I18N[code].meta.name;
      b.innerHTML = `<span class="flag">${flagSVG(code)}</span>`;
      b.addEventListener('click', () => {
        setLang(code);
        dom.langDialog.close();
      });
      dom.langPick.appendChild(b);
    });
    if (typeof dom.langDialog.showModal === 'function') {
      dom.langDialog.showModal();
      dom.langDialog.focus();   // pas de drapeau présélectionné ni d'anneau au départ
    }
    else { setLang(lang); openPrivacy(); }
  }
  // Échap ne ferme pas : il faut toucher un drapeau
  dom.langDialog.addEventListener('cancel', (e) => e.preventDefault());
  dom.langDialog.addEventListener('close', () => {
    if (progress.privacySeen !== privacyStamp) openPrivacy();
  });

  // ---------- Menu des langues ----------
  function renderLangMenu() {
    dom.btnLang.innerHTML = `<span class="flag">${flagSVG(lang)}</span>`;
    dom.btnLang.title = `${U().lang} : ${T().meta.name}`;
    dom.langMenu.innerHTML = '';
    LANGS.forEach((code) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'lang-item';
      item.setAttribute('role', 'menuitemradio');
      item.setAttribute('aria-checked', String(code === lang));
      item.innerHTML = `<span class="flag">${flagSVG(code)}</span><span>${I18N[code].meta.name}</span>`;
      item.addEventListener('click', () => { closeLangMenu(); setLang(code); });
      dom.langMenu.appendChild(item);
    });
  }

  function openLangMenu() {
    dom.langMenu.hidden = false;
    dom.btnLang.setAttribute('aria-expanded', 'true');
    const first = dom.langMenu.querySelector('[aria-checked="true"]') || dom.langMenu.firstChild;
    if (first) first.focus();
  }
  function closeLangMenu() {
    dom.langMenu.hidden = true;
    dom.btnLang.setAttribute('aria-expanded', 'false');
  }
  dom.btnLang.addEventListener('click', (e) => {
    e.stopPropagation();
    if (dom.langMenu.hidden) openLangMenu(); else closeLangMenu();
  });
  document.addEventListener('click', (e) => {
    if (!dom.langMenu.hidden && !dom.langMenu.contains(e.target)) closeLangMenu();
  });

  // ---------- Changement de langue ----------
  // Textes fixes de la page : data-i18n (texte), data-i18n-label (aria-label + title), data-i18n-title (title)
  function applyStaticText() {
    document.documentElement.lang = T().meta.htmlLang;
    document.title = T().meta.title;
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = U()[el.dataset.i18n]; });
    document.querySelectorAll('[data-i18n-label]').forEach((el) => {
      el.setAttribute('aria-label', U()[el.dataset.i18nLabel]);
      el.title = U()[el.dataset.i18nLabel];
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = U()[el.dataset.i18nTitle]; });
    if (!dom.btnReset.classList.contains('confirm')) dom.btnReset.textContent = U().reset;
  }

  function setLang(code) {
    if (!LANGS.includes(code)) return;
    lang = code;
    progress.lang = code;
    saveProgress();
    buildVoiceMaps();
    applyStaticText();
    renderLangMenu();
    updateSoundButton();
    updateVoiceUI();
    buildAnswerButtons();
    renderHome();
    renderLessonList();
    if (dom.privacyDialog.open) renderPrivacy();
    if (dom.feedbackDialog.open) {
      renderLikert();
      if (!feedbackConfigured()) setFbStatus(U().feedbackSoon, '');
    }

    if (currentScreen === 'lesson') renderSlide();
    if (currentScreen === 'game' && game.question) {
      renderGameHeader();
      updateStats();
      // Rétablit l'état des boutons et du texte pour la question en cours
      if (game.locked) {
        const buttons = dom.answers.querySelectorAll('.answer-btn');
        buttons.forEach((b) => { b.disabled = true; });
        renderFeedback(game.lastAnswerCorrect);
        renderStaff(game.question, { state: game.lastAnswerCorrect ? 'correct' : 'wrong', showName: true, hint: game.hintShown });
      } else {
        renderStaff(game.question, { hint: game.hintShown });
        if (game.hintShown) { showHintText(); dom.btnHint.disabled = true; }
      }
      // La reconnaissance vocale doit repartir dans la nouvelle langue
      if (voiceOn()) {
        voiceStop();
        voice.rec = null;
        voice.usePhrases = true;
        voiceStart();
      }
    } else {
      voice.rec = null;   // le prochain moteur sera créé dans la bonne langue
      voice.usePhrases = true;
    }
    if (currentScreen === 'result') goHome();
  }

  // ---------- Application installable (PWA) ----------
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);   // iPad récent
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let installPrompt = null;   // évènement gardé pour Chrome, Edge, Android

  // Chrome (ordinateur, Android, iPhone) ou Safari : les deux navigateurs où l'installation
  // et la voix fonctionnent. Les autres (DuckDuckGo, Firefox, Edge, Brave, Opera, Samsung…)
  // reçoivent un conseil. Détection par l'identité du navigateur : approximative mais suffisante ici.
  function isChromeOrSafari() {
    const ua = navigator.userAgent;
    const other = /Edg\/|EdgA\/|EdgiOS|OPR\/|Opera|SamsungBrowser|DuckDuckGo|Ddg\/|Firefox|FxiOS|YaBrowser|Vivaldi|UCBrowser/i;
    if (other.test(ua) || navigator.brave) return false;
    const chrome = /Chrome\/|CriOS\//.test(ua);
    const safari = /Safari\//.test(ua) && /Version\//.test(ua) && !/Chrome|Chromium|CriOS/.test(ua);
    return chrome || safari;
  }
  const showBrowserTip = () => !isStandalone() && (!isChromeOrSafari() || !voiceSupported);

  // Le bouton n'apparaît que si l'installation est possible :
  // proposition du navigateur (Chrome, Edge, Android) ou explications (iPhone, iPad).
  function updateInstallButton() {
    dom.installCard.hidden = isStandalone() || !(installPrompt || isIOS);
    dom.browserTip.hidden = !showBrowserTip();
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installPrompt = e;
    updateInstallButton();
  });
  window.addEventListener('appinstalled', () => {
    statCount('installation', true);
    installPrompt = null;
    updateInstallButton();
  });

  const SHARE_ICON = '<svg class="share-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 9H6.5A1.5 1.5 0 0 0 5 10.5v9A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 17.5 9H16"/><path d="M12 14V3M8.5 6.5L12 3l3.5 3.5"/></svg>';

  function openInstallHelp() {
    dom.installSteps.innerHTML = U().installIosSteps
      .map((step, i) => `<li>${step}${i === 0 ? ` ${SHARE_ICON}` : ''}</li>`).join('');
    if (typeof dom.installDialog.showModal === 'function') dom.installDialog.showModal();
  }

  dom.btnInstall.addEventListener('click', async () => {
    if (installPrompt) {
      installPrompt.prompt();
      try { await installPrompt.userChoice; } catch (e) { /* ignoré */ }
      installPrompt = null;
      updateInstallButton();
    } else if (isIOS) {
      openInstallHelp();
    }
  });

  // Service worker : fichiers en cache pour fonctionner hors ligne (pas en ouvrant le fichier directement)
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* sans cache hors ligne */ });
    });
  }

  // ---------- Avis des utilisateurs : questionnaire à visages ----------
  const feedbackConfigured = () => !!(FEEDBACK_GOOGLE_FORM.action || FEEDBACK_EMAIL);
  const LIKERT_COLORS = ['var(--pink)', 'var(--orange)', 'var(--taupe)', 'var(--yellow)', 'var(--yellow-dark)'];
  // Bouche de chaque visage, du plus triste (1) au plus content (5)
  const LIKERT_MOUTHS = ['M12 29Q20 21 28 29', 'M13 28Q20 24.5 27 28', 'M13 26.5H27', 'M13 24.5Q20 29 27 24.5', 'M12 23Q20 32 28 23'];
  const fbAnswers = {};   // { 1: 4, 2: 5, ... } réponses en cours

  function faceSVG(v) {
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="${LIKERT_COLORS[v - 1]}"/>` +
      '<circle cx="14" cy="16" r="2.3" class="face-eye"/><circle cx="26" cy="16" r="2.3" class="face-eye"/>' +
      `<path d="${LIKERT_MOUTHS[v - 1]}" class="face-mouth"/></svg>`;
  }

  function renderLikert() {
    const labels = U().likertLabels;
    dom.likert.innerHTML = U().likertQuestions.map((q, i) => {
      const n = i + 1;
      const options = [1, 2, 3, 4, 5].map((v) => `
        <label class="likert-option${fbAnswers[n] === v ? ' is-selected' : ''}">
          <input type="radio" name="fb-q${n}" value="${v}" ${fbAnswers[n] === v ? 'checked' : ''} aria-label="${labels[v - 1]}">
          ${faceSVG(v)}
        </label>`).join('');
      return `
        <fieldset class="likert-q${fbAnswers[n] ? ' has-value' : ''}">
          <legend>${n}. ${q}</legend>
          <div class="likert-scale">${options}</div>
          <div class="likert-ends" aria-hidden="true"><span>${labels[0]}</span><span>${labels[4]}</span></div>
        </fieldset>`;
    }).join('');
    dom.likert.querySelectorAll('input[type="radio"]').forEach((input) => {
      input.addEventListener('change', () => {
        const n = Number(input.name.slice(4));
        fbAnswers[n] = Number(input.value);
        const fs = input.closest('fieldset');
        fs.classList.add('has-value');
        fs.querySelectorAll('.likert-option').forEach((l) => l.classList.toggle('is-selected', l.contains(input)));
        if (feedbackConfigured()) dom.fbStatus.textContent = '';
      });
    });
    dom.fbComment.placeholder = U().commentPlaceholder;
    dom.fbOutside.textContent = FEEDBACK_GOOGLE_FORM.action ? U().feedbackOutsideForm(FEEDBACK_SERVICE_NAME)
      : FEEDBACK_EMAIL ? U().feedbackOutsideEmail : '';
  }

  function resetFeedback() {
    Object.keys(fbAnswers).forEach((k) => delete fbAnswers[k]);
    dom.fbComment.value = '';
    dom.fbStatus.textContent = '';
    dom.fbStatus.className = 'fb-status';
    // Pas encore relié à un formulaire : on peut répondre, mais pas encore envoyer
    dom.fbSend.disabled = !feedbackConfigured();
    if (!feedbackConfigured()) setFbStatus(U().feedbackSoon, '');
  }

  function openFeedback() {
    resetFeedback();
    renderLikert();
    if (typeof dom.feedbackDialog.showModal === 'function') dom.feedbackDialog.showModal();
  }

  function setFbStatus(text, kind) {
    dom.fbStatus.textContent = text;
    dom.fbStatus.className = `fb-status${kind ? ` ${kind}` : ''}`;
  }

  async function sendFeedback() {
    if (!feedbackConfigured()) return;
    const comment = dom.fbComment.value.trim();
    const answered = Object.keys(fbAnswers).length;
    if (!answered && !comment) { setFbStatus(U().feedbackNeedOne, 'warn'); return; }

    const F = FEEDBACK_GOOGLE_FORM;
    if (F.action) {
      // Envoi direct au formulaire Google. Réponse illisible (mode no-cors) :
      // on sait seulement si la connexion a marché.
      const body = new URLSearchParams();
      [1, 2, 3, 4].forEach((n) => { if (fbAnswers[n] && F[`q${n}`]) body.append(F[`q${n}`], String(fbAnswers[n])); });
      if (comment && F.comment) body.append(F.comment, comment);
      if (F.lang) body.append(F.lang, lang);
      if (F.version) body.append(F.version, APP_VERSION);
      dom.fbSend.disabled = true;
      try {
        await fetch(F.action, { method: 'POST', mode: 'no-cors', body });
        setFbStatus(U().feedbackThanks, 'ok');
        setTimeout(() => { if (dom.feedbackDialog.open) dom.feedbackDialog.close(); }, 2200);
      } catch (e) {
        dom.fbSend.disabled = false;
        setFbStatus(U().feedbackError, 'warn');
      }
      return;
    }
    // Repli : e-mail prérempli avec les réponses (rien sur l'enfant)
    const labels = U().likertLabels;
    const lines = U().likertQuestions
      .map((q, i) => `${i + 1}. ${q} ${fbAnswers[i + 1] ? `${fbAnswers[i + 1]}/5 (${labels[fbAnswers[i + 1] - 1]})` : '-'}`)
      .join('\n');
    const href = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(U().feedbackSubject)}&body=${encodeURIComponent(U().feedbackBody(APP_VERSION, lines, comment || '-'))}`;
    setFbStatus(U().feedbackThanksEmail, 'ok');
    window.location.href = href;
  }

  dom.btnFeedback.addEventListener('click', openFeedback);
  dom.fbSend.addEventListener('click', sendFeedback);

  // ---------- Soutenir doremi ----------
  function openSupport() {
    if (SUPPORT_URL) {
      dom.btnSupport.href = SUPPORT_URL;
      dom.btnSupport.removeAttribute('aria-disabled');
      dom.btnSupport.classList.remove('is-disabled');
    } else {
      // Lien pas encore renseigné : bouton inactif + « bientôt »
      dom.btnSupport.removeAttribute('href');
      dom.btnSupport.setAttribute('aria-disabled', 'true');
      dom.btnSupport.classList.add('is-disabled');
    }
    dom.supportSoon.hidden = !!SUPPORT_URL;
    if (typeof dom.supportDialog.showModal === 'function') dom.supportDialog.showModal();
  }
  dom.btnSupportOpen.addEventListener('click', openSupport);

  // ---------- Événements ----------
  function goHome() {
    clearTimers();
    voiceStop();
    renderHome();
    renderLessonList();
    setTab(currentTab());
    showScreen('home');
  }

  function updateSoundButton() {
    dom.btnSound.setAttribute('aria-pressed', String(progress.sound));
    dom.btnSound.title = progress.sound ? U().soundOn : U().soundOff;
    dom.btnSound.setAttribute('aria-label', dom.btnSound.title);
  }

  function updateVoiceUI() {
    const on = voiceOn();
    dom.btnVoice.setAttribute('aria-pressed', String(on));
    dom.btnVoice.title = !voiceSupported ? U().voiceNone : on ? U().voiceOn : U().voiceOff;
    dom.btnVoice.setAttribute('aria-label', dom.btnVoice.title);
    dom.btnVoice.disabled = !voiceSupported;
    dom.voiceBar.hidden = !on;
    dom.kbdHint.textContent = on ? U().kbdVoice : U().kbdKeys;

    if (!voiceSupported) {
      const tipShown = !isStandalone() && typeof showBrowserTip === 'function' && showBrowserTip();
      dom.voiceNotice.className = tipShown ? 'voice-notice' : 'voice-notice warn';
      dom.voiceNotice.textContent = isIOS && isStandalone() ? U().voiceNoticeIosApp : tipShown ? '' : U().voiceNoticeNone;
    } else {
      dom.voiceNotice.className = 'voice-notice';
      dom.voiceNotice.textContent = on ? U().voiceNoticeOn : U().voiceNoticeOff;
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
  dom.btnRetry.addEventListener('click', () => startLevel(game.level.id, { jump: game.jump }));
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
      dom.btnReset.textContent = U().resetConfirm;
      resetTimer = setTimeout(() => {
        dom.btnReset.classList.remove('confirm');
        dom.btnReset.textContent = U().reset;
      }, 4000);
      return;
    }
    clearTimeout(resetTimer);
    progress = Object.assign(defaultProgress(), {
      sound: progress.sound, voice: progress.voice, lang: progress.lang, privacySeen: progress.privacySeen
    });
    saveProgress();
    dom.btnReset.classList.remove('confirm');
    dom.btnReset.textContent = U().reset;
    renderHome();
    renderLessonList();
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape' && !dom.langMenu.hidden) { closeLangMenu(); dom.btnLang.focus(); return; }
    if (currentScreen === 'lesson') {
      if (e.key === 'ArrowRight') nextSlide();
      else if (e.key === 'ArrowLeft') prevSlide();
      return;
    }
    if (currentScreen !== 'game') return;
    if (e.key >= '1' && e.key <= '7') {
      e.preventDefault();
      answer(Number(e.key) - 1);
    } else if (e.key.toLowerCase() === HINT_KEYS[lang]) {
      showHint();
    }
  });

  // Redessine la portée si la largeur de l'écran change
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (currentScreen === 'lesson') renderSlide();
      if (currentScreen === 'game' && game.question) {
        renderStaff(game.question, game.locked
          ? { state: game.lastAnswerCorrect ? 'correct' : 'wrong', showName: true, hint: game.hintShown }
          : { hint: game.hintShown });
      }
    }, 150);
  });

  // ---------- Démarrage ----------
  buildVoiceMaps();
  applyStaticText();
  renderLangMenu();
  buildAnswerButtons();
  updateSoundButton();
  updateVoiceUI();
  renderHome();
  renderLessonList();
  setTab(currentTab());
  showScreen('home');
  updateInstallButton();
  // Affichée à la première visite, puis de nouveau quand le texte change (PRIVACY_VERSION)
  // Version affichée en bas de l'accueil (une seule source : APP_VERSION)
  const versionEl = document.getElementById('app-version');
  if (versionEl) versionEl.textContent = APP_VERSION;
  if (!LANGS.includes(progress.lang)) openLangPicker();   // langue jamais choisie
  else if (progress.privacySeen !== privacyStamp) openPrivacy();
  loadStats();
})();
