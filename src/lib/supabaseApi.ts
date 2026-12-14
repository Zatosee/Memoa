import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Api } from './api';
import type { Activite, Profil, Projet, Synthese, SynthesePartagee } from '../metier/types';

// Implémentation « en ligne » :
//  - les comptes sont gérés par Supabase Auth (session, mot de passe oublié) ;
//  - les données passent par l'API REST de Memoa (dossier /api), qui valide les
//    entrées puis interroge PostgreSQL au nom de l'utilisateur.
// La Row Level Security (supabase/migrations) garantit que chaque utilisateur
// ne lit et ne modifie que ses propres lignes.

const REMEMBER_KEY = 'memoa-remember';

/** Stockage de session : localStorage si « Se souvenir de moi », sinon sessionStorage. */
const sessionStorageAdapter = {
  getItem: (k: string) => localStorage.getItem(k) ?? sessionStorage.getItem(k),
  setItem: (k: string, v: string) => {
    const remember = localStorage.getItem(REMEMBER_KEY) !== 'false';
    (remember ? localStorage : sessionStorage).setItem(k, v);
    (remember ? sessionStorage : localStorage).removeItem(k);
  },
  removeItem: (k: string) => {
    localStorage.removeItem(k);
    sessionStorage.removeItem(k);
  },
};

/** Erreur renvoyée par l'API, avec son statut HTTP. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Traduit une erreur Supabase Auth en message lisible, sans masquer la cause réelle. */
function messageAuth(error: { code?: string; message: string }): string {
  switch (error.code) {
    case 'invalid_credentials':
      return 'E-mail ou mot de passe incorrect.';
    case 'email_not_confirmed':
      return 'Ton adresse e-mail n’est pas encore confirmée : clique sur le lien reçu par e-mail.';
    case 'user_already_exists':
    case 'email_exists':
      return 'Un compte existe déjà avec cet e-mail.';
    case 'over_email_send_rate_limit':
      return 'Trop d’e-mails envoyés pour le moment. Réessaie dans une heure.';
    case 'over_request_rate_limit':
      return 'Trop de tentatives. Patiente quelques minutes avant de réessayer.';
    case 'same_password':
      return 'Le nouveau mot de passe doit être différent de l’ancien.';
    case 'weak_password':
      return 'Ce mot de passe est trop simple : choisis-en un plus long ou moins courant.';
    case 'signup_disabled':
      return 'Les inscriptions sont fermées pour le moment.';
    default:
      return error.message;
  }
}

export function createSupabaseApi(url: string, key: string, apiUrl = '/api'): Api {
  const sb: SupabaseClient = createClient(url, key, {
    auth: { storage: sessionStorageAdapter, persistSession: true, autoRefreshToken: true },
  });
  const base = apiUrl.replace(/\/$/, '');

  /** Appelle une route de l'API en joignant le jeton de la session en cours. */
  async function request<T>(method: string, path: string, body?: unknown, auth = true): Promise<T> {
    const headers: Record<string, string> = {};
    if (auth) {
      const { data } = await sb.auth.getSession();
      if (!data.session) throw new ApiError(401, 'non_authentifie', 'Non connecté.');
      headers.Authorization = `Bearer ${data.session.access_token}`;
    }
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    let res: Response;
    try {
      res = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    } catch {
      throw new ApiError(0, 'reseau', 'Impossible de joindre le serveur. Vérifie ta connexion.');
    }
    if (res.status === 204) return undefined as T;
    const data = (await res.json().catch(() => null)) as { error?: { code: string; message: string } } | null;
    if (!res.ok) {
      throw new ApiError(res.status, data?.error?.code ?? 'erreur', data?.error?.message ?? `Erreur ${res.status}.`);
    }
    return data as T;
  }

  return {
    mode: 'supabase',

    async getSession() {
      const { data } = await sb.auth.getSession();
      const u = data.session?.user;
      return u ? { userId: u.id, email: u.email ?? '' } : null;
    },
    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange((_e, session) => {
        const u = session?.user;
        cb(u ? { userId: u.id, email: u.email ?? '' } : null);
      });
      return () => data.subscription.unsubscribe();
    },

    async signUp({ email, password, prenom, nom, statut }) {
      localStorage.setItem(REMEMBER_KEY, 'true');
      // Le lien de confirmation ramène sur le site d'où vient l'inscription (Vercel ou localhost)
      const options = { data: { prenom, nom, statut }, emailRedirectTo: window.location.origin };
      const { data, error } = await sb.auth.signUp({ email, password, options });
      if (error) throw new Error(messageAuth(error));
      if (!data.session) throw new Error('Compte créé : confirme ton adresse e-mail puis connecte-toi.');
    },
    async signIn(email, password, remember) {
      localStorage.setItem(REMEMBER_KEY, String(remember));
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw new Error(messageAuth(error));
    },
    async resetPassword(email) {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reinitialisation` });
      if (error) throw new Error(messageAuth(error));
    },
    async updatePassword(password) {
      const { error } = await sb.auth.updateUser({ password });
      if (error) throw new Error(messageAuth(error));
    },
    async signOut() {
      await sb.auth.signOut();
    },

    getProfil: () => request<Profil>('GET', '/profil'),
    updateProfil(patch) {
      const { id: _id, email: _email, ...rest } = patch;
      void _id;
      void _email;
      return request<Profil>('PATCH', '/profil', rest);
    },
    async deleteAccount() {
      await request<void>('DELETE', '/profil');
      await sb.auth.signOut();
    },

    listActivites: () => request<Activite[]>('GET', '/activites'),
    createActivite: (a) => request<Activite>('POST', '/activites', a),
    updateActivite: (id, a) => request<Activite>('PUT', `/activites/${id}`, a),
    deleteActivite: (id) => request<void>('DELETE', `/activites/${id}`),

    listProjets: () => request<Projet[]>('GET', '/projets'),
    createProjet: (p) => request<Projet>('POST', '/projets', p),
    updateProjet: (id, p) => request<Projet>('PUT', `/projets/${id}`, p),
    deleteProjet: (id) => request<void>('DELETE', `/projets/${id}`),

    listSyntheses: () => request<Synthese[]>('GET', '/syntheses'),
    saveSynthese: (s, id) => (id ? request<Synthese>('PUT', `/syntheses/${id}`, s) : request<Synthese>('POST', '/syntheses', s)),

    async createPartage(syntheseId, emailDestinataire) {
      const partage = await request<{ jeton: string }>('POST', `/syntheses/${syntheseId}/partages`, { email_destinataire: emailDestinataire });
      return partage.jeton;
    },
    async getPartage(jeton) {
      try {
        return await request<SynthesePartagee>('GET', `/partages/${encodeURIComponent(jeton)}`, undefined, false);
      } catch (e) {
        if (e instanceof ApiError && e.status === 404) return null;
        throw e;
      }
    },
  };
}
