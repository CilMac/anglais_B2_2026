/* Rubrique sans contenu : le Guide de conversation, quand son fichier de données est absent (version publiée).
   Ce fichier tient sa place dans la navigation. Le Guide lui-même est dans app.js (GuideView) et guide-themes-en.js. */
const ATTENTES = {
  guide: ['Cette rubrique attend son contenu.', 'Le contenu du guide de conversation n’est pas disponible dans cette version du carnet.'],
};
function enAttente(title, rubric) {
  const [lead, text] = ATTENTES[rubric];
  return intro(title, '', '', false, rubric) + `<section class="empty attente"><h2>${lead}</h2><p>${text}</p><p><a class="result-link" href="#lecons">Retour aux leçons</a></p></section>`;
}
