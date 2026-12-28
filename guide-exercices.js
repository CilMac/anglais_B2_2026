/* Exercices du Guide de conversation (27 décembre 2026, demande de CilMac) : « Le tri » (#guide/tri), « Tableaux éclair » (#guide/eclair),
   « Phrases à trous » (#guide/trous), « Phrase en désordre » (#guide/ordre),
   « Que réponds-tu ? » (#guide/repondre) et « Jouer le dialogue » (#guide/dialogue). Trois niveaux ; pour les phrases, tout le Guide ou une situation. Les mots et les tableaux viennent de guide_anglais.json ; heures, nombres, prix et dates sont aussi fabriqués selon les mêmes règles. */
const GuideExercices = (() => {
  const LEVELS = [['facile', 'Facile', 'L’anglais est écrit, les choix sont bien différents.'], ['moyen', 'Moyen', 'Les choix se ressemblent et, dans la plupart des tableaux, tu entends l’anglais sans le lire.'], ['difficile', 'Difficile', 'Plus de choix : tu écris ou tu dictes. Au tri, le nombre de mots à trouver n’est plus donné.']];
  const PAGES = { repondre: { titre: 'Que réponds-tu ?', lead: 'On te parle : choisis la réplique qui convient.', card: 'On te parle, tu trouves la bonne réplique parmi trois. 8 questions.', n: 8, phrases: true, talk: true },
    dialogue: { titre: 'Jouer le dialogue', lead: 'La voix joue l’autre personne. À toi de tenir ton rôle.', card: 'La voix joue l’autre personne, tu donnes la réplique. 1 dialogue.', n: 1, phrases: true, talk: true },
    tri: { titre: 'Le tri', lead: 'Touche tous les mots qui répondent à la consigne, puis vérifie.', card: 'Des mots mélangés, une consigne : trouve ceux qui conviennent. 5 grilles.', n: 5 },
    eclair: { titre: 'Tableaux éclair', lead: 'Heure, prix, dates, panneaux, mesures… une question par tableau, tirée au sort.', card: 'Heure, prix, dates, panneaux, mesures, épeler… 8 questions.', n: 8 },
    trous: { titre: 'Phrases à trous', lead: 'Retrouve le mot qui manque.', card: 'Le mot utile, la préposition ou l’auxiliaire a disparu. 8 phrases.', n: 8, phrases: true },
    ordre: { titre: 'Phrase en désordre', lead: 'Touche les mots dans l’ordre pour reconstruire la phrase.', card: 'Les mots sont mélangés : reconstruis la phrase. 6 phrases.', n: 6, phrases: true } };
  let themes = [], tables = [], situations = [], sentences = [], replies = [], dialogues = [], session = null;
  const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
  const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const level = () => LEVELS.some(l => l[0] === settings.guideLevel) ? settings.guideLevel : 'facile';

  // ——— Le tri ———
  // Un groupe s'écrit « table-6 » (thème, puis rang du groupe), sinon c'est un mot précis. `sauf` écarte partout ce qui prêterait à discussion.
  const FEMMES = ['mother', 'mum', 'sister', 'grandmother', 'aunt', 'niece', 'mother-in-law', 'sister-in-law', 'stepmother', 'a woman', 'a girl'];
  const AILLEURS = ['Quebec', 'China', 'Japan', 'India', 'Thailand', 'Israel', 'the United States'];
  const LEGUMES = ['a potato', 'a carrot', 'an onion', 'garlic', 'lettuce', 'cabbage', 'spinach', 'a leek', 'beetroot', 'celery', 'asparagus', 'an artichoke'];
  const EUROPE = ['France', 'Belgium', 'Switzerland', 'Luxembourg', 'Germany', 'Austria', 'Italy', 'Spain', 'Greece', 'Hungary', 'the Netherlands'];
  const SANS_BALLE = ['surfing', 'windsurfing', 'sailing', 'hiking', 'running', 'mountain biking', 'camping'];
  const CONSIGNES = [
    { q: 'Lesquels disent la fréquence ?', bons: ['temps-3'], pres: ['temps-2', 'base-2'], loin: ['base-3', 'base-4'] },
    { q: 'Lesquels situent un moment, avant, maintenant ou plus tard ?', bons: ['temps-2'], pres: ['always', 'often', 'sometimes', 'rarely', 'never', 'twice', 'from time to time', 'base-2'], loin: ['base-3'], sauf: ['old', 'new', 'young'] },
    { q: 'Lesquels disent où ?', bons: ['base-2'], pres: ['temps-2', 'temps-3'], loin: ['base-4'], sauf: ['straight on', 'before', 'after'] },
    { q: 'Lesquels sont des adjectifs ?', bons: ['base-3', 'warm', 'wet', 'dry'], pres: ['always', 'often', 'sometimes', 'rarely', 'never', 'twice', 'here', 'there', 'everywhere', 'soon', 'now', 'yesterday', 'tomorrow', 'with', 'without', 'because'], loin: ['base-4', 'voiture-2'] },
    { q: 'Lesquels entrent dans la famille par un mariage ?', bons: ['father-in-law', 'mother-in-law', 'brother-in-law', 'sister-in-law', 'stepfather', 'stepmother'], pres: ['gens-2', 'grandmother', 'grandfather'], loin: ['gens-4'] },
    { q: 'Lesquels désignent un homme ou un garçon ?', bons: ['father', 'dad', 'brother', 'grandfather', 'uncle', 'nephew', 'father-in-law', 'brother-in-law', 'stepfather', 'a man', 'a boy', 'Mr'], pres: FEMMES, loin: ['mother', 'sister', 'aunt', 'a woman', 'a girl'] },
    { q: 'Lesquels sont des saisons ?', bons: ['spring', 'summer', 'autumn', 'winter'], pres: ['temps-1', 'a day', 'a week', 'a weekend', 'a month', 'a year'], loin: ['base-4'] },
    { q: 'Lesquels sont en Europe ?', bons: EUROPE, pres: AILLEURS, loin: AILLEURS },
    { q: 'Lesquels font partie du Royaume-Uni ?', bons: ['England', 'Scotland', 'Wales', 'Northern Ireland'], pres: ['Ireland', ...EUROPE], loin: AILLEURS },
    { q: 'Lesquels parlent du temps qu’il fait ?', bons: ['monde-5'], pres: ['loisirs-mots-1', 'monde-4'], loin: ['voiture-2', 'ville-1'], sauf: ['the ice'] },
    { q: 'Lesquels sont des légumes ?', bons: [...LEGUMES, 'peas', 'green beans'], pres: ['table-7'], loin: ['table-5', 'table-11', 'table-4'], sauf: ['fruit'] },
    { q: 'Lesquels sont des fruits ?', bons: ['table-7'], pres: LEGUMES, loin: ['table-4', 'table-5'], sauf: ['fruit'] },
    { q: 'Lesquels se pêchent ?', bons: ['table-5'], pres: ['table-4'], loin: ['table-6'], sauf: ['meat', 'vegetables'] },
    { q: 'Lesquels sont des viandes ou des volailles ?', bons: ['table-4'], pres: ['table-5', 'table-3'], loin: ['table-7'], sauf: ['meat', 'fruit'] },
    { q: 'Lesquels se boivent ?', bons: ['table-11'], pres: ['table-10', 'bread', 'toast', 'butter', 'jam', 'honey', 'sugar'], loin: ['table-6'], sauf: ['chocolate', 'vegetables'] },
    { q: 'Lesquels disent comment c’est cuit ?', bons: ['boiled', 'fried', 'grilled', 'roast', 'steamed', 'stewed', 'rare', 'medium', 'well done'], pres: ['salt', 'pepper', 'mustard', 'olive oil', 'a gherkin', 'bread', 'butter', 'full', 'empty', 'cheap', 'expensive', 'free'], loin: ['voiture-2'] },
    { q: 'Lesquels sont sucrés ?', bons: ['jam', 'marmalade', 'honey', 'sugar', 'a cake', 'ice cream', 'chocolate', 'a trifle', 'a mince pie', 'a Bakewell tart', 'custard'], pres: ['black pudding', 'kippers', 'bacon', 'a Cornish pasty', 'a Yorkshire pudding', 'a Scotch egg', 'Welsh rarebit', 'crisps', 'shepherd\'s pie', 'bangers and mash', 'a steak and ale pie', 'mustard'], loin: ['table-5'] },
    { q: 'Lesquels contiennent de la viande ?', bons: ['a Cornish pasty', 'bangers and mash', 'shepherd\'s pie', 'a steak and ale pie', 'a Scotch egg', 'black pudding', 'a sausage', 'bacon', 'ham'], pres: ['a jacket potato', 'Welsh rarebit', 'a mince pie', 'a Bakewell tart', 'a trifle', 'custard', 'porridge', 'crisps', 'a scone', 'kippers', 'scrambled eggs'], loin: ['table-7'] },
    { q: 'Lesquels sont à l’extérieur de la voiture ?', bons: ['a wheel', 'the bonnet', 'the boot', 'a headlight', 'an indicator', 'the windscreen wipers'], pres: ['voiture-2'], loin: ['bureau-4'] },
    { q: 'Lesquels sont des moyens de transport ?', bons: ['a plane', 'a train', 'a bus', 'a coach', 'a tram', 'a ferry', 'a bike', 'a motorbike', 'a scooter', 'a moped', 'a car', 'a campervan'], pres: ['a runway', 'an airport', 'a ticket', 'a timetable', 'a harbour', 'a coach station', 'a helmet', 'a cycle lane', 'a cabin', 'a request stop', 'a parking space'], loin: ['maison-2'] },
    { q: 'Lesquels se portent aux pieds ?', bons: ['achats-mots-3'], pres: ['achats-mots-2'], loin: ['table-7'], sauf: ['tights', 'clothes'] },
    { q: 'Lesquels se portent sur soi ?', bons: ['achats-mots-2', 'achats-mots-3'], pres: ['a brush', 'a comb', 'a razor', 'nail scissors', 'a nail file', 'tissues', 'cotton wool', 'shaving foam', 'a rope', 'a torch', 'an ashtray', 'a lighter'], loin: ['voiture-3'], sauf: ['clothes'] },
    { q: 'Lesquels sont des couleurs ?', bons: ['achats-mots-4'], pres: ['base-3'], loin: ['base-4'], sauf: ['light', 'dark'] },
    { q: 'Lesquels font partie de la tête ?', bons: ['the eye', 'the ear', 'the nose', 'the mouth', 'the tongue', 'a tooth', 'the hair'], pres: ['the chest', 'the elbow', 'the wrist', 'a finger', 'the thumb', 'the hip', 'the ankle', 'a toe', 'a rib'], loin: ['voiture-2'] },
    { q: 'Lesquels sont à l’intérieur du corps ?', bons: ['corps-sante-3', 'a bone', 'a rib', 'the spine', 'a muscle'], pres: ['the nose', 'the ear', 'the eye', 'the hair', 'the elbow', 'the wrist', 'a finger', 'the thumb', 'the ankle', 'a toe'], loin: ['achats-mots-2'] },
    { q: 'Lesquels sont des problèmes de santé ?', bons: ['corps-sante-8', 'a cavity', 'an abscess'], pres: ['corps-sante-7', 'glasses', 'contact lenses'], loin: ['ville-1'] },
    { q: 'Dans ou sur lesquels peux-tu dormir ?', bons: ['a sleeping bag', 'an airbed', 'a camp bed', 'a bed', 'a cot'], pres: ['a camping stove', 'a torch', 'a tin opener', 'a bottle opener', 'a corkscrew', 'a rope', 'a mallet', 'a flask', 'a tent peg', 'a lamp', 'a table', 'a cup'], loin: ['bureau-4'] },
    { q: 'Lesquels se jouent avec une balle ou un ballon ?', bons: ['golf', 'tennis', 'football', 'rugby', 'cricket'], pres: SANS_BALLE, loin: SANS_BALLE },
    { q: 'Où peux-tu acheter à manger ou à boire ?', bons: ['a grocer\'s', 'a greengrocer\'s', 'a delicatessen', 'an off-licence'], pres: ['a shoe shop', 'a clothes shop', 'a stationer\'s', 'a gift shop', 'a bank', 'a police station', 'a consulate', 'a travel agent\'s', 'a cash machine'], loin: ['corps-sante-2'] },
  ];
  const groups = new Map(), words = new Map();
  function pool(list, sauf = []) {
    const out = new Map();
    for (const code of list || []) {
      const rows = groups.get(code) || [words.get(code)];
      for (const r of rows) { if (!r) throw new Error(`Tri : « ${code} » introuvable`); if (!sauf.includes(r.en)) out.set(r.en, r); }
    }
    return [...out.values()];
  }
  const SIZE = { facile: [8, 3, 3], moyen: [12, 4, 5], difficile: [15, 4, 7] };
  function grid(c, lv) {
    const good = pool(c.bons, c.sauf), names = new Set(good.map(r => r.en)), other = list => pool(list, c.sauf).filter(r => !names.has(r.en));
    const [total, min, max] = SIZE[lv], n = Math.min(good.length, min + rnd(max - min + 1));
    const near = shuffle(other(c.pres)), far = shuffle(other(c.loin)), rest = [];
    for (const r of lv === 'facile' ? [...far, ...near] : near) if (rest.length < total - n && !rest.some(x => x.en === r.en)) rest.push(r);
    const list = shuffle([...shuffle(good).slice(0, n).map(row => ({ row, good: true })), ...rest.map(row => ({ row, good: false }))]);
    return { type: 'tri', q: c.q, words: list, n, chosen: new Set(), done: false, ok: false };
  }

  // ——— Tableaux éclair ———
  const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function say(n) {
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '');
    if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${say(n % 100)}` : ''}`;
    const r = n % 1000; return `${say(Math.floor(n / 1000))} thousand${r ? (r < 100 ? ' and ' : ' ') + say(r) : ''}`;
  }
  const RANK = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
  const sayRank = n => say(n).replace(/[a-z]+$/, w => RANK[w] || (w.endsWith('y') ? `${w.slice(0, -1)}ieth` : `${w}th`));
  const rankSign = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const sayYear = y => y >= 2000 && y < 2010 ? say(y) : `${say(Math.floor(y / 100))} ${y % 100 === 0 ? 'hundred' : y % 100 < 10 ? `oh ${say(y % 100)}` : say(y % 100)}`;
  const group = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  // Heure : « quarter to five » pour 4.45.
  const MIN = { 5: 'five', 10: 'ten', 15: 'quarter', 20: 'twenty', 25: 'twenty-five' };
  const sayTime = (h, m) => m === 0 ? `${say(h)} o'clock` : m === 30 ? `half past ${say(h)}` : m < 30 ? `${MIN[m]} past ${say(h)}` : `${MIN[60 - m]} to ${say(h + 1)}`;
  const timeSign = (h, m) => `${h}.${String(m).padStart(2, '0')}`;
  const frHour = h => `${h} ${h > 1 ? 'heures' : 'heure'}`;
  const frTime = (h, m) => m === 0 ? frHour(h) : m === 15 ? `${frHour(h)} et quart` : m === 30 ? `${frHour(h)} et demie` : m === 45 ? `${frHour(h + 1)} moins le quart` : m < 30 ? `${frHour(h)} ${m}` : `${frHour(h + 1)} moins ${60 - m}`;
  // Nombres qu'on confond à l'oreille : thirteen et thirty, puis les voisins.
  function alike(n) {
    const out = [];
    if (n > 12 && n < 20) out.push((n - 10) * 10, n - 10); else if (n % 10 === 0 && n > 20 && n < 100) out.push(n / 10 + 10, n / 10);
    else if (n > 20 && n < 100 && n % 11) out.push(Number(String(n).split('').reverse().join('')));
    return [...new Set([...out, n + 1, n + 10, n - 1])].filter(x => x > 0 && x !== n);
  }
  const TEENS = [13, 14, 15, 16, 17, 18, 19, 30, 40, 50, 60, 70, 80, 90];
  const table = id => tables.find(t => t.id === id), rows = (id, no = []) => table(id).lignes.filter(r => !no.includes(r.en));
  // Choix : la bonne réponse et n - 1 autres, toutes différentes.
  const choices = (good, others, n, lang) => { const o = [...new Set(others)].filter(x => x !== good).slice(0, n - 1); const list = shuffle([good, ...o]); return { choices: list, good: list.indexOf(good), lang }; };
  const near = (list, r) => list.filter(x => x !== r).sort((a, b) => Math.abs(list.indexOf(a) - list.indexOf(r)) - Math.abs(list.indexOf(b) - list.indexOf(r)));
  // De la ligne à l'un de ses champs : texte lu au niveau facile, texte entendu au niveau moyen.
  function fromRow(id, ask, field, lv, { list = rows(id), lang, read = false, close } = {}) {
    const r = pick(list), others = lv === 'facile' ? shuffle(list) : close ? close(r) : near(list, r);
    return { ask, ...(lv === 'facile' || read ? { show: r.en } : { say: r.en }), ...choices(r[field], others.map(x => x[field]), lv === 'facile' ? 3 : 4, lang), row: r };
  }
  const made = (ask, en, sign, others, fr = '') => ({ ask, say: en, ...choices(sign, others, 4), row: { signe: sign, en, fr } });
  const digits = t => { const m = String(t).replace(/[−–]/g, '-').replace(/\s|°.*$|£/g, '').match(/-?\d+(?:[.,:h]\d+)*/i); return m ? m[0] : ''; };
  const heard = (ask, en, sign, value, hint, fr = '') => ({ ask, say: en, typed: 'nombre', hint, accept: t => { const d = digits(t); return typeof value === 'function' ? value(d) : d !== '' && Number(d.replace(/,(?=\d{3}(\D|$))/g, '').replace(',', '.')) === value; }, solution: sign, row: { signe: sign, en, fr } });
  const plainText = t => String(t).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/['’‘.]/g, '').replace(/^\s*(a|an|the)\s+/, '').replace(/[^\p{L}\p{N}]/gu, '');
  const written = (ask, cue, r, also = []) => ({ ask, cue, typed: 'texte', accept: t => [r.en, ...also].some(x => plainText(x) === plainText(t)), solution: r.en, row: r });
  const SIGNS = { 'pay here': ['till', 'cash desk', 'checkout'], 'to let': ['for rent'], toilets: ['toilet', 'WC'], sale: ['sales'], 'no through road': ['dead end'], 'emergency exit': ['fire exit'], enquiries: ['information'], ladies: ['women'], gents: ['men', 'gentlemen'], 'one way': ['one-way street'], 'reduce speed now': ['slow down', 'slow'] };
  const MEASURES = [['in', 'ft', 'yd', 'mi'], ['oz', 'lb', 'st'], ['half', 'pt', 'gal'], ['30 mph', '60 mph', '70 mph']];
  // Lettres dont les noms se confondent pour un francophone, ou entre elles.
  const LETTERS = { A: 'REI', E: 'IAY', I: 'EYA', G: 'JDC', J: 'GAY', R: 'ALH', Y: 'IUE', U: 'YQW', W: 'VUX', H: 'AXJ', B: 'PVD', P: 'BTV', D: 'TBG', T: 'DPC', V: 'BPD', M: 'NLF', N: 'MLS', K: 'QAC', Q: 'KUY', F: 'SXL', S: 'FXC', C: 'STZ' };
  const NAMES = ['Kent', 'York', 'Bath', 'Leeds', 'Jane', 'Grace', 'Oxford', 'Harry', 'Rugby', 'Emily', 'George', 'Dover', 'Brighton', 'Whitby', 'Judy'];
  const CLOSE_DAYS = [[3, 13], [13, 30], [5, 15], [2, 22], [12, 20], [1, 21], [6, 16]], CLOSE_MONTHS = [['June', 'July'], ['March', 'May']];
  const QUESTIONS = {
    nombres(lv) {
      if (lv === 'facile') return fromRow('nombres', 'Quel est ce nombre ?', 'signe', lv);
      if (lv === 'moyen') { const n = pick([...TEENS, 21 + rnd(78)]); return made('Quel nombre entends-tu ?', say(n), String(n), alike(n).map(String)); }
      const n = pick([101 + rnd(898), 1000 + rnd(8999)]); return heard('Écris le nombre que tu entends, en chiffres.', say(n), group(n), n, 'Exemple : 2500');
    },
    rangs(lv) {
      if (lv === 'facile') return fromRow('rangs', 'Quel est ce rang ?', 'signe', lv);
      if (lv === 'moyen') { const n = pick([3, 5, 6, 12, 13, 14, 15, 16, 20, 21, 30]); return made('Quel rang entends-tu ?', sayRank(n), rankSign(n), alike(n).map(rankSign)); }
      const r = pick(rows('rangs')); return written('Écris-le en anglais, en toutes lettres.', r.fr, r, [r.signe]);
    },
    heure(lv) {
      const h = 2 + rnd(9), m = pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]), en = sayTime(h, m), sign = timeSign(h, m), fr = frTime(h, m);
      if (lv === 'facile') { const o = shuffle([10, 15, 20, 30, 40, 45]).filter(x => x !== m && x !== 60 - m).map((x, i) => timeSign((h + i + 2) % 10 + 1, x)); return { ask: 'Quelle heure est-il ?', show: en, ...choices(sign, o, 3), row: { signe: sign, en, fr } }; }
      if (lv === 'moyen') { const o = m === 0 ? [[h + 1, 0], [h - 1, 0], [h, 30]] : m === 30 ? [[h - 1, 30], [h + 1, 30], [h, 0]] : m < 30 ? [[h, 60 - m], [h - 1, 60 - m], [h + 1, m]] : [[h + 1, 60 - m], [h + 1, m], [h, 60 - m]]; return made('Quelle heure entends-tu ?', en, sign, o.map(x => timeSign(...x)), fr); }
      return heard('Écris l’heure que tu entends, en chiffres.', en, sign, d => { const [a, b = '0'] = d.split(/[.,:h]/i); return Number(a) < 25 && Number(a) % 12 === h % 12 && Number(b) === m && d !== ''; }, 'Exemple : 9.15', fr);
    },
    jours(lv) {
      const all = rows('jours'), days = all.slice(0, 7), list = pick([days, all.slice(7)]);
      if (lv === 'facile') return fromRow('jours', 'Que veut dire ce mot ?', 'fr', lv, { list, lang: 'fr' });
      if (lv === 'moyen') return fromRow('jours', list === days ? 'Quel jour entends-tu ?' : 'Quel mois entends-tu ?', 'signe', lv, { list });
      const r = pick(list); return written('Écris-le en anglais.', r.fr, r);
    },
    dates(lv) {
      if (lv === 'facile') return fromRow('dates', 'Comment l’écrit-on ?', 'signe', lv);
      if (lv === 'moyen') { const [a, b] = shuffle(pick(CLOSE_DAYS)), [x, y] = shuffle(pick(CLOSE_MONTHS)); return made('Quelle date entends-tu ?', `the ${sayRank(a)} of ${x}`, `${a} ${x}`, [`${b} ${x}`, `${a} ${y}`, `${b} ${y}`]); }
      const y = pick([1700 + rnd(300), 2000 + rnd(30)]); return heard('Écris l’année que tu entends, en chiffres.', sayYear(y), String(y), y, 'Exemple : 1998');
    },
    feries(lv) {
      const list = rows('feries', ['the second of January']);
      if (lv !== 'difficile') return fromRow('feries', 'Quand tombe ce jour férié ?', 'signe', lv, { list });
      const r = pick(list.filter(x => /Day$|^Good Friday$|^Easter Monday$/.test(x.en))); return written('Écris le nom de ce jour férié en anglais.', `${r.fr.split(',')[0]} · ${r.signe}`, r);
    },
    prix(lv) {
      if (lv === 'facile') return fromRow('prix', 'Comment l’écrit-on ?', 'signe', lv);
      if (lv === 'moyen') {
        const kind = rnd(3);
        if (kind === 0) return fromRow('prix', 'Quelle fraction entends-tu ?', 'signe', lv, { list: rows('prix').filter(r => /[½⅓¼¾]/.test(r.signe)) });
        if (kind === 1) { const a = pick([6, 8, 10, 12]), b = 2, ops = [['+', 'plus'], ['−', 'minus'], ['×', 'times'], ['÷', 'divided by']], [s, w] = pick(ops); return made('Quel calcul entends-tu ?', `${say(a)} ${w} ${say(b)}`, `${a} ${s} ${b}`, ops.map(o => `${a} ${o[0]} ${b}`)); }
        const a = 13 + rnd(6), b = (a - 10) * 10, c = pick([20, 50, 75]), [x, y] = shuffle([a, b]); return made('Quel prix entends-tu ?', `${say(x)} pounds ${say(c)}`, `£${x}.${c}`, [`£${y}.${c}`, `£${x + 1}.${c}`, `£${y + 1}.${c}`], `${x} livres ${c}`);
      }
      const x = 2 + rnd(98), c = 10 + rnd(90); return heard('Écris le prix que tu entends, en chiffres.', `${say(x)} pounds ${say(c)}`, `£${x}.${c}`, Number(`${x}.${c}`), 'Exemple : 4.50', `${x} livres ${c}`);
    },
    mesures(lv) {
      const all = rows('mesures'), family = r => MEASURES.find(f => f.includes(r.signe));
      if (lv !== 'difficile') return fromRow('mesures', 'À combien correspond cette mesure ?', 'fr', lv, { lang: 'fr', close: r => shuffle(all.filter(x => family(x) === family(r))) });
      const r = pick(all), [, value, unit] = r.fr.match(/^([\d,]+) (\S+)/), want = Number(value.replace(',', '.'));
      return { ask: `À peu près combien, en ${unit} ?`, show: r.en, typed: 'nombre', hint: 'À 10 % près', accept: t => { const d = digits(t); return d !== '' && Math.abs(Number(d.replace(',', '.')) - want) <= want * .1001; }, solution: r.fr, row: r };
    },
    temperatures(lv) {
      if (lv === 'facile') return fromRow('temperatures', 'Quelle température est-ce ?', 'signe', lv);
      const n = lv === 'moyen' ? pick([13, 14, 15, 16, 17, 18, 19]) : 2 + rnd(38), cold = rnd(2) ? '' : '−', words = `${cold ? 'minus ' : ''}${say(n)} degrees`, sign = `${cold}${n} °C`;
      if (lv === 'moyen') { const other = cold ? '' : '−', t = (n - 10) * 10; const [a, b] = n < 15 ? [n, t] : [n, n - 10]; return made('Quelle température entends-tu ?', words, sign, [`${cold}${b} °C`, `${other}${a} °C`, `${other}${b} °C`]); }
      return heard('Écris la température que tu entends, en chiffres.', words, sign, cold ? -n : n, 'Exemple : -5');
    },
    epeler(lv) {
      const spelt = L => rows('epeler').find(r => r.signe === L);
      if (lv !== 'difficile') { const L = pick(Object.keys(LETTERS)), close = [...LETTERS[L]], all = shuffle(rows('epeler').map(r => r.signe).filter(x => !close.includes(x))); return { ask: 'Quelle lettre entends-tu ?', say: L, ...choices(L, lv === 'facile' ? all : close, lv === 'facile' ? 3 : 4), row: spelt(L), about: 'Son nom, à peu près : ' }; }
      const name = pick(NAMES), letters = [...name.toUpperCase()]; return { ask: 'On t’épelle un nom : écris-le.', say: `${letters.join(', ')}.`, typed: 'texte', spell: true, accept: t => plainText(t) === plainText(name), solution: name, row: { signe: name, en: letters.map(L => spelt(L).en).join(', '), fr: '' } };
    },
    panneaux(lv) {
      const list = rows('panneaux');
      if (lv !== 'difficile') return fromRow('panneaux', 'Que dit ce panneau ?', 'fr', lv, { lang: 'fr', read: true });
      const r = pick(list); return written('Que lit-on sur le panneau, en anglais ?', `${r.fr} · ${r.signe.toLowerCase()}`, r, SIGNS[r.en]);
    },
    abreviations(lv) {
      const list = rows('abreviations'), r = pick(lv === 'difficile' ? list.filter(x => !/^[ap]\.m\.$/.test(x.signe)) : list), other = shuffle(list);
      if (lv === 'facile') return { ask: 'Que veut dire cette abréviation ?', cue: r.signe, ...choices(r.fr, other.map(x => x.fr), 3, 'fr'), row: r };
      if (lv === 'moyen') return { ask: 'Que dit-on en toutes lettres ?', cue: r.signe, ...choices(r.en, other.map(x => x.en), 4, 'en-GB'), row: r };
      return written('Écris-la en toutes lettres, en anglais.', `${r.signe} · ${r.fr}`, r);
    },
    tailles(lv) {
      if (lv !== 'difficile') return fromRow('tailles', 'Quelle est cette taille en France ?', 'fr', lv);
      const r = pick(rows('tailles')); return { ask: 'Quelle taille demandes-tu au Royaume-Uni ?', cue: `Vêtement pour femme, ${r.fr} en France`, typed: 'nombre', hint: 'Exemple : 10', accept: t => digits(t) === r.signe, solution: r.signe, row: r };
    },
  };
  const question = (id, lv) => ({ type: 'eclair', table: id, ...QUESTIONS[id](lv), done: false, ok: false });

  // ——— Phrases à trous et phrase en désordre ———
  // Une seule phrase, 3 à 14 mots, sans points de suspension ; la première place trouvée sert de lien.
  const place = () => situations.some(s => s.id === settings.guideSituation) ? settings.guideSituation : '';
  function collect(json) {
    const out = new Map(), add = (r, page, titre) => { const n = r.en.split(/\s+/).length; if (!out.has(r.en) && n > 2 && n < 15 && !/[.?!…].*[\p{L}\d]|[…"“/()]/u.test(r.en)) out.set(r.en, { row: r, page, titre }); };
    for (const s of situations) for (const r of [...s.essentiel, ...s.patrons.flatMap(p => p.exemples), ...s.reponses.flatMap(r => [r, ...r.reponses]), ...s.problemes, ...s.dialogues.flatMap(d => d.repliques)]) add(r, s.id, s.titre);
    for (const p of json?.grammaire || []) for (const r of p.phrases) add(r, 'grammaire', 'Grammaire pour parler');
    return [...out.values()];
  }
  // Mots de grammaire où un francophone hésite, avec des choix faux dans la phrase ; `sauf` : suites où l'un des choix passerait.
  const HESITE = {
    to: [['at', 'of', 'on'], /^((the )?(left|right)\b|an open-air play)/], at: [['to', 'of', 'with']], in: [['of', 'to', 'with'], /^(cash|the bill|the room|a red jacket|it)\b/], on: [['of', 'with', 'by'], /^([.?!,]|(the )?(river|sea|coast|corner|a40)\b)/], for: [['since', 'by', 'at']],
    from: [['of', 'since', 'by']], with: [['of', 'by', 'at']], of: [['to', 'at', 'by'], /^the emergency/], by: [['of', 'since', 'from'], /^the main gate/],
    do: [['does', 'are', 'have'], /^([.?!,]|this\b|it\b|if\b)/], does: [['do', 'is', 'has']], did: [['were', 'are', 'have'], /^\S+ (come|put|cut|hurt|let|set|shut|run|read)\b/], is: [['are', 'does', 'am']], are: [['is', 'do', 'am'], /^a lot of/], was: [['were', 'did', 'are']], were: [['was', 'did', 'is'], /^you\b/],
    have: [['has', 'are', 'be'], /^[.?!,]/], has: [['have', 'is', 'does'], /^gone\b/], "don't": [["doesn't", "aren't", "haven't"], /^[.?!,]/], "doesn't": [["don't", "isn't", "hasn't"]], "didn't": [["weren't", "aren't", "haven't"], /^(come|put|cut|hurt|let|set|shut|run|read)\b/],
    can: [['must', 'are', 'has']], could: [['must', 'are', 'has']], would: [['must', 'are', 'have']], will: [['are', 'has', 'is']], should: [['are', 'has', 'is']], must: [['are', 'has', 'does']], shall: [['are', 'has', 'is']] };
  const straight = t => t.replace(/[’‘]/g, "'"), core = t => t.replace(/^(a|an|the|to) /, '');
  let nouns = [];   // mots du vocabulaire du Guide, en un seul mot
  const shape = r => (/^to /.test(r.en) ? 'verbe' : /^(a|an|the) /.test(r.en) ? 'nom' : 'autre') + (/[^s]s$/.test(r.en) ? '+' : '');
  // Les trous possibles d'une phrase : { word, start, wrong } ; un mot présent deux fois est laissé de côté.
  function gaps(p, kind) {
    const text = straight(p.row.en), found = [...text.matchAll(/[\p{L}]+(?:['-][\p{L}]+)*/gu)], all = found.map(m => m[0].toLowerCase());
    return found.flatMap((m, i) => {
      const w = all[i], start = m.index, after = text.slice(start + w.length).trim().toLowerCase();
      if (all.indexOf(w) !== all.lastIndexOf(w)) return [];
      if (kind === 'grammaire') { const h = HESITE[w]; return Object.hasOwn(HESITE, w) && !h[1]?.test(after) ? [{ word: m[0], start, wrong: h[0] }] : []; }
      const r = Object.hasOwn(HESITE, w) ? null : nouns.find(x => x.word === m[0]);
      return r ? [{ word: m[0], start, noun: r }] : [];
    });
  }
  const upper = (w, like) => /^\p{Lu}/u.test(like) ? w[0].toUpperCase() + w.slice(1) : w;
  function strangers(noun, p) {   // deux mots du même genre, d'un autre thème, absents de la phrase et de sa traduction
    const vowel = /^[aeiou]/, fr = plainText(p.row.fr), text = p.row.en.toLowerCase();
    return shuffle(nouns.filter(x => x.group !== noun.group && x.shape === noun.shape && vowel.test(x.word) === vowel.test(noun.word) && !text.includes(x.word) && !x.fr.split(/[,(]/).some(f => fr.includes(plainText(f.replace(/^\s*(le |la |les |l’|un |une |des |du |de la |de l’)/, ''))))))
      .filter((x, i, a) => a.findIndex(y => y.word === x.word) === i).slice(0, 2).map(x => x.word);
  }
  const hasGap = (p, lv) => lv === 'facile' ? gaps(p, 'mot').some(g => strangers(g.noun, p).length === 2) : lv === 'moyen' ? gaps(p, 'grammaire').length > 0 : gaps(p, 'mot').length + gaps(p, 'grammaire').length > 0;
  function hole(p, lv) {
    const g = lv === 'facile' ? pick(gaps(p, 'mot').filter(g => strangers(g.noun, p).length === 2)) : lv === 'moyen' ? pick(gaps(p, 'grammaire')) : pick([gaps(p, 'mot'), gaps(p, 'grammaire')].filter(l => l.length).map(pick));
    const q = { type: 'trous', ask: lv === 'difficile' ? 'Écoute, puis écris le mot qui manque.' : 'Quel mot manque ?', gap: g, row: { en: p.row.en, fr: p.row.fr }, src: p, done: false, ok: false };
    if (lv === 'difficile') return { ...q, say: p.row.en, typed: 'texte', solution: g.word, accept: t => plainText(t) === plainText(g.word) };
    return { ...q, hintFr: p.row.fr, ...choices(g.word, (g.wrong ? shuffle(g.wrong) : strangers(g.noun, p)).map(w => upper(w, g.word)), lv === 'facile' ? 3 : 4, 'en-GB') };
  }
  // Mots à remettre en ordre : sans virgule ni point, sans majuscule au premier mot quand elle le trahirait.
  let lower = new Set();
  const bareWord = w => w.replace(/^[,;:]+|[.,;:?!]+$/g, '');
  const wordsOf = en => en.split(/\s+/).map(bareWord).filter(w => /[\p{L}\p{N}£]/u.test(w)).map((w, i) => i === 0 && lower.has(w.toLowerCase()) ? w.toLowerCase() : w);
  const LENGTH = { facile: [4, 5], moyen: [6, 8], difficile: [6, 14] };
  const fits = (p, lv) => { const n = wordsOf(p.row.en).length; return n >= LENGTH[lv][0] && n <= LENGTH[lv][1]; };
  // Ordres acceptés : celui du Guide, la formule de politesse ou le « si » à l'autre bout de la phrase, et please au début ou à la fin.
  function orders(p) {
    const parts = p.row.en.split(/,\s+/).map(x => wordsOf(x)), all = wordsOf(p.row.en), out = new Set([all.join(' ')]);
    const moves = x => /^(sorry|i'm sorry|excuse me|thank you|thanks|if) ?/i.test(straight(x.join(' ')));
    if (parts.length > 1 && moves(parts[0])) out.add([...parts.slice(1), parts[0]].flat().join(' '));
    if (parts.length > 1 && moves(parts.at(-1))) out.add([parts.at(-1), ...parts.slice(0, -1)].flat().join(' '));
    const at = all.findIndex(w => w.toLowerCase() === 'please');
    if (at >= 0) { const rest = all.filter((_, i) => i !== at); out.add(['please', ...rest].join(' ')); out.add([...rest, 'please'].join(' ')); }
    return new Set([...out].map(x => x.toLowerCase()));
  }
  function puzzle(p, lv) {
    const list = wordsOf(p.row.en), here = new Set(list.map(w => straight(w.toLowerCase()))), extra = [];
    if (lv === 'difficile') for (const w of shuffle([...new Set([...here].flatMap(w => Object.hasOwn(HESITE, w) ? HESITE[w][0] : []).concat('since', 'does', 'at', 'of'))])) if (extra.length < 2 && !here.has(w)) extra.push(w);
    let tiles = shuffle([...list, ...extra]); for (let i = 0; i < 9 && orders(p).has(tiles.join(' ').toLowerCase()); i++) tiles = shuffle(tiles);
    return { type: 'ordre', ask: lv === 'difficile' ? 'Écoute, puis reconstruis la phrase. Deux mots sont en trop.' : 'Reconstruis la phrase.', tiles, n: list.length, order: [], end: p.row.en.match(/[?!.]$/)?.[0] || '', ...(lv === 'difficile' ? { say: p.row.en } : { hintFr: p.row.fr }), row: { en: p.row.en, fr: p.row.fr }, src: p, done: false, ok: false };
  }
  const built = x => x.order.map(k => x.tiles[k]);
  const candidates = (kind, lv, where) => sentences.filter(p => (!where || p.page === where) && (kind === 'ordre' ? fits(p, lv) : hasGap(p, lv)));

  // Que réponds-tu ? : deux répliques hors sujet pour chaque question du Guide, écrites et relues une par une.
  const HORS_SUJET = {
    "You all right?": ["At half past nine.", "Yes, turn right."],
    "How's it going?": ["By bus, usually.", "I'm going on Friday."],
    "Can I help you?": ["You're welcome.", "No, I can't swim."],
    "Sorry?": ["See you tomorrow!", "It was delicious."],
    "Do you mind if I sit here?": ["I don't remember.", "Since last Monday."],
    "Nice day, isn't it?": ["It's Thursday.", "No, it isn't mine."],
    "Thank you so much!": ["Yes, please.", "Nice to meet you."],
    "Where did you learn English?": ["For about ten years.", "Because I love London."],
    "Take care!": ["I'll take two, please.", "No, thanks. I've got one."],
    "It was lovely talking to you.": ["I'm talking to Emma.", "Yes, I can."],
    "Have we met before?": ["No, it's after lunch.", "Yes, I'd love some."],
    "Where are you from?": ["I'm going to the station.", "For two weeks."],
    "What do you do?": ["I'm fine, thanks.", "I'm waiting for a bus."],
    "Are you here on business?": ["Yes, it's very busy.", "No, it's over there."],
    "Is this your first time in the UK?": ["It's ten past four.", "No, I'm the second."],
    "How long are you staying?": ["About five miles.", "At a small hotel."],
    "Have you got any children?": ["No, I'm not hungry.", "Yes, two adults, please."],
    "What do you do in your spare time?": ["It's a quarter to three.", "There's a spare key."],
    "How do you spell your name?": ["My name's Alex.", "It's a lovely name."],
    "Shall we keep in touch?": ["No, don't touch it!", "Yes, I'll keep the change."],
    "Are you doing anything tonight?": ["I did it yesterday.", "It's dark outside."],
    "Do you fancy a drink after work?": ["No, it isn't fancy.", "Yes, I work in a hospital."],
    "Does Tuesday suit you?": ["Yes, it's a blue suit.", "It's Wednesday today."],
    "We're having a party. Can you come?": ["Yes, I came by train.", "I'm having the chicken, please."],
    "Shall we say about half seven?": ["That's three and a half.", "I didn't say that."],
    "Is there anything you don't eat?": ["Yes, it was delicious.", "At about eight o'clock."],
    "Come in! Let me take your coat.": ["No, it isn't for sale.", "I'll take it. How much is it?"],
    "Make yourself at home.": ["I'm from France.", "No, I live in a flat."],
    "Help yourself to more.": ["Help! Call the police!", "I can't help you, sorry."],
    "We must do this again sometime.": ["No, once a week.", "It's half past ten."],
    "Single or return?": ["I'm married, actually.", "Yes, please."],
    "When are you coming back?": ["From Oxford.", "It's at the back."],
    "Do you have a railcard?": ["Yes, I'll send you a postcard.", "No, I'm going by train."],
    "Change at Reading for Oxford.": ["Keep the change.", "I'm reading a good book."],
    "Tickets, please!": ["Two coffees, please.", "You're welcome."],
    "The train is running ten minutes late.": ["I can't run that fast.", "Yes, it's ten o'clock."],
    "The train's been cancelled.": ["Great, I'll take it.", "It's the second on the left."],
    "This is a replacement bus service.": ["No, I don't need a receipt.", "The service was excellent, thank you."],
    "Mind the gap, please.": ["No, I don't mind.", "Yes, in a size ten."],
    "Where to?": ["Two, please.", "From London."],
    "Whereabouts shall I drop you?": ["I've dropped my keys.", "About half past six."],
    "Go straight on.": ["No, I'm not tired.", "It's turned off."],
    "Take the second turning on the left.": ["I've only got one left.", "Just a second, please."],
    "Turn right at the church.": ["No, you're wrong.", "On Sunday mornings."],
    "Go past the post office.": ["It's half past two.", "Two stamps, please."],
    "It's on the corner, opposite the bank.": ["No, I haven't got any cash.", "It's the opposite of big."],
    "It's about ten minutes on foot.": ["I take a size ten.", "It's ten pounds, please."],
    "You can't miss it.": ["I miss you too.", "I missed the last train."],
    "You're going the wrong way.": ["Yes, I'm always right.", "It weighs two kilos."],
    "It's too far to walk.": ["Yes, I'm a good worker.", "No, only one."],
    "I'm not from round here, sorry.": ["It's a square one.", "It's my round."],
    "What can I get you?": ["You can get off here.", "I'm getting better, thanks."],
    "Are you being served?": ["Dinner is served at seven.", "No, I've been to Scotland."],
    "A pint or a half?": ["At half past, please.", "A kilo, please."],
    "Ice and lemon with that?": ["It's nice, isn't it?", "Yes, it's very icy outside."],
    "Have you booked?": ["I've read that book.", "Yes, I'd love to."],
    "Are you ready to order?": ["It's out of order.", "Yes, I've already paid."],
    "How would you like your steak?": ["Yes, I'd like that very much.", "With my friends."],
    "Any allergies?": ["Yes, all of them, please.", "No, I've never met them."],
    "Is everything all right with your meal?": ["It's on the right.", "We had lunch at one."],
    "Can I get you anything else?": ["No, you can't come in.", "It's somewhere else."],
    "I'm afraid we've run out of the salmon.": ["Don't be afraid.", "I went for a run too."],
    "Last orders at the bar, please!": ["It lasts two hours.", "The first on the left."],
    "Have you got a reservation?": ["No, I haven't seen it.", "Yes, the train station."],
    "How many nights are you staying?": ["Good night!", "At ten at night."],
    "Would you like a double or a twin?": ["Yes, I've got a twin brother.", "Two singles to York, please."],
    "I'm afraid we're fully booked.": ["Perfect, I'll take it.", "I've finished my book."],
    "Could you fill in this form, please?": ["No, I'm full, thanks.", "It's a nice shape."],
    "Could I see your passport, please?": ["I can't see you.", "See you later!"],
    "Your room's on the second floor.": ["I've got two, thanks.", "It fell on the floor."],
    "Breakfast is served from seven to ten.": ["That's seventy pounds.", "I'll have seven, please."],
    "How was your stay?": ["Until Sunday.", "Yes, I'd like to stay."],
    "I'll send someone up straight away.": ["Go straight on.", "I've sent a postcard."],
    "Are you all right there?": ["Yes, it's on the right.", "No, I'm over here."],
    "What size are you?": ["I'm a nurse.", "It's five o'clock."],
    "How does it fit?": ["I go to the gym.", "By bus."],
    "It really suits you.": ["No, it's a jacket.", "Friday suits me too."],
    "Do you need a bag?": ["No, it isn't bad.", "Yes, my bag's been stolen."],
    "Would you like your receipt?": ["Yes, I love cooking.", "I'd like to return it."],
    "Would you like to tap?": ["Yes, tap water, please.", "No, I can't dance."],
    "It's been declined, I'm afraid.": ["Great, thank you.", "I'm afraid of dogs."],
    "We're closing in five minutes.": ["It's quite close.", "The clothes are lovely."],
    "Have you kept the receipt?": ["Yes, it was delicious.", "No, keep the change."],
    "Unexpected item in the bagging area.": ["I didn't expect you so early.", "The parking area is full."],
    "Two adults, is it?": ["Yes, it's too hot.", "No, it isn't raining."],
    "Entry is free, but donations are welcome.": ["You're welcome.", "Sorry, I'm not free tonight."],
    "Would you like an audio guide?": ["No, I can't hear you.", "He's a very good guide."],
    "The next tour starts at eleven.": ["I live next door.", "It's your turn."],
    "You'll need to leave your bag in the cloakroom.": ["I'm leaving tomorrow.", "It's five o'clock."],
    "Last admission is at half past four.": ["It lasts four hours.", "I admit it was me."],
    "Stalls or circle?": ["A square one, please.", "Small, please."],
    "The show's sold out, I'm afraid.": ["I'll show you.", "Great, two tickets, please."],
    "What did you think of it?": ["I think so too.", "Not until Thursday."],
    "Who do you support?": ["I do, every morning.", "It's my passport."],
    "What seems to be the problem?": ["It seems expensive.", "You're welcome."],
    "Where does it hurt?": ["Since this morning.", "In a small hotel."],
    "How long have you had it?": ["It's two metres long.", "At three o'clock."],
    "Are you allergic to anything?": ["Yes, I'd like everything.", "Nothing special tonight."],
    "Are you taking any medication?": ["No, I'm taking the bus.", "Yes, I take sugar."],
    "Take a deep breath.": ["I'll take two, please.", "It isn't very deep here."],
    "Take one tablet three times a day.": ["It's three o'clock.", "At that table, please."],
    "You'll need a prescription for that.": ["It's a good description.", "I don't need a bag."],
    "Is the patient breathing?": ["Yes, he's very patient.", "No, he's reading."],
    "Get well soon.": ["You did it very well.", "As soon as possible, please."],
    "What's happened?": ["I'm very happy.", "It happens every year."],
    "Are you hurt?": ["No, I'm not hungry.", "Yes, that's my hat."],
    "When did you last see it?": ["By the sea.", "It lasts an hour."],
    "What does it look like?": ["I like it very much.", "I'm looking for it."],
    "Did you see who did it?": ["Yes, I did my homework.", "I'll see you on Monday."],
    "Was there anything valuable in it?": ["No, it isn't available.", "Yes, I'm available."],
    "Can you fill in this report?": ["No, I can't feel it.", "The airport is closed."],
    "Here's your crime reference number.": ["I didn't do it!", "There are three of us."],
    "Where exactly have you broken down?": ["I've broken my wrist.", "Down the stairs."],
    "Nothing's been handed in, I'm afraid.": ["My hands are cold.", "Perfect, I'll take it."],
    "Who's calling, please?": ["It's very cold.", "It's called bitter."],
    "Hold the line, please.": ["There's a long queue.", "I'm holding a bag."],
    "I'll put you through.": ["Put it on the table.", "Through the park."],
    "I'm afraid she's in a meeting.": ["Nice to meet you.", "Don't be afraid."],
    "Would you like to leave a message?": ["I'm leaving now.", "Yes, a massage would be lovely."],
    "What's the best number to reach you on?": ["Number twelve goes to the station.", "The best one is the red one."],
    "Please leave a message after the tone.": ["Yes, please.", "The stone is too heavy."],
    "You've got the wrong number.": ["No, I've got two.", "I was wrong about Emma."],
    "First or second class?": ["At the end of the class.", "Wait a second."],
    "How would you like it?": ["Yes, I liked it a lot.", "It's not like that."]
  };
  // Facile : question lue, entendue et traduite ; moyen : lue et entendue ; difficile : entendue seulement.
  function reply(p, lv) {
    return { type: 'repondre', ask: 'On te dit :', say: p.row.en, hidden: lv === 'difficile', hintFr: lv === 'facile' ? p.row.fr : '', said: p.row, row: p.answer, src: p, label: 'Question', ...choices(p.answer.en, HORS_SUJET[p.row.en], 3, 'en-GB'), done: false, ok: false };
  }
  // Jouer le dialogue : une étape par réplique « Toi ». `before` : ce qui a déjà été dit ; la dernière réplique de l'autre est lue.
  function talk(d, lv) {
    const mine = d.repliques.filter(r => r.qui === 'Toi');
    return mine.map(r => {
      const k = d.repliques.indexOf(r), before = d.repliques.slice(0, k), last = before.at(-1), src = { row: r, page: d.page, titre: d.titre };
      const base = { row: r, src, label: 'Réplique', before, say: last?.en, hidden: lv === 'difficile', hintFr: r.fr, done: false, ok: false };
      if (lv === 'difficile') return { ...base, type: 'dire', ask: last ? 'À toi de répondre.' : 'À toi de commencer.', typed: 'texte', free: true, solution: r.en, accept: t => plainText(t) === plainText(r.en) };
      // La phrase la plus longue est à reconstruire ; le reste de la réplique est donné. Trop courte : on choisit.
      const parts = r.en.match(/[^.?!]+[.?!]+/g).map(x => x.trim()), long = parts.reduce((a, b) => wordsOf(b).length > wordsOf(a).length ? b : a), at = r.en.indexOf(long);
      if (lv === 'moyen' && wordsOf(long).length > 2) return { ...puzzle({ ...src, row: { en: long, fr: r.fr } }, lv), ...base, src: { ...src, row: { ...r, en: long } }, ask: 'Reconstruis ta réplique.', lead: r.en.slice(0, at).trim(), tail: r.en.slice(at + long.length).trim() };
      return { ...base, type: 'choisir', ask: 'Quelle est ta réplique ?', ...choices(r.en, shuffle(mine.filter(x => x !== r).map(x => x.en)), 3, 'en-GB') };
    });
  }
  // La même question, remise à neuf et remélangée, pour « Reprendre mes erreurs ».
  function again(x) {
    const y = { ...x, done: false, ok: false, forced: false, answer: '', chosen: undefined };
    if (x.type === 'tri') { y.words = shuffle(x.words); y.chosen = new Set(); }
    if (x.order) { y.order = []; for (let i = 0; i < 9; i++) { y.tiles = shuffle(x.tiles); if (!orders(x.src).has(y.tiles.join(' ').toLowerCase())) break; } }
    if (x.choices) Object.assign(y, choices(x.choices[x.good], x.choices, x.choices.length, x.lang));
    return y;
  }

  // ——— Séance ———
  // Mémoire des exercices déjà affichés, gardée d'un jour à l'autre (27 décembre 2026, demande de CilMac) : par exercice, du plus ancien au plus récent.
  function seen(deck) {
    const all = settings.guideSeen && typeof settings.guideSeen === 'object' && !Array.isArray(settings.guideSeen) ? settings.guideSeen : (settings.guideSeen = {});
    return Array.isArray(all[deck]) ? all[deck] : (all[deck] = []);
  }
  const keyOf = x => typeof x === 'string' ? x : x.q || (x.repliques ? `${x.page}/${x.titre}` : x.row.id || x.row.en);
  // Au hasard parmi ce qui n'a jamais été vu ; quand le tour est fait, au hasard dans la moitié vue il y a le plus longtemps.
  // Une même question présente dans deux situations (« Have you booked? ») ne compte qu'une fois par séance.
  function draw(deck, all, n) {
    const list = [...new Map(shuffle(all).map(x => [keyOf(x), x])).values()];
    const old = new Map(seen(deck).map((k, i) => [k, i])), fresh = shuffle(list.filter(x => !old.has(keyOf(x)))).slice(0, n), rest = n - fresh.length;
    if (rest <= 0) return fresh;
    const again = list.filter(x => old.has(keyOf(x))).sort((a, b) => old.get(keyOf(a)) - old.get(keyOf(b)));
    return [...fresh, ...shuffle(again.slice(0, Math.max(rest, Math.ceil(list.length / 2)))).slice(0, rest)];
  }
  // Tableaux éclair : dans le tableau tiré, une ligne jamais vue si possible, sinon la plus ancienne.
  function drawRow(id, lv) {
    const old = seen('eclair-lignes'); let best = null, age = Infinity;
    for (let i = 0; i < 40 && age >= 0; i++) { const x = question(id, lv), a = old.indexOf(lineKey(x)); if (a < age) { best = x; age = a; } }
    return best;
  }
  const lineKey = x => `${x.table}/${x.row.en}`;
  // Une question compte comme vue quand elle s'affiche, pas quand la séance est tirée.
  function mark() {
    const x = current(); if (!x) return;
    const put = (deck, key) => { const l = seen(deck).filter(k => k !== key); l.push(key); settings.guideSeen[deck] = l.slice(-1000); };
    if (session.kind === 'dialogue') put('dialogue', keyOf(session.dialogue));
    else if (session.kind === 'eclair') { put('eclair', x.table); put('eclair-lignes', lineKey(x)); }
    else put(session.kind, x.key);
    save();
  }
  const here = list => list.filter(x => !place() || x.page === place());
  const build = (kind, lv) => { const list = draw(kind, here(kind === 'repondre' ? replies : dialogues), PAGES[kind].n); playing = kind === 'dialogue' ? list[0] : null; return playing ? talk(playing, lv) : list.map(p => ({ ...reply(p, lv), key: keyOf(p) })); };
  let playing = null;
  function start(kind) {
    const lv = level();
    session = { kind, level: lv, place: place(), index: 0, items: PAGES[kind].talk ? build(kind, lv) : PAGES[kind].phrases ? draw(kind, candidates(kind, lv, place()), PAGES[kind].n).map(p => ({ ...(kind === 'ordre' ? puzzle(p, lv) : hole(p, lv)), key: keyOf(p) })) : kind === 'tri' ? draw('tri', CONSIGNES, PAGES.tri.n).map(c => ({ ...grid(c, lv), key: keyOf(c) })) : draw('eclair', Object.keys(QUESTIONS), PAGES.eclair.n).map(id => drawRow(id, lv)) };
    if (kind === 'dialogue') session.dialogue = playing;
    mark();
  }
  const has = id => Object.hasOwn(PAGES, id ?? '') && themes.length > 0 && tables.length > 0 && (!PAGES[id].phrases || sentences.length > 0) && (!PAGES[id].talk || (replies.length > 0 && dialogues.length > 0));
  const levelName = lv => LEVELS.find(l => l[0] === lv)[1];
  const finished = () => session.index >= session.items.length;
  const listen = text => `<button type="button" class="speak gp-listen" data-gq="say">▶ ${text}</button>`;
  const known = r => `<li><span>${english(r.en)}</span>${r.fr ? `<span class="gp-fr" lang="fr">${esc(r.fr)}</span>` : ''}</li>`;
  const verdict = (ok, text) => `<p class="gq-verdict ${ok ? 'is-good' : 'is-bad'}" id="gq-verdict" tabindex="-1">${ok ? '✓' : '✗'} ${text}</p>`;
  const nextButton = () => `<div class="gq-foot"><button type="button" class="gq-main" data-gq="next">${session.index + 1 < session.items.length ? 'Suite →' : 'Voir le résultat →'}</button></div>`;

  function drawGrid(g) {
    if (!g.done) return `<div class="gq-words" role="group" aria-label="Mots à trier">${g.words.map((w, i) => `<button type="button" lang="en-GB" data-gq="word" data-n="${i}" aria-pressed="${g.chosen.has(i)}">${esc(w.row.en)}</button>`).join('')}</div>
      <div class="gq-foot"><button type="button" class="gq-main" data-gq="check"${g.chosen.size ? '' : ' disabled'}>Vérifier</button></div>`;
    const line = (w, i) => { const c = g.chosen.has(i), mark = w.good ? (c ? ['✓', 'trouvé', 'is-good'] : ['!', 'oublié', 'is-missed']) : c ? ['✗', 'en trop', 'is-bad'] : null; return `<li${mark ? ` class="${mark[2]}"` : ''}>${mark ? `<b class="gq-mark"><span aria-hidden="true">${mark[0]}</span> ${mark[1]}</b>` : ''}<span>${english(w.row.en)}</span><span class="gp-fr" lang="fr">${esc(w.row.fr)}</span></li>`; };
    const all = g.words.map((w, i) => ({ w, i })), html = list => list.map(x => line(x.w, x.i)).join(''), extra = all.filter(x => !x.w.good && g.chosen.has(x.i)), rest = all.filter(x => !x.w.good && !g.chosen.has(x.i)), found = all.filter(x => x.w.good && g.chosen.has(x.i)).length;
    return `${verdict(g.ok, g.ok ? `Sans faute : ${g.n} sur ${g.n}.` : `${found} sur ${g.n}${extra.length ? `, et ${extra.length} en trop` : ''}.`)}
      <ul class="gq-list">${html(all.filter(x => x.w.good))}${html(extra)}</ul>
      <details class="gq-rest"><summary>Les autres mots (${rest.length})</summary><ul class="gq-list">${html(rest)}</ul></details>${nextButton()}`;
  }
  const seeFr = x => x.hintFr ? `<p class="gq-fr" lang="fr">${esc(x.hintFr)}</p>` : '';
  const seePhrase = p => p.row.id ? `<a href="#guide/${p.page}/${p.row.id}">Voir la phrase dans le Guide →</a>` : '';
  const drawGap = q => { const en = q.row.en, g = q.gap, word = q.done ? `<b class="gq-gap">${esc(g.word)}</b>` : '<span class="gq-gap" aria-label="mot manquant">&nbsp;</span>'; return `<p class="gq-cue" lang="en-GB">${esc(en.slice(0, g.start))}${word}${esc(en.slice(g.start + g.word.length))}</p>`; };
  function drawOrder(x) {
    const left = x.tiles.map((w, i) => ({ w, i })).filter(t => !x.order.includes(t.i)), tile = (w, i, action) => `<button type="button" lang="en-GB" data-gq="${action}" data-n="${i}">${esc(w)}</button>`;
    const head = x.before ? scene(x) : (x.say ? listen('Écouter') : '') + seeFr(x), given = t => t ? `<p class="gq-given" lang="en-GB">${esc(t)}</p>` : '';
    if (!x.done) return `${head}${given(x.lead)}<div class="gq-tiles gq-built" role="group" aria-label="Ta phrase">${x.order.map(i => tile(x.tiles[i], i, 'untile')).join('') || '<span>Ta phrase apparaîtra ici.</span>'}</div>${given(x.tail)}
      <div class="gq-tiles" role="group" aria-label="Mots à placer">${left.map(t => tile(t.w, t.i, 'tile')).join('')}</div>${x.order.length ? '<p class="gq-help">Touche un mot de ta phrase pour le retirer.</p>' : ''}
      <div class="gq-foot"><button type="button" class="gq-main" data-gq="check"${x.order.length ? '' : ' disabled'}>Vérifier</button></div>`;
    const mine = built(x).join(' '), same = x.order.length === x.n && [...built(x)].sort().join(' ') === wordsOf(x.src.row.en).sort().join(' ');
    return `${head}<p class="gq-mine"><span>Ta phrase :</span> <span lang="en-GB">${esc(mine)}${x.end === '?' ? ' ' : ''}${esc(x.end)}</span></p>${verdict(x.ok, x.ok ? (x.forced ? 'Compté juste.' : 'Juste.') : 'Ce n’est pas l’ordre du Guide.')}<ul class="gq-list">${known(x.row)}</ul>
      <p class="gq-links">${!x.ok && same ? '<button type="button" data-gq="accept">Ma réponse est juste aussi</button>' : ''}${seePhrase(x.src)}</p>${nextButton()}`;
  }
  // Une réplique : qui parle, l'anglais à écouter, le français.
  const spoken = r => `<li><span class="gp-who${r.qui === 'Toi' ? ' gp-you' : ''}">${esc(r.qui)}</span><span>${english(r.en)}</span><span class="gp-fr" lang="fr">${esc(r.fr)}</span></li>`;
  // Ce que l'autre vient de dire, puis ce que tu veux dire. Au niveau difficile, le texte n'apparaît qu'après la réponse.
  function scene(x) {
    const last = x.before.at(-1), show = !x.hidden || x.done;
    return `${last ? `<div class="gq-other"><span class="gp-who">${esc(last.qui)}</span>${show ? `<p class="gq-cue">${english(last.en)}</p>${x.type === 'choisir' || x.done ? `<p class="gq-fr" lang="fr">${esc(last.fr)}</p>` : ''}` : listen('Réécouter')}</div>` : ''}<p class="gq-mean"><span>Tu veux dire :</span> <span lang="fr">${esc(x.hintFr)}</span></p>`;
  }
  const earlier = x => x.before?.length > 1 ? `<details class="gq-rest"><summary>Le début du dialogue</summary><ul class="gq-list gq-talk">${x.before.slice(0, -1).map(spoken).join('')}</ul></details>` : '';
  const pickers = x => `<div class="gq-choices">${x.choices.map((c, i) => `<button type="button" lang="en-GB" data-gq="choose" data-n="${i}"${x.done ? ` disabled${i === x.good ? ' class="is-good"' : i === x.chosen ? ' class="is-bad"' : ''}` : ''}>${esc(c)}</button>`).join('')}</div>`;
  function drawTalk(x) {
    const show = !x.hidden || x.done, head = x.before ? scene(x) : `${show ? `<p class="gq-cue">${english(x.said.en)}</p>${x.hintFr || x.done ? `<p class="gq-fr" lang="fr">${esc(x.said.fr)}</p>` : ''}` : listen('Réécouter')}`;
    if (x.type !== 'dire') return `${head}${pickers(x)}${x.done ? `${verdict(x.ok, x.ok ? 'Juste.' : 'La bonne réplique :')}<ul class="gq-list">${known(x.row)}</ul>${x.said?.note ? `<p class="gp-note">${GrammarView.inline(x.said.note)}</p>` : ''}<p class="gq-links">${x.said ? seePhrase(x.src) : ''}</p>${nextButton()}` : ''}`;
    const field = `<div class="atelier gq-field"><label for="gq-answer">Ta réplique <span class="muted">(dis-la, ou écris-la si tu veux)</span></label><textarea id="gq-answer" lang="en-GB" rows="2" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">${esc(x.answer || '')}</textarea></div>`;
    if (!x.done) return `${head}${field}<div class="gq-foot"><button type="button" class="gq-main" data-gq="check">Voir la réplique</button></div>`;
    return `${head}${x.answer?.trim() ? `<p class="gq-mine"><span>Ta réplique :</span> <span lang="en-GB">${esc(x.answer)}</span></p>` : ''}${x.ok ? verdict(true, 'Juste.') : '<p class="gq-verdict" id="gq-verdict" tabindex="-1">La réplique du Guide :</p>'}<ul class="gq-list">${known(x.row)}</ul>${x.ok ? nextButton() : '<div class="gq-foot"><button type="button" class="gq-main" data-gq="known">Je savais</button> <button type="button" class="gq-main" data-gq="missed">À revoir</button></div>'}`;
  }
  function drawQuestion(q) {
    const cue = q.gap ? (q.say ? listen('Écouter') : '') + drawGap(q) + seeFr(q) : q.show ? `<p class="gq-cue">${english(q.show)}</p>` : q.cue ? `<p class="gq-cue">${esc(q.cue)}</p>` : listen('Écouter');
    let body;
    if (q.choices) body = `<div class="gq-choices${q.gap ? ' court' : ''}">${q.choices.map((c, i) => `<button type="button"${q.lang ? ` lang="${q.lang}"` : ''} data-gq="choose" data-n="${i}"${q.done ? ` disabled${i === q.good ? ' class="is-good"' : i === q.chosen ? ' class="is-bad"' : ''}` : ''}>${esc(c)}</button>`).join('')}</div>`;
    // La classe atelier donne au champ la même dictée que dans l'Atelier (voix-en.js), sans rien y changer.
    else if (q.typed === 'texte' && !q.spell) body = `<div class="atelier gq-field"><label for="gq-answer">Ta réponse</label><textarea id="gq-answer" lang="en-GB" rows="1" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"${q.done ? ' readonly' : ''}>${esc(q.answer || '')}</textarea></div>`;
    else body = `<div class="gq-field"><label for="gq-answer">Ta réponse</label><input id="gq-answer" type="text"${q.typed === 'nombre' && q.table !== 'temperatures' ? ' inputmode="decimal"' : ''} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${esc(q.hint || '')}" value="${esc(q.answer || '')}"${q.done ? ' readonly' : ''}></div>`;
    if (!q.done) return cue + body + (q.typed ? '<div class="gq-foot"><button type="button" class="gq-main" data-gq="check">Vérifier</button></div>' : '');
    const r = q.row;
    return `${cue}${body}${verdict(q.ok, q.ok ? (q.forced ? 'Compté juste.' : 'Juste.') : `Réponse : ${esc(q.choices ? q.choices[q.good] : q.solution)}`)}
      <ul class="gq-list"><li>${q.about || q.gap ? '' : `<b>${esc(r.signe)}</b>`}<span>${english(r.en)}</span>${r.fr ? `<span class="gp-fr" lang="fr">${esc((q.about || '') + r.fr)}</span>` : ''}</li></ul>
      <p class="gq-links">${q.typed === 'texte' && !q.ok && q.answer?.trim() ? '<button type="button" data-gq="accept">Ma réponse est juste aussi</button>' : ''}${q.gap ? seePhrase(q.src) : `<a href="#guide/tableaux/gp-tableaux-${q.table}">Voir le tableau « ${esc(table(q.table).titre)} » →</a>`}</p>${nextButton()}`;
  }
  function body() {
    const s = session, n = s.items.length;
    if (finished()) {
      const good = s.items.filter(x => x.ok).length, bad = s.items.filter(x => !x.ok);
      const review = s.kind === 'tri' ? bad.map(g => `<h3>${esc(g.q)}</h3><ul class="gq-list">${g.words.filter(w => w.good).map(w => known(w.row)).join('')}</ul>`).join('') : bad.length ? `<ul class="gq-list">${bad.map(q => `<li>${q.row.signe ? `<b>${esc(q.row.signe)}</b>` : ''}<span>${english(q.row.en)}</span>${q.row.fr ? `<span class="gp-fr" lang="fr">${esc(q.row.fr)}</span>` : ''}</li>`).join('')}</ul>` : '';
      return `<h2 id="gq-title" tabindex="-1">${good === n ? 'Sans faute !' : 'Terminé'}</h2><p class="gq-score">${s.kind === 'tri' ? `${good} ${good > 1 ? 'grilles' : 'grille'} sans faute sur ${n}` : `${good} ${good > 1 ? 'bonnes réponses' : 'bonne réponse'} sur ${n}`}</p>${review ? `<h2>À revoir</h2>${review}` : ''}${s.kind === 'dialogue' ? `<h2>Le dialogue</h2><p><button type="button" class="speak gp-listen" data-gq="all">▶ Écouter le dialogue</button></p><ul class="gq-list gq-talk">${s.dialogue.repliques.map(spoken).join('')}</ul>` : ''}
        <div class="gq-foot">${bad.length ? `<button type="button" class="gq-main" data-gq="redo">Reprendre mes erreurs (${bad.length})</button> ` : ''}<button type="button" class="${bad.length ? 'gq-second' : 'gq-main'}" data-gq="again">${s.kind === 'dialogue' ? 'Un autre dialogue' : bad.length || s.redo ? 'Nouvelle séance' : 'Recommencer'}</button></div>`;
    }
    const x = s.items[s.index], tri = x.type === 'tri';
    return `<p class="gq-progress">${s.redo ? 'Mes erreurs · ' : ''}${tri ? 'Grille' : x.label || (x.src ? 'Phrase' : 'Question')} ${s.index + 1} sur ${n}${tri ? '' : ` · ${esc(x.src ? x.src.titre : table(x.table).titre)}`}<span class="gq-bar" aria-hidden="true"><span style="width:${Math.round(100 * s.index / n)}%"></span></span></p>
      <h2 id="gq-title" tabindex="-1">${esc(tri ? x.q : x.ask)}</h2>${tri && !x.done ? `<p class="gq-help">${s.level === 'difficile' ? 'À toi de trouver combien il y en a.' : `Il y en a ${x.n}.`}</p>` : ''}${tri ? drawGrid(x) : x.type === 'ordre' ? drawOrder(x) : x.label ? drawTalk(x) : drawQuestion(x)}${earlier(x)}`;
  }
  // La page : render() continue la séance en cours, sauf si le niveau a changé ou si elle est finie.
  function render(id) {
    if (!session || session.kind !== id || session.level !== level() || (PAGES[id].phrases && session.place !== place()) || finished()) start(id);
    return { titre: PAGES[id].titre, pill: levelName(session.level) + (PAGES[id].phrases && session.place ? ` · ${esc(situations.find(s => s.id === session.place).titre)}` : ''), lead: PAGES[id].lead, body: `<section class="gp-section gq" id="gq-root">${body()}</section>`,
      about: `<p>${PAGES[id].talk ? 'Les questions, les réponses et les dialogues viennent des situations du Guide. Dans « Que réponds-tu ? », les répliques hors sujet ont été écrites pour l’exercice. Quand tu dis une réplique de tête, c’est toi qui juges : plusieurs formulations sont possibles.' : PAGES[id].phrases ? 'Les phrases viennent des situations et de la grammaire du Guide. Pour l’ordre, « please », « sorry » ou « excuse me » peuvent changer de place ; si un autre ordre te paraît juste, tu peux le compter bon.' : id === 'tri' ? 'Les mots viennent du vocabulaire du Guide. Ceux qui prêtent à discussion ont été écartés : la tomate, par exemple, n’est ni dans les fruits ni dans les légumes.' : 'Les questions viennent des tableaux du Guide. Aux niveaux Moyen et Difficile, des heures, des nombres, des prix et des dates sont aussi fabriqués selon les mêmes règles.'}</p>` };
  }
  const levels = () => `<fieldset class="gq-levels"><legend>Niveau</legend><div role="group">${LEVELS.map(([k, name]) => `<button type="button" data-gq-level="${k}" aria-pressed="${level() === k}">${name}</button>`).join('')}</div><p role="status">${LEVELS.find(l => l[0] === level())[2]}</p></fieldset>`;
  const picker = () => `<div class="gq-place"><label for="gq-situation">Phrases de</label><select id="gq-situation"><option value="">Tout le Guide</option>${situations.map(s => `<option value="${esc(s.id)}"${place() === s.id ? ' selected' : ''}>${esc(s.titre)}</option>`).join('')}</select></div>`;
  const home = card => { const show = (test, tints) => `<div class="gp-cards gp-tools">${Object.entries(PAGES).filter(([, p]) => test(p)).map(([id, p], i) => card(id, p.titre, p.card, tints[i])).join('')}</div>`;
    return `${levels()}${picker()}<h2 class="gq-group">La conversation</h2>${show(p => p.talk, ['sable', 'lavande'])}<h2 class="gq-group">Les phrases</h2>${show(p => p.phrases && !p.talk, ['bleu', 'rose'])}<h2 class="gq-group">Les mots et les tableaux</h2>${show(p => !p.phrases, ['peche', 'lavande'])}`; };

  const current = () => session && !finished() ? session.items[session.index] : null;
  // Une nouvelle question se place en haut si ses mots passeraient sous la barre du bouton ; toucher un mot ne fait jamais défiler.
  function fit() {
    const root = document.querySelector('#gq-root'), all = root?.querySelectorAll('[data-gq="tile"],[data-gq="word"],[data-gq="choose"],#gq-answer'); if (!root) return;
    const floor = root.querySelector('.gq-foot')?.getBoundingClientRect().top ?? innerHeight;
    if (root.getBoundingClientRect().top < 120 || (all.length && all[all.length - 1].getBoundingClientRect().bottom > floor)) root.scrollIntoView({ block: 'start' });
  }
  const play = () => { const q = current(); if (q?.say) LessonAudio.play([{ text: q.say }]); };
  function update(focus) {
    const root = document.querySelector('#gq-root'); if (!root) return;
    root.innerHTML = body();
    const el = focus && root.querySelector(focus); if (el) { el.focus({ preventScroll: true }); if (focus === '#gq-verdict') el.scrollIntoView({ block: 'nearest' }); else if (!/tile|word|check/.test(focus)) fit(); }
  }
  // Réponse juste : l'anglais est lu aussitôt ; réponse fausse : le petit son (27 décembre 2026, demande de CilMac). Dans « Le tri », rien n'est lu : toute une liste.
  function act(action, n, value) {
    const x = current(), before = x?.done, good = x?.ok;
    step(action, n, value, x);
    if (!x || x.free && (!x.done || !x.ok) || action === 'known') return;   // réplique dite de tête : c'est lui qui juge, sans petit son
    if (!good && x.ok) { if (x.row) LessonAudio.play([{ text: x.row.en }]); } else if (!before && x.done) LessonAudio.wrong();
  }
  function step(action, n, value, x) {
    if (action === 'all' && session?.dialogue) { LessonAudio.play(session.dialogue.repliques.map(r => ({ text: r.en }))); return; }
    if (action === 'redo' && finished()) { LessonAudio.stop(); session = { ...session, redo: true, index: 0, items: session.items.filter(i => !i.ok).map(again) }; mark(); update('#gq-title'); play(); return; }
    if (action === 'known' && x?.free && x.done) { x.ok = x.forced = true; action = 'next'; }
    if (action === 'missed' && x?.free && x.done) action = 'next';
    if (action === 'again') { LessonAudio.stop(); start(session.kind); update('#gq-title'); play(); return; }
    if (!x) return;
    if (action === 'say') play();
    if (action === 'next' && x.done) { LessonAudio.stop(); session.index++; mark(); update('#gq-title'); play(); return; }
    if (action === 'accept' && x.done) { x.ok = x.forced = true; update('#gq-verdict'); return; }
    if (x.done) return;
    if (action === 'word') { x.chosen.has(n) ? x.chosen.delete(n) : x.chosen.add(n); update(`[data-gq="word"][data-n="${n}"]`); }
    if (action === 'tile' && !x.order.includes(n)) { x.order.push(n); update(x.order.length < x.tiles.length ? '[data-gq="tile"]' : '[data-gq="check"]'); }
    if (action === 'untile') { x.order = x.order.filter(k => k !== n); update(`[data-gq="tile"][data-n="${n}"]`); }
    if (action === 'check' && x.type === 'ordre' && x.order.length) { x.ok = orders(x.src).has(built(x).join(' ').toLowerCase()); x.done = true; update('#gq-verdict'); }
    if (action === 'choose') { x.chosen = n; x.ok = n === x.good; x.done = true; update('#gq-verdict'); }
    if (action === 'check' && x.type === 'tri' && x.chosen.size) { x.ok = x.words.every((w, i) => w.good === x.chosen.has(i)); x.done = true; update('#gq-verdict'); }
    if (action === 'check' && x.typed) { x.answer = value || ''; x.ok = x.accept(x.answer); x.done = true; update('#gq-verdict'); }
  }
  const answer = () => document.querySelector('#gq-answer')?.value;
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-gq]'); if (b) act(b.dataset.gq, Number(b.dataset.n), answer()); });
  document.addEventListener('change', e => { if (e.target.id === 'gq-situation') { settings.guideSituation = e.target.value; save(); } });
  document.addEventListener('input', e => { if (e.target.id === 'gq-answer' && current()) current().answer = e.target.value; });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'gq-answer' && !e.isComposing) { e.preventDefault(); act('check', NaN, e.target.value); } });

  function load(json) {
    themes = json?.themes || []; tables = json?.tableaux || []; situations = json?.situations || []; session = null; groups.clear(); words.clear();
    for (const t of themes) t.groupes.forEach((g, i) => { groups.set(`${t.id}-${i + 1}`, g.lignes); g.lignes.forEach(r => { if (!words.has(r.en)) words.set(r.en, r); }); });
    replies = situations.flatMap(s => s.reponses.filter(r => HORS_SUJET[r.en]).map(r => ({ row: r, answer: r.reponses[0], page: s.id, titre: s.titre })));
    dialogues = situations.flatMap(s => s.dialogues.map(d => ({ ...d, page: s.id })));
    sentences = collect(json); lower = new Set(sentences.flatMap(p => p.row.en.split(/\s+/).slice(1).map(bareWord)).filter(w => w && w === w.toLowerCase()).concat("ah excuse here hi yeah how's oh actually maybe nothing perfect something's which when whereabouts great where's cheers leek they're unexpected entry you'll stalls someone's here's nothing's who's hold why those they've it'll".split(' ')));
    nouns = [...themes.flatMap(t => t.groupes.map(g => [t.id, g])), ...situations.flatMap(s => s.mots.map((g, i) => [`${s.id}-${i}`, g]))].flatMap(([group, g]) => g.lignes.map(r => ({ word: core(r.en), fr: r.fr, group, shape: shape(r) }))).filter(x => /^[a-z]{3,}$/.test(x.word) && !['please', 'and', 'but', 'there'].includes(x.word));
  }
  return { load, has, render, home, arrive: () => { play(); requestAnimationFrame(() => requestAnimationFrame(fit)); }, setLevel: v => { settings.guideLevel = v; save(); }, _test: { reply, talk, again, HORS_SUJET, get replies() { return replies; }, get dialogues() { return dialogues; }, gaps, hole, puzzle, orders, candidates, built, HESITE, CONSIGNES, QUESTIONS, LEVELS, pool, grid, question, act, start, say, sayRank, sayYear, sayTime, get session() { return session; }, body } };
})();
globalThis.GuideExercices = GuideExercices;
