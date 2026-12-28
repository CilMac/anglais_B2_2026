/* Écosse (28 décembre 2026, demande de CilMac, voyage prévu en 2028) : les mots propres à l'Écosse, à part de l'anglais
   britannique du reste du carnet (ecosse_en.json). Chaque mot est « à dire » ou « à comprendre » seulement.
   Adresses #ecosse et #ecosse/E01, favoris « eco-E01 ». Sens vérifiés dans le Wiktionnaire anglais, Wikipédia et le
   Dictionary of the Scots Language ; phrases écrites pour ce carnet. */
const EcosseView = (() => {
  const USAGES = { dire: 'À dire', comprendre: 'À comprendre' };
  let themes = [], words = [], filter = '';
  const open = new Set();
  function load(json) {
    themes = []; words = [];
    if (!json || !Array.isArray(json.mots)) return;
    themes = json.themes; words = json.mots;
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
  function render(id) {
    const target = words.find(w => w.id === id);
    // Un mot ouvert depuis la recherche ou les favoris : sa rubrique s'ouvre, même si un filtre le cachait.
    if (target) { open.add(target.theme); if (filter && filter !== target.usage) filter = ''; }
    return intro('Écosse', '', '', false, 'ecosse') + `<div class="gp ecosse"><p class="eco-lead">Là-bas, on te parlera anglais. Voici les mots d’Écosse que tu entendras, ou que tu liras.</p><div class="eco-chips" role="group" aria-label="Choisir les mots">${chips()}</div><div id="eco-list">${groups(target?.id)}</div><p class="eco-note">La voix du carnet est anglaise : elle n’a pas l’accent écossais. Les sens ont été vérifiés dans des dictionnaires ; les phrases sont écrites pour ce carnet, sans relecture par un Écossais.</p></div>`;
  }
  function afterRender() {
    if (route().tab !== 'ecosse' || !route().id) return;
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
  return { load, records, render, afterRender, get ready() { return words.length > 0; }, get count() { return words.length; },
    captureState: () => ({ filter, open: [...open] }), restoreState: s => { if (!s) return; filter = s.filter; open.clear(); s.open.forEach(x => open.add(x)); } };
})();
