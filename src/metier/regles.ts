import { toMinutes } from './dates.js';

// Les règles de Memoa, écrites une seule fois et utilisées à la fois
// par l'interface (formulaires) et par l'API (validation côté serveur).

/** Tailles maximales des champs. */
export const LIMITES = {
  texte: 200,
  description: 5000,
  contenuSynthese: 100_000,
  outils: 30,
  nomOutil: 60,
} as const;

export const STATUTS = ['alternant', 'stagiaire'] as const;
export const STATUTS_PROJET = ['en_cours', 'termine'] as const;
export const TYPES_PERIODE = ['jour', 'semaine', 'mois', 'annee'] as const;

/** Une activité doit finir après avoir commencé. */
export const heuresValides = (debut: string, fin: string) => toMinutes(fin) > toMinutes(debut);

/** Une période (synthèse) ne peut pas finir avant de commencer. */
export const periodeValide = (debut: string, fin: string) => fin >= debut;

/** Avancement d'un projet : entier de 0 à 100. */
export const avancementValide = (n: number) => Number.isInteger(n) && n >= 0 && n <= 100;

/** Mot de passe : 8 caractères minimum, dont au moins 1 chiffre. */
export const motDePasseValide = (p: string) => p.length >= 8 && /\d/.test(p);

/** Nettoie une liste d'outils : espaces retirés, vides et doublons supprimés. */
export const nettoyerOutils = (noms: string[]) => [...new Set(noms.map((n) => n.trim()).filter(Boolean))];

/** Messages d'erreur partagés par l'interface et l'API. */
export const MESSAGES = {
  heures: "L'heure de fin doit être après l'heure de début.",
  periode: 'La date de fin doit être après la date de début.',
  motDePasse: 'Le mot de passe doit faire 8 caractères minimum, dont 1 chiffre.',
} as const;
