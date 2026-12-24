// Construction des pages a partir de contenu/contenu.js.
(function () {
  "use strict";
  const C = window.CONTENU;
  const main = document.getElementById("contenu");
  if (!C) { main.textContent = "Le contenu du site est introuvable."; return; }
  const { echapper, typo, lienSur, sansAccent, paragraphes, separerRenvois, figure, romain } = window.Outils;
  let page = document.body.dataset.page;
  let surHash = null; // ce que fait la page affichee quand l'adresse change apres #
  // Adresse de la page affichee. Elle differe de la barre d'adresse quand le site,
  // ouvert depuis le disque, change de page en plein ecran.
  let ici = new URL(location.href);
  const chapitres = C.recit.chapitres;
  const adresse = i => `chapitre.html?n=${i + 1}`;
  const prose = t => paragraphes(t).map(p => `<p>${typo(p)}</p>`).join("");
  // Les documents s'ouvrent dans un nouvel onglet, le site reste ouvert.
  const AILLEURS = ' target="_blank" rel="noopener"';

  function cadre() {
    const menu = [["recit", "Le récit"], ["bibliotheque", "La bibliothèque"], ["parcours", "Son parcours"], ["fasti", "Les Fasti"]];
    const courant = page === "chapitre" ? "recit" : page;
    const bouton = PleinEcran.possible() ? `<button type="button" class="plein-ecran">${PleinEcran.libelle()}</button>` : "";
    document.querySelector(".entete").innerHTML = `<a class="nom" href="index.html">${typo(C.accueil.nom)}</a><nav aria-label="Pages du site">${menu.map(([p, t]) => `<a href="${p}.html"${p === courant ? ' aria-current="page"' : ""}>${t}</a>`).join("")}${bouton}</nav>`;
    document.querySelector(".plein-ecran")?.addEventListener("click", PleinEcran.basculer);
    const m = C.mentions || {};
    const signature = [m.piedDroits, m.piedAuteur].filter(Boolean).map(typo).join(". ");
    document.querySelector(".pied").innerHTML = `<p>${typo(C.accueil.nom)}. ${typo(C.accueil.sousTitre)}.</p>${signature ? `<p class="signature">${signature}. <a href="mentions.html">${typo(m.titre || "Mentions légales")}</a></p>` : ""}`;
  }

  // Le bandeau reste en haut de l'ecran ; on retient sa hauteur pour placer le rouleau dessous.
  function suivreHauteurEntete() {
    const entete = document.querySelector(".entete");
    const hauteur = () => document.documentElement.style.setProperty("--haut-entete", `${entete.offsetHeight}px`);
    hauteur();
    if (window.ResizeObserver) new ResizeObserver(hauteur).observe(entete);
  }

  // Plein ecran : le site occupe tout l'ecran ; Echap ou le meme bouton en fait sortir.
  const PleinEcran = {
    possible: () => Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled),
    actif: () => Boolean(document.fullscreenElement || document.webkitFullscreenElement),
    libelle: () => (PleinEcran.actif() ? "Quitter le plein écran" : "Plein écran"),
    basculer() {
      const r = document.documentElement;
      const action = PleinEcran.actif() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (r.requestFullscreen || r.webkitRequestFullscreen).call(r);
      Promise.resolve(action).catch(() => { /* refuse par le navigateur : on reste comme avant */ });
    },
    suivre() {
      const maj = () => { const b = document.querySelector(".plein-ecran"); if (b) b.textContent = PleinEcran.libelle(); };
      document.addEventListener("fullscreenchange", maj);
      document.addEventListener("webkitfullscreenchange", maj);
    },
  };

  // L'annee en chiffres romains, a l'encre rouge, suivie de l'annee en chiffres ordinaires.
  function anneeRomaine(annee) {
    const r = romain(annee);
    return r === String(annee).trim() ? typo(annee) : `<span class="romain" aria-hidden="true">${r}</span> <span class="arabe">${typo(annee)}</span>`;
  }

  const sommaire = (enRomain = false) => `<ol class="sommaire">${chapitres.map((c, i) => `<li><a href="${adresse(i)}"><span class="an">${enRomain ? anneeRomaine(c.annee) : typo(c.annee)}</span><span class="titre">${typo(c.titre)}</span><span class="accroche">${typo(c.accroche)}</span></a></li>`).join("")}</ol>`;

  function renvois(liste) {
    if (!liste.length) return "";
    return `<aside class="renvois">${liste.map(p => `<a href="bibliotheque.html#${p.id}"><cite>${typo(p.titre)}</cite>, ${p.annee}</a>`).join("")}</aside>`;
  }

  // Le parchemin ne se deroule qu'a la premiere visite de chaque page.
  function deroulerUneFois() {
    const cle = `deroule ${ici.pathname}${ici.search}`;
    // Arrivee sur un titre precis (#...) : la page doit etre deja ouverte pour s'y placer.
    if (ici.hash) return false;
    try {
      if (sessionStorage.getItem(cle)) return false;
      sessionStorage.setItem(cle, "1");
    } catch { /* stockage refuse : on deroule quand meme */ }
    return true;
  }

  // Un parchemin roule en haut et en bas, cadre d'or, autour du contenu donne.
  const rouleau = interieur => `
      <section class="rouleau${deroulerUneFois() ? " deroule" : ""}">
        <div class="baton" aria-hidden="true"></div>
        <div class="depli"><div class="feuille"><div class="cadre-or">${interieur}</div></div></div>
        <div class="baton" aria-hidden="true"></div>
      </section>`;

  // Le rouleau du haut tourne quand on fait defiler la page.
  function faireTourner() {
    addEventListener("scroll", () => main.querySelector(".rouleau")?.style.setProperty("--tour", `${Math.round(scrollY)}px`), { passive: true });
  }

  function accueil() {
    const a = C.accueil, image = lienSur(a.image);
    const portrait = figure(a.portrait, a.portraitLegende, { classe: "portrait", alt: a.portraitLegende || a.nom });
    // Le nom commence par une lettre peinte, comme dans un manuscrit.
    const nom = String(a.nom ?? "").trim();
    const titre = nom ? `<span class="lettrine">${echapper(nom[0])}</span>${typo(nom.slice(1))}` : "";
    main.innerHTML = `${rouleau(`
          <div class="ouverture">
            ${image ? `<figure class="miniature"><img src="${echapper(image)}" alt="${echapper(a.legende)}"></figure>` : ""}
            <div class="ouverture-texte"><h1>${titre}</h1><p>${typo(a.sousTitre)}</p>${chapitres.length ? `<a class="bouton" href="${adresse(0)}">Commencer le récit</a>` : ""}</div>
          </div>
          <section class="presentation${portrait ? " avec-portrait" : ""}">${portrait}
            <div class="texte">${prose(a.presentation)}${a.dedicace ? `<div class="dedicace">${prose(a.dedicace)}</div>` : ""}</div>
            <div class="distinctions"><h2>Trois distinctions</h2><dl>${a.distinctions.map(d => `<dt>${typo(d.annee)}</dt><dd><strong>${typo(d.titre)}</strong> ${typo(d.texte)}</dd>`).join("")}</dl><p>${typo(a.distinctionsNote)}</p></div>
          </section>
          ${chapitres.length ? `<section class="chapitres"><h2>${typo(C.recit.titre)}</h2>${sommaire(true)}</section>` : ""}`)}
      ${image && a.legende ? `<p class="credit">En ouverture : ${typo(a.legende)}</p>` : ""}`;
    const n = a.distinctions.length, mots = ["", "Une distinction", "Deux distinctions", "Trois distinctions", "Quatre distinctions", "Cinq distinctions"];
    main.querySelector(".distinctions h2").textContent = mots[n] || "Distinctions";
  }

  function recit() {
    const r = C.recit, lien = lienSur(r.articleLien);
    main.innerHTML = `
      ${rouleau(`<header class="titre-page"><h1>${typo(r.titre)}</h1>${prose(r.intro)}</header>
      <section class="chapitres">${sommaire(true)}</section>`)}
      <section class="papes"></section>
      <section class="synthese"><h2>${typo(r.articleTitre)}</h2>${prose(r.articleTexte)}${lien ? `<a class="bouton" href="${echapper(lien)}"${AILLEURS}>Ouvrir l’article</a>` : ""}</section>`;
    window.Papes.monter(main.querySelector(".papes"), 1378);
  }

  function chapitre() {
    if (!chapitres.length) { location.replace("recit.html"); return; }
    const demande = parseInt(new URLSearchParams(ici.search).get("n"), 10) - 1;
    const i = chapitres[demande] ? demande : 0, c = chapitres[i], suivant = chapitres[i + 1];
    document.title = `${c.annee}. ${c.titre}`;
    document.documentElement.dataset.fond = c.couleur || "";
    const texte = paragraphes(c.texte).map(p => { const s = separerRenvois(p); return `<p>${typo(s.texte)}</p>${renvois(s.renvois)}`; }).join("");
    const article = lienSur(C.recit.articleLien);
    const suite = suivant
      ? `<a class="suite" href="${adresse(i + 1)}"><span>Chapitre suivant</span><strong>${typo(suivant.annee)}. ${typo(suivant.titre)}</strong></a>`
      : `<a class="suite" href="${echapper(article || "bibliotheque.html")}"${article ? AILLEURS : ""}><span>Pour aller plus loin</span><strong>${article ? typo(C.recit.articleTitre) : "La bibliothèque"}</strong></a>`;
    main.innerHTML = `
      ${rouleau(`<article class="chapitre">${figure(c.image, c.legende)}
        <div class="lecture"><header><p class="an">${anneeRomaine(c.annee)}</p><h1>${typo(c.titre)}</h1></header>${texte}</div>
      </article>`)}
      ${suite}
      <section class="papes"></section>
      <nav class="tous-chapitres" aria-label="Chapitres">${chapitres.map((x, k) => `<a href="${adresse(k)}"${k === i ? ' aria-current="page"' : ""}>${typo(x.annee)}</a>`).join("")}</nav>`;
    window.Papes.monter(main.querySelector(".papes"), c.annee);
  }

  function parcours() {
    const p = C.parcours;
    // L'etape qui parle des Fasti renvoie aussi a leur page.
    const versFasti = e => /Fasti/.test(e.texte) ? `<a class="vers-fasti" href="fasti.html">${typo(C.fasti?.titre || "Les Fasti")}</a>` : "";
    const etape = e => { const s = separerRenvois(e.texte); return `<li><span class="an">${typo(e.annee)}</span><div><h2>${typo(e.titre)}</h2><p>${typo(s.texte)}</p>${renvois(s.renvois)}${versFasti(e)}</div></li>`; };
    const hommage = h => { const l = lienSur(h.lien); return `<li><cite>${typo(h.titre)}</cite>, ${typo(h.annee)}. ${typo(h.texte)}${l ? ` <a href="${echapper(l)}"${AILLEURS}>Lire en ligne</a>` : ""}</li>`; };
    main.innerHTML = `
      ${rouleau(`<header class="titre-page"><h1>${typo(p.titre)}</h1>${prose(p.intro)}</header>
      <div class="vie">${figure(p.image, p.legende)}<ol class="etapes">${p.etapes.map(etape).join("")}</ol></div>`)}
      <section class="hommages"><h2>${typo(p.hommagesTitre)}</h2><ul>${p.hommages.map(hommage).join("")}</ul></section>`;
  }

  const TYPES = [["ouvrage", "Ouvrages"], ["contribution", "Contributions à des recueils"], ["article", "Articles de revues"], ["autre", "Préfaces et autres textes"]];

  function notice(p) {
    const lien = lienSur(p.lien);
    const avec = p.coauteurs.length ? `<p class="avec">Avec ${typo(p.coauteurs.join(", ").replace(/, ([^,]*)$/, " et $1"))}</p>` : "";
    // La miniature propre a l'ouvrage, sinon celle de son premier theme. Purement decorative.
    const image = lienSur(p.miniature) || lienSur((C.bibliotheque.miniaturesThemes || {})[p.themes[0]]);
    const vignette = image ? `<img class="vignette" src="${echapper(image)}" alt="" loading="lazy" width="180" height="240">` : `<span class="vignette"></span>`;
    return `<li id="${echapper(p.id)}" class="notice ${echapper(p.type)}"><span class="an">${echapper(p.annee)}</span>${vignette}<div><h3>${typo(p.titre)}</h3>${avec}<p class="reference">${typo(p.reference)}</p>${p.resume ? `<p class="resume">${typo(p.resume)}</p>` : ""}${lien ? `<a href="${echapper(lien)}"${AILLEURS}>Lire en ligne</a>` : ""}</div></li>`;
  }

  function bibliotheque() {
    const b = C.bibliotheque, pubs = C.publications;
    const options = (l, tous) => `<option value="">${tous}</option>${l.map(x => `<option value="${echapper(x)}">${typo(x)}</option>`).join("")}`;
    const auteurs = [...new Set(pubs.flatMap(p => p.coauteurs))].sort((x, y) => x.split(" ").pop().localeCompare(y.split(" ").pop(), "fr"));
    const annees = [...new Set(pubs.map(p => p.annee))].sort((x, y) => y - x);
    main.innerHTML = rouleau(`
      <header class="titre-page"><h1>${typo(b.titre)}</h1>${prose(b.intro)}</header>
      <form class="recherche" role="search">
        <label class="mot">Chercher un mot<input type="search" name="mot" autocomplete="off"></label>
        <label>Thème<select name="theme">${options(C.themes, "Tous les thèmes")}</select></label>
        <label>Coauteur<select name="auteur">${options(auteurs, "Tous les coauteurs")}</select></label>
        <label>Année<select name="annee">${options(annees, "Toutes les années")}</select></label>
        <label class="case"><input type="checkbox" name="ligne"> Textes à lire en ligne</label>
        <button type="reset">Tout afficher</button>
      </form>
      <p class="bilan" aria-live="polite"></p><div class="resultats"></div>`);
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
      const cible = ici.hash && document.getElementById(decodeURIComponent(ici.hash.slice(1)));
      if (!cible || !cible.classList.contains("notice")) return;
      res.querySelectorAll(".visee").forEach(x => x.classList.remove("visee"));
      cible.classList.add("visee");
      cible.scrollIntoView({ block: "center", behavior: "instant" });
    }
    f.addEventListener("input", afficher);
    f.addEventListener("submit", e => e.preventDefault());
    f.addEventListener("reset", () => setTimeout(afficher));
    surHash = () => { f.reset(); setTimeout(viser, 20); };
    afficher();
    viser();
    document.fonts?.ready.then(viser);
  }

  // Mentions legales : editeur, hebergeur, droits, credits des images, donnees personnelles.
  // Les Fasti : la collection qu'elle a fondee, ses volumes et ce qu'elle en a ecrit.
  function fasti() {
    const f = C.fasti || {};
    const volume = v => { const l = lienSur(v.lien); const nom = typo(v.diocese); return `<li><strong>${l ? `<a href="${echapper(l)}"${AILLEURS}>${nom}</a>` : nom}</strong><span>${typo(v.auteurs)}, ${typo(v.annee)}</span></li>`; };
    const liens = (f.liens || []).map(x => ({ titre: x.titre, lien: lienSur(x.lien) })).filter(x => x.lien);
    // Ses ecrits sur les Fasti sont pris dans la bibliotheque : leur titre ou leur reference les nomme.
    const ecrits = C.publications.filter(x => /Fast/i.test(`${x.titre} ${x.reference}`)).sort((a, b) => a.annee - b.annee);
    const ecrit = x => `<li><a href="bibliotheque.html#${echapper(x.id)}"><span class="an">${echapper(x.annee)}</span> <cite>${typo(x.titre)}</cite></a></li>`;
    main.innerHTML = rouleau(`<header class="titre-page"><h1>${typo(f.titre)}</h1></header>
      <div class="page-fasti">
        <div class="texte-fasti">${prose(f.texte)}${liens.length ? `<ul class="liens-fasti">${liens.map(x => `<li><a href="${echapper(x.lien)}"${AILLEURS}>${typo(x.titre)}</a></li>`).join("")}</ul>` : ""}</div>
        ${(f.volumes || []).length ? `<section class="volumes"><h2>${typo(f.volumesTitre)}</h2><ol>${f.volumes.map(volume).join("")}</ol></section>` : ""}
        ${ecrits.length ? `<section class="ecrits"><h2>${typo(f.ecritsTitre)}</h2><ul>${ecrits.map(ecrit).join("")}</ul></section>` : ""}
      </div>`);
  }

  function mentions() {
    const m = C.mentions || {};
    const bloc = (titre, contenu) => (contenu ? `<section><h2>${titre}</h2>${contenu}</section>` : "");
    const credit = c => { const l = lienSur(c.lien); return `<li><cite>${typo(c.titre)}</cite>. ${typo(c.origine)}${c.licence ? `. Licence : ${typo(c.licence)}` : ""}.${l ? ` <a href="${echapper(l)}"${AILLEURS}>Voir la source</a>` : ""}</li>`; };
    main.innerHTML = rouleau(`<header class="titre-page"><h1>${typo(m.titre || "Mentions légales")}</h1></header>
      <div class="mentions">
        ${bloc("Éditeur du site", m.editeur ? `<p>${typo(m.editeur)}</p>` : "")}
        ${bloc("Hébergement", m.hebergeur ? `<p>${typo(m.hebergeur)}</p>` : "")}
        ${bloc("Droits d’auteur", prose(m.droits))}
        ${bloc("Crédits des images", (m.credits || []).length ? `<ul class="credits">${m.credits.map(credit).join("")}</ul>` : "")}
        ${bloc("Caractères", prose(m.polices))}
        ${bloc("Données personnelles", prose(m.donnees))}
        ${m.miseAJour ? `<p class="mise-a-jour">Dernière mise à jour : ${typo(m.miseAJour)}.</p>` : ""}
      </div>`);
  }

  const PAGES = { index: accueil, recit, chapitre, parcours, fasti, bibliotheque, mentions };
  // Titres des pages, quand elles sont reconstruites sur place (le chapitre donne le sien).
  const TITRES = { index: "Hélène Millet, historienne", recit: "Le Grand Schisme d’Occident, Hélène Millet", parcours: "Le parcours d’Hélène Millet", fasti: "Les Fasti Ecclesiae Gallicanae, Hélène Millet", bibliotheque: "La bibliothèque d’Hélène Millet", mentions: "Mentions légales et crédits, Hélène Millet" };
  const nomDePage = url => (url.pathname.match(/\/(?:(index|recit|chapitre|parcours|fasti|bibliotheque|mentions)\.html)?$/) || [])[1] ?? (/\/$/.test(url.pathname) ? "index" : null);
  const chemin = u => u.pathname + u.search;

  function montrer(nom) {
    page = nom;
    document.body.dataset.page = nom;
    delete document.documentElement.dataset.fond;
    if (TITRES[nom]) document.title = TITRES[nom];
    surHash = null;
    cadre();
    PAGES[nom]();
  }

  // En plein ecran, ouvrir une autre page ferait sortir du plein ecran :
  // on reconstruit donc la page demandee sur place.
  document.addEventListener("click", e => {
    if (!PleinEcran.actif() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const lien = e.target.closest("a[href]");
    if (!lien || lien.target) return;
    const url = new URL(lien.href, location.href), nom = nomDePage(url);
    if (url.origin !== location.origin || !nom) return;
    if (chemin(url) === chemin(ici) && url.hash) {
      // Simple saut dans la page affichee ; le navigateur s'en charge si la barre d'adresse est a jour.
      if (chemin(location) === chemin(ici)) return;
      e.preventDefault();
      ici = url;
      surHash?.();
      return;
    }
    e.preventDefault();
    history.scrollRestoration = "manual";
    // Ouvert depuis le disque, le navigateur refuse de changer l'adresse : on change la page quand meme.
    try { history.pushState(null, "", url.href); ici = new URL(location.href); } catch { ici = url; }
    montrer(nom);
    if (!url.hash) scrollTo(0, 0);
  });
  addEventListener("popstate", () => {
    const avant = ici;
    ici = new URL(location.href);
    if (chemin(ici) === chemin(avant)) return; // simple changement apres #, traite par hashchange
    const nom = nomDePage(ici);
    if (nom) { montrer(nom); scrollTo(0, 0); } else location.reload();
  });
  addEventListener("hashchange", () => { ici = new URL(location.href); surHash?.(); });

  PleinEcran.suivre();
  faireTourner();
  montrer(page);
  suivreHauteurEntete();
})();
