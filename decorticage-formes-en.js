/* Formes fléchies de l’anglais britannique, engendrées à partir des entrées du dictionnaire de la méthode.
   Transposition de decorticage-formes-it.js, réécrite pour l’anglais : même interface (build, verbForms).
   Règles d’orthographe régulières et listes fermées (verbes irréguliers, pluriels irréguliers, consonnes doublées).
   Rien n’est deviné : une forme qui ne sort ni d’une règle ni d’une liste n’est rattachée à rien. */
(function (root) {
  'use strict';
  const alts = s => s.split('/');

  // Verbes irréguliers : prétérit, participe passé (« / » sépare deux formes admises).
  const IRR = {
    bear: ['bore', 'borne'], beat: ['beat', 'beaten'], become: ['became', 'become'], begin: ['began', 'begun'], bend: ['bent', 'bent'], bet: ['bet', 'bet'],
    bite: ['bit', 'bitten'], blow: ['blew', 'blown'], break: ['broke', 'broken'], bring: ['brought', 'brought'], build: ['built', 'built'], burn: ['burnt/burned', 'burnt/burned'],
    buy: ['bought', 'bought'], catch: ['caught', 'caught'], choose: ['chose', 'chosen'], come: ['came', 'come'], cost: ['cost', 'cost'], cut: ['cut', 'cut'],
    deal: ['dealt', 'dealt'], dig: ['dug', 'dug'], do: ['did', 'done'], draw: ['drew', 'drawn'], dream: ['dreamt/dreamed', 'dreamt/dreamed'], drink: ['drank', 'drunk'],
    drive: ['drove', 'driven'], eat: ['ate', 'eaten'], fall: ['fell', 'fallen'], feed: ['fed', 'fed'], feel: ['felt', 'felt'], fight: ['fought', 'fought'],
    find: ['found', 'found'], fly: ['flew', 'flown'], forget: ['forgot', 'forgotten'], forgive: ['forgave', 'forgiven'], freeze: ['froze', 'frozen'], get: ['got', 'got'],
    give: ['gave', 'given'], go: ['went', 'gone'], grow: ['grew', 'grown'], hang: ['hung', 'hung'], have: ['had', 'had'], hear: ['heard', 'heard'],
    hide: ['hid', 'hidden'], hit: ['hit', 'hit'], hold: ['held', 'held'], hurt: ['hurt', 'hurt'], keep: ['kept', 'kept'], know: ['knew', 'known'],
    lay: ['laid', 'laid'], lead: ['led', 'led'], lean: ['leant/leaned', 'leant/leaned'], learn: ['learnt/learned', 'learnt/learned'], leave: ['left', 'left'], lend: ['lent', 'lent'],
    let: ['let', 'let'], lie: ['lay', 'lain'], light: ['lit', 'lit'], lose: ['lost', 'lost'], make: ['made', 'made'], mean: ['meant', 'meant'],
    meet: ['met', 'met'], pay: ['paid', 'paid'], put: ['put', 'put'], read: ['read', 'read'], ride: ['rode', 'ridden'], ring: ['rang', 'rung'],
    rise: ['rose', 'risen'], run: ['ran', 'run'], say: ['said', 'said'], see: ['saw', 'seen'], sell: ['sold', 'sold'], send: ['sent', 'sent'],
    set: ['set', 'set'], shake: ['shook', 'shaken'], shine: ['shone', 'shone'], shoot: ['shot', 'shot'], show: ['showed', 'shown'], shut: ['shut', 'shut'],
    sing: ['sang', 'sung'], sink: ['sank', 'sunk'], sit: ['sat', 'sat'], sleep: ['slept', 'slept'], smell: ['smelt/smelled', 'smelt/smelled'], speak: ['spoke', 'spoken'],
    speed: ['sped/speeded', 'sped/speeded'], spell: ['spelt/spelled', 'spelt/spelled'], spend: ['spent', 'spent'], spoil: ['spoilt/spoiled', 'spoilt/spoiled'], spread: ['spread', 'spread'],
    stand: ['stood', 'stood'], steal: ['stole', 'stolen'], stick: ['stuck', 'stuck'], strike: ['struck', 'struck'], swear: ['swore', 'sworn'], sweep: ['swept', 'swept'],
    swim: ['swam', 'swum'], take: ['took', 'taken'], teach: ['taught', 'taught'], tear: ['tore', 'torn'], tell: ['told', 'told'], think: ['thought', 'thought'],
    throw: ['threw', 'thrown'], understand: ['understood', 'understood'], wake: ['woke', 'woken'], wear: ['wore', 'worn'], win: ['won', 'won'], write: ['wrote', 'written'],
  };
  const BE = [['am', 'présent, I'], ['are', 'présent, you, we, they'], ['is', 'présent, he, she, it'], ['was', 'prétérit, I, he, she, it'], ['were', 'prétérit, you, we, they'], ['been', 'participe passé'], ['being', 'forme en -ing']];
  // Ces verbes ne prennent ni -s, ni -ing, ni -ed.
  const MODALS = new Set(['can', 'could', 'may', 'might', 'must', 'shall', 'should', 'will', 'would', 'ought', 'used to']);
  // Dernière consonne doublée devant -ing et -ed : verbes de plusieurs syllabes (liste fermée), dont le l britannique.
  const DOUBLE = new Set(['admit', 'begin', 'commit', 'control', 'forget', 'occur', 'permit', 'prefer', 'refer', 'regret', 'upset', 'transfer', 'travel', 'cancel', 'label', 'model', 'quarrel', 'signal', 'total', 'level', 'counsel', 'kidnap', 'worship', 'program']);
  const vowelGroups = w => (w.replace(/^qu/, 'q').replace(/e$/, '').match(/[aeiouy]+/g) || ['']).length;
  // bet, stop, plan, quit : une seule syllabe, une seule voyelle, une seule consonne finale (ni w, ni x, ni y).
  const SHORT = /^(?:qu|[^aeiou])*[aeiou][^aeiouwxy]$/;
  const doubles = w => DOUBLE.has(w) || SHORT.test(w);
  const s3 = w => /(?:s|x|z|ch|sh|o)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's';
  const ing = w => /ie$/.test(w) ? w.slice(0, -2) + 'ying' : /(?:ee|oe|ye)$/.test(w) ? w + 'ing' : /e$/.test(w) ? w.slice(0, -1) + 'ing' : doubles(w) ? w + w.at(-1) + 'ing' : w + 'ing';
  const ed = w => /e$/.test(w) ? w + 'd' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ied' : doubles(w) ? w + w.at(-1) + 'ed' : w + 'ed';

  function verbForms(base) {
    const w = String(base).toLowerCase();
    if (w === 'be') return BE.map(x => [...x]);
    if (MODALS.has(w)) return [];
    const third = { have: 'has', do: 'does', go: 'goes' }[w] || s3(w);
    const out = [[third, 'présent, he, she, it'], [w === 'age' ? 'ageing' : ing(w), 'forme en -ing']];
    const irregular = IRR[w];
    for (const f of irregular ? alts(irregular[0]) : [ed(w)]) out.push([f, 'prétérit']);
    for (const f of irregular ? alts(irregular[1]) : [ed(w)]) out.push([f, 'participe passé']);
    return out;
  }

  // Pluriels irréguliers (liste fermée) et noms sans pluriel ou déjà au pluriel.
  const IRREGULAR_PLURALS = {
    child: 'children', man: 'men', woman: 'women', foot: 'feet', tooth: 'teeth', goose: 'geese', mouse: 'mice', person: 'people/persons',
    knife: 'knives', life: 'lives', wife: 'wives', half: 'halves', shelf: 'shelves', scarf: 'scarves', leaf: 'leaves', loaf: 'loaves', thief: 'thieves', wolf: 'wolves', calf: 'calves',
    chairman: 'chairmen', policeman: 'policemen', policewoman: 'policewomen', businessman: 'businessmen', businesswoman: 'businesswomen', englishman: 'englishmen', gentleman: 'gentlemen', postman: 'postmen', fireman: 'firemen', workman: 'workmen',
    potato: 'potatoes', tomato: 'tomatoes', hero: 'heroes', echo: 'echoes', sheep: 'sheep', aircraft: 'aircraft', series: 'series', crisis: 'crises', whisky: 'whiskies', quiz: 'quizzes', stomach: 'stomachs', monarch: 'monarchs',
  };
  const NO_PLURAL = new Set(['advice', 'equipment', 'housework', 'information', 'progress', 'software', 'hardware', 'traffic', 'travel', 'stuff', 'money', 'luggage', 'furniture', 'homework', 'grub', 'washing-up',
    'news', 'politics', 'economics', 'clothes', 'jeans', 'trousers', 'outskirts', 'police', 'people', 'weather', 'work', 'hair', 'damage', 'pasta', 'human resources', 'listings', 'masses']);
  function nounForms(word) {
    const w = String(word).toLowerCase();
    if (NO_PLURAL.has(w)) return [];
    if (IRREGULAR_PLURALS[w]) return alts(IRREGULAR_PLURALS[w]).filter(f => f !== w).map(f => [f, 'pluriel']);
    if (/'s$/.test(w)) return [];
    return [[/(?:s|x|z|ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's', 'pluriel']];
  }

  // Comparatif et superlatif en -er, -est : adjectifs courts, ou de deux syllabes en -y, -le, -ow ; jamais les participes.
  const DEGREE = { good: ['better', 'best'], well: ['better', 'best'], bad: ['worse', 'worst'], badly: ['worse', 'worst'], far: ['further/farther', 'furthest/farthest'], little: ['less', 'least'], few: ['fewer', 'fewest'], many: ['more', 'most'], much: ['more', 'most'], quiet: ['quieter', 'quietest'], clever: ['cleverer', 'cleverest'], friendly: ['friendlier', 'friendliest'], early: ['earlier', 'earliest'] };
  const NO_DEGREE = new Set(['left', 'right', 'lost', 'born', 'bound', 'drunk', 'own', 'same', 'ill', 'worse', 'worst', 'best', 'better', 'last', 'next', 'top', 'prime', 'roast', 'spoilt', 'broken', 'wrong', 'spare', 'star', 'only', 'main', 'french', 'welsh', 'back', 'out', 'off', 'first', 'most', 'more', 'less', 'least', 'daily', 'double', 'single', 'east', 'fluent', 'fun', 'real', 'whole']);
  const SHORT_ADVERBS = new Set(['soon', 'fast', 'hard', 'late', 'long', 'near', 'close', 'loud', 'high', 'low']);
  function degreeForms(word, category = 'adjectif') {
    const w = String(word).toLowerCase();
    if (DEGREE[w]) return [...alts(DEGREE[w][0]).map(f => [f, 'comparatif']), ...alts(DEGREE[w][1]).map(f => [f, 'superlatif'])];
    if (NO_DEGREE.has(w) || /[-\s']/.test(w) || /[ai]ble$/.test(w) && w !== 'able' || (/ed$/.test(w) && w !== 'red')) return [];
    if (!/adjectif/.test(category) && !SHORT_ADVERBS.has(w)) return [];
    const n = vowelGroups(w), two = n === 2 && /(?:[^aeiou]y|[^aeiou]le|ow)$/.test(w);
    if (n !== 1 && !two) return [];
    const stem = /e$/.test(w) ? w.slice(0, -1) : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'i' : SHORT.test(w) ? w + w.at(-1) : w;
    return [[stem + 'er', 'comparatif'], [stem + 'est', 'superlatif']];
  }
  // Adverbe en -ly tiré d’un adjectif : quick → quickly, happy → happily, terrible → terribly, basic → basically.
  function lyForm(word) {
    const w = String(word).toLowerCase();
    if (/[-\s']/.test(w) || w.length < 3 || /ly$/.test(w) || ['good', 'fast', 'hard'].includes(w)) return null;
    const special = { public: 'publicly', whole: 'wholly', true: 'truly' }[w];
    if (special) return special;
    return /ic$/.test(w) ? w + 'ally' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ily' : /[^aeiou]le$/.test(w) ? w.slice(0, -1) + 'y' : /ll$/.test(w) ? w + 'y' : w + 'ly';
  }

  // Auxiliaires contractés avec not, écrits d’un seul tenant pour la recherche : « dont » = don't → do.
  const NEGATIVES = { be: ["isn't", "aren't", "wasn't", "weren't"], have: ["haven't", "hasn't", "hadn't"], do: ["don't", "doesn't", "didn't"], can: ["can't", 'cannot'], could: ["couldn't"], will: ["won't"], would: ["wouldn't"], shall: ["shan't"], should: ["shouldn't"], must: ["mustn't"], might: ["mightn't"], need: ["needn't"], ought: ["oughtn't"] };

  function build(vocabulary) {
    const main = new Map(), fallback = new Map(), contracted = new Map();
    const put = (map, form, entry, label) => {
      if (!map.has(form)) map.set(form, new Map());
      const byId = map.get(form);
      if (!byId.has(entry.id)) byId.set(entry.id, { entry, labels: [] });
      const x = byId.get(entry.id);
      if (!x.labels.includes(label)) x.labels.push(label);
    };
    for (const entry of vocabulary) {
      const word = String(entry.mot).normalize('NFC').toLowerCase().replace(/’/g, "'"), cat = entry.categorie_grammaticale || '';
      if (cat === 'verbe') {
        for (const [f, l] of verbForms(word)) put(main, f, entry, l);
        for (const f of NEGATIVES[word] || []) put(contracted, f.replace("'", ''), entry, 'forme négative contractée');
      }
      if (cat === 'nom' || word === 'one' && cat === 'indéfini' || /^(hundred|thousand|million)$/.test(word) || /^(b&b|gp|cv|tv)$/.test(word)) for (const [f, l] of nounForms(word)) put(main, f, entry, l);
      if (/adjectif|adverbe|indéfini/.test(cat)) for (const [f, l] of degreeForms(word, cat)) put(fallback, f, entry, l);
      if (cat === 'adjectif') { const f = lyForm(word); if (f) put(fallback, f, entry, 'adverbe en -ly'); }
    }
    const flatten = map => form => [...(map.get(form)?.values() || [])].map(x => ({ entry: x.entry, label: x.labels.join(' ; ') }));
    // withClitic : pas de pronom attaché au verbe en anglais ; la recherche y lit les négations contractées.
    return { forms: flatten(main), fallback: flatten(fallback), withClitic: flatten(contracted), verbForms };
  }

  const api = { build, verbForms, nounForms, degreeForms, IRR, MODALS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DecorticageFormes = api;
})(globalThis);
