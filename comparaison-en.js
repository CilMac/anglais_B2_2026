/* Comparaison d’une réponse avec le texte de la leçon (Atelier), écrite pour l’anglais.
   compare(tapé, attendu, {lang, genitives}) → { typed, expected, same, notes } ; mots repérés par leur place dans le texte.
   Sont tenus pour équivalents : une forme contractée et sa forme longue (I’m = I am) là où les deux sont possibles ;
   un nombre en chiffres ou en lettres ; -ise et -ize ; learnt et learned. L’orthographe américaine est signalée, pas acceptée.
   En français : casse, ponctuation et apostrophes ignorées, accents pris en compte, comme dans le modèle italien. */
(function (root) {
  'use strict';
  const WORD_FR = /[\p{L}\p{N}]+/gu, WORD_EN = /[\p{L}\p{N}]+(?:'\p{L}+)*/gu;
  const SUBJECTS = new Set(['i', 'you', 'he', 'she', 'it', 'we', 'they', 'there', 'this', 'that', 'these', 'those']);
  const END = { m: ["'m", 'am'], re: ["'re", 'are'], ve: ["'ve", 'have'], ll: ["'ll", 'will', 'shall'], d: ["'d", 'would', 'had'], s: ["'s", 'is', 'has'] };
  const NOT = { "can't": 'can', "won't": 'will', "shan't": 'shall' };
  const SAME = [['ok', 'okay'], ['learnt', 'learned'], ['spelt', 'spelled'], ['burnt', 'burned'], ['dreamt', 'dreamed'], ['smelt', 'smelled'], ['leant', 'leaned'], ['spoilt', 'spoiled'], ['yoghurt', 'yogurt'], ['mr', 'mister']];
  const variants = new Map(SAME.flatMap(g => g.map(w => [w, g])));
  // Mot britannique → mot américain.
  const US = { grey: 'gray', cheque: 'check', cheques: 'checks', programme: 'program', programmes: 'programs', tyre: 'tire', tyres: 'tires', pyjamas: 'pajamas', practise: 'practice', licence: 'license', defence: 'defense', offence: 'offense', mum: 'mom', mums: 'moms', mummy: 'mommy', kerb: 'curb', storey: 'story', plough: 'plow', catalogue: 'catalog', dialogue: 'dialog', analyse: 'analyze', aluminium: 'aluminum', moustache: 'mustache', sceptical: 'skeptical', jewellery: 'jewelry', cosy: 'cozy', fulfil: 'fulfill', skilful: 'skillful', omelette: 'omelet', doughnut: 'donut', got: 'gotten' };
  function american(w) {
    if (US[w]) return US[w];
    const a = w.replace(/^(un)?(col|fav|neighb|hon|lab|hum|behavi|harb|rum|flav|arm|od)our/, '$1$2or').replace(/^(cent|theat|lit|kilomet|centimet|met|fib)re(s?)$/, '$1er$2').replace(/^(travel|cancel|jewel|model|label|signal|marvel)l(ed|ing|ers?)$/, '$1$2');
    return a === w ? '' : a;
  }

  const UNITS = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  // Nombre écrit en lettres à partir du mot i : { value, n } (n = mots utilisés), ou null.
  function numberAt(w, i) {
    const small = k => {
      const t = TENS.indexOf(w[k]);
      if (w[k] && t > 1) { const u = UNITS.indexOf(w[k + 1]); return u > 0 && u < 10 ? { value: t * 10 + u, n: 2 } : { value: t * 10, n: 1 }; }
      const u = UNITS.indexOf(w[k]); return w[k] && u >= 0 ? { value: u, n: 1 } : null;
    };
    const hundreds = k => {
      const a = w[k] === 'a' ? { value: 1, n: 1 } : small(k);
      if (!a) return null;
      if (w[k + a.n] !== 'hundred') return w[k] === 'a' ? null : a;
      let n = a.n + 1, value = a.value * 100;
      const rest = small(k + n + (w[k + n] === 'and' ? 1 : 0));
      if (rest && rest.value) { n += rest.n + (w[k + n] === 'and' ? 1 : 0); value += rest.value; }
      return { value, n };
    };
    const a = w[i] === 'a' && w[i + 1] === 'thousand' ? { value: 1, n: 1 } : hundreds(i);
    if (!a || w[i + a.n] !== 'thousand') return a;
    let n = a.n + 1, value = a.value * 1000;
    const rest = hundreds(i + n + (w[i + n] === 'and' ? 1 : 0));
    if (rest && rest.value) { n += rest.n + (w[i + n] === 'and' ? 1 : 0); value += rest.value; }
    return { value, n };
  }

  // Mots du texte : { raw, start, end, parts } ; parts = clés à comparer, chacune une liste de lectures possibles.
  function french(text) {
    return [...text.matchAll(WORD_FR)].map(m => ({ raw: m[0], start: m.index, end: m.index + m[0].length, parts: [[m[0].toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae')]] }));
  }
  function englishWords(text, genitives) {
    const raw = [...text.matchAll(WORD_EN)].map(m => ({ raw: m[0], key: m[0].toLowerCase(), start: m.index, end: m.index + m[0].length }));
    const glued = (a, b) => /^[-\s:.]$/.test(text.slice(a.end, b.start)), keys = raw.map(t => t.key), out = [];
    for (let i = 0; i < raw.length; i++) {
      const t = raw[i], num = numberAt(keys, i);
      if (num) {
        // Pas de ponctuation au milieu d’un nombre ; « one » et « 1 » sont la même clé.
        let n = num.n, value = num.value;
        for (let k = 1; k < n; k++) if (!glued(raw[i + k - 1], raw[i + k])) { const one = numberAt(keys.slice(i, i + k), 0); n = one ? one.n : 1; value = one ? one.value : t.key; break; }
        const end = raw[i + n - 1].end;
        out.push({ raw: text.slice(t.start, end), start: t.start, end, number: true, parts: [[String(value)]] }); i += n - 1; continue;
      }
      const next = keys[i + 1], clauseEnd = !/^\s+[\p{L}\p{N}]/u.test(text.slice(t.end));
      const word = { raw: t.raw, start: t.start, end: t.end, number: /^\d+$/.test(t.key), parts: null }, m = t.key.match(/^(.+)'(m|re|ve|ll|d|s)$/);
      if (t.key === 'cannot') word.parts = [['can'], ['not']];
      else if (t.key === 'alright') word.parts = [['all'], ['right']];
      else if (/n't$/.test(t.key) && t.key !== "ain't") {
        // « Don’t you…? » ne se développe pas mot à mot (« do not you ») : seule la forme contractée convient.
        word.short = true; word.parts = [[NOT[t.key] || t.key.slice(0, -3)], SUBJECTS.has(next) && !clauseEnd ? ["n't"] : ["n't", 'not']];
      } else if (t.key === "let's") { word.short = true; word.parts = [['let'], ["'s", 'us']]; }
      else if (m) {
        // « Yes, it is » : pas de contraction en fin de phrase. Le génitif (Sally’s camera) n’est pas une contraction.
        const strict = clauseEnd || m[2] === 's' && genitives?.has(t.key);
        word.short = !strict; word.parts = [[m[1]], strict ? ["'" + m[2]] : END[m[2]]];
      } else word.parts = [variants.get(t.key) || [t.key.length > 5 ? t.key.replace(/iz(e[drs]?|es|ing|ations?)$/, 'is$1') : t.key]];
      out.push(word);
    }
    // 8.10, 8:10, « eight ten » ; nineteen sixty, 1960 ; 779-3601.
    const merged = [];
    for (const t of out) {
      const p = merged.at(-1);
      if (p?.number && t.number && glued(p, t)) { p.parts = [[p.parts[0][0] + t.parts[0][0]]]; p.end = t.end; p.raw = text.slice(p.start, p.end); } else merged.push(t);
    }
    return merged;
  }

  function compare(typed, expected, { lang = 'en', genitives } = {}) {
    const clean = t => String(t).normalize('NFC').replace(/[’‘`´]/g, "'");
    const read = (t, g) => lang === 'fr' ? french(clean(t)) : englishWords(clean(t), g);
    const A = read(typed), B = read(expected, genitives);
    const flat = list => list.flatMap((t, k) => t.parts.map(keys => ({ k, keys })));
    const a = flat(A), b = flat(B), eq = (x, y) => x.keys.some(v => y.keys.includes(v));
    const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = eq(a[i], b[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const okA = new Set(), okB = new Set(), notes = new Set();
    for (let i = 0, j = 0; i < a.length && j < b.length;) {
      if (eq(a[i], b[j])) {
        const x = A[a[i].k], y = B[b[j].k];
        if (!!x.short !== !!y.short) notes.add('contraction');
        else if (x.raw.toLowerCase() !== y.raw.toLowerCase() && !x.short) notes.add(x.number ? 'nombre' : x.parts.length === 1 ? 'variante' : '');
        okA.add(i++); okB.add(j++);
      } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
    }
    const grade = (list, parts, ok) => list.map((t, k) => ({ raw: t.raw, start: t.start, end: t.end, ok: parts.every((p, i) => p.k !== k || ok.has(i)) }));
    const T = grade(A, a, okA), E = grade(B, b, okB), us = [], apostrophe = [];
    if (lang !== 'fr') for (const e of E.filter(t => !t.ok)) {
      const want = e.raw.toLowerCase(), am = american(want), bare = want.replace(/'/g, '');
      for (const t of T.filter(t => !t.ok)) {
        const got = t.raw.toLowerCase();
        if (am && got === am) us.push([t.raw, e.raw]);
        else if (got !== want && got.replace(/'/g, '') === bare) apostrophe.push([t.raw, e.raw]);
      }
    }
    notes.delete('');
    return { typed: T, expected: E, same: a.length > 0 && okA.size === a.length && okB.size === b.length, notes: [...notes], us, apostrophe };
  }

  // Verbe irrégulier : « went gone » ; une seule forme suffit si les deux sont identiques ; learned vaut learnt.
  function verb(typed, v) {
    const words = clean(typed), alt = f => variants.get(f) || [f];
    const first = v.preterit === 'was, were' ? ['was were', 'was'] : alt(v.preterit), last = alt(v.participe);
    const good = first.flatMap(p => last.map(q => `${p} ${q}`));
    if (v.preterit === v.participe) good.push(...first);
    return good.includes(words);
    function clean(t) { return (String(t).toLowerCase().match(/[a-z]+/g) || []).filter(w => w !== 'and').join(' '); }
  }

  const api = { compare, verb, american };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ComparaisonEn = api;
})(globalThis);
