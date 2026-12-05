// Petites fonctions communes a toutes les pages.
(function () {
  "use strict";
  const NBSP = "\u00a0";

  function echapper(texte) {
    return String(texte ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  }

  // Espaces insecables devant la ponctuation haute, siecles en exposant, *italique*.
  function typo(texte) {
    return echapper(texte)
      .replace(/ ([;:?!»])(?!\w)/g, NBSP + "$1")
      .replace(/« /g, "«" + NBSP)
      .replace(/(^|[\s(])(p|t|vol)\. (?=\d)/gi, "$1$2." + NBSP)
      .replace(/\b([IVX]+)e(?=[\s,.)\-]|$)/g, "$1<sup>e</sup>")
      .replace(/\b1er\b/g, "1<sup>er</sup>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }

  // N'accepte que des adresses web ou des fichiers du site.
  function lienSur(adresse) {
    const a = String(adresse ?? "").trim();
    return /^https?:\/\//i.test(a) || /^(documents|images)\/[\w.\-%]+$/i.test(a) ? a : "";
  }

  const sansAccent = t => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " ").toLowerCase();
  const paragraphes = t => String(t ?? "").split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  const publication = id => window.CONTENU.publications.find(p => p.id === id);

  // Separe un paragraphe de ses renvois {C12}.
  function separerRenvois(paragraphe) {
    const ids = [...paragraphe.matchAll(/\{([A-Z]\d+(?:bis)?)\}/g)].map(m => m[1]);
    return { texte: paragraphe.replace(/\s*\{[A-Z]\d+(?:bis)?\}/g, ""), renvois: ids.map(publication).filter(Boolean) };
  }

  function figure(image, legende, options = {}) {
    const src = lienSur(image);
    if (!src) return "";
    const alt = options.alt ?? legende;
    const texte = legende ? `<figcaption>${typo(legende)}</figcaption>` : "";
    return `<figure class="${options.classe || "planche"}"><img src="${echapper(src)}" alt="${echapper(alt)}">${texte}</figure>`;
  }

  // 1394 devient MCCCXCIV ; ce qui n'est pas une annee seule reste tel quel.
  const CHIFFRES = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  function romain(annee) {
    const texte = String(annee ?? "").trim();
    if (!/^\d{1,4}$/.test(texte) || +texte === 0) return texte;
    let reste = +texte;
    return CHIFFRES.reduce((s, [valeur, lettres]) => { const n = Math.floor(reste / valeur); reste -= n * valeur; return s + lettres.repeat(n); }, "");
  }

  window.Outils = { echapper, typo, lienSur, sansAccent, paragraphes, publication, separerRenvois, figure, romain };
})();
