/* Décorticage mot par mot, transposé de decorticage-it.js et réécrit pour l’anglais britannique.
   Moteur déterministe, sans réseau ni IA : chaque mot de la phrase est cherché dans le dictionnaire de la méthode,
   sous sa forme exacte, par des listes fermées (contractions, formes de pronoms) ou parmi les formes engendrées
   (decorticage-formes-en.js). Rien n’est deviné : un mot non retrouvé reste « à compléter ».
   Même interface que le modèle : create(vocabulary).analyze(text) → { segments, counts, partial, reperes }. */
(function (root) {
  'use strict';
  const norm = s => String(s || '').normalize('NFC').replace(/[’‘]/g, "'").toLowerCase();
  const LETTER = 'A-Za-zÀ-ÖØ-öø-ÿ';
  // B&B, Q&A ; mots avec trait d’union ou apostrophe (don’t, o’clock, Anna’s) ; nombres (10.30, 19th, 1960s).
  const TOKEN = new RegExp(`[A-Z]&[A-Z]s?(?![${LETTER}])|[${LETTER}]+(?:[-'][${LETTER}]+)*|\\d+(?:[.,:]\\d+)*(?:st|nd|rd|th|s|am|pm)?(?![${LETTER}])`, 'gu');

  // ——— Listes fermées ———
  // Formes rattachées à une entrée de base : { forme: [entrées de base, rôle, natures admises] }.
  const rules = new Map(Object.entries({
    an: [['a'], 'Article « a » devant un son de voyelle', /article/],
    cannot: [['can', 'not'], 'can + not, écrit en un seul mot', /verbe|adverbe/],
    themselves: [['them'], 'Pronom réfléchi formé sur « them »', /pronom/],
    itself: [['it'], 'Pronom réfléchi formé sur « it »', /pronom/],
    himself: [['him'], 'Pronom réfléchi formé sur « him »', /pronom/],
    herself: [['her'], 'Pronom réfléchi formé sur « her »', /pronom/],
    whom: [['who'], 'Forme complément de « who »', /interrogatif|relatif/],
    its: [['it'], 'Possessif de « it »', /pronom/],
  }));
  // Noms propres des leçons qui ouvrent une phrase, ou qui ressemblent à un mot du dictionnaire (la Wear, Rob, Bath).
  const NAMES = new Set(['Durham', 'Simon', 'Maggie', 'Cathy', 'David', 'Sarah', 'Sharon', 'Mike', 'Sally', 'Charles', 'Frank', 'Sandra', 'Salford', 'Brian', 'Brenda', 'Betty', 'Karen', 'Barry', 'London', 'Wren', 'Dave', 'Stella', 'Assimil']);
  const NAMES_INSIDE = new Set(['Rob', 'Wear', 'Bath']);
  // Auxiliaire + n’t : forme pleine, puis entrée du dictionnaire.
  const NEGATIVE = {
    "don't": ['do', 'do'], "doesn't": ['does', 'do'], "didn't": ['did', 'do'], "isn't": ['is', 'be'], "aren't": ['are', 'be'], "wasn't": ['was', 'be'], "weren't": ['were', 'be'],
    "haven't": ['have', 'have'], "hasn't": ['has', 'have'], "hadn't": ['had', 'have'], "can't": ['can', 'can'], "couldn't": ['could', 'could'], "won't": ['will', 'will'], "wouldn't": ['would', 'would'],
    "shan't": ['shall', 'shall'], "shouldn't": ['should', 'should'], "mustn't": ['must', 'must'], "mightn't": ['might', 'might'], "needn't": ['need', 'need'], "oughtn't": ['ought', 'ought'],
  };
  // Après ces mots, ’s est une contraction (is ou has), jamais un génitif.
  const NOT_GENITIVE = new Set(['it', 'he', 'she', 'that', 'this', 'there', 'here', 'what', 'where', 'who', 'how', 'when', 'why', 'so']);
  const FULL = { 'll': ['will'], 've': ['have'], 're': ['are'], 'm': ['am'], 'd': ['would', 'had'], 's': ['is', 'has'] };
  const LEMMA = { will: 'will', have: 'have', has: 'have', had: 'have', are: 'be', am: 'be', is: 'be', was: 'be', were: 'be', would: 'would' };

  const SUBJECT = new Set(['i', 'you', 'he', 'she', 'it', 'we', 'they', 'there', 'this', 'that', 'these', 'those', 'everybody', 'everyone', 'anybody', 'anyone', 'somebody', 'someone', 'everything', 'anything', 'something', 'nobody', 'no one']);
  const OBJECT = new Set(['me', 'you', 'him', 'her', 'it', 'us', 'them']);
  const DETERMINER = new Set(['the', 'a', 'an', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'this', 'that', 'these', 'those']);
  const FILLERS = new Set(['not', 'always', 'never', 'ever', 'just', 'already', 'still', 'also', 'only', 'really', 'probably', 'certainly', 'definitely', 'often', 'usually', 'normally', 'even', 'all', 'both', 'now', 'sometimes', 'almost', 'nearly', 'actually', 'finally', 'recently', 'apparently', 'obviously', 'hardly', 'surely', 'quite', 'generally', 'perhaps', 'maybe', 'exactly', 'absolutely', 'completely', 'totally', 'currently', 'particularly']);
  const BE = new Set(['am', 'is', 'are', 'was', 'were', 'be', 'been', 'being']);
  const PRESENT_BE = new Set(['am', 'is', 'are']), PAST_BE = new Set(['was', 'were']);
  const MODAL = {
    can: 'capacité, possibilité ou permission', could: 'pouvait, pourrait : passé ou conditionnel de can, ou demande polie', may: 'possibilité ou permission', might: 'possibilité plus incertaine',
    must: 'obligation forte ou quasi-certitude', shall: 'proposition ou futur, surtout avec I et we', should: 'conseil : devrait', would: 'conditionnel, demande polie ou habitude passée', will: 'futur, décision ou volonté',
  };
  const AUX = new Set([...BE, 'have', 'has', 'had', 'do', 'does', 'did', ...Object.keys(MODAL), 'ought', 'need']);
  const ING_VERBS = new Set(['enjoy', 'mind', 'stop', 'finish', 'keep', 'like', 'love', 'hate', 'start', 'begin', 'prefer', 'suggest', 'fancy', 'miss', 'imagine']);

  const isVerb = c => (c.entry.categorie_grammaticale || '') === 'verbe';
  const low = seg => seg ? norm(seg.text) : '';
  const has = (seg, label) => !!seg && seg.candidates.find(c => isVerb(c) && c.labels?.includes(label));
  const participle = seg => has(seg, 'participe passé');
  const ingForm = seg => has(seg, 'forme en -ing');
  const base = seg => !!seg && !seg.clitic && seg.candidates.some(c => isVerb(c) && c.origin === 'dictionary');
  // Le mot est aussi, tel quel, une autre entrée du dictionnaire (interesting, tired, building…) : lecture incertaine.
  const otherEntry = seg => seg.candidates.some(c => !isVerb(c) && c.origin === 'dictionary');

  // Fiche de grammaire de chaque repère ; quelques repères en changent selon le temps (précisé à l’appel).
  const SHEETS = {
    neg: 'G03', 'neg-imperatif': 'G17', 'question-do': 'G02', 'question-aux': 'G02', lets: 'G17', 'going-to': 'G31', 'perfect-ing': 'G28', 'be-ing': 'G15', passif: 'G40',
    'have-got-to': 'G33', 'have-got': 'G14', 'have-to': 'G33', 'had-better': 'G34', 'modal-perfect': 'G43', 'past-perfect': 'G29', 'present-perfect': 'G26',
    'modal-can': 'G32', 'modal-could': 'G32', 'modal-may': 'G35', 'modal-might': 'G35', 'modal-must': 'G33', 'modal-shall': 'G35', 'modal-should': 'G34', 'modal-would': 'G36', 'modal-will': 'G30',
    ought: 'G34', 'used-to': 'G25', there: 'G04', genitif: 'G09', comparatif: 'G37', superlatif: 'G37', 'as-as': 'G37',
    'verbe-ing': 'G39', forward: 'G46', 'make-let': 'G45', preterit: 'G22', tag: 'G41', 'if-would': 'G42',
  };

  // ——— Repères de construction ——— Règles simples ; en cas de doute, aucun repère.
  function reperes(segs, text) {
    const out = [], seen = new Set();
    const add = (key, label, fiche = SHEETS[key]) => { if (!seen.has(key)) { seen.add(key); out.push({ key, label, fiche }); } };
    const cut = (i, j) => /[.,;:!?…«»“”"()–—]/.test(text.slice(segs[i].end, segs[j].at));
    const question = end => /^[^.!]*\?/.test(text.slice(end));
    const aux = seg => seg?.aux || (AUX.has(low(seg)) ? [low(seg)] : []);
    const quote = (i, j = i) => `« ${text.slice(segs[i].at, segs[j].end)} »`;
    // Élément verbal suivant : on saute not et les adverbes courts ; dans une question, aussi le sujet (pronom, ou déterminant + nom).
    const next = i => {
      let j = i + 1, subject = false;
      const inverted = !segs[i].clitic && question(segs[i].end);
      for (; j < segs.length; j++) {
        if (cut(j - 1, j)) return -1;
        if (FILLERS.has(low(segs[j]))) continue;
        if (inverted && !subject && SUBJECT.has(low(segs[j])) && !segs[j].clitic) { subject = true; continue; }
        if (inverted && !subject && DETERMINER.has(low(segs[j])) && segs[j + 1] && !cut(j, j + 1)) { subject = true; j++; continue; }
        if (inverted && !subject && segs[j].kind === 'proper') { subject = true; continue; }
        return j;
      }
      return -1;
    };
    // Reprise interrogative : …, isn’t it?
    const tag = text.match(/,\s*((?:is|are|was|were|do|does|did|have|has|had|can|could|will|would|should|must|won|shall|ain)(?:n't|'t)?\s+(?:i|you|he|she|it|we|they|there))\?/i);
    const inTag = s => !!tag && s.at >= tag.index && s.at < tag.index + tag[0].length;
    segs.forEach((s, i) => {
      const w = low(s), A = aux(s), j = A.length ? next(i) : -1, n = segs[j], nw = low(n);
      const is = set => A.some(x => set.has(x));
      const all = set => A.length > 0 && A.every(x => set.has(x));

      // Négation.
      const order = s.full === 'do' && (i === 0 || cut(i - 1, i)) && base(segs[i + 1]) && !SUBJECT.has(low(segs[i + 1]));
      if (s.neg && order) add('neg-imperatif', `${quote(i, i + 1)} : don’t + base verbale, l’impératif négatif (« ne… pas »).`);
      else if (s.neg) add('neg', `${quote(i)} : négation, ${s.full} + not. C’est l’auxiliaire qui porte la négation.`, s.full === 'did' ? 'G23' : undefined);
      else if (A.length && low(segs[i + 1]) === 'not' && !cut(i, i + 1)) add('neg', `${quote(i, i + 1)} : négation, not se place après l’auxiliaire.`, w === 'did' ? 'G23' : undefined);
      // Questions : do / does / did ou auxiliaire devant le sujet.
      if (!s.clitic && !inTag(s) && segs[i + 1] && !cut(i, i + 1) && question(s.end) && (SUBJECT.has(low(segs[i + 1])) || DETERMINER.has(low(segs[i + 1])))) {
        if (['do', 'does', 'did'].includes(s.full || w) && base(n)) add('question-do', `Question avec ${s.full || w} : auxiliaire + sujet + verbe à la base verbale (${quote(j)}).`, (s.full || w) === 'did' ? 'G23' : undefined);
        else if (A.length && !['do', 'does', 'did'].includes(s.full || w) && (i === 0 || cut(i - 1, i) || /^(what|where|when|why|how|who|which|whose|and|but|so|much|many|long|old|far)$/.test(low(segs[i - 1])))) add('question-aux', `Question : l’auxiliaire ${quote(i)} passe devant le sujet.`);
      }
      if (j < 0) {
        if (w === "let's" && base(segs[i + 1]) && !cut(i, i + 1)) add('lets', `${quote(i, i + 1)} : let’s + base verbale, pour proposer de faire quelque chose ensemble.`);
      } else {
        // be going to ; be + -ing ; passif.
        if (is(BE)) {
          const past = all(PAST_BE), afterHave = w === 'been';
          if (nw === 'going' && low(segs[j + 1]) === 'to' && base(segs[j + 2])) add('going-to', `${quote(i, j + 2)} : be going to + base verbale, ${past ? 'ce qu’on allait faire' : 'intention ou futur proche'}.`);
          else if (ingForm(n) && !otherEntry(n) && !(i > 0 && /^(sport|hobby|job|dream|problem)$/.test(low(segs[i - 1])))) {
            if (afterHave) add('perfect-ing', `${quote(i, j)} : been + -ing, une action commencée plus tôt et qui dure (ou vient de finir).`);
            else if (!is(new Set(['has'])) || s.resolved) add('be-ing', `${quote(i, j)} : be + -ing, ${past ? 'action en cours dans le passé' : PRESENT_BE.has(A[0]) ? 'action en cours, ou projet déjà fixé' : 'action en cours'}.`, past ? 'G24' : undefined);
          } else if (participle(n) && !otherEntry(n) && (!s.clitic || s.resolved) && !['gone', 'got', 'been'].includes(nw)) {
            add('passif', `${quote(i, j)} : be + participe passé, forme passive (« être » + participe).`);
          }
        }
        // have + participe passé ; have to ; have got.
        if (is(new Set(['have', 'has', 'had'])) && (!s.clitic || s.resolved || all(new Set(['have'])))) {
          const past = all(new Set(['had']));
          if (nw === 'got' && low(segs[j + 1]) === 'to' && base(segs[j + 2])) add('have-got-to', `${quote(i, j + 2)} : have got to + base verbale, obligation (« devoir »).`);
          else if (nw === 'got') add('have-got', `${quote(i, j)} : have got, « avoir », courant en anglais britannique à l’oral.`);
          else if (nw === 'to' && base(segs[j + 1])) add('have-to', `${quote(i, j + 1)} : have to + base verbale, obligation (« devoir »).`);
          else if (nw === 'better' && past) { if (base(segs[j + 1])) add('had-better', `${quote(i, j + 1)} : had better + base verbale, « ferait mieux de ».`); }
          else if (participle(n)) {
            const modal = i > 0 && !cut(i - 1, i) && (MODAL[segs[i - 1].full || low(segs[i - 1])] || low(segs[i - 1]) === 'not');
            const host = s.clitic && MODAL[w.split("'")[0]], ought = i > 1 && low(segs[i - 1]) === 'to' && low(segs[i - 2]) === 'ought';
            if (modal || host || ought) add('modal-perfect', `${quote(host ? i : ought ? i - 2 : i - 1, j)} : modal + have + participe passé, regard sur le passé (« aurait dû », « a pu »…).`);
            else if (i > 0 && low(segs[i - 1]) === 'to') { /* to have + participe : infinitif passé, pas un present perfect */ }
            else if (past) add('past-perfect', `${quote(i, j)} : past perfect, had + participe passé, une action antérieure à une autre action passée.`);
            else add('present-perfect', `${quote(i, j)} : present perfect, have + participe passé, un passé relié au présent.`);
          }
        }
        // Modal + base verbale.
        for (const m of A) if (MODAL[m] && (A.length === 1) && base(n) && nw !== 'have') add('modal-' + m, `${quote(i, j)} : ${m} + base verbale sans to (${MODAL[m]}).`, m !== 'would' ? undefined : segs.slice(0, i).some(x => low(x) === 'wish') ? 'G42' : seen.has('used-to') ? 'G25' : undefined);
        if (w === 'ought' && nw === 'to' && base(segs[j + 1]) && !(low(segs[j + 1]) === 'have' && participle(segs[j + 2]))) add('ought', `${quote(i, j + 1)} : ought to + base verbale, « devrait ».`);
      }
      // have to sans auxiliaire reconnu plus haut (don’t have to, has to).
      if (w === 'used to' && base(segs[i + 1])) add('used-to', `${quote(i, i + 1)} : used to + base verbale, une habitude ou un état passés qui ont cessé.`);
      // there is / there are.
      if (w === 'there' && segs[i + 1] && BE.has(low(segs[i + 1])) && !cut(i, i + 1) || /^there's$/.test(w) || BE.has(w) && low(segs[i + 1]) === 'there' && question(s.end)) {
        const k = w === "there's" ? i : i + 1;
        // « there’s the door », « there’s my son » montrent (voilà) plus qu’ils ne disent « il y a » : pas de repère.
        if (!/^(the|my|your|his|her|our|their)$/.test(low(segs[k + 1]))) add('there', `${quote(i, k)} : there + be, « il y a » ; be s’accorde avec ce qui suit.`);
      }
      // Génitif.
      if (s.genitive === 'sure' || s.genitive === 'plural') add('genitif', `${quote(i, segs[i + 1] && !cut(i, i + 1) ? i + 1 : i)} : génitif, le possesseur vient d’abord, puis ce qu’il possède.`);
      // Comparaisons.
      if (s.candidates.some(c => c.labels?.includes('comparatif')) || /^(better|worse|more|less|fewer)$/.test(w)) {
        const k = segs.findIndex((x, m) => m > i && low(x) === 'than');
        if (k === i + 1 && (segs[k + 1]?.kind === 'number' || /^(an?|two|three|four|five|six|seven|eight|nine|ten|twenty|fifty|half)$/.test(low(segs[k + 1])))) add('comparatif', `${quote(i, k + 1)} : devant une quantité, ${w} than veut dire « ${w === 'more' ? 'plus' : 'moins'} de ».`);
        else if (k > 0 && k - i <= 5) add('comparatif', `${quote(i, k)} : comparatif, « plus (moins)… que ».`);
      }
      if (w === 'the' && segs[i + 1] && !cut(i, i + 1)) {
        const x = segs[i + 1], xw = low(x);
        if (x.candidates.some(c => c.labels?.includes('superlatif')) || /^(best|worst)$/.test(xw)) add('superlatif', `${quote(i, i + 1)} : superlatif, « le plus… ».`);
        else if (/^(most|least)$/.test(xw) && segs[i + 2]?.candidates.some(c => /adjectif/.test(c.entry.categorie_grammaticale))) add('superlatif', `${quote(i, i + 2)} : superlatif d’un adjectif long, the most + adjectif.`);
      }
      if (w === 'as') {
        const k = segs.findIndex((x, m) => m > i + 1 && m <= i + 4 && low(x) === 'as');
        if (k > 0 && !cut(i, k) && !(k === i + 2 && /^(soon|long|well|far)$/.test(low(segs[i + 1]))) && segs.slice(i + 1, k).some(x => x.candidates.some(c => /adjectif|adverbe|indéfini/.test(c.entry.categorie_grammaticale)))) add('as-as', `${quote(i, k)} : as… as, « aussi… que ».`);
      }
      // Verbe + -ing ; look forward to + -ing.
      const v = s.candidates.find(c => isVerb(c) && ING_VERBS.has(c.entry.mot));
      if (v && segs[i + 1] && !cut(i, i + 1) && ingForm(segs[i + 1]) && !segs[i + 1].candidates.some(c => /adjectif/.test(c.entry.categorie_grammaticale || ''))) add('verbe-ing', `${quote(i, i + 1)} : ${v.entry.mot} suivi d’un verbe en -ing, là où le français met souvent un infinitif.`);
      if (w === 'forward' && low(segs[i + 1]) === 'to' && ingForm(segs[i + 2])) add('forward', `${quote(i, i + 2)} : look forward to + -ing ; ici to est une préposition.`);
      // make / let + complément + base verbale.
      const c = s.candidates.find(x => isVerb(x) && /^(make|let)$/.test(x.entry.mot));
      if (c && OBJECT.has(low(segs[i + 1])) && base(segs[i + 2]) && !cut(i, i + 2)) add('make-let', `${quote(i, i + 2)} : ${c.entry.mot} + complément + base verbale sans to (${c.entry.mot === 'let' ? '« laisser faire »' : '« faire faire »'}).`);
      // Prétérit sans ambiguïté (went, saw) : forme qui n’a pas d’autre lecture.
      if (!s.clitic && s.candidates.length && s.candidates.every(x => isVerb(x) && x.labels?.length && x.labels.every(l => /^prétérit/.test(l))) && !AUX.has(w)) add('preterit', `${quote(i)} : prétérit de ${s.candidates[0].entry.mot}, une action passée et terminée.`);
    });
    if (tag) add('tag', `« ${tag[1]}? » : reprise interrogative, « n’est-ce pas ? ». Elle reprend l’auxiliaire et le sujet, à la forme inverse.`);
    // Hypothèse : if + prétérit… would.
    const k = segs.findIndex(x => low(x) === 'if');
    if (k >= 0 && segs.some(x => aux(x).length === 1 && aux(x)[0] === 'would') && segs.slice(k + 1).some(x => x.candidates.some(c => isVerb(c) && c.labels?.some(l => /^prétérit/.test(l))))) add('if-would', 'Hypothèse : if + prétérit, puis would + base verbale dans l’autre partie de la phrase.');
    return out;
  }

  function create(vocabulary) {
    const index = new Map();
    let longest = 1;
    for (const word of vocabulary) {
      const k = norm(word.mot);
      if (!index.has(k)) index.set(k, []);
      index.get(k).push(word);
      longest = Math.max(longest, k.split(' ').length);
    }
    const Formes = root.DecorticageFormes || (typeof module !== 'undefined' && module.exports ? require('./decorticage-formes-en.js') : null);
    const forms = Formes ? Formes.build(vocabulary) : null;
    const acronym = w => /^[A-Z][A-Z&]+$/.test(w.mot);
    const formRole = x => `Forme de « ${x.entry.mot} » : ${x.label}`;
    const asCandidate = x => ({ entry: x.entry, role: formRole(x), origin: 'form', labels: x.label.split(' ; ').map(l => l.startsWith('présent') ? 'présent' : l.startsWith('prétérit') ? 'prétérit' : l) });

    // Entrées identiques. IT (informatique) et it se distinguent par les majuscules.
    function exact(key, shown) {
      const list = index.get(key) || [];
      if (shown && list.some(w => w.mot === shown && acronym(w))) return list.filter(w => w.mot === shown);
      const plain = list.filter(w => !acronym(w));
      return plain.length ? plain : list;
    }
    function candidatesFor(key, shown) {
      const out = [], seen = new Set();
      const push = c => { if (!seen.has(c.entry.id)) { seen.add(c.entry.id); out.push(c); } else if (c.labels) { const o = out.find(x => x.entry.id === c.entry.id); if (!o.labels) { o.labels = c.labels; o.role = 'Ou ' + c.role.charAt(0).toLowerCase() + c.role.slice(1); } } };
      for (const entry of exact(key, shown)) push({ entry, role: '', origin: 'dictionary' });
      if (!out.length && rules.has(key)) {
        const [bases, role, cats] = rules.get(key);
        for (const b of bases) for (const entry of (index.get(b) || []).filter(w => !acronym(w) && cats.test(w.categorie_grammaticale || ''))) push({ entry, role, origin: 'rule' });
        if (out.length) return out;
      }
      if (forms) for (const x of forms.forms(key)) push(asCandidate(x));
      return out;
    }
    const secondary = key => forms ? forms.fallback(key).map(asCandidate) : [];
    const kindOf = c => c.some(x => x.origin === 'dictionary') ? 'dictionary' : c.some(x => x.origin === 'rule') ? 'rule' : 'form';
    const verbEntry = lemma => (index.get(lemma) || []).filter(w => w.categorie_grammaticale === 'verbe');
    const wordOrSecondary = (key, shown) => { const c = candidatesFor(key, shown); return c.length ? c : secondary(key); };

    // don’t, it’s, we’ll, Anna’s : un seul élément à l’écran, rattaché à ses deux mots.
    function contraction(tok, key, following) {
      const rule = (entries, role) => entries.map(entry => ({ entry, role, origin: 'rule' }));
      if (NEGATIVE[key]) {
        const [full, lemma] = NEGATIVE[key];
        const role = `Contraction : ${full} + not`;
        return { kind: 'rule', clitic: false, neg: true, full, aux: [full], candidates: rule([...verbEntry(lemma), ...(index.get('not') || [])], role) };
      }
      if (key === "let's") return { kind: 'rule', clitic: true, candidates: rule([...verbEntry('let'), ...(index.get('us') || [])], 'Contraction : let + us') };
      const m = key.match(/^(.+)'(ll|ve|re|m|d|s)$/);
      if (!m) return null;
      const [, host, end] = m, shownHost = tok.text.slice(0, host.length);
      const hostWords = wordOrSecondary(host, shownHost);
      const follow = following ? candidatesFor(norm(following.text), following.text) : [];
      const isPart = follow.some(c => isVerb(c) && c.labels?.includes('participe passé')), isBase = follow.some(c => isVerb(c) && c.origin === 'dictionary');
      const fw = norm(following?.text);
      let full = FULL[end], resolved = full.length === 1;
      if (end === 'd') { if (fw === 'better' || isPart && !isBase) full = ['had']; else if (isBase && !isPart || ['rather', 'like', 'love', 'be', 'have'].includes(fw)) full = ['would']; resolved = full.length === 1; }
      if (end === 's') {
        if (['been', 'got', 'had'].includes(fw)) full = ['has']; else if (!isPart) full = ['is'];
        resolved = full.length === 1;
      }
      // Génitif certain : le mot suivant n’est qu’un nom (Laura’s birthday) ou un superlatif (the world’s most…). Contraction
      // certaine : article, very, verbe en -ing… Sinon, les deux lectures sont annoncées.
      const noun = follow.length && follow.every(c => /^nom$/.test(c.entry.categorie_grammaticale) || isVerb(c) && follow.some(x => x.entry.categorie_grammaticale === 'nom'));
      const isClear = ['a', 'an', 'the', 'very', 'so', 'too', 'not', 'in', 'on', 'at', 'still', 'got', 'been', 'really', 'my', 'your', 'sure', 'if', 'over', 'always'].includes(fw) || follow.some(c => c.labels?.includes('forme en -ing')) && !noun || host === 'name';
      const genitive = end !== 's' || NOT_GENITIVE.has(host) ? '' : isClear ? 'non' : noun || /^(most|least)$/.test(fw) || secondary(fw).some(c => c.labels.includes('superlatif')) ? 'sure' : 'open';
      const proper = !hostWords.length && /^[A-ZÀ-Þ]/.test(shownHost);
      const auxEntries = [...new Set(full.map(f => LEMMA[f]))].flatMap(verbEntry);
      const label = full.join(' ou ');
      if (genitive) {
        const role = genitive === 'sure' ? `« ${shownHost} » + ’s : génitif (possession)` : genitive === 'non' ? `« ${shownHost} » + ’s : contraction de ${label}` : `« ${shownHost} » + ’s : contraction de ${label}, ou génitif (possession) ; la traduction tranche`;
        const known = [...hostWords.map(c => ({ entry: c.entry, role, origin: 'rule' })), ...(genitive === 'non' ? rule(auxEntries, role) : [])];
        if (!known.length) return { kind: proper ? 'proper' : 'unknown', clitic: true, genitive, note: role, candidates: [] };
        return { kind: 'rule', clitic: true, genitive, candidates: known };
      }
      const role = `Contraction : ${shownHost} + ${label}`;
      if (!hostWords.length && !auxEntries.length) return null;
      return { kind: 'rule', clitic: true, aux: full, full: resolved ? full[0] : '', resolved, candidates: [...hostWords.map(c => ({ entry: c.entry, role, origin: 'rule' })), ...rule(auxEntries, role)] };
    }

    function analyze(text) {
      // L’apostrophe typographique est ramenée à ' pour la recherche ; l’affichage garde le texte d’origine.
      const original = String(text || '').normalize('NFC'), source = original.replace(/[’‘]/g, "'");
      const raw = [...source.matchAll(TOKEN)].map(m => ({ text: m[0], shown: original.slice(m.index, m.index + m[0].length), at: m.index }));
      const segments = [];
      const push = (tok, seg, end = tok.at + tok.text.length) => segments.push({ at: tok.at, end, text: original.slice(tok.at, end), ...seg });
      for (let i = 0; i < raw.length; i++) {
        const tok = raw[i], key = norm(tok.text);
        // Entrées de plusieurs mots (high street, bed and breakfast, used to), au singulier ou au pluriel.
        let joined = false;
        for (let n = Math.min(longest, raw.length - i); n > 1 && !joined; n--) {
          const group = raw.slice(i, i + n);
          if (group.some((t, k) => k && !/^\s+$/.test(source.slice(group[k - 1].at + group[k - 1].text.length, t.at)))) continue;
          const k = group.map(t => norm(t.text)).join(' ');
          // be used to, get used to (avoir l’habitude de) : autre construction que used to + verbe.
          if (k === 'used to' && i && /^(am|is|are|was|were|be|been|being|get|gets|getting|got|not|i'm|you're|he's|she's|we're|they're|be)$/.test(norm(raw[i - 1].text))) continue;
          if (k === 'used to' && !(raw[i + 2] && candidatesFor(norm(raw[i + 2].text)).some(c => isVerb(c) && c.origin === 'dictionary'))) continue;
          const candidates = candidatesFor(k);
          if (!candidates.length) continue;
          const last = group.at(-1);
          push(tok, { kind: kindOf(candidates), candidates }, last.at + last.text.length);
          i += n - 1; joined = true;
        }
        if (joined) continue;
        if (/^\d/.test(key)) { push(tok, { kind: 'number', candidates: [] }); continue; }
        const before = source.slice(0, tok.at).trimEnd();
        const sentenceStart = !before || /[.?!…:«“"—–\-(]$/.test(before);
        const capital = /^[A-ZÀ-ÖØ-Þ]/.test(tok.text) && !sentenceStart;
        if (NAMES.has(tok.text) || capital && NAMES_INSIDE.has(tok.text)) { push(tok, { kind: 'proper', candidates: [] }); continue; }
        let candidates = candidatesFor(key, tok.text);
        if (!candidates.length && key.includes("'")) {
          const c = contraction(tok, key, raw[i + 1]);
          if (c) { push(tok, c); continue; }
        }
        // Génitif pluriel : parents’, students’.
        if (candidates.length && /s$/.test(key) && source[tok.at + tok.text.length] === "'" && candidates.some(c => c.labels?.includes('pluriel'))) {
          push(tok, { kind: 'form', clitic: true, genitive: 'plural', candidates }, tok.at + tok.text.length + 1); continue;
        }
        // Mot composé : avec ou sans trait d’union dans le dictionnaire ; sinon, chaque partie est cherchée.
        if (!candidates.length && key.includes('-')) candidates = candidatesFor(key.replace(/-/g, ' '));
        if (!candidates.length && key.includes('-')) {
          let at = tok.at;
          for (const part of tok.text.split('-')) {
            const c = wordOrSecondary(norm(part), part);
            push({ at, text: part }, { kind: c.length ? kindOf(c) : /^[A-ZÀ-Þ]/.test(part) ? 'proper' : 'unknown', candidates: c });
            at += part.length + 1;
          }
          continue;
        }
        if (candidates.length) { push(tok, { kind: kindOf(candidates), candidates }); continue; }
        if (capital) { push(tok, { kind: 'proper', candidates: [] }); continue; }
        candidates = secondary(key);
        push(tok, { kind: candidates.length ? 'form' : 'unknown', candidates });
      }
      const counts = { dictionary: 0, rule: 0, form: 0, number: 0, proper: 0, unknown: 0 };
      for (const s of segments) counts[s.kind]++;
      return { segments, counts, partial: counts.unknown > 0, reperes: reperes(segments, source) };
    }
    return { analyze };
  }

  const api = { create, rules };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DecorticageEn = api;
})(globalThis);
