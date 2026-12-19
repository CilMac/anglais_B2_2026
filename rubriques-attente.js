/* Rubriques sans contenu pour l’instant : Atelier et Guide de conversation.
   Ce fichier tient leur place dans la navigation et répond aux autres scripts (leçons, recherche, réglages)
   avec des listes vides. Il disparaîtra au fur et à mesure :
   - Atelier : remplacé par atelier.js ;
   - Guide : l’affichage est déjà dans app.js (GuideView) ; il attend son fichier de données et guide-themes-en.js. */
const ATTENTES = {
  atelier: ['Cette rubrique est à construire.', 'On y traduira les phrases, on y révisera les mots et on s’entraînera à l’écoute. En attendant, les exercices de chaque leçon se font directement dans la leçon : le français y est masqué, et l’œil le révèle ligne par ligne.'],
  guide: ['Cette rubrique attend son contenu.', 'Le texte du guide de conversation sera ajouté plus tard. La présentation est prête : chapitres, situations, vocabulaire, tableaux et lexique.'],
};
function enAttente(title, rubric) {
  const [lead, text] = ATTENTES[rubric];
  return intro(title, '', '', false, rubric) + `<section class="empty attente"><h2>${lead}</h2><p>${text}</p><p><a class="result-link" href="#lecons">Retour aux leçons</a></p></section>`;
}
const AtelierView = {
  ready: false,
  afterRender() {},
  lessonCount: () => 0, reviewEntries: () => ({}),
  render: () => enAttente('Atelier', 'atelier'),
};
const GuideThemes = [];
const guideThemeMatches = () => false;
