'use strict';
/* Précis de grammaire : un petit manuel progressif (precis_anglais.json), ouvert depuis la rubrique Grammaire.
   Adresse : #grammaire/precis/2 pour le chapitre 2. Sommaire à gauche, chapitre à droite.
   Sur téléphone tenu debout, le sommaire se replie derrière un bouton (21 décembre 2026, demande de CilMac). */
const PrecisView=(()=>{
  let book=null;
  const opened=new Map(); // chapitre → sous-rubriques ouvertes, gardées tant que le carnet reste ouvert
  function load(json){book=json?.chapitres?.some(c=>c.sections)?json:null;}
  // Les annexes se lisent comme un dernier chapitre, à l'adresse #grammaire/precis/annexes ; leurs sections portent une lettre.
  const annexe=c=>c===book.annexes;
  // La présentation générale ouvre le précis, à l'adresse #grammaire/precis/presentation ; ses sections n'ont pas de numéro.
  const presentation=c=>c===book.presentation;
  const pages=()=>[...(book.presentation?[book.presentation]:[]),...book.chapitres,...(book.annexes?[book.annexes]:[])];
  const mark=(c,i)=>presentation(c)?'':annexe(c)?'ABCDEFGHIJ'[i]:`${c.n}.${i+1}`;
  const numbered=c=>(annexe(c)||presentation(c)?'':`${c.n}. `)+label(c.titre);
  // *mot* : anglais écoutable ; *~mot* : anglais muet ; **mot** : terme à retenir.
  const rich=t=>String(t).split('**').map((part,i)=>i%2?`<strong>${esc(part)}</strong>`:GrammarView.inline(part)).join('');
  function link(){return book?`<a class="panel grammar-overview-link precis-link" href="#grammaire/precis"><strong>${esc(book.titre)} →</strong><span>${esc(book.accroche)}</span></a>`:'';}

  const blocks={
    texte:b=>`<p>${rich(b.texte)}</p>`,
    tableau:b=>`<div class="precis-scroll"><table class="precis-table"><caption>${rich(b.legende)}</caption><thead><tr>${b.colonnes.map((c,i)=>`<th scope="col"${b.roles?.[i]?` class="role-${esc(b.roles[i])}"`:''}>${rich(c)}</th>`).join('')}</tr></thead><tbody>${b.lignes.map(l=>`<tr>${l.map((c,i)=>i?`<td${b.roles?.[i]?` class="role-${esc(b.roles[i])}"`:''}>${rich(c)}</td>`:`<th scope="row"${b.roles?.[i]?` class="role-${esc(b.roles[i])}"`:''}>${rich(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    comprendre:b=>`<h3>À comprendre</h3><ul>${b.points.map(p=>`<li>${rich(p)}</li>`).join('')}</ul>`,
    exemples:b=>`<h3>Dans les leçons</h3><ul class="precis-examples">${b.phrases.map(example).join('')}</ul>`,
    renvoi:b=>`<p class="precis-see" data-precis-nav>${b.chapitres.length>1?'Voir les chapitres':'Voir le chapitre'} ${b.chapitres.map(n=>`<a href="#grammaire/precis/${n}">${n}</a>`).join(', ')}</p>`,
    retenir:b=>`<div class="precis-keep"><h3>À retenir</h3><p>${rich(b.texte)}</p></div>`
  };
  function example(e){
    const [lesson,line]=e.source.split('-');
    return `<li>${english(e.en)}${french(e.fr)}<p class="precis-refs">${e.fiche?`<a href="#grammaire/${esc(e.fiche)}">Fiche ${esc(e.fiche)}</a> · `:''}<a href="#lecons/${esc(lesson)}/${esc(line)}">Leçon ${esc(lesson.slice(1))}</a></p></li>`;
  }

  // Les titres contiennent parfois de l'anglais : dans le sommaire et les liens, il reste muet.
  const label=t=>esc(String(t).replace(/\*~?/g,''));
  function contents(current){
    return `<button type="button" class="precis-toggle" aria-expanded="false" aria-controls="precis-contents">Sommaire</button><nav class="precis-contents" id="precis-contents" data-precis-nav aria-label="Sommaire du précis"><ol>${pages().map(c=>{
      if(!c.sections)return `<li class="precis-soon"><span>${c.n}. ${label(c.titre)}</span><small>à venir</small></li>`;
      const here=c===current;
      return `<li><a href="#grammaire/precis/${c.n}"${here?' aria-current="page"':''}>${numbered(c)}</a>${here?`<ul>${c.sections.map((s,i)=>`<li><button type="button" data-precis-section="precis-${esc(s.id)}">${mark(c,i)?mark(c,i)+' ':''}${label(s.titre)}</button></li>`).join('')}</ul>`:''}</li>`;
    }).join('')}</ol></nav>`;
  }
  function render(number){
    if(!book)return GrammarView.render();
    const list=pages().filter(x=>x.sections),c=list.find(x=>String(x.n)===number)||list[0],at=list.indexOf(c);
    if(!opened.has(c.n))opened.set(c.n,new Set()); // à l'arrivée, tout est replié
    const turn=(x,text)=>x?`<a href="#grammaire/precis/${x.n}">${text}</a>`:'';
    return `<div class="precis"><nav class="grammar-breadcrumb" aria-label="Retour aux fiches"><a class="return-pill rp-methode" data-page-return href="#grammaire"><span class="rp-arrow" aria-hidden="true">←</span>Les fiches de grammaire</a></nav>
      <div class="precis-layout">${contents(c)}<article class="precis-page">
        <p class="precis-book">${esc(book.titre)} · ${presentation(c)?'pour commencer':annexe(c)?'annexes':`chapitre ${c.n}`}</p><h1>${rich(c.titre)}</h1><p class="precis-intro">${rich(c.intro)}</p>
        ${c.sections.map((s,i)=>`<details class="precis-acc" id="precis-${esc(s.id)}" data-precis-acc="${esc(s.id)}" data-precis-page="${c.n}"${opened.get(c.n).has(s.id)?' open':''}><summary><h2>${mark(c,i)?`<span>${mark(c,i)}</span> `:''}${rich(s.titre)}</h2></summary><div class="precis-acc-body">${s.blocs.map(b=>blocks[b.type](b)).join('')}</div></details>`).join('')}
        <nav class="precis-turn" data-precis-nav aria-label="Tourner la page">${turn(list[at-1],list[at-1]&&presentation(list[at-1])?'← Présentation générale':'← Chapitre précédent')}${turn(list[at+1],list[at+1]&&annexe(list[at+1])?'Tableaux récapitulatifs →':presentation(c)?'Commencer le chapitre 1 →':'Chapitre suivant →')}</nav>
        <footer><p>${esc(book.avertissement)}</p>${(c.sources||[]).map(s=>`<p><a class="grammar-external" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.organisme)} · ${esc(s.titre)}</a></p>`).join('')}</footer>
      </article></div></div>`;
  }
  // Le bouton n'est visible que sur téléphone tenu debout (precis.css) ; ailleurs, le sommaire est toujours affiché.
  const fold=open=>document.querySelector('.precis-toggle')?.setAttribute('aria-expanded',String(open));
  // Choisir dans le sommaire replie ce qui était ouvert à droite (23 décembre 2026, demande de CilMac) :
  // une sous-rubrique s'ouvre seule ; un chapitre arrive entièrement replié.
  const closeAll=except=>{for(const d of document.querySelectorAll('.precis-acc[open]'))if(d!==except)d.open=false;};
  globalThis.document?.addEventListener('click',e=>{
    const chapter=e.target.closest?.('#precis-contents a');
    if(chapter){
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return; // nouvel onglet : cette page ne bouge pas
      for(const [n,set] of opened)if(chapter.getAttribute('href')===`#grammaire/precis/${n}`)set.clear();
      if(chapter.hasAttribute('aria-current'))closeAll();
      return;
    }
    const toggle=e.target.closest?.('.precis-toggle');if(toggle){fold(toggle.getAttribute('aria-expanded')!=='true');return;}
    const button=e.target.closest?.('[data-precis-section]');if(!button)return;
    const section=document.getElementById(button.dataset.precisSection);
    if(!section)return;
    fold(false);closeAll(section);
    section.open=true;section.scrollIntoView({block:'start'});section.querySelector('summary').focus({preventScroll:true});
  });
  // « toggle » ne remonte pas dans la page : on l'écoute à la descente.
  globalThis.document?.addEventListener('toggle',e=>{
    const acc=e.target;if(!acc.dataset?.precisAcc)return;
    for(const [n,set] of opened)if(String(n)===acc.dataset.precisPage)set[acc.open?'add':'delete'](acc.dataset.precisAcc);
  },true);
  return {load,link,render};
})();
