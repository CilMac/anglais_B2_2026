/* Répondre à voix haute, partout où l'on tape (2 décembre 2026, demande de CilMac).
   - Champs de réponse de l'Atelier (Traduire, Dictée, Compréhension, Phrases à trous) : un bouton
     micro dans la langue du champ (attribut lang : en-GB ou fr).
   - Champs de recherche (loupe, Leçons, Dictionnaire, Expressions, Guide) : on y cherche dans les
     deux langues, donc deux micros, « EN » et « FR ».
   Ce que le navigateur entend remplit le champ, puis l'événement input déclenche le comportement
   habituel (comparaison mot à mot de l'Atelier, recherche). Aucune note de prononciation : le
   navigateur ne donne que le texte qu'il a compris. Safari passe par le service d'Apple (Siri ou
   Dictée activés) ; Firefox (160 et suivants) reconnaît sur l'ordinateur après téléchargement de
   son modèle.
   iPhone et iPad (20 décembre 2026) : un appui ouvre un panneau qui guide (attends, parle, entendu) ; jamais de second appui.
   Depuis iOS 27, une écoute sur deux n'entend plus rien (bug WebKit 321436, non corrigé). Contournement rapporté dans ce bug :
   l'appareil dit un mot (« Yes? », « Oui ? ») juste avant chaque écoute, et l'écoute n'est jamais coupée, elle s'arrête
   d'elle-même. « Annuler » ferme donc le panneau et laisse l'écoute finir sans en tenir compte. Sur ordinateur, rien ne change. */
const VoixEn=(()=>{
 const Recognition=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition||null;
 const ICON='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
 // iPhone et iPad (l'iPad se présente comme un Mac, mais tactile) ; carnet ouvert depuis l'écran d'accueil : Apple y refuse souvent ce service.
 const touch=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
 const unavailable=()=>!touch?'Reconnaissance vocale indisponible. Dans Safari, active Siri ou la Dictée dans Réglages Système.'
  :(navigator.standalone?'Micro indisponible depuis l’icône de l’écran d’accueil : ouvre le carnet dans Safari.':'Micro indisponible. Dans Réglages → Général → Clavier, active la Dictée ; active aussi Siri si cela ne suffit pas, puis recharge la page.')+' Sinon, touche le champ et dicte avec le micro du clavier de l’appareil.';
 const MESSAGES={
  'not-allowed':'Micro refusé : autorise le micro pour ce site dans les réglages du navigateur, puis réessaie.',
  'no-speech':'Je n’ai rien entendu. Réessaie en parlant près du micro.',
  'audio-capture':'Aucun micro n’a été trouvé.',
  'network':'La reconnaissance vocale n’a pas pu joindre son service : vérifie la connexion.',
  'language-not-supported':'Cette langue n’est pas disponible pour la reconnaissance dans ce navigateur. Dans Firefox, son modèle de langue doit peut-être d’abord être téléchargé.',
  'aborted':''
 };
 const message=code=>code==='service-not-allowed'?unavailable():Object.prototype.hasOwnProperty.call(MESSAGES,code)?MESSAGES[code]:`La reconnaissance vocale s’est arrêtée (${code||'erreur inconnue'}).`;
 const LANGS={en:{code:'en-GB',name:'anglais',short:'EN'},fr:{code:'fr-FR',name:'français',short:'FR'}};
 const LABEL='Répondre à voix haute';
 const ANSWERS='.atelier textarea[lang|=en],.atelier textarea[lang=fr]';
 const SEARCHES='input[type=search]';
 let active=null;
 const status=bar=>bar.querySelector('.voice-status');
 const buttonHTML=(lang,listening)=>lang?ICON+`<span>${listening?'Stop':LANGS[lang].short}</span>`:ICON+`<span>${listening?'Arrêter l’écoute':LABEL}</span>`;
 function setState(bar,button,listening,text){
  for(const b of bar.querySelectorAll('button')){
   const on=listening&&b===button;
   b.setAttribute('aria-pressed',String(on));b.classList.toggle('is-listening',on);
   b.innerHTML=buttonHTML(b.dataset?.voiceLang,on);
  }
  if(text!==undefined)status(bar).textContent=text;
 }
 function stop(abort){
  if(!active)return;const a=active;active=null;
  try{abort?a.rec.abort():a.rec.stop();}catch{}
  setState(a.bar,a.button,false);
 }
 // Texte compris par le navigateur, prêt à écrire dans le champ.
 function heard(e,search,L){
  let text=Array.from(e.results).map(r=>r[0]?.transcript||'').join(' ').replace(/\s+/g,' ').trim();
  // La reconnaissance ajoute souvent un point final (« maison. ») : une recherche ne trouverait plus rien.
  if(search)text=text.replace(/^[\s.,;:!?¡¿…«»"“”]+|[\s.,;:!?¡¿…«»"“”]+$/gu,'');
  return search&&L.code==='fr-FR'?singular(text):text;
 }
 const HEARD=text=>`Entendu : « ${text} ». Corrige au clavier si besoin, puis vérifie.`;
 const write=(area,text)=>{area.value=text;area.dispatchEvent(new Event('input',{bubbles:true}));};
 // ——— iPhone et iPad. mic : l'écoute en cours, qu'on ne coupe pas ; wanted : la demande affichée, vide après « Annuler ». ———
 let mic=null,wanted=null,panel=null,closing=null,spoken=null;
 const DEAF='Si cela se répète, ferme complètement Safari, rouvre-le et réessaie, ou dicte avec le micro du clavier.';
 const PHASES={
  wait:()=>['Attends…','Le micro s’ouvre.'],
  talk:L=>[`Parle en ${L.name}`,'Puis fais une pause : le texte s’écrit tout seul.'],
  hear:()=>['Je t’entends…','Fais une pause quand tu as fini.'],
  think:()=>['C’est entendu','Je cherche ce que tu as dit…'],
  done:(L,text)=>[`« ${text} »`,'C’est écrit.'],
  fail:(L,text)=>['Ça n’a pas marché',text]
 };
 function show(phase,text){
  if(!panel){
   panel=document.createElement('dialog');panel.className='voice-panel';panel.setAttribute('aria-label','Dictée');
   panel.innerHTML=`<div class="vp-mic" aria-hidden="true">${ICON}</div><p class="vp-title" role="status"></p><p class="vp-hint"></p><div class="vp-actions"><button type="button" data-voice="retry">Réessayer</button><button type="button" data-voice="cancel"></button></div>`;
   panel.addEventListener('click',e=>{const a=e.target.closest?.('[data-voice]')?.dataset.voice;if(a==='retry'&&wanted)ask(wanted);else if(a==='cancel'||e.target===panel)cancel();});
   panel.addEventListener('cancel',e=>{e.preventDefault();cancel();});
   document.body.append(panel);
  }
  clearTimeout(closing);
  const [title,hint]=PHASES[phase](wanted.L,text),set=(s,v)=>{panel.querySelector(s).textContent=v;};
  panel.dataset.phase=phase;set('.vp-title',title);set('.vp-hint',hint);set('[data-voice=cancel]',phase==='fail'?'Fermer':'Annuler');
  panel.querySelector('[data-voice=retry]').hidden=phase!=='fail';panel.querySelector('[data-voice=cancel]').hidden=phase==='done';
  if(!panel.open)panel.showModal();
 }
 function cancel(){
  wanted=null;clearTimeout(closing);if(panel?.open)panel.close();
  if(mic&&(mic.phase==='hear'||mic.phase==='think'))mic.spent=true; // des mots déjà dits ne doivent pas arriver plus tard
 }
 function ask(request){
  wanted=request;
  if(!mic)return open(request.L);
  // Une écoute annulée tourne encore : on la reprend si elle convient, sinon on attend sa fin.
  if(!mic.spent&&mic.L===request.L){show(mic.phase);if(mic.phase==='talk')limit(mic,20000);}else{show('wait');limit(mic,6000);}
 }
 // Écoute muette : on renonce, seul cas où elle est coupée.
 function limit(me,ms){clearTimeout(me.timer);me.timer=setTimeout(()=>{if(mic!==me)return;me.error='aborted';try{me.rec.abort();}catch{}finish(me);},ms);}
 function step(me,phase,ms){if(me.spent)return;me.phase=phase;limit(me,ms);if(wanted?.L===me.L)show(phase);}
 function finish(me){
  clearTimeout(me.timer);if(mic!==me)return;mic=null;if(!wanted)return;
  if(me.spent||wanted.L!==me.L)open(wanted.L);
  else show('fail',!me.error||me.error==='no-speech'||me.error==='aborted'?`Je n’ai rien entendu. ${DEAF}`:message(me.error));
 }
 function open(L){
  const rec=new Recognition(),me=mic={rec,L,phase:'wait',spent:false,error:'',timer:null};
  rec.lang=L.code;rec.interimResults=false;rec.continuous=false;rec.maxAlternatives=1;
  rec.onspeechstart=()=>step(me,'hear',30000);
  rec.onspeechend=()=>step(me,'think',10000);
  rec.onresult=e=>{
   if(me.spent||wanted?.L!==L)return;
   const {area,bar}=wanted,search=area.type==='search',text=heard(e,search,L);if(!text)return;
   me.spent=true;show('done',text);wanted=null;closing=setTimeout(()=>panel.close(),1200);
   if(area.isConnected===false)return;
   if(!search)status(bar).textContent=HEARD(text);
   write(area,text);
  };
  rec.onerror=e=>{me.error=e.error;};
  rec.onend=()=>finish(me);
  show('wait');
  prompt(L.code,()=>{
   if(mic!==me)return;
   if(wanted?.L!==L){me.spent=true;finish(me);return;} // annulé ou changé avant l'ouverture du micro
   step(me,'talk',20000);
   try{rec.start();}catch(err){me.error=err?.name||'erreur inconnue';finish(me);}
  });
 }
 // Un mot dit par l'appareil, puis la suite ; si la voix ne répond pas, on continue quand même au bout de 4 secondes.
 function prompt(code,then){
  if(typeof LessonAudio!=='undefined')LessonAudio.stop();
  if(!globalThis.speechSynthesis)return then();
  let gone=false;const go=()=>{if(gone)return;gone=true;clearTimeout(late);then();},late=setTimeout(()=>{speechSynthesis.cancel();go();},4000);
  spoken=new SpeechSynthesisUtterance(code==='fr-FR'?'Oui ?':'Yes?');spoken.lang=code;spoken.onend=spoken.onerror=go; // gardé dans spoken : sinon Safari peut oublier la fin
  speechSynthesis.speak(spoken);
 }
 // ——— Ordinateur. ———
 // Un clic lance l'écoute ; un second clic sur le même bouton l'arrête.
 // lang : imposée par le bouton (recherche), sinon celle du champ (Atelier).
 function listen(area,bar,lang,button){
  button=button||bar.querySelector('button');
  if(touch){ask({area,bar,L:LANGS[lang]||LANGS[String(area.lang||'').slice(0,2)]||LANGS.en});return;}
  if(active){const same=active.button===button;stop(false);if(same)return;}
  const L=LANGS[lang]||LANGS[String(area.lang||'').slice(0,2)]||LANGS.en,search=area.type==='search';
  const rec=new Recognition();
  rec.lang=L.code;rec.interimResults=false;rec.continuous=false;rec.maxAlternatives=1;
  let done=false;active={rec,area,bar,button};
  rec.onresult=e=>{
   const text=heard(e,search,L);
   if(!text)return;done=true;
   if(active?.rec===rec)active=null; // une recherche peut redessiner la page dès l'événement input
   // Recherche : le texte entendu est dans le champ, la bulle d'état s'efface.
   setState(bar,button,false,search?'':HEARD(text));
   write(area,text);
  };
  rec.onerror=e=>{done=true;const m=message(e.error);if(m)status(bar).textContent=m;};
  rec.onend=()=>{if(active?.rec===rec)active=null;setState(bar,button,false);if(!done)status(bar).textContent='Je n’ai rien entendu. Réessaie.';};
  setState(bar,button,true,`Parle en ${L.name}… (clique de nouveau pour arrêter)`);
  try{rec.start();}catch(err){active=null;setState(bar,button,false,message(err?.name));}
 }
 // Recherche dictée en français : « médicament » et « médicaments » se prononcent pareil, et la
 // reconnaissance choisit souvent le pluriel, que le dictionnaire ne contient pas. Un mot inconnu des
 // traductions françaises du Dictionnaire et des Expressions est remis au singulier si ce singulier,
 // lui, y figure (« médicaments » → « médicament ») ; un mot connu tel quel (« fois », « temps ») reste.
 let lexicon=null;
 // CarnetSearch est une constante globale (const) : visible par son nom, pas comme propriété de window.
 const carnet=()=>typeof CarnetSearch!=='undefined'?CarnetSearch:globalThis.CarnetSearch;
 function frenchLexicon(){
  if(lexicon?.size)return lexicon; // vide si demandé avant le chargement des données : on recommence
  const C=carnet();if(!C)return null;
  lexicon=new Set();
  for(const d of C.all())if(d.source==='dictionnaire'||d.source==='expressions')for(const f of d.fields)if(f.lang==='fr')for(const t of f.tokens)lexicon.add(t);
  return lexicon;
 }
 function singular(text){
  let lex;try{lex=frenchLexicon();}catch{lex=null;}
  if(!lex?.size)return text;
  const key=w=>carnet().words(w).join(' ');
  return text.replace(/[\p{L}]+/gu,w=>{
   const k=key(w);if(k.length<4||lex.has(k))return w;
   const options=/aux$/.test(k)?[w.slice(0,-3)+'al',w.slice(0,-1)]:/[sx]$/.test(k)?[w.slice(0,-1)]:[];
   return options.find(o=>lex.has(key(o)))||w;
  });
 }
 const UNSUPPORTED='<span class="voice-status muted">La reconnaissance vocale n’est pas disponible dans ce navigateur : réponds au clavier.</span>';
 // Ajoute les micros sous chaque champ de réponse et à côté de chaque recherche (idempotent).
 function enhance(){
  for(const area of document.querySelectorAll(ANSWERS)){
   const next=area.nextElementSibling,has=next?.classList?.contains('voice-bar');
   if(area.readOnly){if(has)next.remove();continue;}
   if(has)continue;
   const bar=document.createElement('div');bar.className='voice-bar';
   bar.innerHTML=Recognition?`<button type="button" class="voice-button" aria-pressed="false">${buttonHTML()}</button><span class="voice-status" role="status"></span>`:UNSUPPORTED;
   area.after(bar);
  }
  if(Recognition)for(const input of document.querySelectorAll(SEARCHES)){
   if(input.nextElementSibling?.classList?.contains('voice-search'))continue;
   const bar=document.createElement('span');bar.className='voice-bar voice-search';
   bar.innerHTML=Object.entries(LANGS).map(([k,L])=>`<button type="button" class="voice-button" data-voice-lang="${k}" aria-pressed="false" aria-label="Dicter en ${L.name}" title="Dicter en ${L.name}">${buttonHTML(k)}</button>`).join('')+'<span class="voice-status" role="status"></span>';
   input.after(bar);
  }
  if(active&&!active.area.isConnected)stop(true);
 }
 document.addEventListener('click',e=>{const b=e.target.closest?.('.voice-button');if(!b)return;e.preventDefault();const bar=b.closest('.voice-bar');listen(bar.previousElementSibling,bar,b.dataset.voiceLang,b);});
 globalThis.addEventListener?.('hashchange',()=>{stop(true);if(touch)cancel();});
 const root=document.body;
 if(root&&typeof MutationObserver!=='undefined'){new MutationObserver(enhance).observe(root,{childList:true,subtree:true});enhance();}
 return {supported:!!Recognition,listen,message,enhance,singular,get listening(){return !!active;}};
})();
globalThis.VoixEn=VoixEn;
