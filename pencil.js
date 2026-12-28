/* Apple Pencil (28 décembre 2026, signalé par CilMac sur iPad mini, Pencil Pro) : Safari montre le survol, mais ne fabrique pas
   toujours le clic. Le Pencil doit marcher partout où le doigt marche (demande de CilMac), dictée comprise :
   - bouton, lien, accordéon, case : réagit quand le Pencil se lève ; le clic de Safari, s'il arrive ensuite, est ignoré (jamais double) ;
   - liste, champ de texte, reste de la page : on laisse faire Safari, et on prend le relais si rien ne vient.
   Doigt et souris : inchangés. Chargé aussi par mode-emploi.html. */
(() => {
  const FIELDS = 'select,textarea,input', CLICKED = ['checkbox', 'radio', 'button', 'submit', 'reset', 'file'];
  // Boutons de réponse et micros : la pointe peut bouger un peu sans que l'appui soit perdu. Ailleurs, le Pencil garde le défilement.
  const ANSWERS = '[data-gq],[data-cinq],[data-atelier],.voice-button,[data-voice]';
  let pen = null, handled = -Infinity, relay = null;
  const wait = ms => performance.now() - ms;
  function down(target, x, y) {
    pen = null; if (!target.closest) return;
    let el = target.closest(FIELDS) || target.closest('button,a[href],summary,label') || target;
    if (el.matches('label') && el.control) el = CLICKED.includes(el.control.type) ? el : el.control;
    if (el.disabled) return;
    const field = el.matches(FIELDS) && !CLICKED.includes(el.type);
    pen = { el, x, y, field, at: performance.now(), direct: !field && el.matches('button,a[href],summary,label,input'), answer: el.matches(ANSWERS), focused: document.activeElement === el };
  }
  function up(x, y) {
    const p = pen; pen = null;
    if (!p || !p.el.isConnected || Math.hypot(x - p.x, y - p.y) > (p.answer ? 24 : 12)) return;
    if (!p.answer && wait(p.at) > 800) return; // appui long : aperçu d'un lien ou sélection, laissés à Safari
    if (p.direct) { handled = performance.now(); p.el.click(); return; }
    clearTimeout(relay); relay = setTimeout(() => { relay = null; if (p.el.isConnected) p.field ? enter(p) : p.el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y })); }, 350);
  }
  // Sur iPad, une liste s'ouvre et le clavier vient quand le champ prend le focus.
  function enter({ el, focused }) {
    if (el.matches('select')) {
      if (!focused && document.activeElement === el) return; // Safari l'a déjà ouverte
      try { if (el.showPicker) { el.showPicker(); return; } } catch {}
      if (focused) el.blur();
    }
    el.focus();
  }
  const cancelRelay = () => { clearTimeout(relay); relay = null; };
  const stylus = e => { const t = e.changedTouches?.[0]; return t?.touchType === 'stylus' ? t : null; };
  addEventListener('pointerdown', e => { cancelRelay(); if (e.pointerType === 'pen') down(e.target, e.clientX, e.clientY); else { pen = null; handled = -Infinity; } });
  addEventListener('pointerup', e => { if (e.pointerType === 'pen') up(e.clientX, e.clientY); });
  addEventListener('pointercancel', () => { if (!pen?.answer) pen = null; });
  // Safari perd parfois les événements « pointer » du Pencil : ses événements « touch » prennent le relais.
  addEventListener('touchstart', e => { const t = stylus(e); if (t) down(e.target, t.clientX, t.clientY); }, { passive: true });
  addEventListener('touchmove', e => { if (pen?.answer && stylus(e) && e.cancelable) e.preventDefault(); }, { passive: false });
  addEventListener('touchend', e => { const t = stylus(e); if (t) up(t.clientX, t.clientY); });
  // Encadrement de l'élément sélectionné (demande de CilMac, 28 décembre 2026) : jamais au doigt, au Pencil ni à la souris ;
  // seulement quand on se déplace avec la touche Tab. La règle est dans style.css et mode-emploi.html (html.is-keyboard).
  const keyboard = on => document.documentElement?.classList.toggle('is-keyboard', on);
  addEventListener('keydown', e => { if (e.key === 'Tab') keyboard(true); }, true);
  for (const type of ['pointerdown', 'touchstart']) addEventListener(type, () => keyboard(false), { capture: true, passive: true });
  addEventListener('click', e => { if (!e.isTrusted) return; cancelRelay(); if (wait(handled) < 500) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
})();
