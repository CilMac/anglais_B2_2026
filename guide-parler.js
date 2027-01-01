/* Guide de conversation écrit pour le carnet (20 décembre 2026, demande de CilMac) : guide_anglais.json.
   Adresses : #guide/pub-restaurant, puis #guide/pub-restaurant/<repère> pour une phrase. */
const GuideParler = (() => {
  const training = () => globalThis.GuideExercices;   // guide-exercices.js ; sans lui, l'onglet « S'exercer » n'apparaît pas
  let situations = [], points = [], themes = [], tables = [], tableSources = [], rows = new Map();
  const lexicon = { direction: 'fr-en', letter: 'A', query: '' }, search = { query: '', shown: 40, kind: 'tout' }, tableSearch = { query: '' };
  const GRAMMAR = { id: 'grammaire', titre: 'Grammaire pour parler' }, WORDS = { id: 'vocabulaire', titre: 'Vocabulaire par thème' }, TABLES = { id: 'tableaux', titre: 'Tableaux' }, LEXICON = { id: 'lexique', titre: 'Lexique A–Z' };
  const KINDS = { e: 'L’essentiel', p: 'Les phrases à transformer', r: 'Ce qu’on peut te répondre', x: 'En cas de problème', d: 'Dialogue', m: 'Les mots utiles' };

  // Chaque texte anglais reçoit un repère stable : gp-pub-restaurant-e1, -p2-3, -r4, -r4-1, -x2, -d1-5, -m3-2.
  function load(json) {
    situations = json?.situations || [];
    points = json?.grammaire || []; themes = json?.themes || []; tables = json?.tableaux || []; tableSources = json?.sources_tableaux || [];
    rows = new Map(); training()?.load(json);
    // Grammaire pour parler : gp-grammaire-questions pour un point, gp-grammaire-questions-2 pour une phrase.
    for (const p of points) p.phrases.forEach((r, i) => { r.id = `gp-grammaire-${p.id}-${i + 1}`; rows.set(r.id, { ...r, situation: GRAMMAR, kind: p.titre, type: 'phrase' }); });
    // Vocabulaire : gp-mots-table-3-2 ; tableaux : gp-tableaux-heure-4.
    for (const x of themes) x.groupes.forEach((g, i) => g.lignes.forEach((r, j) => { r.id = `gp-mots-${x.id}-${i + 1}-${j + 1}`; rows.set(r.id, { ...r, situation: WORDS, kind: x.titre, type: 'mot' }); }));
    for (const x of tables) x.lignes.forEach((r, i) => { r.id = `gp-tableaux-${x.id}-${i + 1}`; rows.set(r.id, { ...r, situation: TABLES, kind: x.titre, type: 'tableau', sentence: Boolean(x.phrases) }); });
    for (const s of situations) {
      const add = (code, row) => { row.id = `gp-${s.id}-${code}`; rows.set(row.id, { ...row, situation: s, kind: KINDS[code[0]], type: code[0] === 'm' ? 'mot' : 'phrase' }); };
      s.essentiel.forEach((r, i) => add(`e${i + 1}`, r));
      s.patrons.forEach((p, i) => p.exemples.forEach((r, j) => add(`p${i + 1}-${j + 1}`, r)));
      s.reponses.forEach((r, i) => { add(`r${i + 1}`, r); r.reponses.forEach((x, j) => add(`r${i + 1}-${j + 1}`, x)); });
      s.problemes.forEach((r, i) => add(`x${i + 1}`, r));
      s.dialogues.forEach((d, i) => d.repliques.forEach((r, j) => add(`d${i + 1}-${j + 1}`, r)));
      s.mots.forEach((g, i) => g.lignes.forEach((r, j) => add(`m${i + 1}-${j + 1}`, r)));
    }
  }
  const find = id => situations.find(s => s.id === id);
  const has = id => Boolean(find(id)) || (id === GRAMMAR.id && points.length > 0) || (id === TABLES.id && tables.length > 0) || ([WORDS.id, LEXICON.id].includes(id) && themes.length > 0) || Boolean(training()?.has(id));
  const inline = t => GrammarView.inline(t);
  const note = r => r.note ? `<p class="gp-note">${inline(r.note)}</p>` : '';
  const line = (r, extra = '') => `<li class="gp-line" id="${esc(r.id)}"><div class="gp-text">${extra}<p class="english">${english(r.en)}</p>${french(r.fr)}${note(r)}</div>${favoriteButton(r.id)}</li>`;
  const section = (title, sub, body, id = '') => `<details class="gp-section"${id ? ` id="${id}"` : ''}><summary><h2>${title}</h2>${sub ? `<span>${sub}</span>` : ''}</summary>${body}</details>`;
  const onComputer = () => !globalThis.matchMedia?.('(pointer:coarse),(max-width:900px)').matches;
  // Petit accordéon à l'intérieur d'une partie (22 décembre 2026) : replié à l'arrivée sur tous les appareils (23 décembre 2026, demande de CilMac).
  const fold = (title, sub, body) => `<details class="gp-fold"><summary><h3>${title}</h3>${sub ? `<span>${sub}</span>` : ''}</summary><div class="gp-fold-body">${body}</div></details>`;
  const count = (n, one, many) => `${n} ${n > 1 ? many : one}`;
  const listen = (key, label) => `<button type="button" class="speak gp-listen" data-gp-play="${key}">▶ ${label}</button>`;

  // Recherche dans tout le guide, depuis son accueil : chaque mot tapé doit commencer un mot de la phrase.
  const tokens = t => flat(t).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  function matching(query) {
    const words = tokens(query);
    if (!words.length) return [];
    return [...rows.values()].map(r => { const all = tokens(`${r.en} ${r.fr}`); return { r, ok: words.every(w => all.some(x => x.startsWith(w))), exact: words.every(w => all.includes(w)), size: all.length }; })
      .filter(x => x.ok).sort((a, b) => Number(b.exact) - Number(a.exact) || Number(b.r.type === 'mot') - Number(a.r.type === 'mot') || a.size - b.size).map(x => x.r);
  }
  const result = r => `<article class="guide-search-result gp">${favoriteButton(r.id)}<p class="english">${english(r.en)}</p>${french(r.fr)}<a href="#guide/${r.situation.id}/${r.id}">${esc(r.situation.titre)} → ${esc(r.kind)}</a></article>`;
  // Accueil : une famille par accordéon (22 décembre 2026, demande de CilMac), ouvertes sur ordinateur, repliées sur iPhone et iPad.
  // Ce qu'on ouvre ou replie est gardé tant que le carnet reste ouvert.
  const familyChoice = new Map();
  const familyOpen = titre => familyChoice.get(titre) ?? onComputer();
  // Onglets (23 décembre 2026, demande de CilMac) : les situations, puis les outils, qui ne sont pas de même nature ; les exercices depuis le 27 décembre.
  // L'onglet choisi est gardé tant que le carnet reste ouvert ; une teinte pastel par famille et par outil.
  const HOME_TABS = [['situations', 'Situations'], ['reperes', 'Grammaire, mots et repères'], ['exercices', 'S’exercer']], TINTS = ['sable', 'bleu', 'peche', 'lavande', 'rose'];
  let homeTab = 'situations';
  const tabs = () => HOME_TABS.filter(([id]) => id !== 'exercices' || training()?.has('tri'));
  const homeTabs = () => `<div class="gp-tabs" role="tablist" aria-label="Contenu du guide">${tabs().map(([id, titre]) => `<button type="button" role="tab" id="gp-tab-${id}" class="gp-tab" data-gp-tab="${id}" data-tint="${{ situations: 'sable', reperes: 'bleu', exercices: 'peche' }[id]}" aria-selected="${homeTab === id}" aria-controls="gp-tab-panel" tabindex="${homeTab === id ? 0 : -1}">${titre}</button>`).join('')}</div>`;
  function chooseTab(id, focus) {
    homeTab = id;
    document.querySelector('#gp-home-results').innerHTML = homeBody();
    if (focus) document.querySelector(`#gp-tab-${id}`).focus({ preventScroll: true });
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-gp-tab]'); if (b) chooseTab(b.dataset.gpTab, true); });
  document.addEventListener('keydown', e => {
    const b = e.target.closest?.('[data-gp-tab]');
    if (!b || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const ids = tabs().map(t => t[0]), i = ids.indexOf(b.dataset.gpTab), n = ids.length;
    chooseTab(ids[e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (e.key === 'ArrowRight' ? 1 : n - 1)) % n], true);
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-gq-level]'); if (!b) return;
    training().setLevel(b.dataset.gqLevel); chooseTab('exercices');
    document.querySelector(`[data-gq-level="${b.dataset.gqLevel}"]`).focus({ preventScroll: true });
  });
  function homeBody() {
    if (tokens(search.query).length) {
      // Filtres (22 décembre 2026, demande de CilMac) ; les lignes des tableaux comptent avec les mots, sauf les tableaux de phrases (`phrases` dans guide_anglais.json).
      const isPhrase = r => r.type === 'phrase' || r.sentence, all = matching(search.query), sorts = { tout: all, phrases: all.filter(isPhrase), mots: all.filter(r => !isPhrase(r)) }, list = sorts[search.kind];
      const filters = all.length ? `<div class="guide-view-buttons gp-kinds" role="group" aria-label="Filtrer les résultats">${[['tout', 'Tout'], ['phrases', 'Phrases'], ['mots', 'Mots']].map(([k, l]) => `<button type="button" data-gp-kind="${k}" aria-pressed="${search.kind === k}">${l} <small>${sorts[k].length.toLocaleString('fr-FR')}</small></button>`).join('')}</div>` : '';
      if (all.length && !list.length) return `${filters}<p class="empty" role="status">${search.kind === 'mots' ? 'Aucun mot trouvé, mais il y a des phrases.' : 'Aucune phrase trouvée, mais il y a des mots.'} Touche « Tout » pour tout voir.</p>`;
      return `${filters}<p class="${all.length ? 'visually-hidden' : 'muted'}" role="status">${list.length.toLocaleString('fr-FR')} ${list.length > 1 ? 'résultats' : 'résultat'}</p>${list.length ? `<div class="guide-search-list">${list.slice(0, search.shown).map(result).join('')}</div>${list.length > search.shown ? `<p><button type="button" data-gp-more>Afficher la suite (${list.length - search.shown})</button></p>` : ''}` : '<p class="empty">Aucun résultat. Essaie un autre mot, ou la loupe pour chercher dans tout le carnet.</p>'}`;
    }
    const card = (href, titre, text, tint = '') => `<a class="gp-card"${tint ? ` data-tint="${tint}"` : ''} href="#guide/${href}"><strong>${esc(titre)} →</strong><span>${esc(text)}</span></a>`;
    const tools = [[GRAMMAR, `${points.length} points pour construire tes propres phrases, avec le piège à éviter pour chacun.`],
      [WORDS, `${allWords().length.toLocaleString('fr-FR')} mots et expressions, rangés en ${themes.length} thèmes.`],
      [TABLES, `${tables.length} tableaux : questions, temps, quantités, sous-entendus, faux amis, pub, traditions, émotions, route et train, vie pratique, nature, prononciation, nombres, heure…`],
      [LEXICON, 'Tous les mots du guide, du français à l’anglais ou l’inverse.']].map(([page, description]) => ({ ...page, description }));
    const families = [...new Set(situations.map(s => s.famille))].map(f => [f, situations.filter(s => s.famille === f)]);
    const panel = homeTab === 'exercices' ? training().home(card)
      : homeTab === 'reperes' ? `<div class="gp-cards gp-tools">${tools.map((p, i) => card(p.id, p.titre, p.description, TINTS[i])).join('')}</div>`
      : families.map(([titre, pages], i) => `<details class="gp-family" data-tint="${TINTS[i % TINTS.length]}" data-gp-family="${esc(titre)}"${familyOpen(titre) ? ' open' : ''}><summary><h2>${esc(titre)}</h2><span>${pages.map(p => esc(p.titre)).join(' · ')}</span></summary><div class="gp-cards">${pages.map(p => card(p.id, p.titre, p.description)).join('')}</div></details>`).join('');
    return `${homeTabs()}<div id="gp-tab-panel" role="tabpanel" aria-labelledby="gp-tab-${homeTab}">${panel}</div>`;
  }
  document.addEventListener('click', e => {
    const family = e.target.closest('.gp-family>summary')?.parentElement;
    if (family) familyChoice.set(family.dataset.gpFamily, !family.open);
  });
  const home = () => `<div class="gp">${intro('Guide de conversation', '', '', false, 'guide')}
      <div class="toolbar"><label for="gp-search">Chercher dans le Guide</label><input id="gp-search" type="search" value="${esc(search.query)}" placeholder="Addition, booking, en retard…"></div>
      <div id="gp-home-results">${homeBody()}</div>
      <details class="guide-about"><summary>À propos du guide</summary><p>Phrases, dialogues, explications et tableaux ont été écrits pour ce carnet, en anglais britannique, sans relecture par un enseignant. Chaque situation cite les sources de ses informations pratiques.</p></details></div>`;

  // Œil sans le français (23 décembre 2026, accord de CilMac) : dans les listes de mots et les tableaux, un clic révèle la traduction.
  const hiddenFr = r => settings.translation ? esc(r.fr) : `<button type="button" class="gp-show-fr" data-gp-fr="${esc(r.fr)}" aria-label="Voir le français : ${esc(r.en)}">Voir le français</button>`;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-gp-fr]');
    if (!b) return;
    const cell = b.parentElement;
    cell.textContent = b.dataset.gpFr; cell.tabIndex = -1; cell.focus({ preventScroll: true });
  });
  const wordLine = r => `<li id="${esc(r.id)}"><span>${english(r.en)}</span><span class="gp-fr" lang="fr">${hiddenFr(r)}</span>${favoriteButton(r.id)}</li>`;
  const allWords = () => [...rows.values()].filter(r => r.type === 'mot');
  const frame = (titre, pill, lead, body, about) => `<div class="gp">
      <div class="guide-breadcrumb"><a class="return-pill rp-guide" data-page-return href="#guide"><span class="rp-arrow" aria-hidden="true">←</span>Retour au guide</a></div>
      <div class="intro guide-chapter-head"><h1>${titre}</h1><span class="guide-part-pill">${pill}</span></div>
      <p class="gp-lead">${lead}</p>${body}<details class="guide-about"><summary>À propos de cette page</summary>${about}</details></div>`;
  const ABOUT_WORDS = '<p>Mots choisis et traduits pour ce carnet, en anglais britannique, sans relecture par un enseignant.</p>';

  function renderWords() {
    const body = themes.map(x => {
      const groups = [...x.situations.flatMap(id => find(id).mots), ...x.groupes], n = groups.reduce((a, g) => a + g.lignes.length, 0);
      return section(esc(x.titre), `${n} mots`, `<div class="gp-words">${groups.map(g => fold(esc(g.titre), count(g.lignes.length, 'mot', 'mots'), `<ul>${g.lignes.map(wordLine).join('')}</ul>`)).join('')}</div>`, `gp-mots-${x.id}`);
    }).join('');
    return frame(WORDS.titre, 'Mots et repères', 'Clique sur un mot anglais pour l’écouter. Pour chercher un mot précis, ouvre le <a href="#guide/lexique">lexique A–Z</a>.', body, ABOUT_WORDS);
  }

  // Tableaux (1er janvier 2027, accord de CilMac) : rangés par familles, repliés à l'arrivée, avec leur recherche.
  const grid = (x, lines) => `<table class="gp-table${x.phrases || x.empile ? ' is-phrases' : ''}"><thead><tr>${x.colonnes.map(c => `<th scope="col">${esc(c)}</th>`).join('')}<th><span class="visually-hidden">Favori</span></th></tr></thead><tbody>${lines.map(r => `<tr id="${esc(r.id)}"><td>${esc(r.signe)}</td><td>${english(r.en)}</td><td lang="fr">${hiddenFr(r)}</td><td>${favoriteButton(r.id)}</td></tr>`).join('')}</tbody></table>`;
  const tableFold = (x, lines, open) => `<details class="gp-fold" id="gp-tableaux-${x.id}"${open ? ' open' : ''}><summary><h3>${esc(x.titre)}</h3><span>${count(lines.length, 'ligne', 'lignes')}${lines === x.lignes ? '' : ` sur ${x.lignes.length}`}</span></summary><div class="gp-fold-body">${lines === x.lignes ? `${x.intro ? `<p class="gp-rule">${inline(x.intro)}</p>` : ''}${listen(`t:${x.id}`, 'Tout écouter')}` : ''}${grid(x, lines)}${lines === x.lignes && x.note ? `<p class="gp-note">${inline(x.note)}</p>` : ''}</div></details>`;
  // Un mot du titre montre le tableau entier, replié ; sinon les seules lignes trouvées, déjà ouvertes.
  function tablesBody() {
    const words = tokens(tableSearch.query), hit = (...texts) => { const all = tokens(texts.join(' ')); return words.every(w => all.some(t => t.startsWith(w))); };
    if (words.length) {
      const found = tables.map(x => [x, hit(x.titre, x.famille) ? x.lignes : x.lignes.filter(r => hit(r.signe, r.en, r.fr))]).filter(([, lines]) => lines.length);
      return `<p class="${found.length ? 'muted' : 'empty'}" role="status">${found.length ? count(found.length, 'tableau', 'tableaux') : 'Aucun tableau. Essaie un mot plus court.'}</p><div class="gp-tables">${found.map(([x, lines]) => tableFold(x, lines, lines !== x.lignes)).join('')}</div>`;
    }
    return [...new Set(tables.map(x => x.famille))].map((f, i) => { const list = tables.filter(x => x.famille === f); return `<details class="gp-family" data-tint="${TINTS[i % TINTS.length]}" data-gp-family="${esc(f)}"${familyChoice.get(f) ? ' open' : ''}><summary><h2>${esc(f)}</h2><span>${list.map(x => esc(x.titre)).join(' · ')}</span></summary><div class="gp-tables">${list.map(x => tableFold(x, x.lignes)).join('')}</div></details>`; }).join('');
  }
  const refreshTables = () => { document.querySelector('#gp-tables').innerHTML = tablesBody(); };
  document.addEventListener('input', e => { if (e.target.id === 'gp-table-search') { tableSearch.query = e.target.value; refreshTables(); } });
  function renderTables() {
    const body = `<div class="toolbar"><label for="gp-table-search">Chercher un tableau</label><input id="gp-table-search" type="search" value="${esc(tableSearch.query)}" placeholder="Durée, depuis, loaf, heure…"></div><div id="gp-tables">${tablesBody()}</div>`;
    return frame(TABLES.titre, 'Mots et repères', 'Les repères à avoir sous la main. Clique sur l’anglais pour l’écouter.', body, `<p>Tableaux écrits pour ce carnet. Les phrases et les mots n’ont pas été relus par un enseignant. Les jours fériés, une partie des sous-entendus, l’argot de l’argent, les formules de lettre, les bières, les doses, les petits pains, les allergènes, les noms du pays, les années d’école, une partie des noms de lieux, les limites de vitesse, le stationnement, les carburants, les billets de train, les services de santé, les tarifs postaux, les dates des aliments, les noms du vent, les flèches des chemins et une partie de la prononciation ont été vérifiés ici :</p><ul>${tableSources.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.titre)}</a></li>`).join('')}</ul>`);
  }

  // Lexique : classé sans tenir compte de l'article (« the », « to », « le », « un »…).
  const flat = t => norm(t).replace(/œ/g, 'oe').replace(/æ/g, 'ae');
  const bare = (text, lang) => flat(text).replace(lang === 'en' ? /^(a|an|the|to)\s+/ : /^(le|la|les|un|une|des|du|de la|de l'|l')\s*(?=\p{L})/u, (m, a) => a === "l'" || a === "de l'" || /\s$/.test(m) ? '' : m);
  function lexiconRows() {
    const lang = lexicon.direction === 'en-fr' ? 'en' : 'fr', seen = new Set();
    return allWords().map(r => ({ r, key: bare(r[lang], lang) })).filter(x => { const k = `${norm(x.r.en)}|${norm(x.r.fr)}`; return !seen.has(k) && seen.add(k); }).sort((a, b) => a.key.localeCompare(b.key, lang));
  }
  const initial = key => { const c = key.replace(/^[^a-z0-9]+/, '')[0]?.toUpperCase(); return /^[A-Z]$/.test(c || '') ? c : '#'; };
  function lexiconResults() {
    const q = flat(lexicon.query.trim()), words = q.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    const list = lexiconRows().filter(({ r, key }) => q ? words.every(w => flat(`${r.en} ${r.fr}`).split(/[^\p{L}\p{N}]+/u).some(x => x.startsWith(w))) : lexicon.letter === 'all' || initial(key) === lexicon.letter);
    if (q) list.sort((a, b) => Number(b.key.startsWith(q)) - Number(a.key.startsWith(q)));
    const enFirst = lexicon.direction === 'en-fr';
    return `<p class="muted" role="status">${list.length} ${list.length > 1 ? 'mots' : 'mot'}</p>${list.length ? `<ul class="gp-lexicon${enFirst ? ' is-en' : ''}">${list.map(({ r }) => { const en = `<span>${english(r.en)}</span>`, fr = `<span class="gp-fr" lang="fr">${esc(r.fr)}</span>`; return `<li>${enFirst ? en + fr : fr + en}<a href="#guide/${r.situation.id}/${r.id}" aria-label="Voir « ${esc(r.en)} » dans le guide">${esc(r.situation === WORDS ? r.kind : r.situation.titre)} →</a>${favoriteButton(r.id)}</li>`; }).join('')}</ul>` : '<p class="empty">Aucun mot trouvé. Essaie un autre mot, ou la loupe pour chercher dans tout le carnet.</p>'}`;
  }
  function renderLexicon() {
    const letters = new Set(lexiconRows().map(x => initial(x.key)));
    const body = `<section class="gp-section gp-lexicon-tools">
      <div class="guide-view-buttons" role="group" aria-label="Sens du lexique">${[['fr-en', 'Français → Anglais'], ['en-fr', 'Anglais → Français']].map(([k, l]) => `<button type="button" data-gp-direction="${k}" aria-pressed="${lexicon.direction === k}">${l}</button>`).join('')}</div>
      <div class="toolbar"><label for="gp-lexicon-search">Chercher un mot</label><input id="gp-lexicon-search" type="search" value="${esc(lexicon.query)}" placeholder="Bouilloire, kettle, réserver…"></div>
      <div class="guide-alphabet" role="group" aria-label="Filtrer par initiale">${['all', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '#'].filter(l => l !== '#' || letters.has('#')).map(l => `<button type="button" data-gp-letter="${l}" aria-pressed="${!lexicon.query.trim() && l === lexicon.letter}"${l !== 'all' && !letters.has(l) ? ' disabled' : ''}>${l === 'all' ? 'Toutes' : l}</button>`).join('')}</div></section>
      <div id="gp-lexicon-results">${lexiconResults()}</div>`;
    return frame(LEXICON.titre, 'Mots et repères', 'Tous les mots du guide, classés sans compter l’article. La recherche fonctionne dans les deux langues.', body, ABOUT_WORDS);
  }

  function renderGrammar() {
    return `<div class="gp">
      <div class="guide-breadcrumb"><a class="return-pill rp-guide" data-page-return href="#guide"><span class="rp-arrow" aria-hidden="true">←</span>Retour au guide</a></div>
      <div class="intro guide-chapter-head"><h1>${GRAMMAR.titre}</h1><span class="guide-part-pill">Construire ses phrases</span></div>
      <p class="gp-lead">La règle en quelques mots, des phrases à réutiliser et le piège à éviter. Pour aller plus loin, chaque point renvoie aux fiches de la rubrique Grammaire.</p>
      ${points.map(p => `<details class="gp-section" id="gp-grammaire-${p.id}"><summary><h2>${esc(p.titre)}</h2></summary>
        <p class="gp-rule">${inline(p.regle)}</p>${listen(`g:${p.id}`, 'Tout écouter')}
        <ul class="gp-list">${p.phrases.map(r => line(r)).join('')}</ul>
        <div class="gp-trap"><h3>Le piège</h3><p><span class="gp-wrong" lang="en-GB"><span class="visually-hidden">À éviter : </span>✗ ${esc(p.piege.faux)}</span><span class="gp-right">✓ ${english(p.piege.juste)}</span></p><p class="gp-note">${inline(p.piege.note)}</p></div>
        <p class="gp-sheets">Fiches : ${p.fiches.map(f => `<a href="#grammaire/${f}">${f} →</a>`).join(' ')}</p></details>`).join('')}
      <details class="guide-about"><summary>À propos de cette page</summary><p>Les règles et les phrases ont été écrites pour ce carnet, sans relecture par un enseignant. Les fiches de la rubrique Grammaire détaillent les nuances et citent leurs sources.</p></details></div>`;
  }

  // « Les tableaux utiles », en bas de chaque situation, du plus proche au plus large.
  const TABLEAUX_UTILES = {
    'premiers-contacts': ['toutes-faites', 'sorry', 'politesse', 'petits-mots', 'parler-du-temps', 'sous-entendus'],
    'se-presenter': ['metiers', 'situation-travail', 'relations', 'etapes-vie', 'caractere', 'apparence', 'habitants'],
    'invitations': ['accord', 'compliments', 'noms-repas', 'the', 'traditions', 'noel', 'textos', 'heure'],
    'transports': ['billets-train', 'annonces', 'monter-descendre', 'aeroport', 'louer-voiture', 'carburant', 'routes-vitesses', 'se-garer'],
    'en-ville': ['espace', 'gps', 'passages-pietons', 'panneaux', 'villes-pieges', 'mesures'],
    'pub-restaurant': ['commander-pub', 'bieres', 'cuissons', 'plats-decodes', 'desserts-decodes', 'fromages', 'oeufs-facons', 'allergies'],
    'logement': ['types-logement', 'ca-marche-plus', 'taches-maison', 'lavage-etiquettes', 'noms-repas', 'temperatures'],
    'achats': ['prix', 'quantites', 'etiquettes-dates', 'argent-familier', 'payer-banque', 'petits-pains', 'mesures'],
    'visites-loisirs': ['traditions', 'histoire', 'quatre-nations', 'randonnee', 'chemins', 'relief', 'oiseaux', 'feries'],
    'sante': ['qui-soigne', 'decrire-douleur', 'allergies', 'petites-betes', 'temperatures'],
    'imprevus': ['panne', 'ca-marche-plus', 'alertes-meteo', 'qui-soigne', 'panneaux', 'formulaires'],
    'telephone-services': ['serveur-vocal', 'epeler', 'envoyer-courrier', 'payer-banque', 'formulaires', 'courrier', 'abreviations']
  };
  const usefulTables = id => (TABLEAUX_UTILES[id] || []).map(x => tables.find(t => t.id === x)).filter(Boolean);
  function render(id) {
    if (!has(id)) return home();   // accueil, et adresses de l’ancien guide (#guide/12)
    if (id === GRAMMAR.id) return renderGrammar();
    if (id === WORDS.id) return renderWords();
    if (id === TABLES.id) return renderTables();
    if (id === LEXICON.id) return renderLexicon();
    if (training()?.has(id)) { const p = training().render(id); return frame(p.titre, p.pill, p.lead, p.body, p.about); }
    const s = find(id);
    return `<div class="gp">
      <div class="guide-breadcrumb"><a class="return-pill rp-guide" data-page-return href="#guide"><span class="rp-arrow" aria-hidden="true">←</span>Retour au guide</a></div>
      <div class="intro guide-chapter-head"><h1>${esc(s.titre)}</h1><span class="guide-part-pill">${esc(s.famille)}</span></div>
      <p class="gp-lead">${esc(s.description)}</p>
      ${section('L’essentiel', `${s.essentiel.length} phrases à savoir par cœur`, listen('e', 'Tout écouter') + `<ul class="gp-list">${s.essentiel.map(r => line(r)).join('')}</ul>`)}
      ${section('Les phrases à transformer', 'Garde le début, change la fin', `<div class="gp-patterns">${s.patrons.map(p => `${fold(`<span lang="en-GB">${esc(p.modele)}</span>`, esc(p.fr), `<p class="gp-note">${inline(p.usage)} <a href="#grammaire/${p.fiche}">Fiche ${p.fiche} →</a></p><ul class="gp-list">${p.exemples.map(r => line(r)).join('')}</ul>`)}`).join('')}</div>`)}
      ${section('Ce qu’on peut te répondre', 'Écoute d’abord, puis cherche ta réponse', `<ul class="gp-list">${s.reponses.map(r => `<li class="gp-exchange"><ul>${line(r, '<span class="gp-who">On te dit</span>')}</ul><details class="gp-answers"><summary>${count(r.reponses.length, 'réponse possible', 'réponses possibles')}</summary><ul>${r.reponses.map(x => line(x, '<span class="gp-who gp-you">Tu réponds</span>')).join('')}</ul></details></li>`).join('')}</ul>`)}
      ${section('En cas de problème', 'Rester poli et se faire comprendre', `<ul class="gp-list">${s.problemes.map(r => line(r)).join('')}</ul>`)}
      ${section(s.dialogues.length > 1 ? 'Les dialogues' : 'Le dialogue', 'À écouter d’un bout à l’autre', s.dialogues.map((d, i) => fold(esc(d.titre), count(d.repliques.length, 'réplique', 'répliques'), `${listen(`d${i + 1}`, 'Écouter le dialogue')}<ul class="gp-list">${d.repliques.map(r => line(r, `<span class="gp-who${r.qui === 'Toi' ? ' gp-you' : ''}">${esc(r.qui)}</span>`)).join('')}</ul>`)).join(''))}
      ${section('Le bon ton et les usages', '', `<div class="gp-tone">${s.ton.map((t, i) => `<h3 id="gp-${s.id}-ton-${i + 1}">${esc(t.titre)}</h3><ul>${t.points.map(p => `<li>${inline(p)}</li>`).join('')}</ul>`).join('')}</div>`)}
      ${section('Les mots utiles', `${s.mots.reduce((n, g) => n + g.lignes.length, 0)} mots et expressions`, `<div class="gp-words">${s.mots.map(g => fold(esc(g.titre), count(g.lignes.length, 'mot', 'mots'), `<ul>${g.lignes.map(wordLine).join('')}</ul>`)).join('')}</div>`)}
      ${section('Les tableaux utiles', count(usefulTables(s.id).length, 'tableau', 'tableaux'), `<ul class="gp-also">${usefulTables(s.id).map(t => `<li><a href="#guide/tableaux/gp-tableaux-${t.id}">${esc(t.titre)} →</a></li>`).join('')}</ul>`)}
      <details class="guide-about"><summary>Sources des informations pratiques</summary><p>Les phrases, dialogues et explications ont été écrits pour ce carnet, sans relecture par un enseignant. Les usages et les règles viennent de :</p><ul>${s.sources.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.titre)}</a></li>`).join('')}</ul></details></div>`;
  }

  function afterRender() {
    const { tab, id, detail } = route();
    if (tab === 'guide' && training()?.has(id)) { training().arrive(); return; }
    if (tab !== 'guide' || !has(id) || !detail) return;
    let el = document.getElementById(detail);
    if (!el && id === TABLES.id && tableSearch.query) { tableSearch.query = ''; refreshTables(); document.querySelector('#gp-table-search').value = ''; el = document.getElementById(detail); }   // ligne visée, cachée par une recherche
    if (!el) return;
    for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;   // la partie, et le petit accordéon à l'intérieur
    if (el.matches('details')) { el.open = true; el.scrollIntoView({ block: 'start' }); return; }
    el.classList.add('gp-found');
    el.scrollIntoView({ block: 'center' });
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-gp-play]'), key = b?.dataset.gpPlay, point = key?.startsWith('g:') ? points.find(p => p.id === key.slice(2)) : key?.startsWith('t:') ? { phrases: tables.find(x => x.id === key.slice(2)).lignes } : null, s = b && find(route().id);
    if (!s && !point) return;
    const list = point ? point.phrases : b.dataset.gpPlay === 'e' ? s.essentiel : s.dialogues[Number(b.dataset.gpPlay.slice(1)) - 1].repliques;
    LessonAudio.play(list.map(r => ({ text: r.en, ref: r.id })));
  });

  const refreshLexicon = focus => { document.querySelector('#main').innerHTML = renderLexicon(); if (focus) document.querySelector(focus)?.focus(); };
  document.addEventListener('click', e => {
    const letter = e.target.closest('[data-gp-letter]')?.dataset.gpLetter, direction = e.target.closest('[data-gp-direction]')?.dataset.gpDirection;
    if (letter) { lexicon.letter = letter; lexicon.query = ''; refreshLexicon(`[data-gp-letter="${letter}"]`); }
    if (direction) { lexicon.direction = direction; if (lexicon.letter !== 'all') lexicon.letter = 'A'; refreshLexicon(`[data-gp-direction="${direction}"]`); }
  });
  document.addEventListener('input', e => {
    if (e.target.id !== 'gp-lexicon-search') return;
    lexicon.query = e.target.value;
    document.querySelector('#gp-lexicon-results').innerHTML = lexiconResults();
    document.querySelectorAll('[data-gp-letter]').forEach(b => b.setAttribute('aria-pressed', String(!lexicon.query.trim() && b.dataset.gpLetter === lexicon.letter)));
  });

  document.addEventListener('click', e => {
    const kind = e.target.closest('[data-gp-kind]')?.dataset.gpKind;
    if (kind) { search.kind = kind; search.shown = 40; document.querySelector('#gp-home-results').innerHTML = homeBody(); document.querySelector(`[data-gp-kind="${kind}"]`)?.focus({ preventScroll: true }); return; }
    if (!e.target.closest('[data-gp-more]')) return;
    search.shown += 40; document.querySelector('#gp-home-results').innerHTML = homeBody();
  });
  document.addEventListener('input', e => {
    if (e.target.id !== 'gp-search') return;
    search.query = e.target.value; search.shown = 40;
    if (!search.query.trim()) search.kind = 'tout';   // nouvelle recherche : sans filtre
    document.querySelector('#gp-home-results').innerHTML = homeBody();
  });

  // Loupe : toutes les phrases, les mots et les lignes de tableau, puis les explications (règles, usages, bon ton).
  const plain = t => String(t || '').replace(/\*~?(.+?)\*/g, '$1');
  function searchDocs() {
    const doc = (o, parts) => ({ source: 'guide', category: '', lesson: null, lessons: [], parts, ...o });
    const explain = (id, page, title, texts, where = title) => doc({ id, kind: 'explication', title, location: `${page.titre} → ${where}`, chapter: page.id, href: `#guide/${page.id}/${id}` }, [title, ...texts].map(t => ({ lang: 'fr', text: plain(t) })));
    return [...rows.values()].map(r => doc({ id: r.id, kind: r.type, title: r.en, location: `${r.situation.titre} → ${r.kind}`, chapter: r.situation.id, href: `#guide/${r.situation.id}/${r.id}` }, [{ lang: 'en', text: r.en }, { lang: 'fr', text: r.fr }, ...(r.note ? [{ lang: 'fr', text: plain(r.note) }] : [])]))
      .concat(points.map(p => explain(`gp-grammaire-${p.id}`, GRAMMAR, p.titre, [p.regle, p.piege.note])),
        tables.map(x => explain(`gp-tableaux-${x.id}`, TABLES, x.titre, [x.intro, x.note].filter(Boolean))),
        situations.flatMap(s => s.ton.map((t, i) => explain(`gp-${s.id}-ton-${i + 1}`, s, t.titre, t.points, 'Le bon ton et les usages'))));
  }
  // Table des matières pour la loupe.
  const catalog = () => !situations.length ? [] : [
    { label: 'Situations', pages: situations.map(s => ({ title: s.titre, href: `#guide/${s.id}` })) },
    { label: GRAMMAR.titre, pages: points.map(p => ({ title: p.titre, href: `#guide/grammaire/gp-grammaire-${p.id}` })) },
    { label: WORDS.titre, pages: themes.map(x => ({ title: x.titre, href: `#guide/vocabulaire/gp-mots-${x.id}` })) },
    { label: TABLES.titre, pages: tables.map(x => ({ title: x.titre, href: `#guide/tableaux/gp-tableaux-${x.id}` })) }];
  // Page Favoris : les phrases et mots du guide marqués d'une étoile, avec le lien vers leur place ; page Recherche : les lignes trouvées.
  const favoriteResults = query => [...rows.values()].filter(r => favorites.has(r.id) && (!query.trim() || norm(`${r.en} ${r.fr}`).includes(norm(query.trim())))).map(result).join('');
  const results = query => matching(query).slice(0, 40).map(result).join('');
  return { load, has, favoriteResults, results, render, afterRender, searchDocs, catalog,
    get ready() { return situations.length > 0; }, get parts() { return [...situations, GRAMMAR, WORDS, TABLES]; },
    captureState: () => ({ lexicon: { ...lexicon }, search: { ...search }, tableSearch: { ...tableSearch } }), restoreState: s => { Object.assign(lexicon, s?.lexicon); Object.assign(search, s?.search); Object.assign(tableSearch, s?.tableSearch); } };
})();
