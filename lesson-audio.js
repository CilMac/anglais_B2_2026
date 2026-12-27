/* Lecteur commun : une phrase à la fois, par son enregistrement s’il existe (audio-methode.js), sinon par la voix ; pauses annulables. */
const LessonAudio = (() => {
  let queue = [], index = 0, generation = 0, timer = null;
  let active = false, paused = false, waiting = false, remaining = 0, deadline = 0;
  let currentUtterance = null;
  let player = null, playing = false; // enregistrement : un seul lecteur, réutilisé

  function refresh() {
    const pause = document.querySelector('#pause-audio');
    if (pause) {
      const label = paused ? 'Reprendre l’écoute' : 'Mettre l’écoute en pause';
      // Visible seulement pendant l'écoute d'une leçon, pause comprise (3 décembre 2026, accord de CilMac) :
      // auparavant (modèle japonais) il restait affiché, grisé, sur toute la page des leçons.
      const tab = typeof route === 'function' ? route().tab : 'lecons';
      pause.hidden = !active || !(tab === 'lecons' || (tab === 'guide' && queue.length > 1)); // Guide : seulement pour une suite de phrases
      pause.disabled = !active;
      pause.setAttribute('aria-pressed', String(paused));
      pause.setAttribute('aria-label', label);
      pause.title = label;
    }
    document.querySelector('#set-try')?.setAttribute('aria-pressed', String(active));
    const status = document.querySelector('#lesson-audio-status');
    if (status) status.textContent = active ? `${paused ? 'En pause' : 'Écoute'} · ${index + 1} / ${queue.length}` : '';
    document.querySelectorAll('.is-playing').forEach(el => el.classList.remove('is-playing'));
    const card = active && queue[index]?.ref ? document.getElementById(queue[index].ref) : null;
    card?.classList.add('is-playing');
    follow(card);
  }

  // Garde à l'écran la phrase en cours de lecture, sans la cacher sous la barre du haut ni sous le lecteur du bas.
  let followed = null;
  function follow(card) {
    if (!card || card === followed) { if (!card) followed = null; return; }
    followed = card;
    const r = card.getBoundingClientRect();
    const top = Math.max(0, document.querySelector('.navigation-dock')?.getBoundingClientRect().bottom || 0) + 12;
    const bottom = innerHeight - (document.querySelector('.audio-player')?.offsetHeight || 0) - 30;
    if (r.top >= top && r.bottom <= bottom) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    card.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }

  function stop() {
    generation++;
    clearTimeout(timer);
    active = paused = waiting = false;
    queue = [];
    currentUtterance = null;
    if (playing) { playing = false; player.pause(); }
    window.speechSynthesis?.cancel();
    refresh();
  }

  function schedule(token, delay) {
    waiting = true;
    remaining = delay;
    deadline = Date.now() + delay;
    if (!paused) timer = setTimeout(() => {
      if (token !== generation || !active) return;
      waiting = false;
      index++;
      next(token);
    }, delay);
  }

  function next(token) {
    if (token !== generation || !active) return;
    if (index >= queue.length) { stop(); return; }
    const url = typeof AudioMethode !== 'undefined' ? AudioMethode.url(queue[index]) : '';
    if (url) recording(token, url); else synthesis(token);
  }

  function finished(token) {
    if (index === queue.length - 1) stop();
    else schedule(token, Number(settings.gap ?? 2000));
  }

  function recording(token, url) {
    player ||= new Audio();
    const failed = error => {
      if (token !== generation || !playing) return;
      playing = false;
      if (error?.name === 'NotAllowedError') { stop(); return; } // lecture automatique refusée par le navigateur
      synthesis(token); // fichier illisible : la voix prend le relais
    };
    player.onended = () => { if (token !== generation) return; playing = false; finished(token); };
    player.onerror = failed;
    playing = true;
    player.src = url;
    player.defaultPlaybackRate = player.playbackRate = Number(queue[index].rate || settings.rate) || 1;
    refresh();
    player.play().catch(error => { if (error?.name !== 'AbortError') failed(error); });
  }

  function synthesis(token) {
    const voices = englishVoices();
    const voice = voices.find(v => v.voiceURI === settings.voice) || (deviceVoice ? null : preferredVoice(voices)); // iPhone, iPad : voir deviceVoice dans app.js
    if (!voice && !deviceVoice) { stop(); notify('Aucune voix britannique disponible. Choisis une voix dans les réglages.'); return; }
    const utterance = new SpeechSynthesisUtterance(queue[index].text);
    currentUtterance = utterance;
    if (voice) utterance.voice = voice;
    utterance.lang = voice ? voice.lang : 'en-GB';
    utterance.rate = Number(queue[index].rate || settings.rate);
    utterance.onend = () => {
      if (token !== generation) return;
      currentUtterance = null;
      finished(token);
    };
    utterance.onerror = event => {
      if (token !== generation) return;
      stop();
      if (!['interrupted', 'canceled'].includes(event.error)) notify('Lecture interrompue. Essaie une autre voix britannique.');
    };
    refresh();
    window.speechSynthesis.speak(utterance);
  }

  function play(items) {
    stop();
    queue = items.filter(item => item.text?.trim());
    if (!window.speechSynthesis) { queue = []; notify('Synthèse vocale indisponible dans ce navigateur.'); return; }
    if (!queue.length) return;
    index = 0;
    active = true;
    next(generation);
  }

  // Petit son « faux », commun à tous les exercices (27 décembre 2026, demande de CilMac) : deux notes douces qui descendent,
  // moins d'une demi-seconde. `then` : ce qui doit être lu ensuite, abandonné si l'on passe à autre chose. Sans son possible, l'exercice continue.
  let audio = null;
  function wrong(then) {
    stop();
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    try {
      if (Context) {
        audio ||= new Context();
        const ring = () => [[330, 0], [220, .16]].forEach(([pitch, delay]) => {
          const at = audio.currentTime + .02 + delay, tone = audio.createOscillator(), gain = audio.createGain();
          tone.type = 'triangle'; tone.frequency.value = pitch;
          gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(.2, at + .015); gain.gain.exponentialRampToValueAtTime(.001, at + .24);
          tone.connect(gain).connect(audio.destination); tone.start(at); tone.stop(at + .26);
        });
        audio.state === 'running' ? ring() : audio.resume().then(ring).catch(() => {});
      }
    } catch { /* pas de son */ }
    if (then) { const token = generation; timer = setTimeout(() => { if (token === generation) then(); }, 450); }
  }

  function togglePause() {
    if (!active) return;
    paused = !paused;
    if (waiting) {
      if (paused) { remaining = Math.max(0, deadline - Date.now()); clearTimeout(timer); }
      else schedule(generation, remaining);
    }
    else if (playing) { if (paused) player.pause(); else player.play().catch(() => {}); }
    else if (paused) window.speechSynthesis.pause();
    else window.speechSynthesis.resume();
    refresh();
  }

  if (typeof window.addEventListener === 'function') window.addEventListener('hashchange', refresh);
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('DOMContentLoaded', refresh);
  return { play, stop, wrong, togglePause, refresh };
})();
