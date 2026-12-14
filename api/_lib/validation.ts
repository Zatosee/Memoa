import { HttpError } from './http.js';
import { CATEGORIE_LIST } from '../../src/metier/categories.js';
import { LIMITES, nettoyerOutils } from '../../src/metier/regles.js';

// Validation des données reçues : l'API refuse (400) ce que la base refuserait,
// avec un message lisible par l'interface. Les règles elles-mêmes (limites,
// catégories) viennent de la couche métier, src/metier.

type Body = Record<string, unknown>;

const invalide = (message: string) => new HttpError(400, 'donnees_invalides', message);

export const CATEGORIES = CATEGORIE_LIST;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HEURE = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

export function texte(b: Body, champ: string, opt: { requis?: boolean; max?: number } = {}): string {
  const v = b[champ] ?? '';
  if (typeof v !== 'string') throw invalide(`« ${champ} » doit être un texte.`);
  const t = v.trim();
  if (opt.requis && !t) throw invalide(`« ${champ} » est obligatoire.`);
  const max = opt.max ?? LIMITES.texte;
  if (t.length > max) throw invalide(`« ${champ} » dépasse ${max} caractères.`);
  return t;
}

export function date(b: Body, champ: string): string {
  const v = b[champ];
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(`${v}T00:00:00Z`))) {
    throw invalide(`« ${champ} » doit être une date AAAA-MM-JJ.`);
  }
  return v;
}

export function heure(b: Body, champ: string): string {
  const v = b[champ];
  if (typeof v !== 'string' || !HEURE.test(v)) throw invalide(`« ${champ} » doit être une heure HH:MM.`);
  return v.slice(0, 5);
}

export function choix<T extends string>(b: Body, champ: string, valeurs: readonly T[]): T {
  const v = b[champ];
  if (typeof v !== 'string' || !valeurs.includes(v as T)) {
    throw invalide(`« ${champ} » doit valoir : ${valeurs.join(', ')}.`);
  }
  return v as T;
}

export function booleen(b: Body, champ: string): boolean {
  const v = b[champ];
  if (typeof v !== 'boolean') throw invalide(`« ${champ} » doit être vrai ou faux.`);
  return v;
}

export function entier(b: Body, champ: string, min: number, max: number): number {
  const v = b[champ];
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) {
    throw invalide(`« ${champ} » doit être un entier entre ${min} et ${max}.`);
  }
  return v;
}

export function uuidOuNull(b: Body, champ: string): string | null {
  const v = b[champ];
  if (v === null || v === undefined || v === '') return null;
  if (typeof v !== 'string' || !UUID.test(v)) throw invalide(`« ${champ} » doit être un identifiant valide.`);
  return v;
}

export function listeTextes(b: Body, champ: string, maxItems: number = LIMITES.outils): string[] {
  const v = b[champ] ?? [];
  if (!Array.isArray(v) || v.some((x) => typeof x !== 'string')) throw invalide(`« ${champ} » doit être une liste de textes.`);
  const noms = nettoyerOutils(v as string[]);
  if (noms.length > maxItems || noms.some((n) => n.length > LIMITES.nomOutil)) throw invalide(`« ${champ} » contient trop d'éléments ou un nom trop long.`);
  return noms;
}

export function email(b: Body, champ: string): string {
  const v = texte(b, champ, { max: 254 });
  if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw invalide(`« ${champ} » doit être une adresse e-mail.`);
  return v;
}

/** Vérifie qu'un paramètre de chemin est un UUID (sinon la ressource n'existe pas). */
export function idParam(valeur: string): string {
  if (!UUID.test(valeur)) throw new HttpError(404, 'introuvable', 'Ressource introuvable.');
  return valeur;
}

/** Paramètre de requête optionnel au format date. */
export function dateQuery(url: URL, nom: string): string | null {
  const v = url.searchParams.get(nom);
  if (v === null) return null;
  return date({ [nom]: v }, nom);
}

export { invalide };
