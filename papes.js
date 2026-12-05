// Frise interactive des lignees de papes, d'apres le schema d'Helene Millet.
(function () {
  "use strict";
  const { typo, echapper } = window.Outils;
  const DEBUT = 1378, FIN = 1420;
  const LIGNEES = [["romaine", "Rome"], ["avignonnaise", "Avignon"], ["pisane", "Pise"]];
  const place = annee => ((Math.min(annee, FIN) - DEBUT) / (FIN - DEBUT)) * 100;
  // Les regnes courts n'ont pas la place d'afficher leur nom a droite.
  const COURT = 3;

  function barre(pape, rang) {
    const gauche = place(pape.debut), largeur = place(pape.fin) - gauche;
    const court = pape.fin - pape.debut < COURT ? " court" : "";
    return `<button type="button" class="regne ${pape.lignee}${court}" data-rang="${rang}" style="left:${gauche}%;width:${largeur}%"><span>${typo(pape.nom)}</span></button>`;
  }

  function regnants(papes, annee) {
    return papes.filter(p => p.debut <= annee && annee <= p.fin);
  }

  function phrase(papes, annee) {
    const liste = regnants(papes, annee);
    const commun = liste.find(p => p.lignee === "commune");
    if (annee > 1417 && commun) return `En ${annee}, l’Église latine n’a plus qu’un pape, ${commun.nom}.`;
    const parties = LIGNEES.map(([cle, ville]) => {
      const noms = liste.filter(p => p.lignee === cle).map(p => p.nom);
      return noms.length ? `${noms.join(" puis ")} (${ville === "Pise" ? "lignée de Pise" : ville})` : "";
    }).filter(Boolean);
    if (annee === 1417 && commun) parties.push(`enfin ${commun.nom}`);
    return `En ${annee} : ${parties.join(", ")}.`;
  }

  function monter(hote, anneeDepart) {
    const papes = window.CONTENU.papes;
    const ligne = ([cle, ville]) => `<div class="lignee"><h3>${ville}</h3><div class="piste">${papes.map((p, i) => (p.lignee === cle ? barre(p, i) : "")).join("")}</div></div>`;
    const commun = papes.map((p, i) => (p.lignee === "commune" ? barre(p, i) : "")).join("");
    hote.innerHTML = `
      <h2>Qui est pape ?</h2>
      <p class="frise-aide">Déplacez le curseur dans le temps, ou choisissez un pape.</p>
      <div class="frise">${LIGNEES.map(ligne).join("")}<div class="lignee"><h3>Tous</h3><div class="piste">${commun}</div></div><div class="repere" aria-hidden="true"></div></div>
      <input type="range" min="${DEBUT}" max="${FIN}" step="1" aria-label="Année">
      <p class="frise-annee" aria-live="polite"></p><p class="frise-detail" aria-live="polite"></p>`;
    const curseur = hote.querySelector("input"), detail = hote.querySelector(".frise-detail");
    const boutons = [...hote.querySelectorAll(".regne")];

    function afficher(annee) {
      const actifs = regnants(papes, annee);
      curseur.value = annee;
      hote.querySelector(".frise").style.setProperty("--x", place(annee) / 100);
      hote.querySelector(".frise-annee").innerHTML = typo(phrase(papes, annee));
      boutons.forEach(b => b.classList.toggle("actif", actifs.includes(papes[+b.dataset.rang])));
    }
    curseur.addEventListener("input", () => { detail.textContent = ""; afficher(+curseur.value); });
    boutons.forEach(b => b.addEventListener("click", () => {
      const p = papes[+b.dataset.rang];
      afficher(Math.min(FIN, Math.round((p.debut + Math.min(p.fin, FIN)) / 2)));
      detail.innerHTML = `<strong>${echapper(p.nom)}.</strong> ${typo(p.texte)}`;
    }));
    const n = parseInt(anneeDepart, 10);
    afficher(n >= DEBUT && n <= FIN ? n : DEBUT);
  }

  window.Papes = { monter };
})();
