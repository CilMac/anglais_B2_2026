/* Enregistrements de la méthode (20 décembre 2026, demande de CilMac) : en local, une phrase des leçons est lue par son fichier MP3.
   Le serveur local les prend dans anglais_methode_assimil_audio/L001-… (un dossier par leçon) et les donne à l'adresse audio/N1/S01.mp3.
   Sans ce serveur (site en ligne, dossier audio absent), la voix britannique lit tout, comme avant. */
const AudioMethode = (() => {
  let available = false, index = null;
  const local = /^(localhost|127\.0\.0\.1)$|\.ts\.net$/.test(location.hostname);
  const spoken = t => String(t).replace(/\s*\([^)]*\)/g, '').trim();

  // Texte anglais exact → repères « N1-S01 » ; un même texte peut servir dans plusieurs leçons.
  function build() {
    index = new Map();
    for (const p of data.phrases) for (const text of new Set([p.Anglais.trim(), spoken(p.Anglais)])) {
      if (!index.has(text)) index.set(text, []);
      index.get(text).push(`${p['Leçon']}-${p.Ligne}`);
    }
  }
  function url(item) {
    if (!available || settings.lessonSound === 'voix' || !data.phrases) return '';
    if (!index) build();
    const refs = index.get(item.text.trim());
    if (!refs) return '';
    const [lesson, line] = (refs.includes(item.ref) ? item.ref : refs[0]).split('-');
    return `audio/${lesson}/${line}.mp3`;
  }
  function show() {
    const box = document.querySelector('#set-sound');
    if (!box) return;
    box.hidden = !available;
    box.querySelectorAll('input').forEach(r => { r.checked = r.value === (settings.lessonSound === 'voix' ? 'voix' : 'fichiers'); });
  }
  if (local) fetch('audio/N1/S00.mp3', { method: 'HEAD' }).then(r => { available = r.ok; show(); }).catch(() => {});
  return { url, show, get available() { return available; } };
})();
