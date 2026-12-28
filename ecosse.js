/* Écosse (28 décembre 2026, demande de CilMac, voyage prévu en 2028) : les mots propres à l'Écosse, à part de l'anglais
   britannique du reste du carnet (ecosse_en.json). Chaque mot est « à dire » ou « à comprendre » seulement.
   « L'accent » (#ecosse/accent) : ce qu'on entend là-bas ; seule la version anglaise s'écoute, la voix n'ayant pas l'accent.
   « Sur place » (#ecosse/sur-place) : les situations propres à l'Écosse ; les autres sont dans le Guide.
   « Cinq à la fois » (#ecosse/cinq) : expressions-cinq.js.
   Adresses #ecosse et #ecosse/E01, favoris « eco-E01 ». Sens vérifiés dans le Wiktionnaire anglais, Wikipédia et le
   Dictionary of the Scots Language ; phrases écrites pour ce carnet. */
const EcosseView = (() => {
  const USAGES = { dire: 'À dire', comprendre: 'À comprendre' };
  let themes = [], words = [], accent = null, place = null, filter = '';
  const open = new Set();
  function load(json) {
    themes = []; words = []; accent = place = null;
    if (!json || !Array.isArray(json.mots)) return;
    themes = json.themes; words = json.mots; accent = json.accent || null; place = json.sur_place || null;
  }
  const spoken = w => w.en.replace(/-$/, '');
  const titleOf = id => themes.find(t => t.id === id)?.titre || '';
  const records = () => words.map(w => ({ id: `eco-${w.id}`, type: 'ecosse', en: w.en, fr: w.fr, note: w.note, example: w.example, cat: titleOf(w.theme), source: `Écosse · ${titleOf(w.theme)}`, lesson: null, href: `#ecosse/${w.id}` }));
  const shown = () => words.filter(w => !filter || w.usage === filter);
  const line = (w, target) => `<article class="eco-word${w.id === target ? ' eco-target' : ''}" id="eco-${w.id}"><div class="eco-head"><h4>${english(w.en, spoken(w))}</h4>${favoriteButton(`eco-${w.id}`)}</div><p class="eco-fr" lang="fr">${esc(w.fr)} <span class="eco-tag eco-${w.usage}">${USAGES[w.usage]}</span></p><p class="eco-example">${english(w.example.en)}</p>${french(w.example.fr)}${w.note ? `<p class="eco-note">${esc(w.note)}</p>` : ''}</article>`;
  function groups(target) {
    const list = shown();
    return themes.map(t => {
      const rows = list.filter(w => w.theme === t.id);
      return rows.length ? `<details class="gp-fold" data-eco-theme="${t.id}"${open.has(t.id) ? ' open' : ''}><summary><h3>${esc(t.titre)}</h3><span>${rows.length} mot${rows.length > 1 ? 's' : ''}</span></summary><div class="gp-fold-body">${rows.map(w => line(w, target)).join('')}</div></details>` : '';
    }).join('');
  }
  const chips = () => [['', 'Tous'], ...Object.entries(USAGES)].map(([k, label]) => `<button type="button" class="eco-chip" data-eco-filter="${k}" aria-pressed="${filter === k}">${label} <span>${words.filter(w => !k || w.usage === k).length}</span></button>`).join('');
  const link = (id, title, text) => `<a class="eco-banner" href="#ecosse/${id}"><strong>${title} →</strong><span>${text}</span></a>`;
  const cinq = () => typeof CinqView !== 'undefined' && CinqView.ready('ecosse');
  const banner = () => accent || place || cinq() ? `<div class="eco-banners">${accent ? link('accent', 'L’accent', 'Ce qui surprend l’oreille, et les noms de lieux.') : ''}${place ? link('sur-place', 'Sur place', 'Route, ferry, whisky, randonnée… quoi dire, et ce qu’on te dira.') : ''}${cinq() ? CinqView.banner('ecosse') : ''}</div>` : '';
  const back = '<p><a class="return-pill rp-ecosse" data-page-return href="#ecosse"><span class="rp-arrow" aria-hidden="true">←</span>Retour à l’Écosse</a></p>';
  const phrases = list => `<div class="eco-ask">${list.map(([en, fr]) => `<div><p>${english(en)}</p>${french(fr)}</div>`).join('')}</div>`;
  const tips = list => `<ul class="eco-tips">${list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  const fold = (title, sub, html) => `<details class="gp-fold"><summary><h3>${esc(title)}</h3><span>${sub}</span></summary><div class="gp-fold-body">${html}</div></details>`;
  const placePage = () => `<div class="gp ecosse">${back}<h1>Sur place</h1><p class="eco-lead">Les situations propres à l’Écosse. Pour le train, l’hôtel ou le restaurant, vois le <a href="#guide">Guide de conversation</a>.</p><div class="eco-folds">${place.situations.map(s => fold(s.titre, `${s.dire.length + s.entendre.length} phrases`, `<h4>À savoir</h4>${tips(s.savoir)}<h4>À dire</h4>${phrases(s.dire)}<h4>Ce qu’on te dira</h4>${phrases(s.entendre)}`)).join('')}${fold('Avant de partir', 'Papiers, argent, hébergement', tips(place.avant))}</div><p class="eco-note">Phrases écrites pour ce carnet, sans relecture par un Écossais. Règles vérifiées en décembre 2026.</p></div>`;
  const word = id => { const w = words.find(x => x.id === id); return w ? `<a href="#ecosse/${w.id}" lang="en-GB">${esc(w.en)}</a>` : ''; };
  function accentPage() {
    const sound = s => `<section class="eco-sound"><h3>${esc(s.titre)}</h3><p>${esc(s.texte)}</p><ul>${s.ex.map(([en, there]) => `<li>${english(en)}<span>${esc(there)}</span></li>`).join('')}</ul>${s.voir ? `<p class="eco-note">Dans les mots : ${s.voir.map(word).join(', ')}</p>` : ''}</section>`;
    return `<div class="gp ecosse">${back}<h1>L’accent</h1>
      <p class="eco-lead">Touche un mot vert : tu entends la version anglaise. À droite, ce que tu entendras là-bas. L’accent change d’une région à l’autre, et d’une personne à l’autre.</p>
      <h2>Ce que tu entendras</h2>${accent.sons.map(sound).join('')}
      <h2>Les noms de lieux</h2><p>Beaucoup ne se lisent pas comme ils s’écrivent. Ils ne s’écoutent pas ici : la voix pourrait se tromper.</p>
      <ul class="eco-places">${accent.noms.map(([name, say, about]) => `<li><b lang="en-GB">${esc(name)}</b><span>${esc(say)}</span><small>${esc(about)}</small></li>`).join('')}</ul>
      <h2>Si tu n’as pas compris</h2>${phrases(accent.phrases)}
      <p class="eco-note">Les prononciations écrites à la française sont approximatives.</p></div>`;
  }
  function render(id) {
    if (id === 'cinq' && cinq()) return CinqView.render('ecosse');
    if (id === 'accent' && accent) return accentPage();
    if (id === 'sur-place' && place) return placePage();
    const target = words.find(w => w.id === id);
    // Un mot ouvert depuis la recherche ou les favoris : sa rubrique s'ouvre, même si un filtre le cachait.
    if (target) { open.add(target.theme); if (filter && filter !== target.usage) filter = ''; }
    return intro('Écosse', '', '', false, 'ecosse') + `<div class="gp ecosse"><p class="eco-lead">Là-bas, on te parlera anglais. Voici les mots d’Écosse que tu entendras, ou que tu liras.</p>${banner()}<div class="eco-chips" role="group" aria-label="Choisir les mots">${chips()}</div><div id="eco-list">${groups(target?.id)}</div><p class="eco-note">La voix du carnet est anglaise : elle n’a pas l’accent écossais. Les sens ont été vérifiés dans des dictionnaires ; les phrases sont écrites pour ce carnet, sans relecture par un Écossais.</p></div>`;
  }
  function afterRender() {
    if (route().tab !== 'ecosse' || !route().id) return;
    if (route().id === 'cinq' && cinq()) { CinqView.afterRender(); return; }
    document.getElementById(`eco-${route().id}`)?.scrollIntoView({ block: 'center' });
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-eco-filter]'); if (!b) return;
      filter = b.dataset.ecoFilter;
      document.querySelectorAll('[data-eco-filter]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      document.querySelector('#eco-list').innerHTML = groups();
    });
    document.addEventListener('toggle', e => { const t = e.target.dataset?.ecoTheme; if (t) e.target.open ? open.add(t) : open.delete(t); }, true);
  }
  return { load, records, render, afterRender, get ready() { return words.length > 0; }, get count() { return words.length; }, get words() { return words; },
    captureState: () => ({ filter, open: [...open] }), restoreState: s => { if (!s) return; filter = s.filter; open.clear(); s.open.forEach(x => open.add(x)); } };
})();
