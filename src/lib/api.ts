import type {
  Activite,
  ActiviteInput,
  Inscription,
  Profil,
  Projet,
  ProjetInput,
  Session,
  Synthese,
  SyntheseInput,
  SynthesePartagee,
} from '../metier/types';
import { createDemoApi } from './demoApi';
import { createSupabaseApi } from './supabaseApi';

/**
 * Contrat d'accès aux données. Deux implémentations :
 *  - en ligne quand les clés Supabase sont renseignées : comptes via Supabase Auth,
 *    données via l'API REST de Memoa (dossier /api) qui interroge PostgreSQL ;
 *  - mode démo (stockage dans le navigateur) sinon, pour tester sans compte Supabase.
 */
export interface Api {
  mode: 'supabase' | 'demo';
  getSession(): Promise<Session | null>;
  onAuthChange(cb: (s: Session | null) => void): () => void;
  signUp(data: Inscription): Promise<void>;
  signIn(email: string, password: string, remember: boolean): Promise<void>;
  /** Envoie par e-mail un lien vers la page /reinitialisation. */
  resetPassword(email: string): Promise<void>;
  /** Change le mot de passe de l'utilisateur connecté (ou arrivé par le lien de réinitialisation). */
  updatePassword(password: string): Promise<void>;
  signOut(): Promise<void>;
  startDemo?(): Promise<void>;

  getProfil(): Promise<Profil>;
  updateProfil(p: Partial<Profil>): Promise<Profil>;
  deleteAccount(): Promise<void>;

  listActivites(): Promise<Activite[]>;
  createActivite(a: ActiviteInput): Promise<Activite>;
  updateActivite(id: string, a: ActiviteInput): Promise<Activite>;
  deleteActivite(id: string): Promise<void>;

  listProjets(): Promise<Projet[]>;
  createProjet(p: ProjetInput): Promise<Projet>;
  updateProjet(id: string, p: ProjetInput): Promise<Projet>;
  deleteProjet(id: string): Promise<void>;

  listSyntheses(): Promise<Synthese[]>;
  saveSynthese(s: SyntheseInput, id?: string): Promise<Synthese>;

  /** Crée un lien de partage en lecture seule (30 jours) et renvoie son jeton. */
  createPartage(syntheseId: string, emailDestinataire: string): Promise<string>;
  /** Lecture publique d'une synthèse partagée, sans compte. */
  getPartage(jeton: string): Promise<SynthesePartagee | null>;
}

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Adresse de l'API REST (même origine par défaut). */
const apiUrl = (import.meta.env.VITE_API_URL as string | undefined) || '/api';

export const api: Api = url && key ? createSupabaseApi(url, key, apiUrl) : createDemoApi();
