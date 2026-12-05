// Construction des pages a partir de contenu/contenu.js.
(function () {
  "use strict";
  const C = window.CONTENU;
  const main = document.getElementById("contenu");
  if (!C) { main.textContent = "Le contenu du site est introuvable."; return; }
  const { echapper, typo, lienSur, sansAccent, paragraphes, separerRenvois, figure } = window.Outils;
  const page = document.body.dataset.page;
  const chapitres = C.recit.chapitres;
  const adresse = i => `chapitre.html?n=${i + 1}`;
  const prose = t => paragraphes(t).map(p => `<p>${typo(p)}</p>`).join("");

  function cadre() {
    const menu = [["recit", "Le récit"], ["bibliotheque", "La bibliothèque"], ["parcours", "Son parcours"]];
    const courant = page === "chapitre" ? "recit" : page;
    document.querySelector(".entete").innerHTML = `<a class="nom" href="index.html">${typo(C.accueil.nom)}</a><nav aria-label="Pages du site">${menu.map(([p, t]) => `<a href="${p}.html"${p === courant ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>`;
    document.querySelector(".pied").innerHTML = `<p>${typo(C.accueil.nom)}. ${typo(C.accueil.sousTitre)}.</p>`;
  }

  const sommaire = () => `<ol class="sommaire">${chapitres.map((c, i) => `<li><a href="${adresse(i)}"><span class="an">${typo(c.annee)}</span><span class="titre">${typo(c.titre)}</span><span class="accroche">${typo(c.accroche)}</span></a></li>`).join("")}</ol>`;

  function renvois(liste) {
    if (!liste.length) return "";
    return `<aside class="renvois">${liste.map(p => `<a href="bibliotheque.html#${p.id}"><cite>${typo(p.titre)}</cite>, ${p.annee}</a>`).join("")}</aside>`;
  }

  function accueil() {
    const a = C.accueil, image = lienSur(a.image);
    const portrait = figure(a.portrait, a.portraitLegende, { classe: "portrait", alt: a.portraitLegende || a.nom });
    main.innerHTML = `
      <section class="ouverture">
        ${image ? `<img src="${echapper(image)}" alt="${echapper(a.legende)}">` : ""}
        <div class="ouverture-texte"><h1>${typo(a.nom)}</h1><div><p>${typo(a.sousTitre)}</p>${chapitres.length ? `<a class="bouton" href="${adresse(0)}">Commencer le récit</a>` : ""}</div></div>
      </section>
      <section class="presentation${portrait ? " avec-portrait" : ""}">${portrait}
        <div class="texte">${prose(a.presentation)}${a.dedicace ? `<div class="dedicace">${prose(a.dedicace)}</div>` : ""}</div>
        <div class="distinctions"><h2>Trois distinctions</h2><dl>${a.distinctions.map(d => `<dt>${typo(d.annee)}</dt><dd><strong>${typo(d.titre)}</strong> ${typo(d.texte)}</dd>`).join("")}</dl><p>${typo(a.distinctionsNote)}</p></div>
      </section>
      <section class="chapitres"><h2>${typo(C.recit.titre)}</h2>${sommaire()}</section>
      ${image && a.legende ? `<p class="credit">En ouverture : ${typo(a.legende)}</p>` : ""}`;
    const n = a.distinctions.length, mots = ["", "Une distinction", "Deux distinctions", "Trois distinctions", "Quatre distinctions", "Cinq distinctions"];
    main.querySelector(".distinctions h2").textContent = mots[n] || "Distinctions";
  }

  function recit() {
    const r = C.recit, lien = lienSur(r.articleLien);
    main.innerHTML = `
      <header class="titre-page"><h1>${typo(r.titre)}</h1>${prose(r.intro)}</header>
      <section class="chapitres">${sommaire()}</section>
      <section class="papes"></section>
      <section class="synthese"><h2>${typo(r.articleTitre)}</h2>${prose(r.articleTexte)}${lien ? `<a class="bouton" href="${echapper(lien)}">Ouvrir l’article</a>` : ""}</section>`;
    window.Papes.monter(main.querySelector(".papes"), 1378);
  }

  function chapitre() {
    if (!chapitres.length) { location.replace("recit.html"); return; }
    const demande = parseInt(new URLSearchParams(location.search).get("n"), 10) - 1;
    const i = chapitres[demande] ? demande : 0, c = chapitres[i], suivant = chapitres[i + 1];
    document.title = `${c.annee}. ${c.titre}`;
    document.documentElement.dataset.fond = c.couleur || "";
    const texte = paragraphes(c.texte).map(p => { const s = separerRenvois(p); return `<p>${typo(s.texte)}</p>${renvois(s.renvois)}`; }).join("");
    const article = lienSur(C.recit.articleLien);
    const suite = suivant
      ? `<a class="suite" href="${adresse(i + 1)}"><span>Chapitre suivant</span><strong>${typo(suivant.annee)}. ${typo(suivant.titre)}</strong></a>`
      : `<a class="suite" href="${echapper(article || "bibliotheque.html")}"><span>Pour aller plus loin</span><strong>${article ? typo(C.recit.articleTitre) : "La bibliothèque"}</strong></a>`;
    main.innerHTML = `
      <article class="chapitre">${figure(c.image, c.legende)}
        <div class="lecture"><header><p class="an">${typo(c.annee)}</p><h1>${typo(c.titre)}</h1></header>${texte}</div>
      </article>
      ${suite}
      <section class="papes"></section>
      <nav class="tous-chapitres" aria-label="Chapitres">${chapitres.map((x, k) => `<a href="${adresse(k)}"${k === i ? ' aria-current="page"' : ""}>${typo(x.annee)}</a>`).join("")}</nav>`;
    window.Papes.monter(main.querySelector(".papes"), c.annee);
  }

  function parcours() {
    const p = C.parcours;
    const etape = e => { const s = separerRenvois(e.texte); return `<li><span class="an">${typo(e.annee)}</span><div><h2>${typo(e.titre)}</h2><p>${typo(s.texte)}</p>${renvois(s.renvois)}</div></li>`; };
    const hommage = h => { const l = lienSur(h.lien); return `<li><cite>${typo(h.titre)}</cite>, ${typo(h.annee)}. ${typo(h.texte)}${l ? ` <a href="${echapper(l)}">Lire en ligne</a>` : ""}</li>`; };
    main.innerHTML = `
      <header class="titre-page"><h1>${typo(p.titre)}</h1>${prose(p.intro)}</header>
      <div class="vie">${figure(p.image, p.legende)}<ol class="etapes">${p.etapes.map(etape).join("")}</ol></div>
      <section class="fasti"><div><h2>${typo(p.fastiTitre)}</h2>${prose(p.fastiTexte)}</div>
        <ol>${p.fasti.map(f => `<li><strong>${typo(f.diocese)}</strong><span>${typo(f.auteurs)}, ${typo(f.annee)}</span></li>`).join("")}</ol></section>
      <section class="hommages"><h2>${typo(p.hommagesTitre)}</h2><ul>${p.hommages.map(hommage).join("")}</ul></section>`;
  }

  const TYPES = [["ouvrage", "Ouvrages"], ["contribution", "Contributions à des recueils"], ["article", "Articles de revues"], ["autre", "Préfaces et autres textes"]];

  function notice(p) {
    const lien = lienSur(p.lien);
    const avec = p.coauteurs.length ? `<p class="avec">Avec ${typo(p.coauteurs.join(", ").replace(/, ([^,]*)$/, " et $1"))}</p>` : "";
    return `<li id="${echapper(p.id)}" class="notice ${echapper(p.type)}"><span class="an">${echapper(p.annee)}</span><div><h3>${typo(p.titre)}</h3>${avec}<p class="reference">${typo(p.reference)}</p>${p.resume ? `<p class="resume">${typo(p.resume)}</p>` : ""}${lien ? `<a href="${echapper(lien)}">Lire en ligne</a>` : ""}</div></li>`;
  }

  function bibliotheque() {
    const b = C.bibliotheque, pubs = C.publications;
    const options = (l, tous) => `<option value="">${tous}</option>${l.map(x => `<option value="${echapper(x)}">${typo(x)}</option>`).join("")}`;
    const auteurs = [...new Set(pubs.flatMap(p => p.coauteurs))].sort((x, y) => x.split(" ").pop().localeCompare(y.split(" ").pop(), "fr"));
    const annees = [...new Set(pubs.map(p => p.annee))].sort((x, y) => y - x);
    main.innerHTML = `
      <header class="titre-page"><h1>${typo(b.titre)}</h1>${prose(b.intro)}</header>
      <form class="recherche" role="search">
        <label class="mot">Chercher un mot<input type="search" name="mot" autocomplete="off"></label>
        <label>Thème<select name="theme">${options(C.themes, "Tous les thèmes")}</select></label>
        <label>Coauteur<select name="auteur">${options(auteurs, "Tous les coauteurs")}</select></label>
        <label>Année<select name="annee">${options(annees, "Toutes les années")}</select></label>
        <label class="case"><input type="checkbox" name="ligne"> Textes à lire en ligne</label>
        <button type="reset">Tout afficher</button>
      </form>
      <p class="bilan" aria-live="polite"></p><div class="resultats"></div>`;
    const f = main.querySelector("form"), res = main.querySelector(".resultats");
    const index = new Map(pubs.map(p => [p, sansAccent([p.titre, p.reference, p.resume, p.annee, ...p.coauteurs, ...p.themes].join(" "))]));

    function afficher() {
      const mots = sansAccent(f.mot.value).split(/\s+/).filter(Boolean);
      const garde = p => mots.every(m => index.get(p).includes(m)) && (!f.theme.value || p.themes.includes(f.theme.value)) && (!f.auteur.value || p.coauteurs.includes(f.auteur.value)) && (!f.annee.value || String(p.annee) === f.annee.value) && (!f.ligne.checked || lienSur(p.lien));
      const trouves = pubs.filter(garde);
      const compte = l => l.filter(p => !/bis$/.test(p.id)).length;
      const n = trouves.length;
      main.querySelector(".bilan").textContent = n === pubs.length ? "" : n ? `${n} ${n > 1 ? "textes trouvés" : "texte trouvé"}` : "Aucun texte ne correspond. Essayez un autre mot, ou élargissez les choix.";
      res.innerHTML = TYPES.map(([t, titre]) => {
        const l = trouves.filter(p => p.type === t).sort((x, y) => y.annee - x.annee);
        return l.length ? `<section><h2>${titre} <span>${compte(l) || l.length}</span></h2><ol>${l.map(notice).join("")}</ol></section>` : "";
      }).join("");
    }

    function viser() {
      const cible = location.hash && document.getElementById(location.hash.slice(1));
      if (!cible || !cible.classList.contains("notice")) return;
      res.querySelectorAll(".visee").forEach(x => x.classList.remove("visee"));
      cible.classList.add("visee");
      cible.scrollIntoView({ block: "center", behavior: "instant" });
    }
    f.addEventListener("input", afficher);
    f.addEventListener("submit", e => e.preventDefault());
    f.addEventListener("reset", () => setTimeout(afficher));
    window.addEventListener("hashchange", () => { f.reset(); setTimeout(viser, 20); });
    afficher();
    viser();
    document.fonts?.ready.then(viser);
  }

  cadre();
  ({ index: accueil, recit, chapitre, parcours, bibliotheque })[page]();
})();
