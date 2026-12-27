'use strict';
/* Rubrique Atelier, conçue de zéro à la demande de CilMac (le modèle japonais n’est pas transposé).
   Principe : uniquement des phrases réelles des leçons, chacune reliée à sa source.
   Lot 1 : choix de l’activité, réglages communs (leçons, nombre de questions), activité « Traduire »
   sur les phrases d’exercice (lignes T01… des leçons) et, au choix (3 décembre 2026, demande de CilMac),
   sur les répliques des dialogues (lignes S01…), ou les deux.
   Lot 2 : activité « Mots », cartes à retourner tirées du vocabulaire des leçons, des expressions de la
   méthode, ou des verbes à particule (23 décembre 2026 : par thème, au lieu des leçons).
   Lot 3 : activité « Écouter », répliques des dialogues des leçons (lignes S01…) entendues sans le texte :
   dictée (écrire l’anglais) ou compréhension (le sens en français), puis révélation et comparaison.
   Lot 4 : activité « Grammaire », sur le contenu des fiches : leurs QCM, et leurs exemples tirés des leçons,
   en phrases à trous (taper le passage ciblé) ou à remettre dans l’ordre (mots du passage mélangés).
   Lot 5 : liste « À revoir » conservée dans le navigateur (settings.atelierReview, une liste d’identifiants par
   activité) : un élément y entre quand il est jugé « à revoir » et en sort quand il est réussi ; l’option
   « Seulement mes éléments à revoir » tire la séance dans cette liste, toutes leçons confondues.
   La séance reste en mémoire pendant la visite ; les réglages sont conservés dans settings.atelier. */
const AtelierView=(()=>{
  const ACTIVITIES=[
    {id:'traduire',title:'Traduire',text:'Les phrases d’exercice et les répliques des leçons : traduire, puis comparer avec la réponse.',ready:true},
    {id:'mots',title:'Mots',text:'Le vocabulaire, les expressions de la méthode et les verbes à particule, en cartes à retourner.',ready:true},
    {id:'ecouter',title:'Écouter',text:'Les répliques des dialogues, à l’oreille : dictée ou compréhension ; et les mots qui se ressemblent.',ready:true},
    {id:'grammaire',title:'Grammaire',text:'Les QCM des fiches, des phrases à trous ou à remettre dans l’ordre, et les verbes irréguliers.',ready:true}
  ];
  const COUNTS=[10,20,30];
  const WORDS={
    vocabulaire:{title:'Vocabulaire des leçons',lessons:true,categoryLabel:'Nature'},
    expressions:{title:'Expressions de la méthode',lessons:true},
    particules:{title:'Verbes à particule',lessons:false,categoryLabel:'Thème'}
  };
  const LISTEN={dictee:'Dictée',sens:'Compréhension',sons:'Sons proches'};
  const SOURCES={exercices:'Exercices',dialogues:'Dialogues',tous:'Les deux'};
  const GRAMMAR={qcm:'QCM des fiches',trous:'Phrases à trous',ordre:'Phrases à remettre dans l’ordre',verbes:'Verbes irréguliers'};
  const ORDER_MAX=10;   // au-delà, le passage est trop long pour être remis en ordre confortablement
  const familyLabel=f=>f==='Premières phrases'?'Construire une phrase simple':f;
  let session=null;      // {items,index,typed,revealed,verdicts,finished}
  let editing=false;     // réglages affichés pendant une séance

  const lessonNumber=id=>Number(String(id).replace(/^N/,''));
  function prefs(){
    const p={activity:'traduire',mode:'upto',from:1,to:10,count:10,direction:'fr-en',source:'exercices',words:'vocabulaire',wordCategory:'',autoplay:true,listen:'dictee',grammar:'qcm',sheets:'all',verbs:'all',sounds:'all',grammarAllLessons:true,reviewOnly:false,...(settings.atelier||{})};
    if(!COUNTS.includes(Number(p.count)))p.count=10;
    if(!WORDS[p.words])p.words='vocabulaire';
    if(!LISTEN[p.listen])p.listen='dictee';
    if(!SOURCES[p.source])p.source='exercices';
    if(!GRAMMAR[p.grammar])p.grammar='qcm';
    if(p.sheets!=='all'&&!sheets().some(f=>f.id===p.sheets||'fam:'+f.famille===p.sheets))p.sheets='all';
    if(p.verbs!=='all'&&!verbGroups()[p.verbs])p.verbs='all';
    if(p.sounds!=='all'&&!SONS_PROCHES.some(g=>g.id===p.sounds))p.sounds='all';
    if(!ACTIVITIES.some(a=>a.id===p.activity&&a.ready))p.activity='traduire';
    return p;
  }
  function setPrefs(change){settings.atelier={...prefs(),...change};save();}

  // Toutes les phrases d’exercice : lignes T01, T02… (T00 est le titre « Exercise 1 - Translate »).
  function exercises(){
    return (data.phrases||[]).filter(p=>/^T\d+$/.test(p.Ligne)&&p.Ligne!=='T00').map(p=>({id:`${p['Leçon']}-${p.Ligne}`,lesson:p['Leçon'],line:p.Ligne,en:p.Anglais,fr:p['Français'],note:p.Note_pedagogique||'',href:`#lecons/${p['Leçon']}/${p.Ligne}`,ref:`Leçon ${lessonNumber(p['Leçon'])} · ${p.Ligne}`}));
  }
  // Répliques des dialogues : lignes S01, S02… (S00 est le titre de la leçon).
  function dialogues(){
    return (data.phrases||[]).filter(p=>/^S\d+$/.test(p.Ligne)&&p.Ligne!=='S00'&&p.Anglais&&p['Français']).map(p=>({id:`${p['Leçon']}-${p.Ligne}`,lesson:p['Leçon'],line:p.Ligne,en:p.Anglais,fr:p['Français'],note:p.Note_pedagogique||'',href:`#lecons/${p['Leçon']}/${p.Ligne}`,ref:`Leçon ${lessonNumber(p['Leçon'])} · ${p.Ligne}`}));
  }
  // Traduire : phrases d’exercice, répliques des dialogues, ou les deux (exercices puis dialogues, dans l’ordre des leçons).
  function translatable(source){return source==='dialogues'?dialogues():source==='tous'?[...exercises(),...dialogues()]:exercises();}
  // Grammaire : fiches dans leur ordre ; QCM tels quels ; exemples avec la position du passage ciblé.
  function sheets(){return [...(data.grammaire?.fiches||[])].sort((a,b)=>(a.ordre??0)-(b.ordre??0));}
  const lessonLink=src=>{const m=String(src||'').match(/^(N\d+)-([ST]\d+)$/);return m?{lesson:m[1],href:`#lecons/${m[1]}/${m[2]}`,ref:`Leçon ${lessonNumber(m[1])} · ${m[2]}`}:null;};
  // Verbes irréguliers : le tableau de la grammaire ; la leçon est celle où le dictionnaire rencontre le verbe.
  const verbGroups=()=>data.grammaire?.tableau_verbes?.groupes||[];
  let verbList=null;
  function verbItems(){
    if(verbList)return verbList;
    const byId=new Map((data.dictionnaire||[]).map(d=>[d.id,d]));
    return verbList=verbGroups().flatMap((g,k)=>g.verbes.map(v=>({id:v.id,kind:'verbes',verb:v,group:String(k),groupTitle:g.titre,en:`${v.base}, ${v.preterit}, ${v.participe}`,say:v.base==='read'?'read, red, red':'',fr:v.fr,lesson:sourceLesson(byId.get(v.id)?.source),href:'#grammaire/verbes',ref:'Tableau des verbes irréguliers'})));
  }
  const verbSay=v=>v.base==='read'?['read','red','red']:[v.base,v.preterit,v.participe];
  // Sons proches : une carte par paire ; le mot à entendre est tiré au sort au début de la séance.
  function soundItems(){
    return SONS_PROCHES.flatMap(g=>g.paires.map(([a,fa,b,fb])=>({id:`${a}-${b}`,kind:'sons',group:g.id,title:g.titre,help:g.aide,pair:[{en:a,fr:fa},{en:b,fr:fb}],en:`${a} / ${b}`,say:`${a}, ${b}`,fr:`${fa} / ${fb}`,href:wordHref(a)||wordHref(b)||'#dictionnaire',ref:`Sons proches · ${g.titre}`})));
  }
  const wordHref=w=>{const d=(data.dictionnaire||[]).find(x=>x.mot.toLowerCase()===w);return d?`#dictionnaire/${d.id}`:'';};
  function grammarItems(kind){
    if(kind==='verbes')return verbItems();
    const out=[];
    for(const f of sheets()){
      const base={sheet:f.id,family:f.famille,sheetTitle:f.titre,sheetHref:`#grammaire/${f.id}`};
      if(kind==='qcm'){(f.exercices||[]).forEach((q,i)=>{const good=q.options.find(o=>o.id===q.bonne_reponse);if(good)out.push({...base,id:`${f.id}-q${i+1}`,kind,q,lessons:f.lecons||[],en:good.en,fr:q.consigne,href:base.sheetHref,ref:`Grammaire · ${f.titre}`});});continue;}
      (f.exemples||[]).forEach((e,i)=>{
        const target=e.cible?.en||'',start=String(e.en).toLowerCase().indexOf(target.toLowerCase()),link=lessonLink(e.source);
        if(!target||start<0||!link)return;
        const words=target.split(/\s+/).filter(Boolean);
        if(kind==='ordre'&&(words.length<2||words.length>ORDER_MAX))return;
        out.push({...base,id:`${f.id}-e${i+1}`,kind,en:e.en,fr:e.fr,target:e.en.slice(start,start+target.length),targetFr:e.cible.fr||'',before:e.en.slice(0,start),after:e.en.slice(start+target.length),comment:e.commentaire||'',words:e.en.slice(start,start+target.length).split(/\s+/).filter(Boolean),...link});
      });
    }
    return out;
  }
  function sheetFilter(list,p){if(p.grammar==='verbes')return p.verbs==='all'?list:list.filter(x=>x.group===p.verbs);return p.sheets==='all'?list:list.filter(x=>x.sheet===p.sheets||'fam:'+x.family===p.sheets);}
  function sheetsLabel(p){
    if(p.grammar==='verbes')return p.verbs==='all'?'tous les groupes':verbGroups()[p.verbs].titre;
    if(p.sheets==='all')return 'toutes les fiches';
    if(p.sheets.startsWith('fam:'))return `famille : ${familyLabel(p.sheets.slice(4))}`;
    const f=sheets().find(x=>x.id===p.sheets);return f?`fiche : ${f.titre}`:'';
  }
  // Cartes « Mots » : chaque carte garde le lien vers sa fiche (Dictionnaire ou Expressions).
  const sourceLesson=src=>{const m=String(src||'').match(/\bN0*(\d+)/);return m?`N${Number(m[1])}`:null;};
  const sourceRef=src=>String(src||'').replace(/^Leçons?\s*/,'').replace(/\bN0*(\d+)-/,'leçon $1 · ');
  function words(kind){
    if(kind==='vocabulaire')return (data.dictionnaire||[]).map(x=>({id:x.id,lesson:sourceLesson(x.source),en:x.mot,fr:x.fr,category:x.categorie_grammaticale||'',note:x.note||'',example:x.exemple,href:`#dictionnaire/${x.id}`,ref:`Dictionnaire · ${sourceRef(x.source)}`})).filter(x=>x.lesson&&x.en&&x.fr);
    if(kind==='expressions')return (data.expressions||[]).map(x=>({id:x.id,lesson:sourceLesson(x.source),en:x.expression,fr:x.fr,category:'',note:x.note||'',example:x.exemple,href:`#expressions/${x.id}`,ref:`Expressions · ${sourceRef(x.source)}`})).filter(x=>x.lesson&&x.en&&x.fr);
    // *…* marque l’anglais cité dans les notes : retiré ici, la carte montre du texte simple.
    if(kind==='particules'){const plain=t=>String(t||'').replace(/\*/g,'');return (data.particules?.entries||[]).map(x=>({id:`par-${x.id}`,en:x.en,fr:x.fr,category:x.category,register:x.separable,usage:plain(x.usage),note:plain(x.note),example:x.example,exampleLabel:x.lesson?`Exemple de la leçon ${lessonNumber(x.lesson.split('-')[0])}`:'Exemple',href:`#expressions/particules/${x.id}`,ref:'Verbes à particule'}));}
    return [];
  }
  function wordCategories(kind){return [...new Set(words(kind).map(x=>x.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));}
  function bounds(p=prefs()){
    const from=Number(p.from),to=Number(p.to);
    if(p.mode==='one')return {lo:from,hi:from,ok:true};
    if(p.mode==='upto')return {lo:1,hi:to,ok:true};
    return {lo:from,hi:to,ok:from<=to};
  }
  // Liste « À revoir » persistante. En Grammaire, la clé porte le type d’exercice (trous et ordre partagent les exemples).
  const reviewKey=item=>item.kind?`${item.kind}:${item.id}`:item.id;
  function reviewList(activity){const all=settings.atelierReview||{};return Array.isArray(all[activity])?all[activity]:[];}
  function remember(activity,item,verdict){
    const key=reviewKey(item),list=reviewList(activity).filter(k=>k!==key);
    if(verdict==='review')list.push(key);
    settings.atelierReview={...(settings.atelierReview||{}),[activity]:list};save();
  }
  // Tout le contenu de l’activité, sans périmètre : c’est là qu’on cherche les éléments à revoir.
  function everything(p){return p.activity==='mots'?words(p.words):p.activity==='ecouter'?(p.listen==='sons'?soundItems():dialogues()):p.activity==='grammaire'?grammarItems(p.grammar):translatable('tous');}
  function reviewItems(p=prefs()){const keys=new Set(reviewList(p.activity));return keys.size?everything(p).filter(x=>keys.has(reviewKey(x))):[];}
  function pool(p=prefs()){
    if(p.reviewOnly){const r=reviewItems(p);if(r.length)return r;}
    if(p.activity==='grammaire'){
      const list=sheetFilter(grammarItems(p.grammar),p);if(p.grammarAllLessons!==false)return list;
      // Leçons choisies : trous et remise en ordre d'après la leçon de leur exemple ; QCM d'après les leçons que cite la fiche.
      const b=bounds(p);if(!b.ok)return [];const inB=id=>{const n=lessonNumber(id);return n>=b.lo&&n<=b.hi;};
      return list.filter(x=>x.lessons?x.lessons.some(inB):inB(x.lesson));
    }
    if(p.activity==='mots'){
      const w=WORDS[p.words],list=words(p.words).filter(x=>!p.wordCategory||x.category===p.wordCategory);
      if(!w.lessons)return list;
      const b=bounds(p);if(!b.ok)return [];
      return list.filter(x=>{const n=lessonNumber(x.lesson);return n>=b.lo&&n<=b.hi;});
    }
    if(p.activity==='ecouter'&&p.listen==='sons')return soundItems().filter(x=>p.sounds==='all'||x.group===p.sounds);
    const b=bounds(p);if(!b.ok)return [];
    return (p.activity==='ecouter'?dialogues():translatable(p.source)).filter(x=>{const n=lessonNumber(x.lesson);return n>=b.lo&&n<=b.hi;});
  }
  const spoken=t=>String(t).replace(/\s*\([^)]*\)/g,'').trim();
  const sayOf=x=>x.say||spoken(x.en);
  const listenLabel=p=>p.listen==='dictee'?'dictée':p.listen==='sens'?'compréhension':'sons proches';
  function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  // Ligne de contexte de la séance : ce qu’on travaille, figé au lancement.
  function describe(p){
    const act=ACTIVITIES.find(a=>a.id===p.activity),parts=[act?act.title:''];
    if(p.reviewOnly&&reviewItems(p).length){
      if(p.activity==='mots')parts.push(WORDS[p.words].title.replace(/\s*\(hors méthode\)/,''));
      if(p.activity==='grammaire')parts.push(GRAMMAR[p.grammar]);
      if(p.activity==='ecouter')parts.push(listenLabel(p));
      parts.push('mes éléments à revoir');
      if(p.activity==='traduire'||p.activity==='mots')parts.push(p.direction==='fr-en'?'français → anglais':'anglais → français');
      return parts.join(' · ');
    }
    if(p.activity==='ecouter'&&p.listen==='sons')return ['Écouter','sons proches',p.sounds==='all'?'tous les sons':SONS_PROCHES.find(g=>g.id===p.sounds).titre].join(' · ');
    const lessonsText=()=>{const b=bounds(p);return p.mode==='one'?`leçon ${b.lo}`:`leçons ${b.lo} à ${b.hi}`;};
    if(p.activity==='mots'){
      const w=WORDS[p.words];parts.push(w.title.replace(/\s*\(hors méthode\)/,''));
      if(p.wordCategory)parts.push(`${w.categoryLabel.toLowerCase()} : ${p.wordCategory}`);
      if(w.lessons)parts.push(lessonsText());
    }else parts.push(lessonsText());
    if(p.activity==='grammaire')return [parts[0],GRAMMAR[p.grammar],sheetsLabel(p),p.grammarAllLessons===false?lessonsText():''].filter(Boolean).join(' · ');
    if(p.activity==='ecouter')parts.push(listenLabel(p));
    else{if(p.activity==='traduire')parts.splice(1,0,p.source==='dialogues'?'répliques des dialogues':p.source==='tous'?'exercices et dialogues':'phrases d’exercice');parts.push(p.direction==='fr-en'?'français → anglais':'anglais → français');}
    return parts.filter(Boolean).join(' · ');
  }
  function start(items,label){
    hush();
    const p=prefs();
    session={items,label:label||describe(p),activity:p.activity,direction:p.direction,listen:p.listen,grammar:p.grammar,index:0,heard:new Set(),choice:new Map(),tiles:new Map(),order:new Map(),target:new Map(),typed:new Map(),revealed:new Set(),verdicts:new Map(),auto:new Map(),finished:false};
    editing=false;
  }

  // Comparaison mot à mot, sans verdict : comparaison-en.js. Les génitifs de la phrase (Sally’s camera) sont repérés
  // par le décorticage, pour ne pas être pris pour une contraction (Sally is).
  let engine=null;
  function genitives(text){
    if(!/['’]s\b/i.test(text)||typeof DecorticageEn==='undefined')return null;
    engine??=DecorticageEn.create(data.dictionnaire||[]);
    return new Set(engine.analyze(text).segments.filter(x=>x.genitive==='sure').map(x=>x.text.toLowerCase().replace(/[’‘]/g,"'")));
  }
  function compare(typed,expected,lang='en'){return ComparaisonEn.compare(typed,lang==='fr'?expected:spoken(expected),{lang,genitives:lang==='fr'?null:genitives(expected)});}
  const shownText=spoken;   // le texte comparé : sans la lecture des dates entre parenthèses
  const quoteEn=w=>`<span lang="en-GB">« ${esc(w)} »</span>`;
  // Remarques sous la comparaison : forme longue ou contractée, nombre, orthographe américaine, apostrophe.
  function remarks(c,heard=false){
    const out=[];
    if(c.same&&c.notes.includes('contraction'))out.push(`Forme longue ou contractée : les deux sont justes${heard?', mais tu as entendu celle de la leçon':''}.`);
    if(c.same&&c.notes.includes('nombre'))out.push('Le nombre peut s’écrire en chiffres ou en lettres.');
    if(c.same&&c.notes.includes('variante'))out.push('Les deux orthographes s’emploient en Grande-Bretagne.');
    for(const [a,b] of c.us)out.push(`${quoteEn(a)} est la forme américaine ; en Grande-Bretagne : ${quoteEn(b)}.`);
    for(const [a,b] of c.apostrophe)out.push(`Attention à l’apostrophe : ${quoteEn(b)}, et non ${quoteEn(a)}.`);
    return out.map(x=>`<p class="atelier-hint">${x}</p>`).join('');
  }
  function marked(text,toks,cls){
    let out='',pos=0;
    for(const t of toks){out+=esc(String(text).slice(pos,t.start));out+=t.ok?esc(t.raw):`<mark class="${cls}">${esc(t.raw)}</mark>`;pos=t.end;}
    return out+esc(String(text).slice(pos));
  }

  function lessonOptions(selected){
    return lessons.map(l=>{const n=lessonNumber(l.id);return `<option value="${n}" ${n===Number(selected)?'selected':''}>Leçon ${n} — ${esc(l.fr||l.title)}</option>`;}).join('');
  }
  // Panneau de choix : cartes de couleur par activité (bande à gauche pour celle choisie), puis trois accordéons
  // dans la teinte de l'activité (contenu, périmètre, séance) ; les choix courts sont des pastilles à cocher.
  const SHORT={traduire:'Exercices et dialogues à traduire',mots:'Cartes à retourner',ecouter:'Dictée, compréhension, sons proches',grammaire:'QCM, trous, ordre, verbes irréguliers'};
  function activityCards(p){
    return `<div class="atelier-tabs" role="radiogroup" aria-label="Activité">${ACTIVITIES.map(a=>`<label class="atelier-tab atelier-${a.id}"><input type="radio" name="atelier-activity" value="${a.id}" ${p.activity===a.id?'checked':''} ${a.ready?'':'disabled'}><span class="atelier-tab-title">${esc(a.title)}</span><span class="atelier-tab-text">${esc(SHORT[a.id]||a.text)}</span></label>`).join('')}</div>`;
  }
  function pills(name,label,options,current,extra=''){
    return `<fieldset class="atelier-field" id="${name}"><legend>${esc(label)}</legend><div class="atelier-pills">${options.map(([v,t,n])=>`<label class="atelier-pill"><input type="radio" name="${name}" value="${esc(v)}" ${String(current)===String(v)?'checked':''}><span>${esc(t)}${n!=null?`<small>${n}</small>`:''}</span></label>`).join('')}</div>${extra}</fieldset>`;
  }
  // Groupes en accordéons, comme dans les Réglages (3 décembre 2026, demande de CilMac) : ouverts par défaut ;
  // un groupe replié affiche le choix en cours sur sa ligne. L'état replié survit aux changements de réglage.
  const folded=new Set();
  const group=(key,title,body,wide=false)=>`<details class="atelier-acc ${wide?'is-wide':''}" data-acc="${key}" ${folded.has(key)?'':'open'}><summary><h3>${esc(title)}</h3><span class="atelier-acc-sum"></span></summary><div class="atelier-acc-body">${body}</div></details>`;
  // Résumé d'un groupe : les pastilles cochées (sans leur compteur), les leçons choisies, les options cochées.
  function fillSums(root){
    if(typeof root?.querySelectorAll!=='function')return;
    const txt=s=>[...s.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
    const num=id=>root.querySelector('#'+id)?.value;
    const CHECKS={'atelier-autoplay':'lecture automatique','atelier-review-only':'à revoir seulement'};
    root.querySelectorAll('.atelier-acc').forEach(d=>{
      const parts=[];
      d.querySelectorAll('.atelier-acc-body input[type=radio]:checked+span').forEach(s=>{
        const name=s.previousElementSibling.name,t=txt(s);
        if(name==='atelier-mode')parts.push(t==='Une seule'?`leçon ${num('atelier-from')}`:t==='Une plage'?`leçons ${num('atelier-from')} à ${num('atelier-to')}`:`leçons 1 à ${num('atelier-to')}`);
        else parts.push(name==='atelier-count'?`${t} questions`:t);
      });
      d.querySelectorAll('.atelier-acc-body select:not(#atelier-from):not(#atelier-to)').forEach(x=>parts.push(x.selectedOptions[0]?.textContent.trim()||''));
      d.querySelectorAll('.atelier-acc-body input[type=checkbox]:checked').forEach(x=>parts.push(CHECKS[x.id]||''));
      d.querySelector('.atelier-acc-sum').textContent=parts.filter(Boolean).join(' · ');
    });
  }
  function lessonsGroup(p,before=''){
    const b=bounds(p);
    return before+pills('atelier-mode','Leçons',[['one','Une seule'],['upto','De la 1re à…'],['range','Une plage']],p.mode,
      `<div class="atelier-lesson-selects">${p.mode!=='upto'?`<label>${p.mode==='one'?'Leçon':'De'} <select id="atelier-from">${lessonOptions(p.from)}</select></label>`:''}${p.mode!=='one'?`<label>${p.mode==='upto'?'Jusqu’à':'À'} <select id="atelier-to">${lessonOptions(p.to)}</select></label>`:''}</div>${b.ok?'':'<p class="atelier-available is-error">La première leçon doit précéder la dernière.</p>'}`);
  }
  function settingsPanel(){
    const p=prefs(),mots=p.activity==='mots',listen=p.activity==='ecouter',gram=p.activity==='grammaire',w=WORDS[p.words],sons=listen&&p.listen==='sons',verbes=gram&&p.grammar==='verbes',useLessons=!sons&&(!mots||w.lessons)&&(!gram||p.grammarAllLessons===false);
    const b=useLessons&&!(p.reviewOnly&&reviewItems(p).length)?bounds(p):{ok:true},n=pool(p).length;
    const unit=sons?['paire disponible','paires disponibles']:verbes?['verbe disponible','verbes disponibles']:gram?(p.grammar==='qcm'?['question disponible','questions disponibles']:['phrase disponible','phrases disponibles']):mots?['carte disponible','cartes disponibles']:listen?['réplique disponible','répliques disponibles']:p.source==='dialogues'?['réplique disponible','répliques disponibles']:p.source==='tous'?['phrase disponible','phrases disponibles']:['phrase d’exercice disponible','phrases d’exercice disponibles'];
    const cats=mots&&w.categoryLabel?wordCategories(p.words):[];
    const status=!b.ok?'La première leçon doit précéder la dernière.':n?`${n} ${unit[n>1?1:0]}${n<p.count?` : la séance en comptera ${n}`:''}.`:mots?'Aucune carte pour ces réglages.':gram?'Aucun exercice pour ces réglages.':listen?'Aucune réplique dans ces leçons.':p.source==='exercices'?'Aucune phrase d’exercice dans ces leçons.':'Aucune phrase dans ces leçons.';
    let content='',scope='';
    if(p.activity==='traduire'){
      content=pills('atelier-source','Phrases',Object.entries(SOURCES).map(([k,t])=>[k,t,pool({...p,source:k,reviewOnly:false}).length]),p.source,`<p class="atelier-hint">${p.source==='dialogues'?'Les répliques des dialogues des leçons, avec leur traduction.':p.source==='tous'?'Les phrases d’exercice et les répliques des dialogues.':'Les phrases d’exercice des leçons (« Exercise 1 - Translate »), avec leur traduction.'}</p>`)+pills('atelier-direction','Sens',[['fr-en','Français → anglais'],['en-fr','Anglais → français']],p.direction);
    }else if(mots){
      content=pills('atelier-words','Collection',Object.entries(WORDS).map(([k,x])=>[k,x.title.replace(/\s*\(hors méthode\)/,''),pool({...p,words:k,wordCategory:''}).length]),p.words)
        +(cats.length?`<label class="atelier-select">${w.categoryLabel} <select id="atelier-word-category"><option value="">${w.lessons?'Toutes':'Tous'}</option>${cats.map(c=>`<option value="${esc(c)}" ${p.wordCategory===c?'selected':''}>${esc(c)}</option>`).join('')}</select></label>`:'')
        +pills('atelier-direction','Sens',[['fr-en','Français → anglais'],['en-fr','Anglais → français']],p.direction);
    }else if(listen){
      content=pills('atelier-listen','Exercice',Object.entries(LISTEN),p.listen,`<p class="atelier-hint">${p.listen==='dictee'?'Tu écris l’anglais que tu entends.':p.listen==='sens'?'Tu donnes le sens en français de ce que tu entends.':'Deux mots qui se ressemblent, une seule voix : lequel as-tu entendu ?'}</p>`)
        +(sons?pills('atelier-sounds','Sons',[['all','Tous',soundItems().length],...SONS_PROCHES.map(g=>[g.id,g.titre,g.paires.length])],p.sounds):'');
    }else{
      const fam=p.sheets==='all'?'':p.sheets.startsWith('fam:')?p.sheets.slice(4):(sheets().find(f=>f.id===p.sheets)||{}).famille||'';
      content=pills('atelier-grammar','Exercice',Object.entries(GRAMMAR).map(([k,t])=>[k,t,pool({...p,grammar:k}).length]),p.grammar);
      const families=[...new Set(sheets().map(f=>f.famille))];
      scope=verbes?pills('atelier-verbs','Groupe de verbes',[['all','Tous',pool({...p,verbs:'all'}).length],...verbGroups().map((g,k)=>[String(k),g.titre,pool({...p,verbs:String(k)}).length])],p.verbs):pills('atelier-sheets','Famille de fiches',[['all','Toutes',pool({...p,sheets:'all'}).length],...families.map(f=>['fam:'+f,familyLabel(f),pool({...p,sheets:'fam:'+f}).length])],fam?'fam:'+fam:'all')
        +(fam?pills('atelier-sheet','Fiche',[['fam:'+fam,'Toute la famille'],...sheets().filter(f=>f.famille===fam).map(f=>[f.id,f.titre,pool({...p,sheets:f.id}).length])],p.sheets):'');
    }
    const nReview=reviewItems({...p,reviewOnly:true}).length,useReview=p.reviewOnly&&nReview>0;
    const reviewBox=nReview?`<div class="atelier-review-option"><label class="atelier-check"><input type="checkbox" id="atelier-review-only" ${useReview?'checked':''}> Seulement mes éléments à revoir <span class="atelier-review-count">${nReview}</span></label><button type="button" class="atelier-link-button" data-atelier="clear-review">Vider la liste</button></div>`:'';
    const reviewHint=`<p class="atelier-hint">Tu travailles tes ${nReview} élément${nReview>1?'s':''} à revoir${gram||listen?' de cet exercice':mots?' de cette collection':''}, toutes ${gram?'fiches et toutes leçons':'leçons'} confondues : ce choix ne s’applique pas.</p>`;
    if(useReview&&gram)scope=reviewHint;
    // Bandeau Leçons commun aux quatre activités (6 décembre 2026, demande de CilMac), sous le choix de l'activité.
    const allBox=gram?`<label class="atelier-check atelier-all-lessons"><input type="checkbox" id="atelier-gram-all" ${p.grammarAllLessons!==false?'checked':''}> Toutes les leçons</label>`:'';
    const band=useReview?`<div class="atelier-band-off"><strong>Leçons</strong>${reviewHint}</div>`
      :sons?'<div class="atelier-band-off"><strong>Leçons</strong><p class="atelier-hint">Les sons proches ne dépendent pas d’une leçon : choisis plutôt un son. Tous les mots viennent du carnet.</p></div>'
      :mots&&!w.lessons?'<div class="atelier-band-off"><strong>Leçons</strong><p class="atelier-hint">Le choix des leçons ne s’applique pas ici : choisis plutôt un thème.</p></div>'
      :gram&&p.grammarAllLessons!==false?`<div class="atelier-band-off"><strong>Leçons</strong>${allBox}<p class="atelier-hint">${verbes?'Décoche pour ne garder que les verbes rencontrés pour la première fois dans certaines leçons.':'Décoche pour ne garder que les exercices liés à certaines leçons.'}</p></div>`
      :lessonsGroup(p)+(gram?allBox+(p.grammar==='qcm'?'<p class="atelier-hint">QCM : questions des fiches que citent ces leçons (filtre approximatif, les questions ne viennent pas d’une phrase de leçon).</p>':''):'');
    const session_=`${reviewBox}<div class="atelier-session-row">${pills('atelier-count','Nombre de questions',COUNTS.map(c=>[c,String(c)]),p.count)}
      <label class="atelier-check"><input type="checkbox" id="atelier-autoplay" ${p.autoplay?'checked':''}> ${sons?'Lancer l’écoute à chaque mot':listen?'Lancer l’écoute à chaque réplique':'Lire l’anglais automatiquement'}</label></div>`;
    return `<section class="panel atelier-setup is-${p.activity}" aria-labelledby="atelier-setup-title">
      <h2 id="atelier-setup-title" tabindex="-1">Que veux-tu travailler ?</h2>
      ${activityCards(p)}
      <section class="atelier-lessons-band" aria-label="Leçons">${band}</section>
      <div class="atelier-config">
        <div class="atelier-groups">
          ${group('contenu','Contenu',content,true)}
          ${gram?group('perimetre',verbes?'Verbes':'Fiches',scope,true):''}
          ${group('seance','Séance',session_,true)}
        </div>
        <div class="atelier-launch">
          <p class="atelier-recap"><span class="eyebrow">Ta séance</span>${b.ok&&n?esc(describe(p)):''}<span class="atelier-available ${b.ok&&n?'':'is-error'}" role="status">${status}</span></p>
          <div class="atelier-actions">
            ${session&&!session.finished?'<button type="button" data-atelier="resume">Revenir à ma séance</button>':''}
            <button type="button" class="atelier-primary" data-atelier="start" ${b.ok&&n?'':'disabled'}>${session&&!session.finished?'Nouvelle séance':'Commencer'} →</button>
          </div>
        </div>
      </div>
    </section>`;
  }

  const dirBadge=toEn=>`<span class="atelier-dir">${toEn?'Français → anglais':'Anglais → français'}</span>`;
  function question(){
    const s=session,item=s.items[s.index],shown=s.revealed.has(s.index),typed=s.typed.get(s.index)||'',verdict=s.verdicts.get(s.index);
    const toEn=s.direction==='fr-en';
    const prompt=toEn?`<p class="atelier-prompt" lang="fr">${esc(item.fr)}</p>`:`<p class="atelier-prompt atelier-prompt-en">${english(item.en)}</p>`;
    const expected=toEn?item.en:item.fr;
    let answer='';
    if(shown){
      const c=typed.trim()?compare(typed,expected,toEn?'en':'fr'):null;
      answer=`<div class="atelier-answer">
        <p class="eyebrow">Réponse de la leçon</p>
        ${toEn?`<p class="atelier-solution">${english(item.en)}</p>`:`<p class="atelier-solution" lang="fr">${esc(item.fr)}</p>`}
        ${c?`<div class="atelier-compare">${toEn?remarks(c):''}${c.same?'<p class="atelier-same">Tous tes mots correspondent à ceux de la leçon.</p>':`<p><span class="atelier-compare-label">Ta réponse</span> <span ${toEn?'lang="en-GB"':'lang="fr"'}>${marked(typed,c.typed,'atelier-extra')}</span></p><p><span class="atelier-compare-label">La leçon</span> <span ${toEn?'lang="en-GB"':'lang="fr"'}>${marked(shownText(expected),c.expected,'atelier-missing')}</span></p><p class="atelier-hint">Surligné : les mots qui diffèrent. Une autre traduction peut être juste aussi.</p>`}</div>`:''}
        ${item.note?`<p class="atelier-note">${esc(item.note)}</p>`:''}
        <p><a class="result-link" href="#lecons/${esc(item.lesson)}/${esc(item.line)}">Voir dans la leçon ${lessonNumber(item.lesson)} · ${esc(item.line)}</a></p>
        <div class="atelier-verdict" role="group" aria-label="Ton estimation">
          <button type="button" data-atelier="known" aria-pressed="${verdict==='known'}">Je savais</button>
          <button type="button" data-atelier="review" aria-pressed="${verdict==='review'}">À revoir</button>
        </div>
      </div>`;
    }
    return `<section class="panel atelier-question atelier-traduire" aria-labelledby="atelier-q-title">
      <div class="atelier-progress"><span id="atelier-q-title" tabindex="-1">Phrase ${s.index+1} sur ${s.items.length}</span><span class="atelier-bar" aria-hidden="true"><span style="width:${Math.round(100*s.index/s.items.length)}%"></span></span></div>
      <p class="atelier-context">${esc(s.label)}</p>
      <div class="atelier-card dir-${s.direction}">${dirBadge(toEn)}
        <p class="eyebrow">${toEn?'Traduis en anglais':'Traduis en français'}</p>
        ${prompt}
      </div>
      <label class="atelier-typed-label" for="atelier-typed">Ta traduction <span class="muted">(facultatif : tu peux aussi répondre de tête)</span></label>
      <textarea id="atelier-typed" rows="2" ${toEn?'lang="en-GB" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off"':'lang="fr"'} ${shown?'readonly':''}>${esc(typed)}</textarea>
      ${shown?answer:'<div class="atelier-actions"><button type="button" class="atelier-primary" data-atelier="reveal">Voir la réponse</button></div>'}
      <div class="atelier-nav">
        <button type="button" data-atelier="prev" ${s.index?'':'disabled'}>← Précédente</button>
        <button type="button" data-atelier="settings">Changer de réglages</button>
        <button type="button" data-atelier="next">${s.index+1<s.items.length?'Suivante →':'Terminer'}</button>
      </div>
    </section>`;
  }

  function wordQuestion(){
    const s=session,item=s.items[s.index],shown=s.revealed.has(s.index),verdict=s.verdicts.get(s.index),toEn=s.direction==='fr-en';
    const hint=item.category?`<p class="atelier-card-hint">${esc(item.category)}</p>`:'';
    const prompt=toEn?`<p class="atelier-prompt" lang="fr">${esc(item.fr)}</p>`:`<p class="atelier-prompt atelier-prompt-en">${english(item.en,spoken(item.en))}</p>`;
    const example=item.example?.en?`<div class="atelier-example"><p class="eyebrow">${esc(item.exampleLabel||'Exemple dans la méthode')}</p><p>${english(item.example.en)}</p>${item.example.fr?`<p class="fr" lang="fr">${esc(item.example.fr)}</p>`:''}</div>`:'';
    const answer=shown?`<div class="atelier-answer">
        <p class="eyebrow">${toEn?'En anglais':'En français'}</p>
        ${toEn?`<p class="atelier-solution">${english(item.en,spoken(item.en))}</p>`:`<p class="atelier-solution" lang="fr">${esc(item.fr)}</p>`}
        ${item.register?`<p class="atelier-register"><span class="pill">${esc(item.register)}</span></p>`:''}
        ${item.caution?`<p class="atelier-caution"><strong>À savoir :</strong> ${esc(item.caution)}</p>`:''}
        ${item.usage?`<p class="atelier-usage">${esc(item.usage)}</p>`:''}
        ${example}
        ${item.note?`<p class="atelier-note">${esc(item.note)}</p>`:''}
        <p><a class="result-link" href="${esc(item.href)}">Voir la fiche · ${esc(item.ref)}</a></p>
        <div class="atelier-verdict" role="group" aria-label="Ton estimation">
          <button type="button" data-atelier="known" aria-pressed="${verdict==='known'}">Je savais</button>
          <button type="button" data-atelier="review" aria-pressed="${verdict==='review'}">À revoir</button>
        </div>
      </div>`:'<div class="atelier-actions"><button type="button" class="atelier-primary" data-atelier="reveal">Retourner la carte</button></div>';
    return `<section class="panel atelier-question atelier-word atelier-mots" aria-labelledby="atelier-q-title">
      <div class="atelier-progress"><span id="atelier-q-title" tabindex="-1">Carte ${s.index+1} sur ${s.items.length}</span><span class="atelier-bar" aria-hidden="true"><span style="width:${Math.round(100*s.index/s.items.length)}%"></span></span></div>
      <p class="atelier-context">${esc(s.label)}</p>
      <div class="atelier-card dir-${s.direction}">${dirBadge(toEn)}
        <p class="eyebrow">${toEn?'Comment dit-on en anglais ?':'Que veut dire ?'}</p>
        ${prompt}${hint}
      </div>
      ${answer}
      <div class="atelier-nav">
        <button type="button" data-atelier="prev" ${s.index?'':'disabled'}>← Précédente</button>
        <button type="button" data-atelier="settings">Changer de réglages</button>
        <button type="button" data-atelier="next">${s.index+1<s.items.length?'Suivante →':'Terminer'}</button>
      </div>
    </section>`;
  }

  // Écouter : la réplique est entendue sans le texte ; on écrit (facultatif) puis on révèle.
  function listenQuestion(){
    const s=session,item=s.items[s.index],shown=s.revealed.has(s.index),typed=s.typed.get(s.index)||'',verdict=s.verdicts.get(s.index),dictee=s.listen==='dictee';
    const expected=dictee?item.en:item.fr;
    let answer='';
    if(shown){
      const c=typed.trim()?compare(typed,expected,dictee?'en':'fr'):null;
      answer=`<div class="atelier-answer">
        <p class="eyebrow">La réplique</p>
        <p class="atelier-solution">${english(item.en)}</p>
        <p class="atelier-solution" lang="fr">${esc(item.fr)}</p>
        ${c?`<div class="atelier-compare">${dictee?remarks(c,true):''}${c.same?`<p class="atelier-same">${dictee?'Tous tes mots correspondent à la réplique.':'Tous tes mots correspondent à la traduction de la leçon.'}</p>`:`<p><span class="atelier-compare-label">Ta réponse</span> <span lang="${dictee?'en-GB':'fr'}">${marked(typed,c.typed,'atelier-extra')}</span></p><p><span class="atelier-compare-label">La leçon</span> <span lang="${dictee?'en-GB':'fr'}">${marked(shownText(expected),c.expected,'atelier-missing')}</span></p><p class="atelier-hint">${dictee?'Surligné : les mots qui diffèrent.':'Surligné : les mots qui diffèrent. Un autre sens bien formulé peut être juste aussi.'}</p>`}</div>`:''}
        ${item.note?`<p class="atelier-note">${esc(item.note)}</p>`:''}
        <p><a class="result-link" href="${esc(item.href)}">Voir dans la leçon ${lessonNumber(item.lesson)} · ${esc(item.line)}</a></p>
        ${dictee?autoNote(s,'J’avais compris'):''}<div class="atelier-verdict" role="group" aria-label="Ton estimation">
          <button type="button" data-atelier="known" aria-pressed="${verdict==='known'}">J’avais compris</button>
          <button type="button" data-atelier="review" aria-pressed="${verdict==='review'}">À revoir</button>
        </div>
      </div>`;
    }
    return `<section class="panel atelier-question atelier-listen atelier-ecouter" aria-labelledby="atelier-q-title">
      <div class="atelier-progress"><span id="atelier-q-title" tabindex="-1">Réplique ${s.index+1} sur ${s.items.length}</span><span class="atelier-bar" aria-hidden="true"><span style="width:${Math.round(100*s.index/s.items.length)}%"></span></span></div>
      <p class="atelier-context">${esc(s.label)}</p>
      <div class="atelier-card">
        <p class="eyebrow">${dictee?'Écoute, puis écris ce que tu entends':'Écoute, puis dis ce que ça veut dire'}</p>
        <div class="atelier-listen-buttons">
          <button type="button" class="atelier-primary" data-atelier="listen">▶ ${s.heard?.has(s.index)?'Réécouter':'Écouter'}</button>
          <button type="button" data-atelier="listen-slow">▶ Plus lentement</button>
        </div>
      </div>
      <label class="atelier-typed-label" for="atelier-typed">${dictee?'Ce que tu entends':'Ce que tu comprends'} <span class="muted">(facultatif : tu peux aussi répondre de tête)</span></label>
      <textarea id="atelier-typed" rows="2" ${dictee?'lang="en-GB" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off"':'lang="fr"'} ${shown?'readonly':''}>${esc(typed)}</textarea>
      ${shown?answer:'<div class="atelier-actions"><button type="button" class="atelier-primary" data-atelier="reveal">Révéler le texte</button></div>'}
      <div class="atelier-nav">
        <button type="button" data-atelier="prev" ${s.index?'':'disabled'}>← Précédente</button>
        <button type="button" data-atelier="settings">Changer de réglages</button>
        <button type="button" data-atelier="next">${s.index+1<s.items.length?'Suivante →':'Terminer'}</button>
      </div>
    </section>`;
  }

  // Sons proches : on entend un mot, on choisit entre les deux ; corrigé par le site.
  function soundQuestion(){
    const s=session,item=s.items[s.index],shown=s.revealed.has(s.index),verdict=s.verdicts.get(s.index),good=target(),chosen=s.choice.get(s.index);
    const choices=`<div class="atelier-choices atelier-sounds" role="group" aria-label="Choix">${item.pair.map((w,k)=>`<button type="button" class="atelier-choice ${shown?(k===good?'is-good':String(k)===chosen?'is-bad':''):''}" data-atelier="choose" data-arg="${k}" ${shown?'disabled':''} aria-pressed="${String(k)===chosen}"><span lang="en-GB">${esc(w.en)}</span><span class="atelier-choice-fr" lang="fr">${esc(w.fr)}</span></button>`).join('')}</div>`;
    const answer=shown?`<div class="atelier-answer"><p class="atelier-result ${verdict==='known'?'is-good':'is-bad'}">${verdict==='known'?'✓ Juste : compté comme réussi.':'✗ Compté à revoir.'}</p>
        <p class="eyebrow">Réécoute les deux</p>
        <p class="atelier-solution atelier-forms">${item.pair.map(w=>english(w.en)).join('<span aria-hidden="true">/</span>')}</p>
        <p class="atelier-note">${esc(item.help)}</p>
        <p class="atelier-links">${item.pair.map(w=>[w,wordHref(w.en)]).filter(([,h])=>h).map(([w,h])=>`<a class="result-link" href="${esc(h)}">Dictionnaire · ${esc(w.en)}</a>`).join('')}</p></div>`:'';
    return `<section class="panel atelier-question atelier-listen atelier-ecouter" aria-labelledby="atelier-q-title">
      <div class="atelier-progress"><span id="atelier-q-title" tabindex="-1">Mot ${s.index+1} sur ${s.items.length}</span><span class="atelier-bar" aria-hidden="true"><span style="width:${Math.round(100*s.index/s.items.length)}%"></span></span></div>
      <p class="atelier-context">${esc(s.label)}</p>
      <div class="atelier-card">
        <p class="eyebrow">Quel mot entends-tu ?</p>
        <div class="atelier-listen-buttons">
          <button type="button" class="atelier-primary" data-atelier="listen">▶ ${s.heard?.has(s.index)?'Réécouter':'Écouter'}</button>
          <button type="button" data-atelier="listen-slow">▶ Plus lentement</button>
        </div>
        <p class="atelier-card-hint">${esc(item.title)}</p>
      </div>
      ${choices}${answer}
      <div class="atelier-nav">
        <button type="button" data-atelier="prev" ${s.index?'':'disabled'}>← Précédente</button>
        <button type="button" data-atelier="settings">Changer de réglages</button>
        <button type="button" data-atelier="next">${s.index+1<s.items.length?'Suivante →':'Terminer'}</button>
      </div>
    </section>`;
  }

  // Grammaire : QCM (corrigé par le site), phrase à trous (estimation), remise en ordre (corrigée par le site).
  function grammarQuestion(){
    const s=session,item=s.items[s.index],shown=s.revealed.has(s.index),verdict=s.verdicts.get(s.index);
    const links=`<p class="atelier-links">${item.kind==='qcm'?'':`<a class="result-link" href="${esc(item.href)}">Voir dans la leçon · ${esc(item.ref)}</a>`}<a class="result-link" href="${esc(item.sheetHref)}">Voir la fiche · ${esc(item.sheetTitle)}</a></p>`;
    const autoVerdict=shown?`<p class="atelier-result ${verdict==='known'?'is-good':'is-bad'}">${verdict==='known'?'✓ Juste : compté comme réussi.':'✗ Compté à revoir.'}</p>`:'';
    let card='',body='',answer='';
    if(item.kind==='verbes'){
      const v=item.verb,typed=s.typed.get(s.index)||'',forms=[v.base,v.preterit,v.participe],says=verbSay(v);
      card=`<p class="eyebrow">Donne le prétérit, puis le participe passé</p><p class="atelier-prompt atelier-prompt-en">${english(v.base)}</p><p class="atelier-gap-fr" lang="fr">${esc(v.fr)}</p>`;
      body=`<label class="atelier-typed-label" for="atelier-typed">Les deux formes, à la suite <span class="muted">(facultatif : tu peux aussi répondre de tête)</span></label><textarea id="atelier-typed" rows="1" lang="en-GB" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" ${shown?'readonly':''}>${esc(typed)}</textarea>${shown?'':'<div class="atelier-actions"><button type="button" class="atelier-primary" data-atelier="reveal">Voir la réponse</button></div>'}`;
      if(shown)answer=`<div class="atelier-answer"><p class="eyebrow">Base, prétérit, participe passé</p><p class="atelier-solution atelier-forms">${forms.map((f,k)=>english(f,says[k])).join('<span aria-hidden="true">·</span>')}</p>
        ${v.base==='read'?'<p class="atelier-note">Au passé, read s’écrit pareil mais se prononce comme « red ».</p>':''}${v.remarque?`<p class="atelier-note">${GrammarView.inline(v.remarque)}</p>`:''}
        <p class="atelier-links"><a class="result-link" href="${esc(item.href)}">Voir le tableau des verbes irréguliers</a><a class="result-link" href="#dictionnaire/${esc(v.id)}">Dictionnaire · ${esc(v.base)}</a></p>
        ${autoNote(s,'Je savais')}<div class="atelier-verdict" role="group" aria-label="Ton estimation"><button type="button" data-atelier="known" aria-pressed="${verdict==='known'}">Je savais</button><button type="button" data-atelier="review" aria-pressed="${verdict==='review'}">À revoir</button></div></div>`;
    }else if(item.kind==='qcm'){
      const chosen=s.choice.get(s.index),good=item.q.bonne_reponse;
      card=`<p class="eyebrow">QCM de la fiche</p><p class="atelier-prompt" lang="fr">${esc(item.q.consigne)}</p>`;
      body=`<div class="atelier-choices" role="group" aria-label="Choix">${item.q.options.map(o=>`<button type="button" class="atelier-choice ${shown?(o.id===good?'is-good':o.id===chosen?'is-bad':''):''}" data-atelier="choose" data-arg="${esc(o.id)}" ${shown?'disabled':''} aria-pressed="${o.id===chosen}"><span lang="en-GB">${esc(o.en)}</span>${shown?`<span class="atelier-choice-fr" lang="fr">${esc(o.fr)}</span>`:''}</button>`).join('')}</div>`;
      if(shown)answer=`<div class="atelier-answer">${autoVerdict}<p class="eyebrow">La bonne réponse</p><p class="atelier-solution">${english(item.en)}</p>${item.q.explication?`<p class="atelier-note">${esc(item.q.explication)}</p>`:''}${links}</div>`;
    }else{
      const gap=item.kind==='ordre'?(s.order.get(s.index)||[]).map(k=>`<button type="button" class="atelier-tile is-placed" data-atelier="untile" data-arg="${k}" ${shown?'disabled':''} lang="en-GB">${esc(s.tiles.get(s.index)[k])}</button>`).join(' ')||'…':'…';
      card=`<p class="eyebrow">${item.kind==='ordre'?'Remets les mots du passage dans l’ordre':'Complète la phrase de la leçon'}</p>
        <p class="atelier-prompt atelier-gap-sentence" lang="en-GB">${esc(item.before)}<span class="atelier-gap">${gap}</span>${esc(item.after)}</p>
        <p class="atelier-gap-fr" lang="fr">${esc(item.fr)}</p>${item.targetFr?`<p class="atelier-card-hint">Le passage : « ${esc(item.targetFr)} »</p>`:''}`;
      if(item.kind==='ordre'){
        const used=new Set(s.order.get(s.index)||[]),tiles=s.tiles.get(s.index);
        body=shown?'':`<div class="atelier-tiles" role="group" aria-label="Mots à placer">${tiles.map((w,k)=>used.has(k)?'':`<button type="button" class="atelier-tile" data-atelier="tile" data-arg="${k}" lang="en-GB">${esc(w)}</button>`).join('')}</div><div class="atelier-actions"><button type="button" data-atelier="untile-all" ${used.size?'':'disabled'}>Effacer</button></div>`;
      }else{
        const typed=s.typed.get(s.index)||'';
        body=`<label class="atelier-typed-label" for="atelier-typed">Le passage manquant <span class="muted">(facultatif : tu peux aussi répondre de tête)</span></label><textarea id="atelier-typed" rows="1" lang="en-GB" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" ${shown?'readonly':''}>${esc(typed)}</textarea>${shown?'':'<div class="atelier-actions"><button type="button" class="atelier-primary" data-atelier="reveal">Voir la réponse</button></div>'}`;
      }
      if(shown){
        let check='';
        if(item.kind==='trous'){const typed=s.typed.get(s.index)||'';const c=typed.trim()?compare(typed,item.target):null;
          if(c)check=`<div class="atelier-compare">${remarks(c)}${c.same?'<p class="atelier-same">Tous tes mots correspondent au passage.</p>':`<p><span class="atelier-compare-label">Ta réponse</span> <span lang="en-GB">${marked(typed,c.typed,'atelier-extra')}</span></p><p><span class="atelier-compare-label">La leçon</span> <span lang="en-GB">${marked(item.target,c.expected,'atelier-missing')}</span></p><p class="atelier-hint">Surligné : les mots qui diffèrent.</p>`}</div>`;}
        answer=`<div class="atelier-answer">${item.kind==='ordre'?autoVerdict:''}<p class="eyebrow">La phrase de la leçon</p><p class="atelier-solution">${english(item.en)}</p><p class="atelier-target">Le passage : <strong lang="en-GB">${esc(item.target)}</strong></p>${check}${item.comment?`<p class="atelier-note">${esc(item.comment)}</p>`:''}${links}
          ${item.kind==='trous'?`${autoNote(s,'Je savais')}<div class="atelier-verdict" role="group" aria-label="Ton estimation"><button type="button" data-atelier="known" aria-pressed="${verdict==='known'}">Je savais</button><button type="button" data-atelier="review" aria-pressed="${verdict==='review'}">À revoir</button></div>`:''}</div>`;
      }
    }
    return `<section class="panel atelier-question atelier-grammar atelier-grammaire" aria-labelledby="atelier-q-title">
      <div class="atelier-progress"><span id="atelier-q-title" tabindex="-1">${item.kind==='qcm'?'Question':item.kind==='verbes'?'Verbe':'Phrase'} ${s.index+1} sur ${s.items.length}</span><span class="atelier-bar" aria-hidden="true"><span style="width:${Math.round(100*s.index/s.items.length)}%"></span></span></div>
      <p class="atelier-context">${esc(s.label)}</p>
      <div class="atelier-card">${card}<p class="atelier-card-hint">${esc(item.kind==='verbes'?(shown?item.groupTitle:''):item.sheetTitle)}</p></div>
      ${body}${answer}
      <div class="atelier-nav">
        <button type="button" data-atelier="prev" ${s.index?'':'disabled'}>← Précédente</button>
        <button type="button" data-atelier="settings">Changer de réglages</button>
        <button type="button" data-atelier="next">${s.index+1<s.items.length?'Suivante →':'Terminer'}</button>
      </div>
    </section>`;
  }

  function summary(){
    const s=session,known=s.items.filter((_,i)=>s.verdicts.get(i)==='known'),review=s.items.filter((_,i)=>s.verdicts.get(i)==='review'),skipped=s.items.length-known.length-review.length;
    const mots=s.activity==='mots',sons=s.activity==='ecouter'&&s.listen==='sons',listen=s.activity==='ecouter'&&!sons,gram=s.activity==='grammaire',own=gram&&['trous','verbes'].includes(s.grammar);
    return `<section class="panel atelier-summary atelier-${s.activity}" aria-labelledby="atelier-sum-title">
      <h2 id="atelier-sum-title" tabindex="-1">Séance terminée</h2>
      <p class="atelier-context">${esc(s.label)}</p>
      <ul class="atelier-tally"><li class="is-known"><strong>${known.length}</strong> ${listen?'compris':sons||gram&&!own?'réussi':'je savais'}</li><li class="is-review"><strong>${review.length}</strong> à revoir</li>${skipped?`<li class="is-skip"><strong>${skipped}</strong> sans réponse</li>`:''}</ul>
      <p class="muted">${sons?'Ce bilan reprend les corrections du site.':gram?(own?'Ce bilan reprend ton estimation.':'Ce bilan reprend les corrections du site.'):mots?'Ce bilan reprend ton estimation.':listen?'Ce bilan reprend ton estimation : le site ne juge pas tes réponses.':'Ce bilan reprend ton estimation : le site ne juge pas les traductions.'}</p>
      ${review.length?`<div class="atelier-review-block"><h3>À revoir <span class="atelier-review-count">${review.length}</span></h3><ul class="atelier-review-list">${review.map(x=>`<li><p>${english(x.en,sayOf(x))}</p><p class="fr" lang="fr">${esc(x.fr)}</p><a class="result-link" href="${esc(x.href)}">${esc(x.ref)}</a></li>`).join('')}</ul></div>`:''}
      <div class="atelier-actions">
        ${review.length?`<button type="button" class="atelier-primary" data-atelier="again-review">Reprendre les ${mots?'cartes':sons?'mots':gram&&s.grammar==='verbes'?'verbes':listen?'répliques':gram&&s.grammar==='qcm'?'questions':'phrases'} à revoir</button>`:''}
        <button type="button" ${review.length?'':'class="atelier-primary"'} data-atelier="start">Nouvelle séance</button>
        <button type="button" data-atelier="settings">Changer de réglages</button>
      </div>
    </section>`;
  }

  function inner(){
    if(!session||editing)return settingsPanel();
    return session.finished?summary():session.activity==='mots'?wordQuestion():session.activity==='ecouter'?(session.listen==='sons'?soundQuestion():listenQuestion()):session.activity==='grammaire'?grammarQuestion():question();
  }
  function render(){
    return `<div class="atelier">${intro('Atelier','Pratiquer à partir des leçons et des expressions du carnet, chaque élément relié à sa source.','PRATIQUER',false,'atelier')}<div id="atelier-root">${inner()}</div></div>`;
  }
  function update(focus){
    if(session&&!session.finished&&!editing&&session.activity==='grammaire')prepareTiles();
    const root=document.querySelector('#atelier-root');if(!root)return;
    root.innerHTML=inner();
    fillSums(root);
    if(focus){const el=root.querySelector(focus);if(el){el.focus({preventScroll:true});el.closest('section')?.scrollIntoView({block:'nearest'});}}
  }
  function afterRender(){fillSums(document.querySelector('#atelier-root'));}

  // Lecture automatique : l’anglais est lu dès qu’il devient visible (question en anglais, ou réponse retournée en anglais).
  function sayVisible(onReveal=false){
    if(!session||session.finished||editing||!prefs().autoplay||typeof speak!=='function')return;
    if(session.activity==='ecouter'){if(!onReveal&&!session.revealed.has(session.index))listen();return;}
    if(session.activity==='grammaire'){if(onReveal||session.revealed.has(session.index)){const x=session.items[session.index];if(x.kind==='verbes'&&typeof LessonAudio!=='undefined')LessonAudio.play(verbSay(x.verb).map(text=>({text})));else speak(sayOf(x));}return;}
    const item=session.items[session.index],toEn=session.direction==='fr-en';
    if(onReveal?toEn:(!toEn||session.revealed.has(session.index)))speak(spoken(item.en));
  }
  // Écoute d’une réplique ; « Plus lentement » lit aux trois quarts de la vitesse réglée (au moins 0,5).
  function listen(slow=false){
    if(!session||typeof speak!=='function')return;
    const x=session.items[session.index],text=x.kind==='sons'?x.pair[target()].en:spoken(x.en);
    if(slow&&typeof LessonAudio!=='undefined')LessonAudio.play([{text,rate:Math.max(.5,Number(settings.rate||1)*.75)}]);
    else speak(text);
    if(!session.heard.has(session.index)){session.heard.add(session.index);const b=document.querySelector('[data-atelier="listen"]');if(b)b.textContent='▶ Réécouter';}
  }
  // Sons proches : mot à entendre, tiré une fois par carte.
  function target(){const s=session;if(!s.target.has(s.index))s.target.set(s.index,Math.random()<.5?0:1);return s.target.get(s.index);}
  function storeTyped(){const t=document.querySelector('#atelier-typed');if(session&&t&&!t.readOnly)session.typed.set(session.index,t.value);}
  // Changer de question ou de séance coupe la voix en cours (23 décembre 2026, accord de CilMac).
  function hush(){if(typeof LessonAudio!=='undefined')LessonAudio.stop();}
  function go(delta){
    storeTyped();hush();
    const next=session.index+delta;
    if(next>=session.items.length){session.finished=true;update('#atelier-sum-title');return;}
    session.index=Math.max(0,next);update('#atelier-q-title');sayVisible();
  }
  // Remise en ordre : mots mélangés une fois par phrase (jamais dans l’ordre d’origine quand c’est possible).
  function prepareTiles(){
    const s=session,item=s.items[s.index];
    if(item?.kind!=='ordre'||s.tiles.has(s.index))return;
    let t=shuffle(item.words);for(let i=0;i<20&&t.join(' ')===item.words.join(' ');i++)t=shuffle(item.words);
    s.tiles.set(s.index,t);s.order.set(s.index,[]);
  }
  // Dictée et phrases à trous : une seule réponse attendue (le texte de la leçon). Si une réponse a été tapée ou dictée,
  // le site propose le verdict à la révélation (identique → réussi, sinon à revoir) ; les boutons permettent de le changer.
  function autoJudge(){
    const s=session,item=s.items[s.index],typed=(s.typed.get(s.index)||'').trim();
    const expected=s.activity==='ecouter'&&s.listen==='dictee'?item.en:s.activity==='grammaire'&&item.kind==='trous'?item.target:item.kind==='verbes'?item.en:null;
    if(!expected||!typed||s.verdicts.has(s.index))return;
    const v=(item.kind==='verbes'?ComparaisonEn.verb(typed,item.verb):compare(typed,expected).same)?'known':'review';s.auto.set(s.index,v);judge(v);return v;
  }
  const autoNote=(s,knownLabel)=>{const v=s.auto?.get(s.index);if(!v)return '';const changed=s.verdicts.get(s.index)!==v;
    return `<p class="atelier-result atelier-auto ${s.verdicts.get(s.index)==='known'?'is-good':'is-bad'}">${changed?'Verdict changé par toi.':v==='known'?`✓ Réponse juste : compté « ${knownLabel} ».`:'✗ Des mots diffèrent : compté « À revoir ».'}${changed?'':` <span>${v==='known'?'Tu peux encore choisir « À revoir ».':`Si l’écart te paraît acceptable, choisis « ${knownLabel} ».`}</span>`}</p>`;};
  // Réponse corrigée par le site : le petit son si elle est fausse, puis la lecture automatique habituelle.
  function sayResult(wrong){if(wrong&&typeof LessonAudio!=='undefined')LessonAudio.wrong(()=>sayVisible(true));else sayVisible(true);}
  function judge(verdict){session.verdicts.set(session.index,verdict);remember(session.activity,session.items[session.index],verdict);}
  // Une séance entamée n'est jamais remplacée sans accord.
  const mayReplace=()=>!(session&&!session.finished&&(session.revealed.size||[...session.typed.values()].some(v=>v.trim())))||confirm('Remplacer la séance en cours ? Elle n’est pas terminée.');
  function act(action,arg){
    if(action==='clear-review'){const p=prefs();if(confirm('Vider la liste des éléments à revoir de cette activité ?')){settings.atelierReview={...(settings.atelierReview||{}),[p.activity]:[]};setPrefs({reviewOnly:false});update('#atelier-setup-title');}return;}
    if(action==='start'){
      if(!mayReplace())return;
      const items=shuffle(pool()).slice(0,Number(prefs().count));if(!items.length)return;
      start(items);update('#atelier-q-title');sayVisible();return;
    }
    if(!session&&action!=='settings')return;
    if(action==='resume'){editing=false;update('#atelier-q-title');sayVisible();}
    if(action==='settings'){storeTyped();editing=true;update('#atelier-setup-title');}
    if(action==='reveal'){storeTyped();session.revealed.add(session.index);const v=autoJudge();update('[data-atelier="known"]');sayResult(v==='review');}
    if(action==='known'||action==='review'){judge(action);go(1);}
    if(action==='choose'&&!session.revealed.has(session.index)){const item=session.items[session.index];session.choice.set(session.index,arg);session.revealed.add(session.index);judge((item.kind==='sons'?Number(arg)===target():arg===item.q.bonne_reponse)?'known':'review');update('.atelier-result');sayResult(session.verdicts.get(session.index)==='review');}
    if((action==='tile'||action==='untile'||action==='untile-all')&&!session.revealed.has(session.index)){
      const k=Number(arg),order=session.order.get(session.index)||[];
      if(action==='tile'&&!order.includes(k))order.push(k);
      if(action==='untile')order.splice(order.indexOf(k),1);
      if(action==='untile-all')order.length=0;
      const tiles=session.tiles.get(session.index),item=session.items[session.index];
      if(order.length===tiles.length){session.revealed.add(session.index);judge(order.map(i=>tiles[i]).join(' ')===item.words.join(' ')?'known':'review');update('.atelier-result');sayResult(session.verdicts.get(session.index)==='review');}
      else update(action==='tile'?'.atelier-tiles button':'.atelier-tiles button');
    }
    if(action==='listen')listen();
    if(action==='listen-slow')listen(true);
    if(action==='next')go(1);
    if(action==='prev')go(-1);
    if(action==='again-review'){const items=session.items.filter((_,i)=>session.verdicts.get(i)==='review');if(items.length){start(shuffle(items),`${session.label.replace(/ · reprise des éléments à revoir$/,'')} · reprise des éléments à revoir`);update('#atelier-q-title');sayVisible();}}
  }

  // Encart des Leçons (6 décembre 2026, demande de CilMac) : boutons qui ouvrent l'Atelier réglé sur une seule leçon.
  const LESSON_PRESET={traduire:{activity:'traduire',source:'exercices'},mots:{activity:'mots',words:'vocabulaire',wordCategory:''},ecouter:{activity:'ecouter'}};
  const lessonPreset=(kind,n)=>({...LESSON_PRESET[kind],...(kind==='ecouter'&&prefs().listen==='sons'?{listen:'dictee'}:{}),mode:'one',from:n,to:n,reviewOnly:false});
  function lessonCount(kind,n){return LESSON_PRESET[kind]?pool({...prefs(),...lessonPreset(kind,n)}).length:0;}
  if(typeof document!=='undefined'){
    // Sur window, donc avant context-navigation.js : un refus laisse la leçon et la séance telles quelles, sans retour mémorisé.
    globalThis.addEventListener?.('click',e=>{const a=e.target.closest?.('[data-atelier-lesson]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const k=a.dataset.atelierLesson;
      if(!mayReplace()){e.preventDefault();return;}
      if(k==='plage'){const [lo,hi]=String(a.dataset.lessonN).split('-').map(Number);session=null;editing=false;setPrefs({mode:'range',from:lo,to:hi,reviewOnly:false});return;}
      if(!LESSON_PRESET[k])return;session=null;editing=false;setPrefs(lessonPreset(k,Number(a.dataset.lessonN)));},true);
    document.addEventListener('click',e=>{const b=e.target.closest('[data-atelier]');if(!b||!b.closest('.atelier'))return;e.preventDefault();act(b.dataset.atelier,b.dataset.arg);});
    document.addEventListener('change',e=>{
      const t=e.target;if(!t.closest?.('.atelier'))return;
      if(t.id==='atelier-autoplay'){setPrefs({autoplay:t.checked});return;}
      if(t.id==='atelier-gram-all'){setPrefs({grammarAllLessons:t.checked});update('#atelier-gram-all');return;}
      if(t.id==='atelier-review-only'){setPrefs({reviewOnly:t.checked});update('#atelier-review-only');return;}
      if(t.name==='atelier-activity'){setPrefs({activity:t.value});update(`input[name="atelier-activity"][value="${t.value}"]`);return;}
      const map={'atelier-mode':'mode','atelier-from':'from','atelier-to':'to','atelier-count':'count','atelier-direction':'direction','atelier-source':'source','atelier-words':'words','atelier-word-category':'wordCategory','atelier-listen':'listen','atelier-grammar':'grammar','atelier-sheets':'sheets','atelier-sheet':'sheets','atelier-verbs':'verbs','atelier-sounds':'sounds'};
      const key=t.type==='radio'?t.name:t.id;
      if(!map[key])return;
      const value=['from','to','count'].includes(map[key])?Number(t.value):t.value;
      setPrefs(map[key]==='words'?{words:value,wordCategory:''}:{[map[key]]:value});
      update(t.type==='radio'?`input[name="${key}"]:checked`:'#'+t.id);
    });
    document.addEventListener('toggle',e=>{const d=e.target;if(!d.classList?.contains('atelier-acc'))return;if(d.open)folded.delete(d.dataset.acc);else folded.add(d.dataset.acc);},true);
    document.addEventListener('keydown',e=>{if(e.target.id==='atelier-typed'&&e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();act('reveal');}});
  }

  // Toutes les listes « À revoir », résolues en éléments lisibles (Réglages → Mes données).
  function reviewEntries(){
    const pools={traduire:()=>translatable('tous'),ecouter:()=>[...dialogues(),...soundItems()],mots:()=>Object.keys(WORDS).flatMap(k=>words(k)),grammaire:()=>Object.keys(GRAMMAR).flatMap(k=>grammarItems(k))};
    const out={};
    for(const [activity,all] of Object.entries(pools)){
      const keys=reviewList(activity);if(!keys.length){out[activity]=[];continue;}
      const byKey=new Map(all().map(x=>[reviewKey(x),x]));
      out[activity]=keys.map(k=>byKey.get(k)).filter(Boolean).map(x=>({en:x.en,fr:x.fr,href:x.href,ref:x.kind==='qcm'?`QCM · ${x.sheetTitle}`:x.kind&&x.kind!=='sons'&&x.kind!=='verbes'?`${GRAMMAR[x.kind]} · ${x.ref}`:x.ref}));
    }
    return out;
  }
  return {ready:true,render,afterRender,reviewEntries,lessonCount,_test:{soundItems,verbItems,reviewList,reviewItems,exercises,dialogues,translatable,grammarItems,words,wordCategories,pool,bounds,compare,prefs,act,get session(){return session;},set session(v){session=v;}}};
})();
