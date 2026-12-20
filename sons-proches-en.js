/* Atelier, Écouter → « Sons proches » : deux mots qu’une oreille française confond ; on en entend un, on choisit.
   Tous ces mots se trouvent dans les leçons ou le dictionnaire de la méthode (contrôlé par tests/controle.cjs).
   Écartés : les mots qui ont deux prononciations (live, read, lead, use…), que la voix pourrait mal lire. */
const SONS_PROCHES = [
  { id: 'i', titre: 'I bref ou i long', aide: 'Sit : i court et relâché, presque vers « é ». Seat : i long, lèvres étirées.', paires: [
    ['sit', 's’asseoir', 'seat', 'siège'], ['fill', 'remplir', 'feel', 'sentir'], ['it', 'ça, il', 'eat', 'manger'], ['chip', 'frite', 'cheap', 'bon marché'], ['slip', 'glisser', 'sleep', 'dormir'],
    ['rich', 'riche', 'reach', 'atteindre'], ['fit', 'en forme', 'feet', 'pieds'], ['this', 'ce, ceci', 'these', 'ces, ceux-ci']] },
  { id: 'a', titre: 'A de bad, u de fun, e de bed', aide: 'Bad : bouche bien ouverte, entre « a » et « è ». Bed : « è » court. Fun : « a » bref, au milieu de la bouche.', paires: [
    ['bad', 'mauvais', 'bed', 'lit'], ['man', 'homme', 'men', 'hommes'], ['had', 'avait', 'head', 'tête'], ['than', 'que (comparaison)', 'then', 'alors, puis'],
    ['fan', 'admirateur', 'fun', 'amusement'], ['ran', 'courut', 'run', 'courir'], ['match', 'match', 'much', 'beaucoup'], ['angry', 'en colère', 'hungry', 'affamé']] },
  { id: 'long', titre: 'Voyelles longues', aide: 'En anglais britannique, le r ne s’entend pas dans ces mots : il allonge la voyelle.', paires: [
    ['work', 'travailler', 'walk', 'marcher'], ['shirt', 'chemise', 'short', 'court'], ['heard', 'entendit', 'hard', 'dur'], ['her', 'elle, son', 'hair', 'cheveux'], ['were', 'étaient', 'where', 'où'],
    ['much', 'beaucoup', 'march', 'mars'], ['bus', 'bus', 'bars', 'bars']] },
  { id: 'diph', titre: 'Voyelles qui glissent', aide: 'Late, no, light : la voyelle change en cours de route. Let, law : elle ne bouge pas.', paires: [
    ['late', 'tard', 'let', 'laisser'], ['wait', 'attendre', 'wet', 'mouillé'], ['taste', 'goût', 'test', 'examen'], ['late', 'tard', 'light', 'lumière'], ['way', 'chemin', 'why', 'pourquoi'], ['may', 'pouvoir (permission)', 'my', 'mon, ma'],
    ['law', 'loi', 'low', 'bas'], ['cost', 'coûter', 'coast', 'côte'], ['bought', 'acheta', 'boat', 'bateau'], ['now', 'maintenant', 'no', 'non'], ['found', 'trouva', 'phoned', 'téléphona'],
    ['here', 'ici', 'hair', 'cheveux'], ['beer', 'bière', 'bear', 'supporter'], ['cheers', 'santé !', 'chairs', 'chaises'], ['quite', 'assez', 'quiet', 'calme']] },
  { id: 'th', titre: 'Le th', aide: 'La langue touche le bout des dents. Dans three, on souffle ; dans they, la voix vibre.', paires: [
    ['three', 'trois', 'tree', 'arbre'], ['three', 'trois', 'free', 'libre'], ['both', 'les deux', 'boat', 'bateau'], ['thing', 'chose', 'sing', 'chanter'], ['they', 'ils, elles', 'day', 'jour']] },
  { id: 'h', titre: 'Le h soufflé', aide: 'Hill : on souffle avant la voyelle. Ill : on ne souffle pas. Ni l’un ni l’autre au hasard : le sens change.', paires: [
    ['hill', 'colline', 'ill', 'malade'], ['hate', 'détester', 'eight', 'huit'], ['hold', 'tenir', 'old', 'vieux'], ['hall', 'entrée, salle', 'all', 'tout']] },
  { id: 'fin', titre: 'Consonnes : s ou z, sh ou ch', aide: 'En finale, s ou z change le sens, et la voyelle est plus courte devant s. Share commence comme « chat », chair comme « tchèque ».', paires: [
    ['price', 'prix', 'prize', 'prix (récompense)'], ['place', 'endroit', 'plays', 'joue'], ['peace', 'paix', 'peas', 'petits pois'], ['advice', 'conseil', 'advise', 'conseiller'],
    ['share', 'partager', 'chair', 'chaise'], ['wash', 'laver', 'watch', 'regarder'], ['wish', 'souhaiter', 'which', 'lequel']] },
  { id: 'teen', titre: '-teen ou -ty', aide: 'Fifteen : la fin est longue et accentuée. Fifty : l’accent est au début, la fin est brève.', paires: [
    ['fifteen', 'quinze', 'fifty', 'cinquante'], ['sixteen', 'seize', 'sixty', 'soixante'], ['eighteen', 'dix-huit', 'eighty', 'quatre-vingts']] },
];
if (typeof module !== 'undefined' && module.exports) module.exports = SONS_PROCHES;
