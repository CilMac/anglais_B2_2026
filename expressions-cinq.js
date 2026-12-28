/* Cinq à la fois (28 décembre 2026, demande de CilMac) : apprendre les expressions cinq par cinq :
   celles du quotidien (#expressions/quotidien/cinq) et celles de la méthode (#expressions/methode/cinq, expressions-cinq-methode.js),
   ainsi que les mots d'Écosse (#ecosse/cinq, ecosse_en.json) : un mot « à dire » se retrouve d'après le français, un mot « à comprendre »
   se reconnaît (on choisit son sens). Leur suivi est dans settings.cinqEcosse.
   Une séance : revoir les ratées, découvrir cinq expressions, les retrouver d'après une situation, compléter le mot manquant.
   On n'interroge jamais sur une expression qui n'a pas encore été montrée. Suivi gardé dans settings.cinq et settings.cinqMethode.
   Quotidien : on retrouve l'expression d'après une situation. Méthode : d'après le français, puis dans la phrase de la leçon ;
   dans l'ordre des leçons, jusqu'à celle qu'on choisit. */
const CinqView = (() => {
  // Mot à retrouver, puis situation : écrits et relus un par un ; la situation ne donne ni l'anglais ni la traduction.
  const FICHES = {
    Q001: ["kettle", "Des amis arrivent chez toi. Tu demandes à quelqu’un de lancer le thé."],
    Q002: ["fancy", "Tu proposes une boisson chaude à une amie."],
    Q003: ["tea", "Il est 18 heures et tu as faim. Tu veux connaître le menu."],
    Q004: ["ready", "Le repas est sur la table. Tu appelles tout le monde."],
    Q005: ["bins", "Les éboueurs passent demain matin. Tu demandes à quelqu’un de s’en occuper."],
    Q006: ["popping", "Tu t’absentes un tout petit moment et tu préviens les autres."],
    Q007: ["run", "Tu veux du lait dans ton thé, mais la bouteille est vide."],
    Q008: ["late", "On t’attend, et tu ne seras pas à l’heure. Tu préviens en chemin."],
    Q009: ["bucketing", "Tu regardes dehors : c’est le déluge."],
    Q010: ["Mind", "Ton ami est très grand, et la porte du pub est très basse."],
    Q011: ["ring", "On t’appelle alors que tu es occupé. Tu proposes de parler plus tard."],
    Q012: ["Text", "Une amie repart seule, tard le soir. Tu veux être rassuré."],
    Q013: ["wakey", "Il est 10 heures et ton ami dort encore. Tu le secoues gentiment."],
    Q014: ["overslept", "Ton réveil n’a pas sonné. Tu expliques pourquoi tu arrives si tard."],
    Q015: ["morning", "On te parle beaucoup avant ton premier café. Tu te justifies."],
    Q016: ["sleep", "Ton invité te rejoint au petit déjeuner."],
    Q017: ["hand", "La table est trop lourde pour toi tout seul."],
    Q018: ["packed", "Les assiettes sont restées sales : la machine ne marche plus."],
    Q019: ["lock", "Tu pars avant ton collègue, qui sera le dernier à quitter le bureau."],
    Q020: ["hoovering", "Vous vous partagez le ménage, et tu te charges de la moquette."],
    Q021: ["washing", "La lessive est finie et il fait beau. Tu demandes à quelqu’un de s’en charger."],
    Q022: ["light", "La cuisine est vide, mais la lampe brûle depuis des heures."],
    Q023: ["Tuck", "Tes invités sont servis, mais personne n’ose commencer."],
    Q024: ["seconds", "L’assiette de ton invitée est vide, et il y a encore du gratin."],
    Q025: ["full", "On veut te resservir, mais tu as bien assez mangé."],
    Q026: ["takeaway", "Personne n’a envie de cuisiner ce soir. Tu as une idée."],
    Q027: ["nipping", "Il manque du pain. Tu préviens que tu y vas vite fait."],
    Q028: ["offer", "Un pull te plaît. Tu demandes si son prix est réduit."],
    Q029: ["need", "Tu pars faire les courses et tu penses à ta voisine."],
    Q030: ["pick", "Tu iras chercher un ami en voiture ce soir. Tu lui donnes l’heure."],
    Q031: ["drop", "Une amie part en voiture, et toi, tu as un train à prendre."],
    Q032: ["come", "Tu dois annuler un rendez-vous, sans dire pourquoi."],
    Q033: ["rush", "Ton ami s’excuse d’être lent. Tu le mets à l’aise."],
    Q034: ["meet", "Vous sortez demain, mais rien n’est fixé. Tu demandes l’heure."],
    Q035: ["keys", "Ton fils va claquer la porte. Tu vérifies qu’il pourra rentrer."],
    Q036: ["home", "Tu pousses la porte de chez toi après le travail."],
    Q037: ["freezing", "Le chauffage est en panne, et tu gardes ton manteau dans le salon."],
    Q038: ["brightening", "La pluie s’arrête et un coin de ciel bleu apparaît."],
    Q039: ["telly", "Soirée canapé. Tu veux connaître le programme."],
    Q040: ["early", "Il est 21 heures et tu es fatigué. Tu annonces que tu montes déjà."],
    Q041: ["lie-in", "Demain, c’est dimanche : pas de réveil !"],
    Q042: ["feet", "Ta mère a jardiné toute la journée. Tu lui avances un fauteuil."],
    Q043: ["when", "Tu sers du vin à un ami, et tu ne sais pas où t’arrêter."],
    Q044: ["boiled", "Une amie arrive juste au bon moment : tout est prêt pour le thé."],
    Q045: ["again", "Au pub, ton verre est vide. Tu recommandes."],
    Q046: ["change", "Tu paies le taxi en billets et tu laisses un pourboire."],
    Q047: ["card", "À la caisse, tu n’as pas d’espèces."],
    Q048: ["queue", "Une personne se tient près de la caisse. Tu ne veux surtout pas lui passer devant."],
    Q049: ["bother", "Tu abordes un inconnu plongé dans son journal."],
    Q050: ["loo", "Chez des amis, tu as un besoin pressant."],
    Q051: ["Budge", "Le canapé est plein, et tu aimerais bien t’asseoir."],
    Q052: ["turn", "La musique est si forte que tu ne t’entends plus."],
    Q053: ["glasses", "Tu veux lire le menu, mais tout est flou."],
    Q054: ["shoes", "Ton invité entre avec les pieds pleins de boue."],
    Q055: ["flat", "Ton téléphone vient de s’éteindre."],
    Q056: ["breaking", "Au téléphone, tu n’entends qu’un mot sur deux."],
    Q057: ["puncture", "Ton vélo n’avance plus : une roue est à plat."],
    Q058: ["nearly", "Dans la voiture, les enfants s’impatientent. Plus que deux kilomètres !"],
    Q059: ["cancelled", "À la gare, tu lis le tableau et tu appelles l’ami qui t’attend à l’arrivée."],
    Q060: ["warm", "Il neige, et ta fille s’apprête à sortir."],
    Q061: ["nippy", "Le matin, l’air pique un peu. Rien de terrible."],
    Q062: ["boiling", "Les radiateurs sont à fond et tu es en nage."],
    Q063: ["day", "Vous avez peint les murs toute la journée. Tu proposes d’arrêter."],
    Q064: ["night", "Tu éteins la lumière dans la chambre d’un petit enfant."],
    Q065: ["dreams", "Ton ami va se coucher. Tu lui souhaites un sommeil agréable."],
    Q066: ["take", "Tu sers un invité. Avec du lait ? Du sucre ?"],
    Q067: ["cuppa", "Après trois heures de marche, tu ne penses plus qu’à une boisson chaude."],
    Q068: ["left", "Le gâteau était délicieux. Tu aimerais savoir si tout est parti."],
    Q069: ["smells", "Tu entres dans la cuisine : un poulet rôtit au four."],
    Q070: ["draught", "De l’air froid te passe dans le cou : quelqu’un a laissé ouvert."],
    Q071: ["dripping", "Ploc, ploc, ploc… Le bruit vient de l’évier."],
    Q072: ["ironing", "Une pile de chemises froissées t’attend."],
    Q073: ["remote", "Tu veux changer de chaîne et tu fouilles le canapé."],
    Q074: ["Speak", "L’appel se termine, et vous vous rappellerez bientôt."],
    Q075: ["back", "Tu quittes le bureau un instant. Tu dis quand on te reverra."],
    Q076: ["free", "Tu voudrais inviter une amie ce week-end. Tu te renseignes d’abord."],
    Q077: ["dash", "Tu bavardes, et soudain tu vois l’heure : tu dois partir tout de suite."],
    Q078: ["journey", "Tes amis prennent la route ce matin. Tu leur fais signe."],
    Q079: ["sitting", "Dans le train, tu vois un siège vide à côté d’une dame."],
    Q080: ["After", "Vous arrivez à deux devant la porte. Tu laisses passer l’autre."],
    Q081: ["drizzling", "Dehors, il tombe une pluie si fine qu’on la voit à peine."],
    Q082: ["umbrella", "Le ciel est gris, et ton ami sort sans rien. Tu lui donnes un conseil."],
    Q083: ["well", "Ta collègue est malade. Tu lui écris une carte."],
    Q084: ["cold", "Tu éternues sans arrêt, et on te demande ce que tu as."],
    Q085: ["nap", "Après un bon déjeuner, tes yeux se ferment."],
    Q086: ["day", "Le soir, quelqu’un rentre à la maison après le travail."],
    Q087: ["weekend", "Lundi matin, tu retrouves tes collègues."],
    Q088: ["looking", "Dans un magasin, un vendeur vient t’aider. Tu n’as besoin de rien."],
    Q089: ["missed", "Vous courez jusqu’à l’arrêt : trop tard, il s’en va."],
    Q090: ["traffic", "Sur l’autoroute, plus rien n’avance. Tu préviens ton ami."],
  };
  // Expressions voisines : jamais proposées ensemble, deux réponses pourraient convenir.
  const VOISINES = `Q006 Q027 Q075 Q077|Q040 Q064 Q065|Q037 Q061 Q070|Q009 Q081 Q082 Q038|Q060 Q061 Q082|Q001 Q002 Q044 Q066 Q067|Q016 Q086 Q087|Q003 Q004 Q023 Q024 Q025 Q068 Q069|Q003 Q026|Q008 Q014 Q032 Q059 Q089 Q090|Q007 Q029 Q027|Q034 Q076 Q030|Q048 Q049 Q079 Q051|Q040 Q041 Q042 Q085 Q015|Q011 Q012 Q074 Q056 Q055|Q030 Q031|Q012 Q078|Q019 Q035|Q005 Q017 Q020 Q021 Q072|Q018 Q071|Q046 Q047|Q039 Q073|Q010 Q080|Q013 Q014 Q041|Q042 Q063|Q036 Q086|Q022 Q070|Q024 Q043 Q045|Q033 Q063|Q028 Q088|Q077 Q078|Q058 Q089|Q083 Q084|Q002 Q023`.split('|').map(g => g.split(' '));
  const VOISINS_ECOSSE = 'E21 E22|E24 E25|E29 E30|E33 E34|E36 E40|E41 E42|E44 E48 E49|E45 E46|E47 E52 E56|E54 E55'.split('|').map(g => g.split(' '));
  // Le mot caché dans la phrase d'exemple, tel qu'il y est écrit (bairn → bairns) ; deux cas à part.
  const ECOSSE = { E07: { line: 'Where do you stay?', lineFr: 'Tu habites où ?' }, E09: { word: 'morn' } };
  function scottish(w) {
    const x = ECOSSE[w.id] || {}, line = x.line || w.example.en, low = line.toLowerCase(), forms = w.en.split(', ').map(f => f.replace(/^(to|the) /, '').replace(/[!-]$/, '').toLowerCase());
    const whole = f => place(low, f) >= 0 && !/\p{L}/u.test(low[place(low, f) + f.length] || ' '), form = forms.find(whole) || forms.find(f => low.includes(f)), at = low.lastIndexOf(form);
    const surface = x.word || line.slice(at, at + form.length) + (w.en.endsWith('-') ? '' : line.slice(at + form.length).match(/^\p{L}*/u)[0]), lineFr = x.lineFr || w.example.fr;
    return { id: w.id, en: w.en, fr: w.fr, note: w.note || '', say: w.en.replace(/-$/, ''), cue: w.fr, line, word: surface, label: /[A-Z]/.test(w.en) ? surface : '', listen: w.usage === 'comprendre',
      // Quand la traduction de la phrase contient le mot (haggis, ceilidh…), on donne son sens à la place.
      lineFr, hint: lineFr.toLowerCase().includes(surface.toLowerCase()) ? w.fr : lineFr };
  }
  const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  // Chaque collection : ses fiches { id, en, fr, say, cue, word, line, lineFr, … }, ses voisines, sa place dans les réglages.
  const pack = (() => { let source = null, made = null; return (from, make) => (from !== source && (source = from, made = make(from)), made); });
  const cacheQ = pack(), cacheM = pack(), cacheE = pack();
  const wordsOf = fr => fr.toLowerCase().split(/\s*[\/,;]\s*/).map(x => x.replace(/\([^)]*\)|[.!?…]/g, '').trim()).filter(Boolean);
  const DECKS = {
    quotidien: { home: '#expressions/quotidien', back: 'Expressions du quotidien', store: 'cinq', ask: 'Que dis-tu ?', groups: () => VOISINES,
      all: () => cacheQ(typeof data === 'object' ? data.quotidien?.entries : null, list => (list || []).filter(e => FICHES[e.id]).map(e => ({ ...e, say: e.en, word: FICHES[e.id][0], cue: FICHES[e.id][1], line: e.en, lineFr: e.fr }))) },
    methode: { home: '#expressions', back: 'Expressions de la méthode', store: 'cinqMethode', ask: 'Comment dit-on ?', lessons: true, groups: () => typeof CinqMethode === 'object' ? CinqMethode.voisines : [],
      all: () => cacheM(typeof data === 'object' && typeof CinqMethode === 'object' ? data.expressions : null, list => (list || []).map((x, i) => ({ id: x.id, en: x.expression, fr: x.fr, note: x.note || '', lesson: Number(x.source.match(/N(\d+)/)[1]), order: Number(x.source.match(/S(\d+)/)?.[1] || 0),
        say: x.expression.replace(/\s*\([^)]*\)/g, '').replace(/\s*\+.*$/, '').replace(/\s*\.\.\.\s*(?=[?!\/]|$)/g, '').replace(/\s*\/\s*/g, ', ').replace(/\s*\.\.\.\s*/g, ', ').trim(), word: CinqMethode.mots[i], cue: x.fr, line: x.exemple.en, lineFr: x.exemple.fr })).filter(e => e.word).sort((a, b) => a.lesson - b.lesson || a.order - b.order)) },
    ecosse: { home: '#ecosse', back: 'Retour à l’Écosse', store: 'cinqEcosse', ask: 'Comment dit-on là-bas ?', words: true, groups: () => VOISINS_ECOSSE,
      all: () => cacheE(typeof EcosseView === 'object' ? EcosseView.words : null, list => (list || []).map(scottish)) }
  };
  let deck = DECKS.quotidien;
  const sessions = {};
  Object.defineProperty(sessions, 'now', { get: () => sessions[deck.store], set: v => { sessions[deck.store] = v; } });
  const all = () => deck.all(), entry = id => all().find(e => e.id === id);
  const ready = (key = 'quotidien') => !!DECKS[key] && DECKS[key].all().length >= 5;
  // Voisines, ou une traduction en commun : deux réponses pourraient convenir.
  function close(a, b) {
    if (deck.groups().some(g => g.includes(a) && g.includes(b))) return true;
    const x = wordsOf(entry(a)?.fr || ''), y = wordsOf(entry(b)?.fr || '');
    return x.some(w => y.includes(w));
  }
  // Jusqu'à quelle leçon (méthode) : le choix gardé, sinon celui de l'Atelier.
  const lessons = () => Array.from({ length: all().at(-1).lesson }, (_, i) => i + 1);
  function limit() {
    if (!deck.lessons) return Infinity;
    const wish = Number(settings[deck.store]?.jusqua) || Number(settings.atelier?.to) || 10;
    return Math.min(Math.max(Math.round(wish), all()[0].lesson), all().at(-1).lesson);
  }
  const within = () => { const max = limit(); return deck.lessons ? all().filter(e => e.lesson <= max) : all(); };
  // appris : vues jusqu'au bout, de la plus ancienne à la plus récente ; ratees : à revoir au début de la prochaine séance.
  function progress() {
    const known = new Set(all().map(e => e.id)), list = v => Array.isArray(v) ? [...new Set(v)].filter(id => known.has(id)) : [], kept = settings[deck.store];
    return { appris: list(kept?.appris), ratees: list(kept?.ratees), ...(Number(kept?.jusqua) ? { jusqua: Number(kept.jusqua) } : {}) };
  }
  const keep = p => { settings[deck.store] = p; save(); };

  function pickFive(p) {
    const left = within().map(e => e.id).filter(id => !p.appris.includes(id) && !p.ratees.includes(id)), fresh = deck.lessons ? left : shuffle(left), out = [];
    for (const id of fresh) if (out.length < 5 && !out.some(x => close(x, id))) out.push(id);
    for (const id of fresh) if (out.length < 5 && !out.includes(id)) out.push(id);
    return out;
  }
  // Deux autres réponses, prises d'abord dans la séance, puis parmi les expressions déjà apprises, sinon ailleurs ; jamais de voisines.
  function others(id, near, value) {
    const pool = [...shuffle(near), ...shuffle(progress().appris), ...shuffle(within().map(e => e.id)), ...shuffle(all().map(e => e.id))], out = [];
    for (const x of pool) if (out.length < 2 && x !== id && !close(x, id) && !out.some(y => value(y) === value(x)) && value(x).toLowerCase() !== value(id).toLowerCase()) out.push(x);
    return out;
  }
  const word = id => entry(id).word, text = id => entry(id).en;
  // Majuscule du premier mot retirée partout : elle trahirait la réponse.
  const small = id => entry(id).label || word(id).toLowerCase(), sense = id => entry(id).fr;
  function ask(type, id, near) {
    const listen = type !== 'complete' && !!entry(id).listen, value = type === 'complete' ? small : listen ? sense : text;
    return { type, id, listen, choices: shuffle([id, ...others(id, near, value)]).map(x => ({ id: x, label: value(x) })), done: false, ok: false };
  }
  function start() {
    const p = progress(), here = new Set(within().map(e => e.id)), review = shuffle(p.ratees.filter(id => here.has(id))).slice(0, 5); let five = pickFive(p), again = false;
    if (!five.length) { again = true; five = p.appris.filter(id => here.has(id) && !review.includes(id)).slice(0, 5); }
    const steps = [...review.map(id => ask('revoir', id, review)), ...(again ? [] : five.map(id => ({ type: 'voir', id, done: true }))), ...shuffle(five).map(id => ask('retrouve', id, five)), ...shuffle(five).map(id => ask('complete', id, five))];
    sessions.now = { steps, index: 0, five, again, review, missed: new Set() };
  }
  const finished = () => sessions.now.index >= sessions.now.steps.length;
  const current = () => sessions.now && !finished() ? sessions.now.steps[sessions.now.index] : null;

  const NAMES = { revoir: 'À revoir', voir: 'Découvre', retrouve: 'Retrouve', complete: 'Complète' };
  const foot = label => `<div class="gq-foot"><button type="button" class="gq-main" data-cinq="next">${label}</button></div>`;
  const line = e => `<li><span>${english(e.en, e.say)}</span><span class="gp-fr" lang="fr">${esc(e.fr)}</span></li>`;
  // Dernière apparition du mot entier ; sinon (wakey-wakey) la dernière tout court.
  function place(line, w) {
    for (let at = line.lastIndexOf(w); at >= 0; at = at ? line.lastIndexOf(w, at - 1) : -1) if (!/[\w'’-]/.test(line[at - 1] || ' ') && !/[\w'’-]/.test(line[at + w.length] || ' ')) return at;
    return line.lastIndexOf(w);
  }
  function gap(x) {
    const en = entry(x.id).line, n = word(x.id).length, at = place(en, word(x.id));
    return `<p class="gq-cue" lang="en-GB">${esc(en.slice(0, at))}${x.done ? `<b class="gq-gap">${esc(en.slice(at, at + n))}</b>` : '<span class="gq-gap" aria-label="mot manquant">&nbsp;</span>'}${esc(en.slice(at + n))}</p>`;
  }
  // Méthode : le choix de la leçon, seulement en début et en fin de séance.
  function picker() {
    if (!deck.lessons) return '';
    const max = limit();
    return `<p class="cinq-lesson"><label for="cinq-lesson">Jusqu’à la leçon</label> <select id="cinq-lesson">${lessons().map(n => `<option value="${n}"${n === max ? ' selected' : ''}>${n}</option>`).join('')}</select></p>`;
  }
  function body() {
    const s = sessions.now, x = current();
    if (!x) return end();
    const same = s.steps.filter(y => y.type === x.type), e = entry(x.id), last = s.index + 1 === s.steps.length;
    const head = `<p class="gq-progress">${NAMES[x.type]} · ${same.indexOf(x) + 1} sur ${same.length}<span class="gq-bar" aria-hidden="true"><span style="width:${Math.round(100 * s.index / s.steps.length)}%"></span></span></p>`;
    if (x.type === 'voir') return `${s.index ? '' : picker()}${head}<h2 id="cinq-title" class="cinq-new" tabindex="-1">${english(e.en, e.say)}</h2><p class="cinq-fr" lang="fr">${esc(e.fr)}</p>${deck.words ? `<p class="cinq-lesson-line"><span class="muted">${e.listen ? 'À comprendre' : 'À dire'}</span><span>${english(e.line)}</span><span lang="fr">${esc(e.lineFr)}</span></p>` : deck.lessons ? `<p class="cinq-lesson-line"><span class="muted">Leçon ${e.lesson}</span>${place(e.line, e.say) < 0 || e.line.length > e.say.length + 1 ? `<span>${english(e.line)}</span><span lang="fr">${esc(e.lineFr)}</span>` : ''}</p>` : `<p>${esc(e.usage)}</p>`}${e.note ? `<p class="gp-note">${esc(e.note)}</p>` : ''}${e.caution ? `<p class="gp-note"><strong>À savoir :</strong> ${esc(e.caution)}</p>` : ''}${foot(same.at(-1) === x ? 'À toi de jouer →' : 'Suite →')}`;
    const title = x.type === 'complete' ? 'Quel mot manque ?' : x.listen ? 'Que veut dire ce mot ?' : deck.ask;
    const cue = x.type === 'complete' ? `${gap(x)}<p class="gq-fr" lang="fr">${esc(e.hint || e.lineFr)}</p>` : x.listen ? `<p class="cinq-new">${english(e.en, e.say)}</p>` : `<p class="cinq-scene" lang="fr">${esc(e.cue)}</p>`;
    const choices = `<div class="gq-choices${x.type === 'complete' ? ' court' : ''}">${x.choices.map((c, i) => `<button type="button" lang="${x.listen ? 'fr' : 'en-GB'}" data-cinq="choose" data-n="${i}"${x.done ? ` disabled${c.id === x.id ? ' class="is-good"' : i === x.chosen ? ' class="is-bad"' : ''}` : ''}>${esc(c.label)}</button>`).join('')}</div>`;
    return `${s.index || x.done ? '' : picker()}${head}<h2 id="cinq-title" tabindex="-1">${title}</h2>${cue}${choices}${x.done ? `<p class="gq-verdict ${x.ok ? 'is-good' : 'is-bad'}" id="cinq-verdict" tabindex="-1">${x.ok ? '✓ Juste.' : '✗ C’était :'}</p><ul class="gq-list">${line((deck.lessons || deck.words) && x.type === 'complete' ? { en: e.line, fr: `${e.en} : ${e.fr}` } : e)}</ul>${foot(last ? 'Voir le résultat →' : 'Suite →')}` : ''}`;
  }
  function end() {
    const s = sessions.now, p = progress(), here = new Set(within().map(e => e.id)), total = here.size, seen = p.appris.filter(id => here.has(id)).length, missed = [...s.missed];
    const good = s.five.filter(id => !s.missed.has(id)), list = ids => `<ul class="gq-list">${ids.map(id => line(entry(id))).join('')}</ul>`;
    return `<h2 id="cinq-title" tabindex="-1">${missed.length ? 'Terminé' : 'Sans faute !'}</h2><p class="gq-score">${seen} ${deck.words ? seen > 1 ? 'mots appris' : 'mot appris' : seen > 1 ? 'expressions apprises' : 'expression apprise'} sur ${total}${deck.lessons ? `, jusqu’à la leçon ${limit()}` : ''}${seen === total ? ' : tu as fait le tour !' : ''}</p>${picker()}
      ${missed.length ? `<h2>À revoir la prochaine fois</h2>${list(missed)}` : ''}${good.length ? `<h2>Bien ${deck.words ? 'retenus' : 'retenues'}</h2>${list(good)}` : ''}${foot('Encore cinq →')}`;
  }
  function render(key = 'quotidien') {
    deck = DECKS[key];
    if (!sessions.now || finished()) start();
    return `<div class="cinq"><p><a class="return-pill ${deck.words ? 'rp-ecosse' : 'rp-expressions'}" data-page-return href="${deck.home}"><span class="rp-arrow" aria-hidden="true">←</span>${deck.back}</a></p><h1>Cinq à la fois</h1><section class="gp-section gq" id="cinq-root">${body()}</section></div>`;
  }
  // Invitation en haut des collections De la méthode et Quotidien.
  function banner(key = 'quotidien') {
    if (!ready(key)) return '';
    const before = deck; deck = DECKS[key];
    const here = new Set(within().map(e => e.id)), n = progress().appris.filter(id => here.has(id)).length, total = here.size, upto = deck.lessons ? `, jusqu’à la leçon ${limit()}` : '';
    deck = before;
    const words = DECKS[key].words, what = words ? 'mots' : 'expressions';
    return `<a class="${words ? 'eco-banner' : 'cinq-banner'}" href="${words ? '#ecosse/cinq' : `#expressions/${key}/cinq`}"><strong>Cinq à la fois →</strong><span>${n ? `${n} sur ${total} ${words ? 'appris' : 'apprises'}${upto}. ` : ''}${n === total ? 'Revois-les cinq par cinq.' : `Découvre cinq ${what}, puis retrouve-les tout de suite.`}</span></a>`;
  }
  const say = () => { const x = current(); if (x?.type === 'voir') { const e = entry(x.id); LessonAudio.play([{ text: e.say }, ...((deck.lessons || deck.words) && e.line !== e.say ? [{ text: e.line }] : [])]); } };
  // Une étape remonte si elle dépasse du bas de l'écran ou passe sous la barre du bouton ; après une réponse, juste ce qu'il faut.
  function fit(answer) {
    const root = document.querySelector('#cinq-root'); if (!root) return;
    const foot = root.querySelector('.gq-foot'), last = foot ? foot.previousElementSibling : root.lastElementChild;
    const over = last.getBoundingClientRect().bottom + 8 - (innerHeight - (foot?.offsetHeight || 0));
    const dock = Math.max(0, document.querySelector('.navigation-dock')?.getBoundingClientRect().bottom || 0) + 8, top = (answer || root).getBoundingClientRect().top - dock;
    if (answer ? over > 0 : over > 0 && root.querySelector('.gq-progress') || top < 0) scrollBy(0, answer ? Math.min(over, top) : top);
  }
  function update(focus) {
    const root = document.querySelector('#cinq-root'); if (!root) return;
    root.innerHTML = body();
    const el = root.querySelector(focus); if (!el) return;
    el.focus({ preventScroll: true });
    // Deux fois : le bandeau du haut rétrécit quand la page défile.
    const now = () => { if (el.isConnected) fit(focus === '#cinq-verdict' ? el : null); };
    now(); setTimeout(now, 60);
  }
  function act(action, n) {
    const x = current();
    if (action === 'next') {
      if (x && !x.done) return;
      LessonAudio.stop(); x ? sessions.now.index++ : start();
      update('#cinq-title'); say(); return;
    }
    if (action !== 'choose' || !x || x.done || !x.choices[n]) return;
    x.chosen = n; x.ok = x.choices[n].id === x.id; x.done = true;
    const p = progress();
    if (!x.ok) sessions.now.missed.add(x.id);
    if (x.type === 'revoir' && x.ok) p.ratees = p.ratees.filter(id => id !== x.id);
    // Apprise à sa dernière question ; une séance abandonnée avant la remontrera donc comme nouvelle.
    if (x.type === 'complete') { p.appris = [...p.appris.filter(id => id !== x.id), x.id]; if (sessions.now.missed.has(x.id)) p.ratees = [...new Set([...p.ratees, x.id])]; }
    keep(p); update('#cinq-verdict');
    x.ok ? LessonAudio.play([{ text: x.type === 'complete' ? entry(x.id).line : entry(x.id).say }]) : LessonAudio.wrong();
  }
  function afterRender() { say(); setTimeout(fit, 60); setTimeout(fit, 160); }
  if (typeof document !== 'undefined') document.addEventListener('click', e => { const b = e.target.closest?.('[data-cinq]'); if (b) act(b.dataset.cinq, Number(b.dataset.n)); });
  // Changer de leçon : en début de séance, on en tire une autre ; à la fin, « Encore cinq » en tiendra compte.
  if (typeof document !== 'undefined') document.addEventListener('change', e => {
    if (e.target.id !== 'cinq-lesson') return;
    keep({ ...progress(), jusqua: Number(e.target.value) });
    const over = finished(); if (!over) { LessonAudio.stop(); start(); }
    update('#cinq-lesson'); if (!over) say();
  });
  return { ready, render, banner, afterRender, _test: { FICHES, VOISINES, close, act, start, body, progress, word, limit, within, place, entry, set deck(k) { deck = DECKS[k]; }, get session() { return sessions.now; } } };
})();
