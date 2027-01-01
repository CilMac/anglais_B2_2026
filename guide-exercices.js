/* Exercices du Guide de conversation (27 décembre 2026, demande de CilMac) : « Le tri » (#guide/tri), « Tableaux éclair » (#guide/eclair),
   « Phrases à trous » (#guide/trous), « Phrase en désordre » (#guide/ordre),
   « Que réponds-tu ? » (#guide/repondre) et « Jouer le dialogue » (#guide/dialogue). Trois niveaux ; pour les phrases, tout le Guide ou une situation. Les mots et les tableaux viennent de guide_anglais.json ; heures, nombres, prix et dates sont aussi fabriqués selon les mêmes règles. */
const GuideExercices = (() => {
  const LEVELS = [['facile', 'Facile', 'L’anglais est écrit, les choix sont bien différents.'], ['moyen', 'Moyen', 'Les choix se ressemblent et, dans la plupart des tableaux, tu entends l’anglais sans le lire.'], ['difficile', 'Difficile', 'Plus de choix : tu écris ou tu dictes. Au tri, le nombre de mots à trouver n’est plus donné.']];
  const PAGES = { repondre: { titre: 'Que réponds-tu ?', lead: 'On te parle : choisis la réplique qui convient.', card: 'On te parle, tu trouves la bonne réplique parmi trois. 8 questions.', n: 8, phrases: true, talk: true },
    dialogue: { titre: 'Jouer le dialogue', lead: 'La voix joue l’autre personne. À toi de tenir ton rôle.', card: 'La voix joue l’autre personne, tu donnes la réplique. 1 dialogue.', n: 1, phrases: true, talk: true },
    tri: { titre: 'Le tri', lead: 'Touche tous les mots qui répondent à la consigne, puis vérifie.', card: 'Des mots mélangés, une consigne : trouve ceux qui conviennent. 5 grilles.', n: 5 },
    eclair: { titre: 'Tableaux éclair', lead: 'Des questions tirées au sort dans les tableaux du Guide.', card: 'Pub, traditions, émotions, météo, métiers… 8 questions sur les tableaux.', n: 8 },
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
    { q: 'Lesquels disent la fréquence ?', famille: 'Les indispensables', themes: ['premiers-contacts', 'se-presenter'], bons: ['temps-3'], pres: ['temps-2', 'base-2'], loin: ['base-3', 'base-4'] },
    { q: 'Lesquels situent un moment, avant, maintenant ou plus tard ?', famille: 'Les indispensables', themes: ['invitations'], bons: ['temps-2'], pres: ['always', 'often', 'sometimes', 'rarely', 'never', 'twice', 'from time to time', 'base-2'], loin: ['base-3'], sauf: ['old', 'new', 'young'] },
    { q: 'Lesquels disent où ?', famille: 'Les indispensables', themes: ['en-ville'], bons: ['base-2'], pres: ['temps-2', 'temps-3'], loin: ['base-4'], sauf: ['straight on', 'before', 'after'] },
    { q: 'Lesquels sont des adjectifs ?', famille: 'Les indispensables', themes: ['premiers-contacts'], bons: ['base-3', 'warm', 'wet', 'dry'], pres: ['always', 'often', 'sometimes', 'rarely', 'never', 'twice', 'here', 'there', 'everywhere', 'soon', 'now', 'yesterday', 'tomorrow', 'with', 'without', 'because'], loin: ['base-4', 'voiture-2'] },
    { q: 'Lesquels entrent dans la famille par un mariage ?', famille: 'Les gens', themes: ['se-presenter'], bons: ['father-in-law', 'mother-in-law', 'brother-in-law', 'sister-in-law', 'stepfather', 'stepmother'], pres: ['gens-2', 'grandmother', 'grandfather'], loin: ['gens-4'] },
    { q: 'Lesquels désignent un homme ou un garçon ?', famille: 'Les gens', themes: ['se-presenter'], bons: ['father', 'dad', 'brother', 'grandfather', 'uncle', 'nephew', 'father-in-law', 'brother-in-law', 'stepfather', 'a man', 'a boy', 'Mr'], pres: FEMMES, loin: ['mother', 'sister', 'aunt', 'a woman', 'a girl'] },
    { q: 'Lesquels sont des saisons ?', famille: 'Heure et calendrier', themes: ['visites-loisirs'], bons: ['spring', 'summer', 'autumn', 'winter'], pres: ['temps-1', 'a day', 'a week', 'a weekend', 'a month', 'a year'], loin: ['base-4'] },
    { q: 'Lesquels sont en Europe ?', famille: 'Le pays', themes: ['se-presenter', 'transports'], bons: EUROPE, pres: AILLEURS, loin: AILLEURS },
    { q: 'Lesquels font partie du Royaume-Uni ?', famille: 'Le pays', themes: ['se-presenter', 'visites-loisirs'], bons: ['England', 'Scotland', 'Wales', 'Northern Ireland'], pres: ['Ireland', ...EUROPE], loin: AILLEURS },
    { q: 'Lesquels parlent du temps qu’il fait ?', famille: 'Nature', themes: ['premiers-contacts', 'visites-loisirs', 'imprevus'], bons: ['monde-5'], pres: ['loisirs-mots-1', 'monde-4'], loin: ['voiture-2', 'ville-1'], sauf: ['the ice'] },
    { q: 'Lesquels sont des légumes ?', famille: 'À table et au pub', themes: ['achats'], bons: [...LEGUMES, 'peas', 'green beans'], pres: ['table-7'], loin: ['table-5', 'table-11', 'table-4'], sauf: ['fruit'] },
    { q: 'Lesquels sont des fruits ?', famille: 'À table et au pub', themes: ['achats'], bons: ['table-7'], pres: LEGUMES, loin: ['table-4', 'table-5'], sauf: ['fruit'] },
    { q: 'Lesquels se pêchent ?', famille: 'À table et au pub', themes: ['pub-restaurant', 'achats'], bons: ['table-5'], pres: ['table-4'], loin: ['table-6'], sauf: ['meat', 'vegetables'] },
    { q: 'Lesquels sont des viandes ou des volailles ?', famille: 'À table et au pub', themes: ['pub-restaurant', 'achats'], bons: ['table-4'], pres: ['table-5', 'table-3'], loin: ['table-7'], sauf: ['meat', 'fruit'] },
    { q: 'Lesquels se boivent ?', famille: 'À table et au pub', themes: ['pub-restaurant', 'invitations'], bons: ['table-11'], pres: ['table-10', 'bread', 'toast', 'butter', 'jam', 'honey', 'sugar'], loin: ['table-6'], sauf: ['chocolate', 'vegetables'] },
    { q: 'Lesquels disent comment c’est cuit ?', famille: 'À table et au pub', themes: ['pub-restaurant'], bons: ['boiled', 'fried', 'grilled', 'roast', 'steamed', 'stewed', 'rare', 'medium', 'well done'], pres: ['salt', 'pepper', 'mustard', 'olive oil', 'a gherkin', 'bread', 'butter', 'full', 'empty', 'cheap', 'expensive', 'free'], loin: ['voiture-2'] },
    { q: 'Lesquels sont sucrés ?', famille: 'À table et au pub', themes: ['pub-restaurant', 'invitations'], bons: ['jam', 'marmalade', 'honey', 'sugar', 'a cake', 'ice cream', 'chocolate', 'a trifle', 'a mince pie', 'a Bakewell tart', 'custard'], pres: ['black pudding', 'kippers', 'bacon', 'a Cornish pasty', 'a Yorkshire pudding', 'a Scotch egg', 'Welsh rarebit', 'crisps', 'shepherd\'s pie', 'bangers and mash', 'a steak and ale pie', 'mustard'], loin: ['table-5'] },
    { q: 'Lesquels contiennent de la viande ?', famille: 'À table et au pub', themes: ['pub-restaurant'], bons: ['a Cornish pasty', 'bangers and mash', 'shepherd\'s pie', 'a steak and ale pie', 'a Scotch egg', 'black pudding', 'a sausage', 'bacon', 'ham'], pres: ['a jacket potato', 'Welsh rarebit', 'a mince pie', 'a Bakewell tart', 'a trifle', 'custard', 'porridge', 'crisps', 'a scone', 'kippers', 'scrambled eggs'], loin: ['table-7'] },
    { q: 'Lesquels sont à l’extérieur de la voiture ?', famille: 'Se déplacer', themes: ['transports'], bons: ['a wheel', 'the bonnet', 'the boot', 'a headlight', 'an indicator', 'the windscreen wipers'], pres: ['voiture-2'], loin: ['bureau-4'] },
    { q: 'Lesquels sont des moyens de transport ?', famille: 'Se déplacer', themes: ['transports'], bons: ['a plane', 'a train', 'a bus', 'a coach', 'a tram', 'a ferry', 'a bike', 'a motorbike', 'a scooter', 'a moped', 'a car', 'a campervan'], pres: ['a runway', 'an airport', 'a ticket', 'a timetable', 'a harbour', 'a coach station', 'a helmet', 'a cycle lane', 'a cabin', 'a request stop', 'a parking space'], loin: ['maison-2'] },
    { q: 'Lesquels se portent aux pieds ?', famille: 'Vie pratique', themes: ['achats'], bons: ['achats-mots-3'], pres: ['achats-mots-2'], loin: ['table-7'], sauf: ['tights', 'clothes'] },
    { q: 'Lesquels se portent sur soi ?', famille: 'Vie pratique', themes: ['achats'], bons: ['achats-mots-2', 'achats-mots-3'], pres: ['a brush', 'a comb', 'a razor', 'nail scissors', 'a nail file', 'tissues', 'cotton wool', 'shaving foam', 'a rope', 'a torch', 'an ashtray', 'a lighter'], loin: ['voiture-3'], sauf: ['clothes'] },
    { q: 'Lesquels sont des couleurs ?', famille: 'Vie pratique', themes: ['achats'], bons: ['achats-mots-4'], pres: ['base-3'], loin: ['base-4'], sauf: ['light', 'dark'] },
    { q: 'Lesquels font partie de la tête ?', famille: 'Vie pratique', themes: ['sante'], bons: ['the eye', 'the ear', 'the nose', 'the mouth', 'the tongue', 'a tooth', 'the hair'], pres: ['the chest', 'the elbow', 'the wrist', 'a finger', 'the thumb', 'the hip', 'the ankle', 'a toe', 'a rib'], loin: ['voiture-2'] },
    { q: 'Lesquels sont à l’intérieur du corps ?', famille: 'Vie pratique', themes: ['sante'], bons: ['corps-sante-3', 'a bone', 'a rib', 'the spine', 'a muscle'], pres: ['the nose', 'the ear', 'the eye', 'the hair', 'the elbow', 'the wrist', 'a finger', 'the thumb', 'the ankle', 'a toe'], loin: ['achats-mots-2'] },
    { q: 'Lesquels sont des problèmes de santé ?', famille: 'Vie pratique', themes: ['sante'], bons: ['corps-sante-8', 'a cavity', 'an abscess'], pres: ['corps-sante-7', 'glasses', 'contact lenses'], loin: ['ville-1'] },
    { q: 'Dans ou sur lesquels peux-tu dormir ?', famille: 'Vie pratique', themes: ['logement'], bons: ['a sleeping bag', 'an airbed', 'a camp bed', 'a bed', 'a cot'], pres: ['a camping stove', 'a torch', 'a tin opener', 'a bottle opener', 'a corkscrew', 'a rope', 'a mallet', 'a flask', 'a tent peg', 'a lamp', 'a table', 'a cup'], loin: ['bureau-4'] },
    { q: 'Lesquels se jouent avec une balle ou un ballon ?', famille: 'Vie pratique', themes: ['visites-loisirs'], bons: ['golf', 'tennis', 'football', 'rugby', 'cricket'], pres: SANS_BALLE, loin: SANS_BALLE },
    { q: 'Où peux-tu acheter à manger ou à boire ?', famille: 'À table et au pub', themes: ['achats', 'en-ville'], bons: ['a grocer\'s', 'a greengrocer\'s', 'a delicatessen', 'an off-licence'], pres: ['a shoe shop', 'a clothes shop', 'a stationer\'s', 'a gift shop', 'a bank', 'a police station', 'a consulate', 'a travel agent\'s', 'a cash machine'], loin: ['corps-sante-2'] },
    // Mots des tableaux (1er janvier 2027) : « @table » prend toutes les lignes d'un tableau, « @table=début » celles dont le repère commence ainsi ; sans `loin`, tout vient de `pres`.
    { q: 'Lesquels contiennent quelque chose à boire ?', famille: 'Les indispensables', themes: ['pub-restaurant', 'achats'], bons: ['a pint of milk', 'a drop of milk', 'a cup of tea', 'a pot of tea', 'a glass of water', 'a jug of tap water', 'half a pint of lager', 'a bottle of red wine', 'a can of lemonade', 'a carton of orange juice'], pres: ['a loaf of bread', 'a slice of toast', 'a knob of butter', 'a jar of jam', 'a packet of crisps', 'a bag of sweets', 'a bar of chocolate', 'a tube of toothpaste', 'a bunch of flowers', 'a pinch of salt', 'a bunch of grapes', 'a sheet of paper'] },
    { q: 'Lesquels sont une somme d’argent précise ?', famille: 'Parler comme un Britannique', themes: ['achats'], bons: ['a quid', 'a fiver', 'a tenner', 'twenty quid', 'a pony', 'a monkey', 'a grand', 'three grand'], pres: ['cash', 'dosh', 'skint', 'a bargain', 'a rip-off', 'to splash out', 'to go halves', 'it costs a bomb', 'a debit card', 'a sort code', 'overdrawn', 'contactless'] },
    { q: 'Lesquels sont des bières ?', famille: 'À table et au pub', themes: ['pub-restaurant'], bons: ['bitter', 'best bitter', 'mild', 'golden ale', 'pale ale', 'IPA', 'porter', 'stout', 'lager', 'wheat beer', 'real ale'], pres: ['dry cider', 'sweet cider', 'scrumpy', 'perry', 'cider and black', 'mushy peas', 'coleslaw', 'lemon posset', 'shortbread', 'Stilton', 'treacle tart', 'a crumpet'] },
    { q: 'Lesquels contiennent de la pomme ?', famille: 'À table et au pub', themes: ['pub-restaurant'], bons: ['dry cider', 'sweet cider', 'scrumpy', 'cider and black', 'apple crumble'], pres: ['perry', 'bitter', 'stout', 'porter', 'lager', 'golden ale', 'wheat beer', 'banoffee pie', 'rice pudding', 'lemon posset', 'creamy mash', 'mashed swede'] },
    { q: 'Lesquels sont des fromages ?', famille: 'À table et au pub', themes: ['pub-restaurant', 'achats'], bons: ['@fromages'], pres: ['mincemeat', 'coleslaw', 'stargazy pie', 'lemon posset', 'Eton mess', 'spotted dick', 'shortbread', 'scrumpy', 'perry', 'porter', 'toad in the hole', 'a flapjack'] },
    { q: 'Lesquels sont des desserts ?', famille: 'À table et au pub', themes: ['pub-restaurant', 'invitations'], bons: ['sticky toffee pudding', 'apple crumble', 'spotted dick', 'jam roly-poly', 'bread and butter pudding', 'rice pudding', 'treacle tart', 'Eton mess', 'banoffee pie', 'summer pudding', 'lemon posset'], pres: ['Yorkshire puddings', 'a slice of black pudding', 'toad in the hole', 'fish pie', 'stargazy pie', 'cottage pie', 'coronation chicken', 'pigs in blankets', 'angels on horseback', 'mushy peas', 'Welsh rabbit', 'coleslaw'] },
    { q: 'Lesquels contiennent du poisson ou des fruits de mer ?', famille: 'À table et au pub', themes: ['pub-restaurant'], bons: ['fish pie', 'stargazy pie', 'fish fingers', 'angels on horseback', 'eggs Royale', 'grilled fish', 'pan-fried salmon', 'deep-fried prawns', 'battered cod', 'raw oysters'], pres: ['toad in the hole', 'pigs in blankets', 'a beef Wellington', 'coronation chicken', 'Yorkshire puddings', 'eggs Benedict', 'eggs Florentine', 'sausage and mash', 'mushy peas', 'a slice of black pudding', 'breaded chicken', 'slow-cooked lamb'] },
    { q: 'Lesquels sont faits avec des pommes de terre ?', famille: 'À table et au pub', themes: ['pub-restaurant'], bons: ['chunky chips', 'skinny fries', 'creamy mash', 'potato wedges', 'a hash brown', 'a chip butty', 'ready salted crisps', 'dauphinoise potatoes'], pres: ['mashed swede', 'mushy peas', 'coleslaw', 'Yorkshire puddings', 'rice pudding', 'apple crumble', 'a crumpet', 'a flapjack', 'scrambled eggs on toast', 'Brussels sprouts', 'celery', 'cottage cheese'] },
    { q: 'Lesquels se prennent le matin ?', famille: 'À table et au pub', themes: ['logement', 'pub-restaurant', 'invitations'], bons: ['a full English breakfast', 'a continental breakfast', 'brunch', 'elevenses'], pres: ['a packed lunch', 'a meal deal', 'a Sunday roast', 'afternoon tea', 'high tea', 'a light supper', 'a ploughman\'s lunch', 'a beef Wellington', 'cottage pie', 'fish fingers', 'Christmas pudding'] },
    { q: 'Lesquels vont avec l’Écosse ?', famille: 'Le pays', themes: ['visites-loisirs'], bons: ['Edinburgh', 'St Andrew\'s Day', 'a thistle', 'the Scots', 'Burns Night', 'Hogmanay', 'a Glaswegian', 'an Aberdonian', 'Inverness', 'Loch Lomond', 'Ben Nevis', 'Highers'], pres: ['London', 'a red rose', 'Cardiff', 'St David\'s Day', 'a daffodil or a leek', 'Belfast', 'a shamrock', 'a Geordie', 'a Scouser', 'the Senedd', 'Llandudno', 'Wimbledon', 'Canterbury'] },
    { q: 'Lesquels vont avec le pays de Galles ?', famille: 'Le pays', themes: ['visites-loisirs'], bons: ['Cardiff', 'St David\'s Day', 'a daffodil or a leek', 'the Welsh', 'the Senedd', 'Llandudno', 'a cwm'], pres: ['London', 'a red rose', 'Edinburgh', 'St Andrew\'s Day', 'a thistle', 'Belfast', 'a shamrock', 'Burns Night', 'Ben Nevis', 'a Geordie', 'Canterbury', 'Wimbledon'] },
    { q: 'Lesquels viennent du nord de l’Angleterre ?', famille: 'Le pays', themes: ['se-presenter', 'visites-loisirs'], bons: ['a Scouser', 'a Mancunian', 'a Geordie', 'a Mackem', 'a Yorkshireman', 'a Yorkshirewoman', 'a Liverpudlian'], pres: ['a Londoner', 'a Cockney', 'a Brummie', 'a Glaswegian', 'an Aberdonian', 'a Cornishman', 'the Scots', 'the Welsh', 'the Northern Irish'] },
    { q: 'Lesquels sont des lieux où l’on étudie ?', famille: 'Le pays', themes: ['se-presenter'], bons: ['primary school', 'secondary school', 'university, or uni', 'a state school', 'a private school', 'a public school', 'a grammar school'], pres: ['GCSEs', 'A-levels', 'Highers', 'a bachelor\'s degree', 'a gap year', 'the head teacher', 'a term', 'half-term', 'a school uniform', 'school dinners', 'a lecturer', 'a teacher'] },
    { q: 'Lesquels sont des examens ou des diplômes ?', famille: 'Le pays', themes: ['se-presenter'], bons: ['GCSEs', 'A-levels', 'Highers', 'a bachelor\'s degree'], pres: ['nursery', 'Reception', 'primary school', 'a gap year', 'a public school', 'a grammar school', 'the head teacher', 'a term', 'half-term', 'a school uniform', 'school dinners', 'a lecturer'] },
    { q: 'Lesquels font partie du gouvernement ?', famille: 'Le pays', themes: ['visites-loisirs'], bons: ['the Prime Minister', 'the Chancellor of the Exchequer', 'the Foreign Secretary', 'the Home Secretary'], pres: ['the King', 'the House of Commons', 'the House of Lords', 'the Opposition', 'the Senedd', 'the mayor', 'council tax', 'a general election', 'a by-election', 'the local council', 'the Scottish Parliament', 'the Northern Ireland Assembly'] },
    { q: 'Lesquels parlent de Noël ?', famille: 'Le pays', themes: ['invitations', 'visites-loisirs'], bons: ['a carol service', 'a nativity play', 'a pantomime, or panto', 'Secret Santa', 'a stocking', 'under the mistletoe', 'a paper crown', 'turkey with all the trimmings', 'Father Christmas'], pres: ['Burns Night', 'Pancake Day', 'Mothering Sunday', 'an Easter egg hunt', 'a maypole', 'Trooping the Colour', 'Bonfire Night', 'Remembrance Sunday', 'Valentine\'s Day', 'the Notting Hill Carnival', 'the village fete', 'Glastonbury'] },
    { q: 'Lesquels datent du Moyen Âge ou d’avant ?', famille: 'Le pays', themes: ['visites-loisirs'], bons: ['the Roman invasion', 'Hadrian\'s Wall', 'the Viking raid on Lindisfarne', 'the Battle of Hastings', 'Magna Carta', 'the Black Death'], pres: ['the Spanish Armada', 'the Gunpowder Plot', 'the Civil War', 'the Great Fire of London', 'the Act of Union', 'the Battle of Trafalgar', 'the Battle of Waterloo', 'the Victorian era', 'the Blitz', 'the birth of the NHS', 'Brexit'] },
    { q: 'Lesquels sont des qualités ?', famille: 'Les gens', themes: ['se-presenter'], bons: ['@caractere=qualité'], pres: ['@caractere=défaut'] },
    { q: 'Lesquels sont des défauts ?', famille: 'Les gens', themes: ['se-presenter'], bons: ['@caractere=défaut'], pres: ['@caractere=qualité'] },
    { q: 'Lesquels disent la joie ?', famille: 'Les gens', themes: ['premiers-contacts', 'invitations'], bons: ['pleased', 'delighted', 'over the moon', 'chuffed'], pres: ['a bit down', 'upset', 'heartbroken', 'gutted', 'annoyed', 'angry', 'furious', 'fuming', 'scared', 'terrified', 'exhausted', 'embarrassed', 'mortified'] },
    { q: 'Lesquels disent la colère ?', famille: 'Les gens', themes: ['premiers-contacts'], bons: ['annoyed', 'angry', 'furious', 'fuming'], pres: ['pleased', 'delighted', 'over the moon', 'chuffed', 'nervous', 'scared', 'terrified', 'surprised', 'amazed', 'tired', 'exhausted', 'knackered', 'embarrassed'] },
    { q: 'Lesquels disent la fatigue ?', famille: 'Les gens', themes: ['premiers-contacts', 'sante'], bons: ['tired', 'exhausted', 'knackered', 'shattered'], pres: ['pleased', 'delighted', 'over the moon', 'chuffed', 'annoyed', 'angry', 'furious', 'fuming', 'nervous', 'scared', 'surprised', 'amazed', 'gobsmacked'] },
    { q: 'Lesquels soignent les gens ?', famille: 'Les gens', themes: ['sante', 'imprevus'], bons: ['a nurse', 'a midwife', 'a surgeon', 'a paramedic', 'an emergency dentist', 'an out-of-hours GP'], pres: ['a joiner', 'a solicitor', 'a barrister', 'a lecturer', 'an accountant', 'a civil servant', 'a librarian', 'an estate agent', 'a plumber', 'a mechanic', 'a lorry driver', 'a judge'] },
    { q: 'Lesquels travaillent sur un chantier ?', famille: 'Les gens', themes: ['se-presenter', 'logement'], bons: ['a builder', 'a plumber', 'an electrician', 'a joiner'], pres: ['a solicitor', 'a barrister', 'a lecturer', 'an accountant', 'a civil servant', 'a librarian', 'a hairdresser', 'a midwife', 'a journalist', 'a baker', 'a butcher', 'a fisherman'] },
    { q: 'Lesquels désignent un amour, présent ou passé ?', famille: 'Les gens', themes: ['se-presenter'], bons: ['a boyfriend or girlfriend', 'a fiancé or fiancée', 'a husband', 'a wife', 'my other half', 'my ex'], pres: ['a colleague', 'a workmate', 'an acquaintance', 'a mate', 'a flatmate', 'siblings', 'a half-brother', 'a stepson', 'an only child', 'a godmother', 'a godfather'] },
    { q: 'Lesquels sont des billets de train ?', famille: 'Se déplacer', themes: ['transports'], bons: ['an Advance ticket', 'a Super Off-Peak ticket', 'an Off-Peak ticket', 'an Anytime ticket', 'a day return', 'an open return'], pres: ['a parking ticket', 'a railcard', 'an unreserved seat', 'a Delay Repay claim', 'a trolley', 'a tray', 'a gate number', 'a tracking number', 'a speed camera', 'baggage reclaim', 'the carousel', 'a customs form'] },
    { q: 'Lesquels servent aux piétons à traverser ?', famille: 'Se déplacer', themes: ['en-ville'], bons: ['a zebra crossing', 'a pelican crossing', 'a puffin crossing', 'a toucan crossing', 'a pegasus crossing', 'a pedestrian subway'], pres: ['a motorway', 'a dual carriageway', 'a box junction', 'a red route', 'double yellow lines', 'a toll road', 'a speed camera', 'a multi-storey car park', 'a charging point', 'a parking ticket', 'a Blue Badge bay'] },
    { q: 'Sur lesquels une voiture peut-elle rouler ?', famille: 'Se déplacer', themes: ['transports', 'en-ville'], bons: ['a motorway', 'a dual carriageway', 'a single carriageway', 'a single-track road', 'a toll road', 'a residential street'], pres: ['a public footpath', 'a bridleway', 'a pedestrian subway', 'a canal', 'a stile', 'a kissing gate', 'a waterfall', 'an estuary', 'a waymark', 'a traffic island', 'a cycle lane', 'a runway'] },
    { q: 'Lesquels indiquent que tu peux te garer ?', famille: 'Se déplacer', themes: ['transports', 'en-ville'], bons: ['pay and display', 'pay by app', 'park and ride', 'maximum stay two hours', 'a multi-storey car park'], pres: ['double yellow lines', 'a red route', 'zigzag lines', 'a box junction', 'a zebra crossing', 'a pelican crossing', 'a motorway', 'a toll road', 'a speed camera', 'average speed check', 'give way'] },
    { q: 'Lesquels sont des maisons ?', famille: 'Vie pratique', themes: ['logement'], bons: ['a detached house', 'a semi-detached house', 'a terraced house', 'an end-of-terrace', 'a bungalow', 'a cottage'], pres: ['a studio flat', 'a bedsit', 'a basement flat', 'a tower block', 'a multi-storey car park', 'a ward', 'a terminal', 'a GP surgery', 'a collection point', 'a charging point', 'motorway services'] },
    { q: 'Lesquels parlent du linge ?', famille: 'Vie pratique', themes: ['logement'], bons: ['to do the laundry', 'to do the ironing', 'to hang out the washing', 'a spin cycle', 'fabric softener', 'do not tumble dry', 'cool iron'], pres: ['to do the washing-up', 'to do the hoovering', 'to do the shopping', 'to do some gardening', 'to make dinner', 'to make a mess', 'to lay the table', 'to clear the table', 'to take the bins out', 'to mop the floor'] },
    { q: 'Lesquels parlent de la poste ?', famille: 'Vie pratique', themes: ['telephone-services'], bons: ['Signed For', 'Special Delivery', 'international post', 'proof of postage', 'a tracking number', 'a missed delivery card', 'a customs form'], pres: ['contactless', 'chip and PIN', 'a debit card', 'cashback', 'a standing order', 'a direct debit', 'a sort code', 'a current account', 'a savings account', 'overdrawn', 'a transaction fee'] },
    { q: 'Lesquels parlent de la banque ?', famille: 'Vie pratique', themes: ['telephone-services', 'achats'], bons: ['a debit card', 'a standing order', 'a direct debit', 'a bank transfer', 'a sort code', 'a current account', 'a savings account', 'overdrawn'], pres: ['Signed For', 'Special Delivery', 'proof of postage', 'a tracking number', 'a missed delivery card', 'next of kin', 'date of birth', 'block capitals', 'use by', 'dry clean only', 'keep refrigerated'] },
    { q: 'Où y a-t-il de l’eau ?', famille: 'Nature', themes: ['visites-loisirs'], bons: ['a spring', 'a stream', 'a beck', 'a river', 'a canal', 'a waterfall', 'a puddle', 'a pond', 'a lake', 'a reservoir', 'an estuary'], pres: ['a hill', 'a mountain', 'a fell', 'a dale', 'a tor', 'the downs', 'a cliff', 'a bridleway', 'a stile', 'a kissing gate', 'a cattle grid', 'a waymark'] },
    { q: 'Lesquels sont des petits d’animaux ?', famille: 'Nature', themes: ['visites-loisirs'], bons: ['a calf', 'a lamb', 'a piglet', 'a foal', 'a kid', 'a chick', 'a duckling', 'a gosling', 'a puppy', 'a kitten'], pres: ['a badger', 'an otter', 'a hare', 'a mole', 'an adder', 'a wren', 'a crow', 'a swallow', 'a bat', 'a seal', 'a heron', 'a deer'] },
    { q: 'Lesquels sont des oiseaux ?', famille: 'Nature', themes: ['visites-loisirs'], bons: ['@oiseaux'], pres: ['a bat', 'a moth', 'a butterfly', 'a bumblebee', 'a mole', 'an adder', 'an otter', 'a seal', 'a badger', 'a ladybird', 'a wasp', 'a hedgehog'] },
    { q: 'Lesquels sont des insectes ?', famille: 'Nature', themes: ['visites-loisirs'], bons: ['a bee', 'a bumblebee', 'a ladybird', 'a butterfly', 'a moth', 'an ant', 'a wasp', 'a mosquito'], pres: ['a spider', 'an earthworm', 'a snail', 'a slug', 'a tick', 'a mole', 'a wren', 'a bat', 'an adder', 'a hedgehog', 'a robin', 'a seal'] },
    { q: 'Lesquels sont des arbres ?', famille: 'Nature', themes: ['visites-loisirs'], bons: ['an oak', 'a beech', 'a birch', 'an ash', 'a yew', 'a horse chestnut', 'a willow'], pres: ['a snowdrop', 'a daffodil', 'a bluebell', 'a daisy', 'a buttercup', 'a foxglove', 'a poppy', 'heather', 'stinging nettles', 'a dock leaf', 'ivy'] },
    { q: 'Lesquels sont des fleurs ?', famille: 'Nature', themes: ['visites-loisirs'], bons: ['a snowdrop', 'a daffodil', 'a bluebell', 'a daisy', 'a buttercup', 'a foxglove', 'a poppy'], pres: ['an oak', 'a beech', 'a birch', 'an ash', 'a yew', 'a willow', 'ivy', 'a wren', 'a ladybird', 'a stile', 'a beck'] },
    { q: 'Lesquels se lisent au bord de la route ?', famille: 'Lire et épeler', themes: ['en-ville', 'transports'], bons: ['give way', 'no through road', 'diversion', 'road works', 'reduce speed now', 'dual carriageway', 'soft verges', 'congestion charge'], pres: ['emergency exit', 'wet paint', 'opening hours', 'sale', 'pay here', 'sold out', 'ladies', 'gents', 'enquiries', 'lost property', 'departures'] },
    { q: 'Lesquels parlent d’argent ?', famille: 'Parler comme un Britannique', themes: ['achats'], bons: ['a quid', 'a fiver', 'a tenner', 'cash', 'dosh', 'skint', 'a bargain', 'a rip-off', 'to splash out'], pres: ['a torch', 'a jumper', 'trainers', 'a courgette', 'trousers', 'the cinema', 'football', 'a chemist\'s', 'on my way', 'tomorrow', 'a kiss'] },
    { q: 'Lesquels ouvrent ou ferment une lettre ?', famille: 'Parler comme un Britannique', themes: ['telephone-services'], bons: ['Dear Sir or Madam,', 'Dear Mr Evans,', 'Yours faithfully,', 'Yours sincerely,', 'Kind regards,'], pres: ['on my way', 'be right back', 'laughing out loud', 'no problem', 'later', 'tomorrow', 'by the way', 'in my opinion', 'I don\'t know', 'to be honest', 'for your information'] },
    { q: 'Lesquelles cachent une critique ou un désaccord ?', famille: 'Parler comme un Britannique', themes: ['premiers-contacts', 'invitations'], bons: ['It could be better.', 'It\'s not really my cup of tea.', 'That\'s a brave decision.', 'With the greatest respect, I disagree.', 'Things aren\'t ideal.', 'I\'m a bit disappointed.'], pres: ['You look great.', 'I love your coat!', 'That was absolutely delicious.', 'You\'ve done a great job.', 'You\'ve been so helpful.', 'That\'s so clever!', 'What a lovely home you have!', 'I\'m glad you like it.', 'Your garden\'s looking wonderful.', 'That\'s a great idea.'] },
    { q: 'Lesquelles sont des demandes polies ?', famille: 'Parler comme un Britannique', themes: ['premiers-contacts', 'invitations'], bons: ['Could you possibly shut the door?', 'Would you mind shutting the door?', 'Could I have a coffee, please?', 'Would you mind taking a photo of us?', 'Excuse me, could I get past?', 'Could I have this one, please?'], pres: ['Shut the door!', 'I want a coffee.', 'Don\'t smoke here.', 'No way!', 'I\'d rather not.', 'That makes sense.', 'Don\'t worry about it.', 'I won\'t be long.', 'See you later!', 'Not bad at all.'] },
    { q: 'Lesquels se lisent dans un magasin ?', famille: 'Lire et épeler', themes: ['achats', 'en-ville'], bons: ['opening hours', 'sale', 'pay here', 'sold out', 'reduced to clear', 'while stocks last', 'members\' price'], pres: ['give way', 'diversion', 'road works', 'soft verges', 'no through road', 'arrivals', 'departures', 'lost property', 'congestion charge', 'reduce speed now', 'dual carriageway'] },
    { q: 'Lesquels servent à épeler une voyelle ?', famille: 'Lire et épeler', themes: ['telephone-services'], bons: ['A for Alpha', 'E for Echo', 'I for India', 'O for Oscar', 'U for Uniform'], pres: ['B for Bravo', 'C for Charlie', 'F for Foxtrot', 'G for Golf', 'J for Juliet', 'K for Kilo', 'M for Mike', 'R for Romeo', 'S for Sierra', 'W for Whisky', 'Z for Zulu'] },
    { q: 'Lesquels servent à épeler « London » ?', famille: 'Lire et épeler', themes: ['telephone-services'], bons: ['L for Lima', 'O for Oscar', 'N for November', 'D for Delta'], pres: ['A for Alpha', 'B for Bravo', 'E for Echo', 'G for Golf', 'H for Hotel', 'I for India', 'M for Mike', 'P for Papa', 'T for Tango', 'V for Victor', 'Y for Yankee'] },
    { q: 'Lesquels te demandent de faire quelque chose ?', famille: 'Lire et épeler', themes: ['en-ville'], bons: ['give way', 'pay here', 'reduce speed now', 'please turn over', 'keep refrigerated', 'tick the box'], pres: ['wet paint', 'sold out', 'opening hours', 'arrivals', 'departures', 'lost property', 'enquiries', 'ladies', 'gents', 'soft verges', 'road works'] },
    { q: 'Lesquels s’achètent en pharmacie ?', famille: 'Vie pratique', themes: ['sante'], bons: ['aspirin', 'paracetamol', 'throat lozenges', 'mouthwash', 'a thermometer', 'antiseptic', 'insect repellent', 'a laxative'], pres: ['a filing cabinet', 'a photocopier', 'a printer', 'a keyboard', 'a tent', 'a mallet', 'a corkscrew', 'a painting', 'a statue', 'a guidebook', 'a deckchair'] },
    { q: 'Lesquelles disent que ça fait mal ?', famille: 'Vie pratique', themes: ['sante'], bons: ['It\'s a dull ache.', 'It\'s a sharp pain.', 'It\'s a burning feeling.', 'It hurts all the time.'], pres: ['It\'s a bit nippy.', 'It looks like rain.', 'It\'s brightening up.', 'It\'s a bit grey out there.', 'Not bad for January.', 'What a glorious morning!', 'Lovely day, isn\'t it?', 'I love your coat!', 'You look great.', 'It\'s closed on Sundays.'] },
    { q: 'Lesquelles signalent une panne dans la maison ?', famille: 'Vie pratique', themes: ['logement', 'imprevus'], bons: ['There\'s a power cut.', 'The boiler\'s packed up.', 'The tap\'s dripping.', 'The toilet won\'t flush.', 'The sink\'s blocked.', 'The radiator won\'t come on.', 'The washing machine won\'t drain.'], pres: ['We\'ve run out of petrol.', 'One of the tyres is flat.', 'We\'ve had a small accident.', 'We\'ve broken down on the motorway.', 'I\'ve booked a car online.', 'Your garden\'s looking wonderful.', 'Lovely day, isn\'t it?', 'Breakfast is served downstairs.', 'Your room is upstairs.', 'The car park is below the hotel.'] },
    { q: 'Lesquelles parlent d’une voiture en panne ?', famille: 'Se déplacer', themes: ['imprevus', 'transports'], bons: ['We\'ve broken down on the motorway.', 'One of the tyres is flat.', 'We\'ve run out of petrol.', 'Could you send a breakdown truck?', 'I\'ve put the wrong fuel in.'], pres: ['There\'s a power cut.', 'The boiler\'s packed up.', 'The tap\'s dripping.', 'The toilet won\'t flush.', 'The sink\'s blocked.', 'The radiator won\'t come on.', 'The washing machine won\'t drain.', 'My laptop has frozen.', 'There\'s water coming through the ceiling.'] },
    { q: 'Lesquels servent à camper ?', famille: 'Vie pratique', themes: ['logement'], bons: ['a tent', 'a tent peg', 'a sleeping bag', 'an airbed', 'a camp bed', 'a groundsheet', 'a camping stove'], pres: ['the heating', 'air conditioning', 'a light switch', 'a television', 'a window', 'a door', 'a filing cabinet', 'a photocopier', 'a bathroom', 'a tower block'] },
    { q: 'Lesquels annoncent un danger ?', famille: 'Nature', themes: ['imprevus', 'visites-loisirs'], bons: ['black ice', 'dense fog', 'a flood warning', 'thunder and lightning', 'a blizzard', 'a snowdrift', 'a red warning'], pres: ['a light breeze', 'a gentle breeze', 'a hill', 'a beck', 'a valley', 'a stile', 'a beach', 'a deckchair', 'a waterfall', 'a bay'] },
    { q: 'Lesquels te demande-t-on sur un formulaire ?', famille: 'Vie pratique', themes: ['telephone-services', 'imprevus'], bons: ['first name', 'surname', 'date of birth', 'place of birth', 'nationality', 'country of residence', 'occupation', 'next of kin', 'signature'], pres: ['contactless', 'overdrawn', 'cashback', 'proof of postage', 'a missed delivery card', 'a tracking number', 'wet paint', 'sold out', 'emergency exit', 'fabric softener'] },
    { q: 'Lesquels sont du matériel informatique ?', famille: 'Vie pratique', themes: ['telephone-services'], bons: ['a computer', 'a laptop', 'a keyboard', 'a mouse', 'a USB stick', 'a printer'], pres: ['a desk', 'a filing cabinet', 'a business card', 'a meeting', 'a conference', 'a lecture', 'a trade fair', 'the chairman', 'a manager', 'an office'] },
    { q: 'Lesquelles disent que tu es d’accord ?', famille: 'Parler comme un Britannique', themes: ['premiers-contacts', 'invitations'], bons: ['Absolutely!', 'Definitely.', 'I couldn\'t agree more.', 'You\'re right.', 'That makes sense.', 'That\'s fine by me.', 'That\'s a great idea.'], pres: ['No way!', 'Not at all.', 'I\'d rather not.', 'I don\'t really think so.', 'I\'m afraid I don\'t agree.', 'I\'m not sure about that.', 'It depends.', 'With the greatest respect, I disagree.', 'I haven\'t decided yet.'] },
    { q: 'Lesquelles sont des compliments ?', famille: 'Parler comme un Britannique', themes: ['premiers-contacts', 'invitations'], bons: ['I love your coat!', 'That colour really suits you.', 'You look great.', 'What a lovely home you have!', 'Your garden\'s looking wonderful.', 'You\'ve done a great job.', 'That\'s so clever!', 'That was absolutely delicious.'], pres: ['It could be better.', 'I\'m a bit disappointed.', 'It\'s a bit nippy.', 'I\'m so sorry I\'m late.', 'Sorry to interrupt.', 'It depends.', 'Oh, this old thing?', 'I\'m sorry for your loss.', 'What does that mean?', 'See you later!'] },
    { q: 'Avec lesquelles t’excuses-tu ?', famille: 'Parler comme un Britannique', themes: ['premiers-contacts', 'invitations'], bons: ['I\'m so sorry I\'m late.', 'Oops, sorry!', 'Sorry to interrupt.', 'Sorry to bother you.', 'Sorry, I can\'t make it.', 'Apologies for the late reply.'], pres: ['After you.', 'My pleasure.', 'Help yourself.', 'There you go.', 'Don\'t worry about it.', 'That\'s all right.', 'No worries.', 'Well done!', 'Cheers!', 'Fair enough.'] },
    { q: 'Lesquelles répondent à un merci ?', famille: 'Les indispensables', themes: ['premiers-contacts'], bons: ['My pleasure.', 'That\'s all right.', 'Don\'t worry about it.', 'No worries.'], pres: ['Help yourself.', 'After you.', 'Oh dear, what a shame.', 'Well done!', 'What does that mean?', 'Is that right?', 'See you later!', 'I won\'t be long.', 'I haven\'t decided yet.', 'Excuse me, could I get past?'] },
    { q: 'Lesquelles disent qu’il pleut ?', famille: 'Nature', themes: ['premiers-contacts', 'imprevus'], bons: ['It\'s spitting.', 'It\'s drizzling.', 'It\'s mizzling.', 'It\'s raining steadily.', 'It\'s pouring.', 'It\'s bucketing down.', 'It\'s chucking it down.'], pres: ['It\'s brightening up.', 'It\'s a bit nippy.', 'It\'s absolutely freezing.', 'It\'s very close today.', 'It\'s boiling in here!', 'It\'s blowing a gale.', 'What a glorious morning!', 'At least it\'s not raining.', 'Not bad for January.'] },
    { q: 'Lesquels trouve-t-on dans un aéroport ?', famille: 'Se déplacer', themes: ['transports'], bons: ['a terminal', 'the departure lounge', 'a gate number', 'baggage reclaim', 'the carousel', 'the arrivals hall', 'a runway', 'the check-in desk', 'the e-gates'], pres: ['a coach station', 'a request stop', 'a cycle lane', 'a toll road', 'a single-track road', 'a zebra crossing', 'a box junction', 'a lollipop lady', 'a tram', 'a harbour', 'a moped'] },
    { q: 'Lesquels sont à l’intérieur de la voiture ?', famille: 'Se déplacer', themes: ['transports'], bons: ['the steering wheel', 'the seat belt', 'the ignition', 'the accelerator', 'the clutch', 'the handbrake', 'the rear-view mirror'], pres: ['a wheel', 'the bonnet', 'a headlight', 'the windscreen wipers', 'the petrol tank', 'a helmet', 'a cycle lane', 'a runway', 'a parking space', 'a speed camera'] },
    { q: 'Lesquelles sont dites par le GPS ?', famille: 'Se déplacer', themes: ['transports', 'en-ville'], bons: ['In three hundred yards, turn left.', 'Bear right.', 'Join the motorway.', 'Leave at junction nine.', 'At the roundabout, take the second exit.', 'Turn around when possible.', 'You have reached your destination.', 'Continue for two miles.'], pres: ['Stand clear of the closing doors.', 'This train divides at Preston.', 'Please have your tickets ready.', 'Fill it up, please.', 'Calling at Crewe, Chester and Bangor.', 'This is a platform alteration.', 'Passengers can now board.', 'Pump number four, please.', 'Is it an automatic or a manual?', 'How much is the excess?'] },
    { q: 'Lesquelles entends-tu à la gare ou dans le train ?', famille: 'Se déplacer', themes: ['transports'], bons: ['This train is for Leeds only.', 'Please stand back from the platform edge.', 'This is a platform alteration.', 'Calling at Crewe, Chester and Bangor.', 'This train terminates here. All change, please.', 'This train divides at Preston.', 'Please have your tickets ready.'], pres: ['Bear right.', 'Join the motorway.', 'Leave at junction nine.', 'Fill it up, please.', 'Pump number four, please.', 'Turn around when possible.', 'Recalculating.', 'I\'ve booked a car online.', 'Is the mileage unlimited?', 'Go all the way round.'] },
    { q: 'Lesquelles poses-tu pour louer une voiture ?', famille: 'Se déplacer', themes: ['transports'], bons: ['Is it an automatic or a manual?', 'Can I add a second driver?', 'What does the insurance cover?', 'How much is the excess?', 'Is the mileage unlimited?', 'Do I return it with a full tank?', 'Where do I drop the car off?'], pres: ['How many stops is it?', 'How long is the film?', 'Where\'s the way out?', 'Is there a good bookshop in town?', 'Is there a toilet I could use?', 'What\'s the weather like?', 'How old is this church?', 'What kind of cheese is it?', 'Can I put you on hold?', 'Could you drop me off here?'] },
    { q: 'Où peux-tu passer la soirée en ville ?', famille: 'Vie pratique', themes: ['en-ville', 'visites-loisirs'], bons: ['a cinema', 'a theatre', 'an opera house', 'a concert hall', 'a nightclub', 'a gig'], pres: ['a police station', 'a consulate', 'a travel agent\'s', 'a bank', 'a stationer\'s', 'a shoe shop', 'a grocer\'s', 'a cash machine', 'a traffic island', 'a cycle lane'] },
    { q: 'Lesquels sont des commerces ?', famille: 'Vie pratique', themes: ['en-ville', 'achats'], bons: ['a grocer\'s', 'a greengrocer\'s', 'a delicatessen', 'an off-licence', 'a shoe shop', 'a clothes shop', 'a stationer\'s', 'a gift shop'], pres: ['a police station', 'a consulate', 'a tower', 'an abbey', 'a park', 'a university', 'a concert hall', 'a suburb', 'a village', 'a mosque', 'a traffic island'] },
    { q: 'Lesquelles t’indiquent un chemin à suivre ?', famille: 'Les indispensables', themes: ['en-ville'], bons: ['Go through the gate.', 'Walk along the river.', 'Go past the school.', 'Head towards the station.', 'Go straight on at the lights.', 'In three hundred yards, turn left.'], pres: ['The keys are in the drawer.', 'Your glasses are on the table.', 'The dog\'s under the table.', 'There\'s a café on the corner.', 'The pub is opposite the church.', 'We\'re staying near the harbour.', 'The garden is behind the house.', 'There\'s a flat above the shop.', 'I\'m at the bus stop.', 'We walked across the bridge.'] },
    { q: 'Lesquels sont des villes ?', famille: 'Le pays', themes: ['en-ville', 'visites-loisirs'], bons: ['Leicester', 'Gloucester', 'Worcester', 'Norwich', 'Salisbury', 'Birmingham', 'Edinburgh', 'Plymouth', 'Carlisle'], pres: ['the Thames', 'Loch Lomond', 'Ben Nevis', 'Marylebone', 'Holborn', 'Scotland', 'Wales', 'England', 'Northern Ireland', 'the Houses of Parliament'] },
    { q: 'Lesquels sont des tâches ménagères ?', famille: 'Vie pratique', themes: ['logement'], bons: ['to do the washing-up', 'to do the hoovering', 'to mop the floor', 'to take the bins out', 'to tidy up', 'to do the ironing', 'to make the bed'], pres: ['to make a mess', 'to go clubbing', 'to dive', 'to sleep', 'to check in', 'to speak', 'to pitch a tent', 'to drink', 'to buy', 'to wait'] },
    { q: 'Lesquels sont des meubles ?', famille: 'Vie pratique', themes: ['logement'], bons: ['a bed', 'a cot', 'a chair', 'a table', 'a desk', 'a filing cabinet'], pres: ['a door', 'a window', 'a light switch', 'the heating', 'a cup', 'shampoo', 'a sponge', 'a broom', 'a bathroom', 'a teapot'] },
    { q: 'Lesquels servent au ménage ou à la lessive ?', famille: 'Vie pratique', themes: ['logement'], bons: ['a sponge', 'a broom', 'washing powder', 'washing-up liquid', 'fabric softener'], pres: ['a lighter', 'an ashtray', 'a battery', 'cling film', 'matches', 'shaving foam', 'a razor', 'a comb', 'deodorant', 'a corkscrew', 'a teapot'] },
    { q: 'Lesquels trouve-t-on dans une salle de bains ?', famille: 'Vie pratique', themes: ['logement'], bons: ['shampoo', 'a toilet', 'a razor', 'shaving foam', 'mouthwash', 'cotton wool', 'a comb', 'deodorant'], pres: ['a filing cabinet', 'a photocopier', 'a tent peg', 'a mallet', 'a headlight', 'a tin opener', 'a trolley', 'a corkscrew', 'a helmet', 'a camping stove'] },
    { q: 'Lesquels marchent à l’électricité ?', famille: 'Vie pratique', themes: ['logement'], bons: ['a lamp', 'a television', 'a computer', 'a printer', 'a photocopier', 'air conditioning'], pres: ['a broom', 'a sponge', 'a corkscrew', 'a teapot', 'a cup', 'a chair', 'a camp bed', 'a coaster', 'a comb', 'a mallet', 'a deckchair'] },
    { q: 'Lesquels sont des parties du corps ?', famille: 'Les gens', themes: ['sante'], bons: ['the elbow', 'the wrist', 'a finger', 'the thumb', 'the hip', 'the ankle', 'a toe', 'the chest'], pres: ['a ward', 'a consultant', 'a sprain', 'a burn', 'asthma', 'hay fever', 'dentures', 'frames', 'a thermometer', 'drops', 'a filling'] },
    { q: 'Lesquels concernent la vue ?', famille: 'Vie pratique', themes: ['sante'], bons: ['glasses', 'sunglasses', 'contact lenses', 'a lens', 'frames', 'an eye test', 'the eye'], pres: ['a cavity', 'a filling', 'dentures', 'a sprain', 'an abscess', 'a kidney', 'the ankle', 'a laxative', 'throat lozenges', 'a tooth'] },
    { q: 'Lesquels concernent les dents ?', famille: 'Vie pratique', themes: ['sante'], bons: ['a cavity', 'a filling', 'dentures', 'teeth', 'a tooth', 'an emergency dentist'], pres: ['glasses', 'frames', 'an eye test', 'contact lenses', 'a sprain', 'the ankle', 'a rib', 'the lungs', 'insect repellent', 'sleeping pills', 'asthma'] },
    { q: 'Où peux-tu te faire soigner ?', famille: 'Vie pratique', themes: ['sante', 'imprevus'], bons: ['a GP surgery', 'a minor injuries unit', 'an urgent treatment centre', 'A&E'], pres: ['a police station', 'a consulate', 'a travel agent\'s', 'a stationer\'s', 'a bank', 'a grocer\'s', 'a concert hall', 'a collection point', 'a nightclub', 'a harbour'] },
    { q: 'Lesquels piquent ?', famille: 'Nature', themes: ['sante', 'visites-loisirs'], bons: ['a bee', 'a bumblebee', 'a wasp', 'a mosquito', 'a tick'], pres: ['a snail', 'a slug', 'a butterfly', 'a moth', 'an earthworm', 'a daddy longlegs', 'a robin', 'a wren', 'a kitten', 'a duckling', 'a calf'] },
    { q: 'Lesquels font partie des allergènes à signaler par la loi ?', famille: 'À table et au pub', themes: ['sante', 'pub-restaurant'], bons: ['celery', 'peanuts', 'tree nuts', 'sesame', 'milk', 'eggs', 'soya', 'mustard'], pres: ['a potato', 'a cucumber', 'lettuce', 'rabbit', 'a banana', 'a pear', 'spinach', 'honey', 'beetroot', 'venison', 'green beans', 'duck'] },
    { q: 'Lesquels annoncent un ennui ?', famille: 'Vie pratique', themes: ['imprevus'], bons: ['an accident', 'an emergency', 'a breakdown', 'a theft', 'lost', 'stolen'], pres: ['free admission', 'a guided tour', 'a day trip', 'a gift shop', 'a souvenir', 'a snack', 'a deckchair', 'a season', 'a guidebook', 'a fridge magnet'] },
    { q: 'Lesquels parlent du vent ?', famille: 'Nature', themes: ['imprevus', 'visites-loisirs'], bons: ['a gentle breeze', 'a strong breeze', 'a gale', 'a severe gale', 'a gust of wind', 'It\'s blowing a gale.', 'hurricane force'], pres: ['black ice', 'dense fog', 'a snowdrift', 'a flood warning', 'a heatwave', 'surface water', 'It\'s drizzling.', 'It\'s hailing.', 'a hosepipe ban'] },
    { q: 'Lesquels parlent de froid, de neige ou de glace ?', famille: 'Nature', themes: ['imprevus', 'premiers-contacts'], bons: ['a blizzard', 'a snowdrift', 'black ice', 'It\'s absolutely freezing.', 'It\'s a bit nippy.', 'the snow', 'the ice', 'It\'s sleeting.'], pres: ['a heatwave', 'It\'s boiling in here!', 'dense fog', 'surface water', 'a hosepipe ban', 'a light breeze', 'It\'s drizzling.', 'It\'s very close today.', 'the sun', 'warm'] },
    { q: 'Lesquelles disent que quelque chose ne marche pas ?', famille: 'Vie pratique', themes: ['imprevus', 'logement'], bons: ['The lift is currently out of order.', 'My laptop has frozen.', 'The battery\'s flat.', 'It won\'t start.', 'The boiler\'s packed up.', 'The toilet won\'t flush.', 'The radiator won\'t come on.'], pres: ['Nobody\'s hurt.', 'It\'s actually quite easy.', 'There is a good service on all other lines.', 'I\'d like to stay here.', 'It\'s getting better.', 'Breakfast is served downstairs.', 'That\'s fine by me.', 'The car park is below the hotel.', 'I won\'t be long.', 'Have a safe journey!'] },
    { q: 'Lesquelles entends-tu au téléphone ?', famille: 'Vie pratique', themes: ['telephone-services'], bons: ['For opening times, press one.', 'All our lines are busy.', 'Your call is important to us.', 'Leave your name and number after the beep.', 'I\'m just putting you through.', 'Can I put you on hold?', 'To hear these options again, press star.'], pres: ['Stand clear of the closing doors.', 'Calling at Crewe, Chester and Bangor.', 'Bear right.', 'Please stand back from the platform edge.', 'Fill it up, please.', 'Handle with care.', 'Breakfast is served downstairs.', 'This train terminates here. All change, please.', 'Recalculating.', 'Passengers can now board.'] },
    { q: 'Lesquelles se lisent dans un e-mail professionnel ?', famille: 'Vie pratique', themes: ['telephone-services'], bons: ['Thank you for your email.', 'Please find attached a copy of my passport.', 'I\'d be grateful if you could confirm my booking.', 'Apologies for the late reply.', 'I\'m writing to ask about your prices.', 'Please let me know if you need anything else.'], pres: ['Oops, sorry!', 'Sorry, can I just squeeze past?', 'Hurry, or we\'ll miss it!', 'It\'s boiling in here!', 'I\'m soaked to the skin.', 'Get in, it\'s raining!', 'My neck\'s stiff.', 'There you go.', 'After you.', 'No way!'] },
    { q: 'Lesquels sont des moyens de payer ?', famille: 'Vie pratique', themes: ['telephone-services', 'achats'], bons: ['contactless', 'chip and PIN', 'a debit card', 'a credit card', 'a bank transfer', 'a direct debit', 'a standing order'], pres: ['overdrawn', 'a sort code', 'a current account', 'a savings account', 'the exchange rate', 'a transaction fee', 'proof of postage', 'a customs form', 'a tracking number', 'a username'] },
    { q: 'Quelles lettres riment avec « tea » ?', famille: 'Lire et épeler', themes: ['telephone-services'], bons: ['B for Bravo', 'C for Charlie', 'D for Delta', 'E for Echo', 'G for Golf', 'P for Papa', 'V for Victor'], pres: ['A for Alpha', 'F for Foxtrot', 'H for Hotel', 'I for India', 'J for Juliet', 'K for Kilo', 'L for Lima', 'Q for Quebec', 'R for Romeo', 'U for Uniform', 'Y for Yankee'] },
    { q: 'Lesquels servent à épeler « Scotland » ?', famille: 'Lire et épeler', themes: ['telephone-services', 'visites-loisirs'], bons: ['S for Sierra', 'C for Charlie', 'O for Oscar', 'T for Tango', 'L for Lima', 'A for Alpha', 'N for November', 'D for Delta'], pres: ['K for Kilo', 'Q for Quebec', 'E for Echo', 'I for India', 'J for Juliet', 'Z for Zulu', 'G for Golf', 'M for Mike', 'U for Uniform', 'Y for Yankee'] },
    { q: 'Lesquels sont plus grands que vingt ?', famille: 'Nombres et mesures', themes: [], bons: ['twenty-one', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety', 'a hundred', 'a thousand'], pres: ['three', 'eight', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'] },
    { q: 'Lesquels sont des nombres pairs ?', famille: 'Nombres et mesures', themes: [], bons: ['two', 'four', 'six', 'eight', 'ten', 'twelve', 'fourteen', 'sixteen', 'eighteen', 'twenty', 'thirty', 'forty'], pres: ['one', 'three', 'five', 'seven', 'nine', 'eleven', 'thirteen', 'fifteen', 'seventeen', 'nineteen', 'twenty-one', 'a hundred and five'] },
    { q: 'Lesquels disent une place dans un classement ?', famille: 'Nombres et mesures', themes: [], bons: ['first', 'third', 'fifth', 'eighth', 'ninth', 'twelfth', 'twentieth', 'twenty-first'], pres: ['one', 'three', 'five', 'eight', 'nine', 'twelve', 'twenty', 'twenty-one', 'a third', 'three quarters', 'a half'] },
    { q: 'Lesquels mesurent une longueur ou une distance ?', famille: 'Nombres et mesures', themes: [], bons: ['an inch', 'a foot', 'a yard', 'a mile'], pres: ['an ounce', 'a stone', 'half a pint', 'a pint', 'a gallon', 'minus five', 'zero degrees', 'twelve degrees', 'ten per cent', 'a half', 'thirty miles an hour'] },
    { q: 'Lesquels sont des sommes d’argent ?', famille: 'Nombres et mesures', themes: [], bons: ['fifty p', 'four pounds fifty', 'one thousand two hundred pounds', 'a fiver', 'a tenner', 'twenty quid'], pres: ['three point five', 'a half', 'a third', 'three quarters', 'ten per cent', 'two plus three', 'nine minus four', 'six times two', 'an ounce', 'a stone', 'a gallon'] },
    { q: 'Lesquels sont plus petits que 1 ?', famille: 'Nombres et mesures', themes: [], bons: ['a half', 'a third', 'a quarter', 'three quarters', 'zero'], pres: ['three point five', 'two', 'ten', 'a hundred', 'two plus three', 'nine minus four', 'six times two', 'eight divided by four', 'twenty-one', 'a thousand', 'a million'] },
    { q: 'Lesquels sont des mois ?', famille: 'Heure et calendrier', themes: [], bons: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], pres: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'spring', 'autumn', 'a week', 'a year'] },
    { q: 'Lesquels sont des jours de la semaine ?', famille: 'Heure et calendrier', themes: [], bons: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], pres: ['January', 'March', 'April', 'June', 'August', 'October', 'December', 'summer', 'winter', 'midday', 'midnight'] },
    { q: 'Lesquels durent trente et un jours ?', famille: 'Heure et calendrier', themes: [], bons: ['January', 'March', 'May', 'July', 'August', 'October', 'December'], pres: ['April', 'June', 'September', 'November', 'February', 'a day', 'a week', 'a weekend', 'a year', 'summer', 'winter'] },
    { q: 'Lesquels tombent en décembre ou en janvier ?', famille: 'Heure et calendrier', themes: [], bons: ['New Year\'s Day', 'the second of January', 'Christmas Day', 'Boxing Day', 'Hogmanay', 'Burns Night'], pres: ['St Patrick\'s Day', 'Good Friday', 'Easter Monday', 'the early May bank holiday', 'the spring bank holiday', 'the summer bank holiday', 'St Andrew\'s Day', 'Valentine\'s Day', 'Bonfire Night', 'Pancake Day', 'Remembrance Sunday'] },
    { q: 'Lesquels tombent entre mai et août ?', famille: 'Heure et calendrier', themes: [], bons: ['the early May bank holiday', 'the spring bank holiday', 'the Battle of the Boyne', 'the summer bank holiday', 'Trooping the Colour', 'Wimbledon', 'the Notting Hill Carnival'], pres: ['New Year\'s Day', 'the second of January', 'St Patrick\'s Day', 'St Andrew\'s Day', 'Christmas Day', 'Boxing Day', 'Hogmanay', 'Burns Night', 'Valentine\'s Day', 'Bonfire Night', 'Remembrance Sunday'] },
    { q: 'Lesquels sont plus grands que cinquante ?', famille: 'Nombres et mesures', themes: [], bons: ['sixty', 'seventy', 'eighty', 'ninety', 'a hundred', 'a hundred and five', 'two hundred', 'a thousand'], pres: ['thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'thirty', 'forty'] },
    { q: 'Lesquels sont dans la table de cinq ?', famille: 'Nombres et mesures', themes: [], bons: ['five', 'ten', 'fifteen', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy'], pres: ['two', 'four', 'six', 'seven', 'eight', 'nine', 'twelve', 'fourteen', 'sixteen', 'seventeen', 'eighteen', 'twenty-one'] },
    { q: 'Lesquels sont des opérations ?', famille: 'Nombres et mesures', themes: [], bons: ['two plus three', 'nine minus four', 'six times two', 'eight divided by four'], pres: ['a half', 'a third', 'a quarter', 'three quarters', 'three point five', 'ten per cent', 'minus five', 'a hundred and five', 'twenty-one', 'two thousand five hundred'] },
    { q: 'Lesquelles sont entre neuf et dix heures ?', famille: 'Heure et calendrier', themes: [], bons: ['five past nine', 'ten past nine', 'quarter past nine', 'twenty past nine', 'half past nine', 'twenty-five to ten', 'quarter to ten', 'five to ten'], pres: ['midday', 'midnight', 'seven in the morning', 'seven in the evening', 'half an hour', 'a quarter of an hour', 'an hour', 'a minute', 'a second'] },
    { q: 'Lesquels sont des moments de la journée ?', famille: 'Heure et calendrier', themes: [], bons: ['morning', 'afternoon', 'evening', 'night', 'midday', 'midnight'], pres: ['Monday', 'Friday', 'Sunday', 'January', 'April', 'a week', 'a weekend', 'a month', 'a year', 'spring', 'autumn'] },
    { q: 'Quels mois ont exactement trente jours ?', famille: 'Heure et calendrier', themes: [], bons: ['April', 'June', 'September', 'November'], pres: ['January', 'February', 'March', 'May', 'July', 'August', 'October', 'December', 'a week', 'a year'] },
    { q: 'Quelles lettres se prononcent en commençant par « è » ?', famille: 'Lire et épeler', themes: ['telephone-services'], bons: ['F for Foxtrot', 'L for Lima', 'M for Mike', 'N for November', 'S for Sierra', 'X for X-ray'], pres: ['B for Bravo', 'C for Charlie', 'D for Delta', 'G for Golf', 'J for Juliet', 'K for Kilo', 'P for Papa', 'Q for Quebec', 'R for Romeo', 'T for Tango', 'Y for Yankee'] },
    { q: 'Lesquels contiennent quelque chose à manger ?', famille: 'Les indispensables', themes: ['achats'], bons: ['a loaf of bread', 'a slice of toast', 'a knob of butter', 'a jar of jam', 'a packet of crisps', 'a bag of sweets', 'a bar of chocolate', 'a bunch of grapes'], pres: ['a tube of toothpaste', 'a bunch of flowers', 'a sheet of paper', 'a cup of tea', 'a pot of tea', 'a glass of water', 'a jug of tap water', 'a bottle of red wine', 'a can of lemonade', 'a carton of orange juice'] },
  ];
  const groups = new Map(), words = new Map();
  function pool(list, sauf = []) {
    const out = new Map();
    for (const code of list || []) {
      const [name, sign] = code.split('='), rows = sign ? groups.get(name)?.filter(r => r.signe.startsWith(sign)) || [] : groups.get(code) || [words.get(code)];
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
  };
  // Les autres tableaux (1er janvier 2027, demande de CilMac) : une seule fabrique de questions, réglée ici quand le sens ne suffit pas.
  // champ : ce qu'on fait trouver ; repere : on montre la première colonne ; lire : texte montré même au niveau moyen ; dictee : au niveau difficile, on écrit ce qu'on entend ; sauf : lignes laissées de côté ; famille : lignes jamais opposées.
  const REGLES = {
    'sous-entendus': { ask: 'Que faut-il comprendre ?', champ: 'signe', dictee: true }, 'gb-us': { ask: 'C’est de l’américain. Que dit un Britannique ?', repere: true, champ: 'en' }, textos: { ask: 'Que veut dire cette abréviation ?', repere: true, champ: 'en' },
    bieres: { ask: 'Qu’est-ce que c’est ?' }, fromages: { ask: 'Qu’est-ce que c’est ?' }, 'plats-decodes': { ask: 'Qu’est-ce que c’est ?' }, 'desserts-decodes': { ask: 'Qu’est-ce que c’est ?' }, 'oeufs-facons': { ask: 'Qu’est-ce que c’est ?' },
    'petits-pains': { ask: 'Où appelle-t-on ainsi un petit pain ?', champ: 'signe', sauf: ['a bread roll', 'a bacon butty', 'a bacon sarnie', 'a doorstep sandwich'] }, 'quatre-nations': { ask: 'De quelle nation est-ce ?', champ: 'signe', sauf: ['the Union Jack'] },
    'villes-pieges': { ask: 'Comment se dit ce nom ?', lire: true, dictee: true }, 'lire-les-lieux': { ask: 'Que raconte cette partie du nom ?', repere: true, dictee: true }, habitants: { ask: 'D’où vient cette personne ?', champ: 'signe' },
    histoire: { ask: 'En quelle année ?', champ: 'signe', sauf: ['the Victorian era'] }, traditions: { ask: 'Qu’est-ce que c’est ?' }, emotions: { famille: r => r.signe.split(',')[0] }
  };
  // Lignes d'un même tableau trop proches pour être opposées : l'une serait juste à la place de l'autre. Relues une par une.
  const PROCHES = {
    accord: [['Absolutely!', 'Definitely.', "I couldn't agree more."], ["I'm afraid I don't agree.", "I don't really think so.", "I'm not sure about that."], ['Not at all.', 'No way!']],
    'sous-entendus': [['It could be better.', "It's not really my cup of tea.", "I'm a bit disappointed.", "It's quite good."], ["I'll bear it in mind.", "I'll see what I can do, but I can't promise."], ["Things aren't ideal.", "We've got a slight problem."], ["That's a brave decision.", "That's an interesting idea.", 'With the greatest respect, I disagree.']],
    sorry: [['Oops, sorry!', 'Sorry!']], politesse: [['Would you mind shutting the door?', 'Could you possibly shut the door?', 'Could you shut the door, please?'], ['Can I get a coffee, please?', 'Could I have a coffee, please?', "I'd like a coffee, please."]],
    textos: [['later', 'talk to you later', 'be right back'], ['please', 'please reply']], courrier: [['Dear Sir or Madam,', 'Dear Mr Evans,'], ['Yours faithfully,', 'Yours sincerely,', 'Kind regards,', 'All the best,', 'Lots of love,']],
    bieres: [['bitter', 'best bitter', 'real ale', 'IPA'], ['golden ale', 'pale ale', 'IPA', 'lager', 'real ale'], ['porter', 'stout', 'mild', 'real ale'], ['dry cider', 'scrumpy', 'sweet cider']], fromages: [['mild Cheddar', 'mature Cheddar', 'extra mature Cheddar'], ['Stilton', 'Shropshire Blue'], ['Cheshire', 'Wensleydale', 'Caerphilly']],
    'noms-repas': [['dinner', 'tea', 'high tea', 'a light supper'], ['dinner', 'a packed lunch', 'a meal deal']], 'petits-pains': [['a bap', 'a batch']], allergies: [['tree nuts', 'may contain nuts'], ['suitable for vegetarians', 'plant-based']],
    'pays-noms': [['England', 'the Midlands', 'the Home Counties', 'the West Country', 'the North']], 'lire-les-lieux': [['Nottingham', 'Brighton', 'Whitby', 'Scunthorpe', 'Norwich'], ['Bournemouth', 'Aberdeen', 'Inverness'], ['Westminster', 'Llandudno'], ['Manchester', 'Canterbury'], ['Liverpool', 'Loch Lomond']],
    habitants: [['a Londoner', 'a Cockney'], ['a Scouser', 'a Liverpudlian']], ecole: [['a private school', 'a public school'], ['a state school', 'a grammar school'], ['secondary school', 'sixth form']],
    caractere: [['kind', 'thoughtful', 'generous', 'easy-going'], ['unkind', 'selfish', 'grumpy', 'short-tempered'], ['cheerful', 'easy-going', 'outgoing', 'chatty'], ['fussy', 'narrow-minded', 'stubborn'], ['quiet', 'shy', 'modest'], ['witty', 'cheeky', 'big-headed'], ['honest', 'reliable']],
    emotions: [['upset', 'annoyed', 'angry', 'gutted'], ['nervous', 'uncomfortable', 'embarrassed'], ['gutted', 'a bit down']], apparence: [["She's well built.", "He's a bit overweight."]], 'etapes-vie': [['middle age', 'a pensioner']],
    relations: [['a colleague', 'a workmate'], ['a close friend', 'a mate', 'an acquaintance'], ['a partner', 'a boyfriend or girlfriend', 'a husband', 'a wife', 'my other half', 'a fiancé or fiancée'], ["They've split up.", "We've fallen out.", 'divorced']],
    compliments: [["You've done a great job.", "That's so clever!"], ['You look great.', 'That colour really suits you.']], 'billets-train': [['a Super Off-Peak ticket', 'an Off-Peak ticket'], ['a day return', 'an open return', 'a day ticket']],
    'routes-vitesses': [['a speed camera', 'average speed check'], ['a built-up area', 'a built-up area in Wales', 'a residential street']], gps: [['Keep in the left-hand lane.', 'Get in lane.'], ['Turn around when possible.', 'Go all the way round.']], 'se-garer': [['a red route', 'zigzag lines', 'double yellow lines']],
    'qui-soigne': [['a GP surgery', 'an out-of-hours GP'], ['a minor injuries unit', 'an urgent treatment centre', 'A&E']], 'payer-banque': [['a standing order', 'a bank transfer']], 'etiquettes-dates': [['best before', 'best before end'], ['use by', 'display until']],
    'types-logement': [['a studio flat', 'a bedsit'], ['a cottage', 'a bungalow'], ['a terraced house', 'an end-of-terrace', 'a semi-detached house']], formulaires: [['first name', 'middle name'], ['block capitals', 'tick the box']], 'ca-marche-plus': [["The tap's dripping.", "There's water coming through the ceiling."]],
    pluie: [["It's pouring.", "It's bucketing down.", "It's chucking it down.", "It's raining steadily."], ["It's spitting.", "It's drizzling.", "It's mizzling."], ["It's only a shower.", "It's raining on and off.", 'We got caught in a downpour.']],
    'parler-du-temps': [["Lovely day, isn't it?", 'What a glorious morning!'], ["It's a bit grey out there.", "Miserable weather, isn't it?"], ["It's a bit nippy.", "It's absolutely freezing."], ["It's very close today.", "It's boiling in here!"]],
    vent: [['a light breeze', 'a gentle breeze', 'a moderate breeze', 'a fresh breeze', 'a strong breeze', 'a near gale'], ['a gale', 'a severe gale', 'a storm', 'a violent storm', "It's blowing a gale.", 'a gust of wind']], 'alertes-meteo': [['a flood alert', 'a flood warning']],
    relief: [['a valley', 'a dale', 'a cwm'], ['a hill', 'the downs'], ['a mountain', 'a fell', 'a moor']], eaux: [['a puddle', 'a pond'], ['a lake', 'a reservoir', 'a pond'], ['a cove', 'a bay']], 'petites-betes': [["I've been stung by a wasp.", "I've been bitten all over."]]
  };
  const DOUBLES = { "N/A, not applicable": ['N/A', 'not applicable'], 'the United Kingdom, the UK': ['the United Kingdom', 'the UK'] };   // deux façons de dire sur la même ligne
  const meaning = r => plainText(r.fr.split(/[,(:]/)[0]), ruleOf = id => REGLES[id] || {};
  const field = (id, lv) => id === 'textos' && lv === 'facile' ? 'fr' : ruleOf(id).champ || 'fr';
  function tooClose(id, a, b, f) {
    const c = ruleOf(id);
    return a.en === b.en || a[f] === b[f] || (f !== 'signe' && meaning(a) === meaning(b)) || Boolean(c.famille && c.famille(a) === c.famille(b)) || (PROCHES[id] || []).some(l => l.includes(a.en) && l.includes(b.en));
  }
  const usable = id => table(id).lignes.filter(r => !ruleOf(id).sauf?.includes(r.en));
  const wordCount = t => t.split(/\s+/).length, isSentence = r => /[.?!,]$/.test(r.en);
  function general(id, lv) {
    const c = ruleOf(id), all = usable(id);
    if (lv === 'difficile') {
      // Mot : on l'écrit d'après le français. Phrase, expression longue, ou mot que le français trahirait : on écrit ce qu'on entend.
      const r = pick(all.filter(r => wordCount(r.en) < 10)), word = plainText(r.en), given = plainText(r.fr).includes(word) || plainText(r.signe).includes(word);
      if (c.dictee || isSentence(r) || wordCount(r.en) > 4 || given) return { ask: 'Écoute, puis écris ce que tu entends.', say: r.en, typed: 'texte', accept: t => plainText(t) === word, solution: r.en, row: r };
      const also = [r.en.replace(/^to /, ''), ...(DOUBLES[r.en] || []), ...(/, or /.test(r.en) || ['metiers', 'relations'].includes(id) ? r.en.split(/,? or /) : [])];
      return written(id === 'gb-us' ? 'Écris-le comme un Britannique.' : 'Écris-le en anglais.', [r.fr, ...(/^\d+$/.test(r.signe) || plainText(r.signe) === plainText(r.fr) ? [] : [r.signe])].join(' · '), r, also);
    }
    const f = field(id, lv), r = pick(all), at = all.indexOf(r), others = shuffle(all.filter(x => x !== r && !tooClose(id, r, x, f))).filter((x, i, l) => l.findIndex(y => y[f] === x[f]) === i);
    const close = lv === 'facile' ? shuffle(others) : shuffle(others.sort((a, b) => Math.abs(all.indexOf(a) - at) - Math.abs(all.indexOf(b) - at)).slice(0, 7));
    const shown = c.repere ? { cue: id === 'lire-les-lieux' ? `${r.signe} · ${r.en}` : r.signe } : lv === 'facile' || c.lire ? { show: r.en } : { say: r.en };
    return { ask: c.ask || 'Qu’est-ce que ça veut dire ?', ...shown, ...choices(r[f], close.map(x => x[f]), lv === 'facile' ? 3 : 4, f === 'en' ? 'en-GB' : 'fr'), row: r };
  }
  const question = (id, lv) => ({ type: 'eclair', table: id, ...(QUESTIONS[id] ? QUESTIONS[id](lv) : general(id, lv)), done: false, ok: false });
  // « Prononciation » attend que CilMac ait écouté la voix. Nombres et calendrier : à sa demande (1er janvier 2027), seulement quand on les choisit, jamais avec « Tout le Guide ».
  const SANS_EXERCICE = ['Prononciation'], SUR_DEMANDE = ['Nombres et mesures', 'Heure et calendrier'];
  // Tableaux de chaque thème (une situation du Guide) : « Tableaux éclair » et leurs phrases. Chaque tableau interrogé est dans au moins un thème.
  const TABLEAUX_DU_THEME = {
    'premiers-contacts': ['toutes-faites', 'sorry', 'politesse', 'petits-mots', 'parler-du-temps', 'sous-entendus', 'questionner', 'accord', 'emotions', 'compliments', 'faux-amis'],
    'se-presenter': ['metiers', 'situation-travail', 'relations', 'etapes-vie', 'caractere', 'apparence', 'habitants', 'ecole', 'ed-ing', 'frequence', 'durees', 'pays-noms', 'quatre-nations', 'gb-us'],
    'invitations': ['accord', 'compliments', 'noms-repas', 'the', 'traditions', 'noel', 'textos', 'situer-temps', 'sous-entendus', 'desserts-decodes'],
    'transports': ['billets-train', 'annonces', 'monter-descendre', 'aeroport', 'louer-voiture', 'carburant', 'routes-vitesses', 'se-garer', 'panne', 'gps'],
    'en-ville': ['espace', 'gps', 'passages-pietons', 'panneaux', 'villes-pieges', 'lire-les-lieux', 'se-garer'],
    'pub-restaurant': ['commander-pub', 'bieres', 'cuissons', 'plats-decodes', 'desserts-decodes', 'fromages', 'oeufs-facons', 'allergies', 'pommes-de-terre', 'petits-pains', 'noms-repas', 'the'],
    'logement': ['types-logement', 'ca-marche-plus', 'taches-maison', 'lavage-etiquettes', 'noms-repas'],
    'achats': ['quantites', 'etiquettes-dates', 'argent-familier', 'payer-banque', 'petits-pains', 'fromages', 'gb-us'],
    'visites-loisirs': ['traditions', 'histoire', 'quatre-nations', 'institutions', 'pays-noms', 'randonnee', 'chemins', 'relief', 'eaux', 'oiseaux', 'animaux-sauvages', 'petites-betes', 'arbres-fleurs', 'ferme', 'cris'],
    'sante': ['qui-soigne', 'decrire-douleur', 'allergies', 'petites-betes'],
    'imprevus': ['panne', 'ca-marche-plus', 'alertes-meteo', 'qui-soigne', 'panneaux', 'formulaires', 'pluie', 'vent'],
    'telephone-services': ['serveur-vocal', 'epeler', 'envoyer-courrier', 'payer-banque', 'formulaires', 'courrier', 'abreviations', 'textos']
  };
  // Le choix est une situation, une sorte de mots (« mots: » puis la famille de tableaux) ou rien : tout le Guide.
  const sorts = () => [...new Set(tables.map(t => t.famille))].filter(f => f && !SANS_EXERCICE.includes(f)), sortOf = where => where.startsWith('mots:') ? where.slice(5) : '';
  const askable = where => tables.filter(t => !SANS_EXERCICE.includes(t.famille) && (sortOf(where) ? t.famille === sortOf(where) : where ? TABLEAUX_DU_THEME[where].includes(t.id) : !SUR_DEMANDE.includes(t.famille))).map(t => t.id);

  // ——— Phrases à trous et phrase en désordre ———
  // Une seule phrase, 3 à 14 mots, sans points de suspension ; la première place trouvée sert de lien.
  const themeName = x => situations.find(s => s.id === x.place)?.titre || sortOf(x.place) || 'Tout le Guide';
  const place = () => { const v = String(settings.guideSituation || ''); return situations.some(s => s.id === v) || sorts().includes(sortOf(v)) ? v : ''; };
  // Une sorte de mots n'a ni réplique ni dialogue, et pas toujours assez de phrases : ces exercices sont alors masqués ; ouverts par un lien, ils prennent tout le Guide.
  const offers = kind => !sortOf(place()) || (PAGES[kind].talk ? false : !PAGES[kind].phrases || candidates(kind, level(), place()).length >= PAGES[kind].n);
  const placeFor = kind => offers(kind) ? place() : '';
  function collect(json) {
    const out = new Map(), add = (r, page, titre) => { const n = r.en.split(/\s+/).length; if (!out.has(r.en) && n > 2 && n < 15 && !/[.?!…].*[\p{L}\d]|[…"“/()]/u.test(r.en)) out.set(r.en, { row: r, page, titre }); };
    for (const s of situations) for (const r of [...s.essentiel, ...s.patrons.flatMap(p => p.exemples), ...s.reponses.flatMap(r => [r, ...r.reponses]), ...s.problemes, ...s.dialogues.flatMap(d => d.repliques)]) add(r, s.id, s.titre);
    for (const p of json?.grammaire || []) for (const r of p.phrases) add(r, 'grammaire', 'Grammaire pour parler');
    for (const t of json?.tableaux || []) if (!SANS_EXERCICE.includes(t.famille)) for (const r of t.lignes) if (/[.?!]$/.test(r.en)) add(r, `table:${t.id}`, t.titre);   // phrases des tableaux
    return [...out.values()];
  }
  // Mots de grammaire où un francophone hésite, avec des choix faux dans la phrase ; `sauf` : suites où l'un des choix passerait.
  const HESITE = {
    to: [['at', 'of', 'on'], /^((the )?(left|right)\b|an open-air play|the (lake|skin)\b)/], at: [['to', 'of', 'with'], /^(a charity shop|oxford circus|the lights)\b/], in: [['of', 'to', 'with'], /^(cash|the bill|the room|a red jacket|it|no time|the left-hand lane|the lock|the queue|the cake)\b/], on: [['of', 'with', 'by'], /^([.?!,]|(the )?(river|sea|coast|corner|a40|a9|motorway|central line)\b|(tuesday|me|table|the table|well|all other lines|at victoria|a lead)\b)/], for: [['since', 'by', 'at'], /^(dinner|leeds|opening times)\b/],
    from: [['of', 'since', 'by'], /^the platform/], with: [['of', 'by', 'at'], /^you in\b/], of: [['to', 'at', 'by'], /^(the emergency|you\b)/], by: [['of', 'since', 'from'], /^(the main gate|me\b)/],
    do: [['does', 'are', 'have'], /^([.?!,]|this\b|it\b|if\b)/], does: [['do', 'is', 'has']], did: [['were', 'are', 'have'], /^\S+ (come|put|cut|hurt|let|set|shut|run|read)\b/], is: [['are', 'does', 'am']], are: [['is', 'do', 'am'], /^a lot of/], was: [['were', 'did', 'are']], were: [['was', 'did', 'is'], /^you\b/],
    have: [['has', 'are', 'be'], /^([.?!,]|gone\b)/], has: [['have', 'is', 'does'], /^(gone|frozen|tripped)\b/], "don't": [["doesn't", "aren't", "haven't"], /^[.?!,]/], "doesn't": [["don't", "isn't", "hasn't"]], "didn't": [["weren't", "aren't", "haven't"], /^(come|put|cut|hurt|let|set|shut|run|read)\b/],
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
  // Autres ordres tout aussi justes, pour les phrases des tableaux : relus un par un.
  const AUTRES_ORDRES = {
    "Where do I drop the car off?": ["where do i drop off the car"],
    "It's actually quite easy.": ["actually it's quite easy"],
    "I work from home on Fridays.": ["on fridays i work from home"],
    "I study English every day.": ["every day i study english"],
    "It sometimes snows in April.": ["sometimes it snows in april", "it snows sometimes in april", "in april it sometimes snows", "in april it snows sometimes"],
    "We usually eat at seven.": ["usually we eat at seven"],
    "There's a tram every ten minutes.": ["every ten minutes there's a tram"],
    "It rained during the night.": ["during the night it rained"],
    "We met ten years ago.": ["ten years ago we met"],
    "He visits three times a year.": ["three times a year he visits"],
    "We meet twice a month.": ["twice a month we meet"],
    "We're leaving on Friday.": ["on friday we're leaving"],
    "We're coming back in June.": ["in june we're coming back"],
    "He's out of work at the moment.": ["at the moment he's out of work"],
    "I was awake all night.": ["all night i was awake"],
    "I'm off this week.": ["this week i'm off"],
    "It started last night.": ["last night it started"],
    "I'm retiring next year.": ["next year i'm retiring"],
    "The lift is currently out of order.": ["currently the lift is out of order", "the lift is out of order currently"],
    "Our offices are now closed.": ["our offices are closed now", "now our offices are closed"],
    "It's very close today.": ["today it's very close"],
    "He's very smart today.": ["today he's very smart"],
    "I always have tea in the morning.": ["in the morning i always have tea"],
    "We go there now and then.": ["now and then we go there"],
    "Go straight on at the lights.": ["at the lights go straight on"],
    "Turn around when possible.": ["when possible turn around"],
    "In three hundred yards, turn left.": ["turn left in three hundred yards"],
    "At the roundabout, take the second exit.": ["take the second exit at the roundabout"],
    "For opening times, press one.": ["press one for opening times"],
    "To hear these options again, press star.": ["press star to hear these options again"],
    "I read while you were asleep.": ["while you were asleep i read"],
    "Let's eat before the film.": ["before the film let's eat"],
    "To be honest, I'm a bit tired.": ["i'm a bit tired to be honest"],
    "With the greatest respect, I disagree.": ["i disagree with the greatest respect"],
    "By the way, where's Emma?": ["where's emma by the way"],
    "Anyway, I should go.": ["i should go anyway"],
    "I really do like it.": ["i do really like it"],
    "Do you often come here?": ["do you come here often"],
    "We will shortly be arriving at Bath Spa.": ["we will be arriving at bath spa shortly", "shortly we will be arriving at bath spa"],
    "I'll pick you up at six.": ["at six i'll pick you up"],
    "It's raining on and off.": ["it's raining off and on"],
    "With ice and lemon, please.": ["with lemon and ice please", "please with lemon and ice"],
    "Leave your name and number after the beep.": ["leave your number and name after the beep", "after the beep leave your name and number"],
    "He's got a beard and a moustache.": ["he's got a moustache and a beard"],
    "There's a café on the corner.": ["on the corner there's a café"],
    "It's between the bakery and the chemist's.": ["it's between the chemist's and the bakery"],
    "Is it an automatic or a manual?": ["is it a manual or an automatic"],
    "He's sitting an exam tomorrow.": ["tomorrow he's sitting an exam"],
    "They spent eighteen months in London.": ["in london they spent eighteen months"],
    "Calling at Crewe, Chester and Bangor.": ["calling at chester crewe and bangor", "calling at crewe bangor and chester", "calling at bangor crewe and chester", "calling at bangor chester and crewe", "calling at chester bangor and crewe"]
  };
  // Ordres acceptés : celui du Guide, la formule de politesse ou le « si » à l'autre bout de la phrase, et please au début ou à la fin.
  function orders(p) {
    const parts = p.row.en.split(/,\s+/).map(x => wordsOf(x)), all = wordsOf(p.row.en), out = new Set([all.join(' ')]);
    const moves = x => /^(sorry|i'm sorry|excuse me|thank you|thanks|if) ?/i.test(straight(x.join(' ')));
    if (parts.length > 1 && moves(parts[0])) out.add([...parts.slice(1), parts[0]].flat().join(' '));
    if (parts.length > 1 && moves(parts.at(-1))) out.add([parts.at(-1), ...parts.slice(0, -1)].flat().join(' '));
    const at = all.findIndex(w => w.toLowerCase() === 'please');
    if (at >= 0) { const rest = all.filter((_, i) => i !== at); out.add(['please', ...rest].join(' ')); out.add([...rest, 'please'].join(' ')); }
    for (const x of AUTRES_ORDRES[p.row.en] || []) out.add(x);
    return new Set([...out].map(x => x.toLowerCase()));
  }
  function puzzle(p, lv) {
    const list = wordsOf(p.row.en), here = new Set(list.map(w => straight(w.toLowerCase()))), extra = [];
    if (lv === 'difficile') for (const w of shuffle([...new Set([...here].flatMap(w => Object.hasOwn(HESITE, w) ? HESITE[w][0] : []).concat('since', 'does', 'at', 'of'))])) if (extra.length < 2 && !here.has(w)) extra.push(w);
    let tiles = shuffle([...list, ...extra]); for (let i = 0; i < 9 && orders(p).has(tiles.join(' ').toLowerCase()); i++) tiles = shuffle(tiles);
    return { type: 'ordre', ask: lv === 'difficile' ? 'Écoute, puis reconstruis la phrase. Deux mots sont en trop.' : 'Reconstruis la phrase.', tiles, n: list.length, order: [], end: p.row.en.match(/[?!.]$/)?.[0] || '', ...(lv === 'difficile' ? { say: p.row.en } : { hintFr: p.row.fr }), row: { en: p.row.en, fr: p.row.fr }, src: p, done: false, ok: false };
  }
  const built = x => x.order.map(k => x.tiles[k]);
  const candidates = (kind, lv, where) => { const ids = where && new Set(askable(where).map(id => `table:${id}`)); return sentences.filter(p => (!where || p.page === where || ids.has(p.page)) && (kind === 'ordre' ? fits(p, lv) : hasGap(p, lv))); };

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
  function drawRow(id, lv, used) {
    const old = seen('eclair-lignes'); let best = null, age = Infinity;
    for (let i = 0; i < 40 && age >= 0; i++) { const x = question(id, lv), a = used.has(lineKey(x)) ? 1e6 : old.indexOf(lineKey(x)); if (a < age) { best = x; age = a; } }
    used.add(lineKey(best)); return best;
  }
  // Huit questions ; un petit thème repasse par les mêmes tableaux, jamais par la même ligne.
  function flash(lv) {
    const ids = askable(place()), used = new Set(), out = [];
    while (out.length < PAGES.eclair.n) for (const id of draw('eclair', ids, PAGES.eclair.n - out.length)) out.push(drawRow(id, lv, used));
    return out;
  }
  const lineKey = x => `${x.table}/${x.row.en}`;
  // Une question compte comme vue quand elle s'affiche, pas quand la séance est tirée.
  function mark() {
    const x = current(); if (!x) return;
    const put = (deck, key) => { const l = seen(deck).filter(k => k !== key); l.push(key); settings.guideSeen[deck] = l.slice(-3000); };
    if (session.kind === 'dialogue') put('dialogue', keyOf(session.dialogue));
    else if (session.kind === 'eclair') { put('eclair', x.table); put('eclair-lignes', lineKey(x)); }
    else put(session.kind, x.key);
    save();
  }
  const here = (list, where) => list.filter(x => !where || x.page === where);
  const build = (kind, lv) => { const list = draw(kind, here(kind === 'repondre' ? replies : dialogues, placeFor(kind)), PAGES[kind].n); playing = kind === 'dialogue' ? list[0] : null; return playing ? talk(playing, lv) : list.map(p => ({ ...reply(p, lv), key: keyOf(p) })); };
  let playing = null;
  function start(kind) {
    const lv = level(), where = placeFor(kind);
    session = { kind, level: lv, place: where, index: 0, items: PAGES[kind].talk ? build(kind, lv) : PAGES[kind].phrases ? draw(kind, candidates(kind, lv, where), PAGES[kind].n).map(p => ({ ...(kind === 'ordre' ? puzzle(p, lv) : hole(p, lv)), key: keyOf(p) })) : kind === 'tri' ? draw('tri', CONSIGNES.filter(c => sortOf(where) ? c.famille === sortOf(where) : where ? c.themes.includes(where) : !SUR_DEMANDE.includes(c.famille) || c.themes.length), PAGES.tri.n).map(c => ({ ...grid(c, lv), key: keyOf(c) })) : flash(lv) };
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
  const seePhrase = p => p.page?.startsWith('table:') ? `<a href="#guide/tableaux/gp-tableaux-${p.page.slice(6)}">Voir le tableau « ${esc(p.titre)} » →</a>` : p.row.id ? `<a href="#guide/${p.page}/${p.row.id}">Voir la phrase dans le Guide →</a>` : '';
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
    return `<p class="gq-progress">${s.redo ? 'Mes erreurs · ' : ''}${tri ? 'Grille' : x.label || (x.src ? 'Phrase' : 'Question')} ${s.index + 1} sur ${n} · ${esc(tri ? themeName(s) : x.src ? x.src.titre : table(x.table).titre)}<span class="gq-bar" aria-hidden="true"><span style="width:${Math.round(100 * s.index / n)}%"></span></span></p>
      <h2 id="gq-title" tabindex="-1">${esc(tri ? x.q : x.ask)}</h2>${tri && !x.done ? `<p class="gq-help">${s.level === 'difficile' ? 'À toi de trouver combien il y en a.' : `Il y en a ${x.n}.`}</p>` : ''}${tri ? drawGrid(x) : x.type === 'ordre' ? drawOrder(x) : x.label ? drawTalk(x) : drawQuestion(x)}${earlier(x)}`;
  }
  // La page : render() continue la séance en cours, sauf si le niveau a changé ou si elle est finie.
  function render(id) {
    if (!session || session.kind !== id || session.level !== level() || session.place !== placeFor(id) || finished()) start(id);
    return { titre: PAGES[id].titre, pill: `${levelName(session.level)} · ${esc(themeName(session))}`, lead: PAGES[id].lead, body: `<section class="gp-section gq" id="gq-root">${body()}</section>`,
      about: `<p>${PAGES[id].talk ? 'Les questions, les réponses et les dialogues viennent des situations du Guide. Dans « Que réponds-tu ? », les répliques hors sujet ont été écrites pour l’exercice. Quand tu dis une réplique de tête, c’est toi qui juges : plusieurs formulations sont possibles.' : PAGES[id].phrases ? 'Les phrases viennent des situations et de la grammaire du Guide, et de ses tableaux. Pour l’ordre, « please », « sorry » ou « excuse me » peuvent changer de place ; si un autre ordre te paraît juste, tu peux le compter bon.' : id === 'tri' ? 'Les mots viennent du vocabulaire et des tableaux du Guide. Ceux qui prêtent à discussion ont été écartés : la tomate, par exemple, n’est ni dans les fruits ni dans les légumes.' : 'Les questions viennent des tableaux du Guide, sauf ceux de prononciation ; les nombres et le calendrier n’y sont que si tu les choisis comme thème. Aux niveaux Moyen et Difficile, des heures, des nombres, des prix et des dates sont alors aussi fabriqués selon les mêmes règles. Les lignes trop proches l’une de l’autre ne sont jamais opposées. Au niveau Difficile, si une autre réponse te paraît juste, tu peux la compter bonne.'}</p>` };
  }
  const levels = () => `<fieldset class="gq-levels"><legend>Niveau</legend><div role="group">${LEVELS.map(([k, name]) => `<button type="button" data-gq-level="${k}" aria-pressed="${level() === k}">${name}</button>`).join('')}</div><p role="status">${LEVELS.find(l => l[0] === level())[2]}</p></fieldset>`;
  // Menu « Thème » en cascade : tout le Guide, ou une branche à déplier, une seule à la fois ; le nom choisi reste écrit sur sa branche.
  const option = (value, name) => `<button type="button" data-gq-place="${esc(value)}" aria-pressed="${place() === value}">${esc(name)}</button>`;
  const branch = (titre, list) => { const on = list.find(([v]) => v === place()); return `<details class="gq-branch" name="gq-branch"><summary>${titre}${on ? ` <span>${esc(on[1])}</span>` : ''}</summary><div>${list.map(o => option(...o)).join('')}</div></details>`; };
  const picker = () => `<details class="gq-theme" id="gq-theme"><summary>Thème <b>${esc(themeName({ place: place() }))}</b></summary><div class="gq-tree">${option('', 'Tout le Guide')}${branch('Par situation', situations.map(s => [s.id, s.titre]))}${branch('Par sorte de mots', sorts().map(f => [`mots:${f}`, f]))}</div></details>`;
  // Les exercices du thème choisi ; refaits sans toucher au menu quand le choix change.
  const SECTIONS = [['La conversation', ['repondre', 'dialogue'], ['sable', 'lavande']], ['Les phrases', ['trous', 'ordre'], ['bleu', 'rose']], ['Les mots et les tableaux', ['tri', 'eclair'], ['peche', 'lavande']]];
  let drawCard = null;
  const cards = () => SECTIONS.map(([titre, ids, tints]) => { const list = ids.map((id, i) => offers(id) ? drawCard(id, PAGES[id].titre, PAGES[id].card, tints[i]) : '').join(''); return list && `<h2 class="gq-group">${titre}</h2><div class="gp-cards gp-tools">${list}</div>`; }).join('');
  const home = card => { drawCard = card; return `${levels()}${picker()}<div id="gq-cards">${cards()}</div>`; };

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
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-gq-place]'); if (!b) return;
    settings.guideSituation = b.dataset.gqPlace; save();
    document.querySelector('#gq-theme').outerHTML = picker(); document.querySelector('#gq-cards').innerHTML = cards();
    const top = document.querySelector('#gq-theme summary'); top.focus({ preventScroll: true }); top.scrollIntoView({ block: 'nearest' });
  });
  document.addEventListener('input', e => { if (e.target.id === 'gq-answer' && current()) current().answer = e.target.value; });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'gq-answer' && !e.isComposing) { e.preventDefault(); act('check', NaN, e.target.value); } });

  function load(json) {
    themes = json?.themes || []; tables = json?.tableaux || []; situations = json?.situations || []; session = null; groups.clear(); words.clear();
    for (const t of themes) t.groupes.forEach((g, i) => { groups.set(`${t.id}-${i + 1}`, g.lignes); g.lignes.forEach(r => { if (!words.has(r.en)) words.set(r.en, r); }); });
    for (const t of tables) if (!SANS_EXERCICE.includes(t.famille)) { groups.set(`@${t.id}`, t.lignes); t.lignes.forEach(r => { if (!words.has(r.en)) words.set(r.en, r); }); }
    replies = situations.flatMap(s => s.reponses.filter(r => HORS_SUJET[r.en]).map(r => ({ row: r, answer: r.reponses[0], page: s.id, titre: s.titre })));
    dialogues = situations.flatMap(s => s.dialogues.map(d => ({ ...d, page: s.id })));
    sentences = collect(json); lower = new Set(sentences.flatMap(p => p.row.en.split(/\s+/).slice(1).map(bareWord)).filter(w => w && w === w.toLowerCase()).concat("ah excuse here hi yeah how's oh actually maybe nothing perfect something's which when whereabouts great where's cheers leek they're unexpected entry you'll stalls someone's here's nothing's who's hold why those they've it'll whose what's head let's anyway apologies hurry passengers continue pump enter calls miserable yes".split(' ')));
    nouns = [...themes.flatMap(t => t.groupes.map(g => [t.id, g])), ...situations.flatMap(s => s.mots.map((g, i) => [`${s.id}-${i}`, g]))].flatMap(([group, g]) => g.lignes.map(r => ({ word: core(r.en), fr: r.fr, group, shape: shape(r) }))).filter(x => /^[a-z]{3,}$/.test(x.word) && !['please', 'and', 'but', 'there'].includes(x.word));
  }
  return { load, has, render, home, arrive: () => { play(); requestAnimationFrame(() => requestAnimationFrame(fit)); }, setLevel: v => { settings.guideLevel = v; save(); }, _test: { reply, talk, again, HORS_SUJET, get replies() { return replies; }, get dialogues() { return dialogues; }, gaps, hole, puzzle, orders, candidates, wordsOf, AUTRES_ORDRES, built, HESITE, CONSIGNES, QUESTIONS, LEVELS, pool, grid, question, usable, tooClose, field, PROCHES, REGLES, TABLEAUX_DU_THEME, askable, sorts, offers, act, start, say, sayRank, sayYear, sayTime, get session() { return session; }, body } };
})();
globalThis.GuideExercices = GuideExercices;
