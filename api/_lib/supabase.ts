import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { HttpError, type Ctx } from './http.js';

// L'API ne détient aucun privilège : elle utilise la clé publique (anon) et
// transmet le jeton de l'utilisateur à Supabase. La Row Level Security
// (supabase/migrations) reste donc la garantie d'isolation des données.

function config() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new HttpError(503, 'api_non_configuree', 'API non configurée : SUPABASE_URL et SUPABASE_ANON_KEY sont manquantes.');
  }
  return { url, key };
}

export const estConfiguree = () => {
  try {
    config();
    return true;
  } catch {
    return false;
  }
};

function client(token?: string): SupabaseClient {
  const { url, key } = config();
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
  });
}

/** Client sans utilisateur, pour les routes publiques (lien de partage). */
export const anonClient = () => client();

export interface Auth {
  sb: SupabaseClient;
  userId: string;
}

/** Vérifie le jeton `Authorization: Bearer …` et renvoie un client Supabase agissant au nom de l'utilisateur. */
export async function requireUser(request: Request): Promise<Auth> {
  const header = request.headers.get('authorization') ?? '';
  const token = /^Bearer\s+(.+)$/i.exec(header)?.[1];
  if (!token) throw new HttpError(401, 'non_authentifie', 'Authentification requise.');
  const sb = client(token);
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) throw new HttpError(401, 'session_invalide', 'Session invalide ou expirée.');
  return { sb, userId: data.user.id };
}

/** Enveloppe une route qui exige un utilisateur connecté. */
export const authed =
  (handler: (ctx: Ctx, auth: Auth) => Promise<Response>) =>
  async (ctx: Ctx): Promise<Response> =>
    handler(ctx, await requireUser(ctx.request));

interface PgError {
  message: string;
  code?: string;
}

/** Renvoie les données d'une réponse Supabase, ou lève l'erreur HTTP correspondante. */
export function unwrap<T>(res: { data: T; error: PgError | null }): T {
  const e = res.error;
  if (!e) return res.data;
  const code = e.code ?? '';
  if (code === 'PGRST116') throw new HttpError(404, 'introuvable', 'Ressource introuvable.');
  if (code === '42501') throw new HttpError(403, 'interdit', 'Action non autorisée.');
  if (code === '23505') throw new HttpError(409, 'conflit', 'Cette ressource existe déjà.');
  if (code.startsWith('22') || code.startsWith('23')) throw new HttpError(400, 'donnees_invalides', 'Données refusées par la base.');
  console.error('[api] erreur Supabase', code, e.message);
  throw new HttpError(500, 'erreur_base', 'Erreur de la base de données.');
}
