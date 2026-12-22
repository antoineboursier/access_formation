/**
 * Moteur de vocalisation simplifié : calcule ce qu'un lecteur d'écran
 * (type NVDA en français) annoncerait pour un élément.
 * Ce n'est pas un vrai lecteur d'écran : c'est une approximation pédagogique,
 * suffisante pour les pages de démonstration du site (dont on maîtrise le code).
 */

export interface Annonce {
  texte: string;
  /** Remarque pédagogique, quand l'annonce révèle un défaut */
  defaut?: string;
}

const estMasque = (el: Element): boolean => {
  if (el.closest('[aria-hidden="true"], [hidden]')) return true;
  const s = getComputedStyle(el);
  return s.display === 'none' || s.visibility === 'hidden';
};

const propre = (t: string) => t.replace(/\s+/g, ' ').replace(/\s+([,.;:!?)])/g, '$1').trim();

const nomFichier = (src: string) => decodeURIComponent(src.split('/').pop() ?? src);

const texteDe = (el: Element): string => {
  let t = '';
  el.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) t += n.textContent;
    else if (n instanceof Element) {
      if (n.getAttribute('aria-hidden') === 'true') return;
      if (n instanceof HTMLElement && (n.hidden || getComputedStyle(n).display === 'none')) return;
      if (n instanceof HTMLImageElement) t += n.getAttribute('alt') ?? '';
      else t += ` ${texteDe(n)} `;
    }
  });
  return propre(t);
};

/** Nom accessible (simplifié, ordre de priorité de la spécification). */
export function nomAccessible(el: Element): string {
  const labelledby = el.getAttribute('aria-labelledby');
  if (labelledby) {
    return labelledby.split(/\s+/).map((id) => {
      const cible = document.getElementById(id);
      return cible ? texteDe(cible) : '';
    }).join(' ').trim();
  }
  const label = el.getAttribute('aria-label');
  if (label) return label.trim();
  if (el instanceof HTMLImageElement) {
    const alt = el.getAttribute('alt');
    return alt === null ? nomFichier(el.src) : alt;
  }
  if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) {
    if (el.labels && el.labels.length) {
      return Array.from(el.labels).map((l) => {
        // Le texte du label sans la valeur du champ qu'il contient
        const clone = l.cloneNode(true) as HTMLElement;
        clone.querySelectorAll('input, select, textarea').forEach((c) => c.remove());
        return texteDe(clone);
      }).join(' ').trim();
    }
    const titre = el.getAttribute('title');
    if (titre) return titre;
    const ph = el.getAttribute('placeholder');
    if (ph) return ph;
    return '';
  }
  const t = texteDe(el);
  if (t) return t;
  return el.getAttribute('title') ?? '';
}

const roleDe = (el: Element): string => {
  const tag = el.tagName.toLowerCase();
  const role = el.getAttribute('role');
  if (role === 'search') return 'recherche';
  if (tag === 'a' && el.hasAttribute('href')) return 'lien';
  if (tag === 'button') return 'bouton';
  if (tag === 'select') return 'liste déroulante';
  if (tag === 'textarea') return 'zone d\'édition multiligne';
  if (tag === 'img') return 'graphique';
  if (/^h[1-6]$/.test(tag)) return `titre de niveau ${tag[1]}`;
  if (tag === 'input') {
    const type = (el as HTMLInputElement).type;
    if (type === 'radio') return 'bouton radio';
    if (type === 'checkbox') return 'case à cocher';
    if (type === 'search') return 'zone de recherche';
    if (type === 'number') return 'compteur';
    if (type === 'submit' || type === 'button') return 'bouton';
    return 'zone d\'édition';
  }
  return '';
};

/** Annonce produite quand l'élément reçoit le focus. */
export function annoncer(el: Element, avecGroupe = true): Annonce {
  const role = roleDe(el);
  const nom = nomAccessible(el);
  const morceaux: string[] = [];
  let defaut: string | undefined;

  // Groupe de boutons radio : le lecteur annonce la légende du groupe
  if (avecGroupe && el instanceof HTMLInputElement && el.type === 'radio') {
    const legende = el.closest('fieldset')?.querySelector('legend');
    if (legende) morceaux.push(`${texteDe(legende)}, groupement`);
  }

  if (nom) morceaux.push(nom);
  if (role) morceaux.push(role);

  if (el instanceof HTMLInputElement) {
    if (el.type === 'radio' || el.type === 'checkbox') {
      morceaux.push(el.checked ? 'coché' : 'non coché');
      if (el.type === 'radio' && el.name) {
        const groupe = Array.from(document.getElementsByName(el.name));
        morceaux.push(`${groupe.indexOf(el) + 1} sur ${groupe.length}`);
      }
    } else if (!['submit', 'button'].includes(el.type)) {
      morceaux.push(el.value ? el.value : 'vide');
    }
    if (!el.labels?.length && !el.getAttribute('aria-label')) {
      defaut = el.placeholder
        ? 'Ce champ n\'a pas de label : seul le placeholder est lu, et il disparaît à la saisie.'
        : 'Ce champ n\'a pas de label : impossible de savoir ce qu\'il faut saisir.';
    }
  }
  if (el instanceof HTMLSelectElement) {
    morceaux.push(el.selectedOptions[0]?.textContent?.trim() ?? '');
  }
  const presse = el.getAttribute('aria-pressed');
  if (presse) morceaux.push(presse === 'true' ? 'enfoncé' : 'non enfoncé');
  const courant = el.getAttribute('aria-current');
  if (courant) morceaux.push(courant === 'page' ? 'page actuelle' : 'actuel');

  if (!nom && (role === 'bouton' || role === 'lien')) {
    defaut = `Ce ${role} n'a pas de nom accessible : le lecteur d'écran dit seulement « ${role} ».`;
  }
  if (el instanceof HTMLImageElement && el.getAttribute('alt') === null) {
    defaut = 'Image sans attribut alt : le lecteur d\'écran lit le nom du fichier.';
  }
  if (role === 'lien' && /^(en savoir plus|cliquez ici|lire la suite|ici|ok)$/i.test(nom)) {
    defaut = 'Intitulé de lien vague : hors contexte, on ne sait pas où il mène.';
  }
  if (role === 'bouton' && /^(ok|valider)$/i.test(nom)) {
    defaut = 'Intitulé de bouton vague : hors contexte, on ne sait pas ce qu\'il fait.';
  }

  return { texte: morceaux.filter(Boolean).join(', '), defaut };
}

/* ------------------------------------------------------------------ */
/* Lecture linéaire : la liste des « morceaux » lus dans l'ordre du code */
/* ------------------------------------------------------------------ */

export interface Morceau {
  el: Element;
  annonce: Annonce;
}

const LANDMARKS: Record<string, string> = {
  nav: 'navigation',
  main: 'zone principale',
  header: 'bannière',
  footer: 'informations sur le contenu',
  aside: 'complémentaire',
};

const texteEnLigne = (el: Element): string => {
  let t = '';
  el.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) t += n.textContent;
    else if (n instanceof Element) {
      if (estMasque(n)) return;
      const tag = n.tagName.toLowerCase();
      if (tag === 'a' && n.hasAttribute('href')) t += ` lien ${nomAccessible(n)} `;
      else if (tag === 'img') {
        const alt = n.getAttribute('alt');
        if (alt !== '') t += ` graphique ${nomAccessible(n)} `;
      } else if (tag === 'del') t += ` supprimé ${texteDe(n)} `;
      else t += ` ${texteEnLigne(n)} `;
    }
  });
  return propre(t);
};

const aDuTexteDirect = (el: Element) =>
  Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim() !== '');

export function lectureLineaire(racine: Element): Morceau[] {
  const sortie: Morceau[] = [];
  let dernierGroupe: string | null = null;
  const ajouter = (el: Element, annonce: Annonce) => {
    if (annonce.texte) sortie.push({ el, annonce });
  };

  const parcourir = (el: Element) => {
    if (estMasque(el)) return;
    const tag = el.tagName.toLowerCase();

    if (tag === 'svg' || tag === 'script' || tag === 'style' || tag === 'template') return;
    if (tag === 'img') {
      if (el.getAttribute('alt') === '') return; // décorative : ignorée
      ajouter(el, annoncer(el));
      return;
    }
    if (/^h[1-6]$/.test(tag) || ['a', 'button', 'input', 'select', 'textarea'].includes(tag)) {
      if (tag === 'a' && !el.hasAttribute('href')) { ajouter(el, { texte: texteEnLigne(el) }); return; }
      const groupe = el instanceof HTMLInputElement && el.type === 'radio' ? el.name : null;
      ajouter(el, annoncer(el, groupe !== null && groupe !== dernierGroupe));
      dernierGroupe = groupe;
      return;
    }
    if (tag === 'label' && (el as HTMLLabelElement).control) {
      // Le label est lu avec son champ
      const controle = (el as HTMLLabelElement).control!;
      if (el.contains(controle)) {
        const groupe = controle instanceof HTMLInputElement && controle.type === 'radio' ? controle.name : null;
        ajouter(controle, annoncer(controle, groupe !== null && groupe !== dernierGroupe));
        dernierGroupe = groupe;
      }
      return;
    }
    if (tag === 'legend') return; // lue avec les boutons radio
    if (tag === 'form' && el.getAttribute('role') === 'search') {
      ajouter(el, { texte: 'recherche, région' });
    }
    if (LANDMARKS[tag]) {
      const label = el.getAttribute('aria-label');
      ajouter(el, { texte: `${label ? label + ', ' : ''}${LANDMARKS[tag]}` });
    }
    if (tag === 'ul' || tag === 'ol') {
      const n = Array.from(el.children).filter((c) => c.tagName === 'LI' && !estMasque(c)).length;
      ajouter(el, { texte: `liste de ${n} élément${n > 1 ? 's' : ''}` });
      Array.from(el.children).forEach(parcourir);
      ajouter(el, { texte: 'fin de liste' });
      return;
    }
    if (tag === 'table') {
      const lignes = el.querySelectorAll('tr').length;
      const colonnes = el.querySelector('tr')?.children.length ?? 0;
      const legende = el.querySelector('caption');
      ajouter(el, { texte: `tableau de ${lignes} lignes et ${colonnes} colonnes${legende ? ', ' + texteDe(legende) : ''}` });
      el.querySelectorAll('tr').forEach((tr) => {
        ajouter(tr, { texte: Array.from(tr.children).map((c) => texteDe(c)).join(', ') });
      });
      ajouter(el, { texte: 'fin du tableau' });
      return;
    }
    if (tag === 'p' || tag === 'dt' || tag === 'dd' || tag === 'caption' || aDuTexteDirect(el)) {
      ajouter(el, { texte: texteEnLigne(el) });
      return;
    }
    Array.from(el.children).forEach(parcourir);
  };

  parcourir(racine);
  return sortie;
}

/* ------------------------------------------------------------------ */
/* Vue « lecteur d'écran » : ce qui reste quand on ne voit plus la page  */
/* ------------------------------------------------------------------ */

export function vueLecteur(racine: HTMLElement, active: boolean) {
  racine.classList.toggle('vue-lecteur', active);
  racine.querySelectorAll('.vue-lecteur__alt').forEach((n) => n.remove());
  if (!active) return;
  racine.querySelectorAll('img').forEach((img) => {
    const alt = img.getAttribute('alt');
    if (alt === '') return; // décorative : disparaît totalement
    const remplacement = document.createElement('span');
    remplacement.className = 'vue-lecteur__alt';
    remplacement.setAttribute('aria-hidden', 'true');
    remplacement.textContent = alt === null
      ? `Graphique : ${nomFichier(img.src)}`
      : `Graphique : ${alt}`;
    if (alt === null) remplacement.classList.add('vue-lecteur__alt--defaut');
    img.after(remplacement);
  });
}
