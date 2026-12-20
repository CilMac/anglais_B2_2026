/* Situations et thèmes du Guide : mêmes familles que le modèle, rattachées aux chapitres et sections du guide anglais. */
const GuideThemes=[
 {id:'contacts',title:'Saluer et se faire comprendre',sources:[37,36,35]},
 {id:'presentation',title:'Se présenter et parler de soi',sources:[[38,['Se rencontrer','Dire d’où l’on vient','Dire son âge','Famille','Emplois, activités, études','Religions','Impressions et sentiments','L’ amour']]]},
 {id:'rencontres',title:'Inviter et organiser une rencontre',sources:[[38,['Invitation, sortie','Rendez-vous']],[48,['Fixer un rendez-vous']],[39,['Dire l’heure','Dire une date']]]},
 {id:'repas',title:'Manger et boire',sources:[46,[45,['Vocabulaire du petit-déjeuner','Quelques spécialités typiques']]]},
 {id:'transports',title:'Voyager et prendre les transports',sources:[42,[43,['Métro, bus, tramway']]]},
 {id:'orientation',title:'Trouver son chemin et comprendre les panneaux',sources:[41,33,[42,['Panneaux']],[43,['En ville','Pour trouver son chemin','À pied et en voiture']]]},
 {id:'logement',title:'Se loger',sources:[45,[44,['Camper et camping']]]},
 {id:'achats',title:'Acheter et payer',sources:[47,[42,['Change']],[43,['À la banque']],[45,['Régler la note']]]},
 {id:'temps',title:'Parler de l’heure, des dates et de la météo',sources:[39,32,30,[38,['Le temps qu’il fait']]]},
 {id:'sorties',title:'Visiter, sortir et profiter de la nature',sources:[44,[43,['Visite d’expositions, musées, sites','Autres curiosités','Sorties (cinéma, théâtre, concert…)','La nuit']]]},
 {id:'aide',title:'Demander de l’aide et parler de sa santé',sources:[40,49,[43,['Ce que vous pouvez perdre…']]]},
 {id:'services',title:'Téléphoner, utiliser les services et travailler',sources:[48,[43,['À la poste','Au téléphone','Internet','L’ administration','Ce que vous cherchez…']]]},
 {id:'anglais',title:'Comprendre et prononcer l’anglais',sources:[7,8,31,34],grammar:true}
];
function guideThemeMatches(theme,row){const section=row.section.replace(/\s/g,' ');return theme.sources.some(s=>Array.isArray(s)?row.ci===s[0]&&s[1].includes(section):row.ci===s)||theme.grammar&&row.ci>=9&&row.ci<=29&&section==='Notes de grammaire';}
