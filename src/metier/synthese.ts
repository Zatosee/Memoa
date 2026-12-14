import type { Activite, Categorie, Projet, TypePeriode } from './types.js';
import { LIBELLES_CATEGORIE } from './categories.js';
import {
  addDays, durationMin, endOfMonth, formatDuration, formatLong, formatRange, fromISO, isWeekend,
  startOfMonth, startOfWeek, today, toISO,
} from './dates.js';

// Génération de synthèse calculée dans l'application (aucun service extérieur) :
// totaux, regroupements par catégorie, par outil et par projet, jours manquants.

export const PERIODES: { id: TypePeriode; label: string }[] = [
  { id: 'jour', label: 'Journalière' },
  { id: 'semaine', label: 'Hebdomadaire' },
  { id: 'mois', label: 'Mensuelle' },
  { id: 'annee', label: 'Annuelle' },
];

export function bornesPeriode(type: TypePeriode, ref: string): { debut: string; fin: string } {
  switch (type) {
    case 'jour':
      return { debut: ref, fin: ref };
    case 'semaine': {
      const debut = startOfWeek(ref);
      return { debut, fin: addDays(debut, 4) };
    }
    case 'mois':
      return { debut: startOfMonth(ref), fin: endOfMonth(ref) };
    case 'annee':
      return { debut: `${ref.slice(0, 4)}-01-01`, fin: `${ref.slice(0, 4)}-12-31` };
  }
}

export function decalerPeriode(type: TypePeriode, ref: string, sens: 1 | -1): string {
  const d = fromISO(ref);
  if (type === 'jour') d.setDate(d.getDate() + sens);
  if (type === 'semaine') d.setDate(d.getDate() + 7 * sens);
  if (type === 'mois') d.setMonth(d.getMonth() + sens, 1);
  if (type === 'annee') d.setFullYear(d.getFullYear() + sens);
  return toISO(d);
}

export function libellePeriode(type: TypePeriode, debut: string, fin: string): string {
  if (type === 'jour') return formatLong(debut);
  if (type === 'annee') return `Année ${debut.slice(0, 4)}`;
  return formatRange(debut, fin).replace(/^du/, 'Du');
}

/** Jours ouvrés de la période jusqu'à aujourd'hui inclus. */
export function joursOuvres(debut: string, fin: string): string[] {
  const out: string[] = [];
  const max = fin < today() ? fin : today();
  for (let d = debut; d <= max; d = addDays(d, 1)) if (!isWeekend(d)) out.push(d);
  return out;
}

export interface Stats {
  activites: Activite[];
  totalMin: number;
  parCategorie: { categorie: Categorie; minutes: number; part: number }[];
  parOutil: { outil: string; minutes: number }[];
  parProjet: { projet: Projet; minutes: number }[];
  joursRenseignes: number;
  joursAttendus: number;
  joursManquants: string[];
}

export function calculerStats(activites: Activite[], projets: Projet[], debut: string, fin: string): Stats {
  const liste = activites
    .filter((a) => a.date >= debut && a.date <= fin)
    .sort((a, b) => (a.date + a.heure_debut).localeCompare(b.date + b.heure_debut));
  const minutes = (a: Activite) => durationMin(a.heure_debut, a.heure_fin);
  const totalMin = liste.reduce((s, a) => s + minutes(a), 0);

  const cat = new Map<Categorie, number>();
  const outils = new Map<string, number>();
  const proj = new Map<string, number>();
  for (const a of liste) {
    cat.set(a.categorie, (cat.get(a.categorie) ?? 0) + minutes(a));
    for (const o of a.outils) outils.set(o, (outils.get(o) ?? 0) + minutes(a));
    if (a.projet_id) proj.set(a.projet_id, (proj.get(a.projet_id) ?? 0) + minutes(a));
  }

  const ouvres = joursOuvres(debut, fin);
  const avecActivite = new Set(liste.map((a) => a.date));

  return {
    activites: liste,
    totalMin,
    parCategorie: [...cat.entries()]
      .map(([categorie, m]) => ({ categorie, minutes: m, part: totalMin ? m / totalMin : 0 }))
      .sort((a, b) => b.minutes - a.minutes),
    parOutil: [...outils.entries()].map(([outil, m]) => ({ outil, minutes: m })).sort((a, b) => b.minutes - a.minutes),
    parProjet: [...proj.entries()]
      .map(([id, m]) => ({ projet: projets.find((p) => p.id === id)!, minutes: m }))
      .filter((x) => x.projet)
      .sort((a, b) => b.minutes - a.minutes),
    joursRenseignes: ouvres.filter((d) => avecActivite.has(d)).length,
    joursAttendus: ouvres.length,
    joursManquants: ouvres.filter((d) => !avecActivite.has(d)),
  };
}

const MOTS_PERIODE: Record<TypePeriode, string> = {
  jour: 'Aujourd’hui',
  semaine: 'Cette semaine',
  mois: 'Ce mois-ci',
  annee: 'Cette année',
};

/** Texte de synthèse modifiable, construit à partir des activités de la période. */
export function redigerSynthese(type: TypePeriode, stats: Stats): string {
  if (!stats.activites.length) {
    return 'Résumé\nAucune activité n’a été renseignée sur cette période.';
  }
  const lignes: string[] = [];
  const principale = stats.parCategorie[0];
  const projetPrincipal = stats.parProjet[0];

  let resume = `${MOTS_PERIODE[type]}, j’ai renseigné ${stats.activites.length} activité${stats.activites.length > 1 ? 's' : ''} pour un total de ${formatDuration(stats.totalMin)}.`;
  if (principale) {
    resume += ` J’ai principalement travaillé en ${LIBELLES_CATEGORIE[principale.categorie].toLowerCase()} (${formatDuration(principale.minutes)}, ${Math.round(principale.part * 100)} %)`;
    resume += projetPrincipal ? `, surtout sur le projet « ${projetPrincipal.projet.nom} ».` : '.';
  }
  if (stats.parOutil.length) {
    resume += ` Outils les plus utilisés : ${stats.parOutil.slice(0, 3).map((o) => o.outil).join(', ')}.`;
  }
  lignes.push('Résumé', resume, '');

  const realisations = [...stats.activites]
    .sort((a, b) => durationMin(b.heure_debut, b.heure_fin) - durationMin(a.heure_debut, a.heure_fin))
    .slice(0, 5);
  lignes.push('Réalisations principales');
  for (const a of realisations) {
    const detail = a.description ? ` : ${a.description}` : '';
    lignes.push(`• ${a.titre} (${formatDuration(durationMin(a.heure_debut, a.heure_fin))})${detail}`);
  }
  lignes.push('');

  lignes.push('Répartition du temps');
  for (const c of stats.parCategorie) {
    lignes.push(`• ${LIBELLES_CATEGORIE[c.categorie]} : ${formatDuration(c.minutes)} (${Math.round(c.part * 100)} %)`);
  }

  if (stats.joursManquants.length && type !== 'annee') {
    lignes.push('', 'Points à aborder avec le tuteur');
    lignes.push(`• Journée${stats.joursManquants.length > 1 ? 's' : ''} non renseignée${stats.joursManquants.length > 1 ? 's' : ''} : ${stats.joursManquants.map(formatLong).join(', ')}`);
  }
  return lignes.join('\n');
}
