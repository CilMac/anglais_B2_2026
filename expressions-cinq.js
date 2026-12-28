/* Cinq à la fois (28 décembre 2026, demande de CilMac) : apprendre les expressions du quotidien cinq par cinq, #expressions/quotidien/cinq.
   Une séance : revoir les ratées, découvrir cinq expressions, les retrouver d'après une situation, compléter le mot manquant.
   On n'interroge jamais sur une expression qui n'a pas encore été montrée. Suivi gardé dans settings.cinq. */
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
  const close = (a, b) => VOISINES.some(g => g.includes(a) && g.includes(b));
  const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const HOME = '#expressions/quotidien';
  let session = null;
  const all = () => (typeof data === 'object' && data.quotidien?.entries || []).filter(e => FICHES[e.id]);
  const entry = id => all().find(e => e.id === id);
  const ready = () => all().length >= 5;
  // appris : vues jusqu'au bout, de la plus ancienne à la plus récente ; ratees : à revoir au début de la prochaine séance.
  function progress() {
    const known = new Set(all().map(e => e.id)), list = v => Array.isArray(v) ? [...new Set(v)].filter(id => known.has(id)) : [];
    return { appris: list(settings.cinq?.appris), ratees: list(settings.cinq?.ratees) };
  }
  const keep = p => { settings.cinq = p; save(); };

  function pickFive(p) {
    const fresh = shuffle(all().map(e => e.id).filter(id => !p.appris.includes(id) && !p.ratees.includes(id))), out = [];
    for (const id of fresh) if (out.length < 5 && !out.some(x => close(x, id))) out.push(id);
    for (const id of fresh) if (out.length < 5 && !out.includes(id)) out.push(id);
    return out;
  }
  // Deux autres réponses, prises d'abord dans la séance, puis parmi les expressions déjà apprises, sinon ailleurs ; jamais de voisines.
  function others(id, near, value) {
    const pool = [...shuffle(near), ...shuffle(progress().appris), ...shuffle(all().map(e => e.id))], out = [];
    for (const x of pool) if (out.length < 2 && x !== id && !close(x, id) && !out.some(y => value(y) === value(x)) && value(x).toLowerCase() !== value(id).toLowerCase()) out.push(x);
    return out;
  }
  const word = id => FICHES[id][0], text = id => entry(id).en;
  // Majuscule du premier mot retirée partout : elle trahirait la réponse.
  const small = id => word(id).toLowerCase();
  function ask(type, id, near) {
    const value = type === 'complete' ? small : text;
    return { type, id, choices: shuffle([id, ...others(id, near, value)]).map(x => ({ id: x, label: value(x) })), done: false, ok: false };
  }
  function start() {
    const p = progress(), review = shuffle(p.ratees).slice(0, 5); let five = pickFive(p), again = false;
    if (!five.length) { again = true; five = p.appris.filter(id => !review.includes(id)).slice(0, 5); }
    const steps = [...review.map(id => ask('revoir', id, review)), ...(again ? [] : five.map(id => ({ type: 'voir', id, done: true }))), ...shuffle(five).map(id => ask('retrouve', id, five)), ...shuffle(five).map(id => ask('complete', id, five))];
    session = { steps, index: 0, five, again, review, missed: new Set() };
  }
  const finished = () => session.index >= session.steps.length;
  const current = () => session && !finished() ? session.steps[session.index] : null;

  const NAMES = { revoir: 'À revoir', voir: 'Découvre', retrouve: 'Retrouve', complete: 'Complète' };
  const foot = label => `<div class="gq-foot"><button type="button" class="gq-main" data-cinq="next">${label}</button></div>`;
  const line = e => `<li><span>${english(e.en)}</span><span class="gp-fr" lang="fr">${esc(e.fr)}</span></li>`;
  function gap(x) {
    const en = text(x.id), at = en.lastIndexOf(word(x.id)), n = word(x.id).length;
    return `<p class="gq-cue" lang="en-GB">${esc(en.slice(0, at))}${x.done ? `<b class="gq-gap">${esc(en.slice(at, at + n))}</b>` : '<span class="gq-gap" aria-label="mot manquant">&nbsp;</span>'}${esc(en.slice(at + n))}</p>`;
  }
  function body() {
    const s = session, x = current();
    if (!x) return end();
    const same = s.steps.filter(y => y.type === x.type), e = entry(x.id), last = s.index + 1 === s.steps.length;
    const head = `<p class="gq-progress">${NAMES[x.type]} · ${same.indexOf(x) + 1} sur ${same.length}<span class="gq-bar" aria-hidden="true"><span style="width:${Math.round(100 * s.index / s.steps.length)}%"></span></span></p>`;
    if (x.type === 'voir') return `${head}<h2 id="cinq-title" class="cinq-new" tabindex="-1">${english(e.en)}</h2><p class="cinq-fr" lang="fr">${esc(e.fr)}</p><p>${esc(e.usage)}</p><p class="gp-note">${esc(e.note)}</p>${e.caution ? `<p class="gp-note"><strong>À savoir :</strong> ${esc(e.caution)}</p>` : ''}${foot(same.at(-1) === x ? 'À toi de jouer →' : 'Suite →')}`;
    const title = x.type === 'complete' ? 'Quel mot manque ?' : 'Que dis-tu ?';
    const cue = x.type === 'complete' ? `${gap(x)}<p class="gq-fr" lang="fr">${esc(e.fr)}</p>` : `<p class="cinq-scene" lang="fr">${esc(FICHES[x.id][1])}</p>`;
    const choices = `<div class="gq-choices${x.type === 'complete' ? ' court' : ''}">${x.choices.map((c, i) => `<button type="button" lang="en-GB" data-cinq="choose" data-n="${i}"${x.done ? ` disabled${c.id === x.id ? ' class="is-good"' : i === x.chosen ? ' class="is-bad"' : ''}` : ''}>${esc(c.label)}</button>`).join('')}</div>`;
    return `${head}<h2 id="cinq-title" tabindex="-1">${title}</h2>${cue}${choices}${x.done ? `<p class="gq-verdict ${x.ok ? 'is-good' : 'is-bad'}" id="cinq-verdict" tabindex="-1">${x.ok ? '✓ Juste.' : '✗ C’était :'}</p><ul class="gq-list">${line(e)}</ul>${foot(last ? 'Voir le résultat →' : 'Suite →')}` : ''}`;
  }
  function end() {
    const s = session, p = progress(), total = all().length, seen = p.appris.length, missed = [...s.missed];
    const good = s.five.filter(id => !s.missed.has(id)), list = ids => `<ul class="gq-list">${ids.map(id => line(entry(id))).join('')}</ul>`;
    return `<h2 id="cinq-title" tabindex="-1">${missed.length ? 'Terminé' : 'Sans faute !'}</h2><p class="gq-score">${seen} ${seen > 1 ? 'expressions apprises' : 'expression apprise'} sur ${total}${seen === total ? ' : tu as fait le tour !' : ''}</p>
      ${missed.length ? `<h2>À revoir la prochaine fois</h2>${list(missed)}` : ''}${good.length ? `<h2>Bien retenues</h2>${list(good)}` : ''}${foot('Encore cinq →')}`;
  }
  function render() {
    if (!session || finished()) start();
    return `<div class="cinq"><p><a class="return-pill rp-expressions" data-page-return href="${HOME}"><span class="rp-arrow" aria-hidden="true">←</span>Expressions du quotidien</a></p><h1>Cinq à la fois</h1><section class="gp-section gq" id="cinq-root">${body()}</section></div>`;
  }
  // Invitation en haut de la collection Quotidien.
  function banner() {
    if (!ready()) return '';
    const n = progress().appris.length, total = all().length;
    return `<a class="cinq-banner" href="${HOME}/cinq"><strong>Cinq à la fois →</strong><span>${n ? `${n} sur ${total} apprises. ` : ''}${n === total ? 'Revois-les cinq par cinq.' : 'Découvre cinq expressions, puis retrouve-les tout de suite.'}</span></a>`;
  }
  const say = () => { const x = current(); if (x?.type === 'voir') LessonAudio.play([{ text: text(x.id) }]); };
  // Une étape se place en haut si elle dépasserait du bas de l'écran.
  function fit() {
    const root = document.querySelector('#cinq-root'); if (!root) return;
    const lastChoice = [...root.querySelectorAll('[data-cinq="choose"]')].at(-1), floor = root.querySelector('.gq-foot')?.getBoundingClientRect().top ?? innerHeight;
    if (root.getBoundingClientRect().top < 120 || lastChoice && lastChoice.getBoundingClientRect().bottom > floor) root.scrollIntoView({ block: 'start' });
  }
  function update(focus) {
    const root = document.querySelector('#cinq-root'); if (!root) return;
    root.innerHTML = body();
    const el = root.querySelector(focus); if (!el) return;
    el.focus({ preventScroll: true });
    if (focus === '#cinq-verdict') el.scrollIntoView({ block: 'nearest' }); else fit();
  }
  function act(action, n) {
    const x = current();
    if (action === 'next') {
      if (x && !x.done) return;
      LessonAudio.stop(); x ? session.index++ : start();
      update('#cinq-title'); say(); return;
    }
    if (action !== 'choose' || !x || x.done || !x.choices[n]) return;
    x.chosen = n; x.ok = x.choices[n].id === x.id; x.done = true;
    const p = progress();
    if (!x.ok) session.missed.add(x.id);
    if (x.type === 'revoir' && x.ok) p.ratees = p.ratees.filter(id => id !== x.id);
    // Apprise à sa dernière question ; une séance abandonnée avant la remontrera donc comme nouvelle.
    if (x.type === 'complete') { p.appris = [...p.appris.filter(id => id !== x.id), x.id]; if (session.missed.has(x.id)) p.ratees = [...new Set([...p.ratees, x.id])]; }
    keep(p); update('#cinq-verdict');
    x.ok ? LessonAudio.play([{ text: text(x.id) }]) : LessonAudio.wrong();
  }
  function afterRender() { say(); requestAnimationFrame(() => requestAnimationFrame(fit)); }
  if (typeof document !== 'undefined') document.addEventListener('click', e => { const b = e.target.closest?.('[data-cinq]'); if (b) act(b.dataset.cinq, Number(b.dataset.n)); });
  return { ready, render, banner, afterRender, _test: { FICHES, VOISINES, close, act, start, body, progress, word, get session() { return session; } } };
})();
