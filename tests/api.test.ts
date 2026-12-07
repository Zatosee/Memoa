import { beforeEach, describe, expect, it, vi } from 'vitest';

// Tests de l'API REST sans vraie base de données :
// on remplace Supabase par un faux qui accepte seulement le jeton « bon-jeton ».

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: {
      getUser: async (jeton: string) =>
        jeton === 'bon-jeton'
          ? { data: { user: { id: 'utilisateur-1' } }, error: null }
          : { data: { user: null }, error: { message: 'jeton invalide' } },
    },
  }),
}));

const { handle } = await import('../api/_lib/app');

function requete(methode: string, chemin: string, jeton?: string, corps?: object) {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (jeton) headers.authorization = `Bearer ${jeton}`;
  return handle(new Request(`http://localhost/api${chemin}`, { method: methode, headers, body: corps ? JSON.stringify(corps) : undefined }));
}

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'http://faux-supabase');
  vi.stubEnv('SUPABASE_ANON_KEY', 'fausse-cle');
});

describe('API REST', () => {
  it('GET /health répond que l’API fonctionne', async () => {
    const reponse = await requete('GET', '/health');
    expect(reponse.status).toBe(200);
    expect(await reponse.json()).toEqual({ status: 'ok', supabase: true });
  });

  it('répond 404 sur une route qui n’existe pas', async () => {
    const reponse = await requete('GET', '/route-inconnue');
    expect(reponse.status).toBe(404);
  });

  it('répond 405 si la méthode n’est pas autorisée', async () => {
    const reponse = await requete('PATCH', '/activites');
    expect(reponse.status).toBe(405);
  });

  it('refuse l’accès aux activités sans être connecté', async () => {
    const reponse = await requete('GET', '/activites');
    expect(reponse.status).toBe(401);
  });

  it('refuse une activité qui finit avant de commencer', async () => {
    const reponse = await requete('POST', '/activites', 'bon-jeton', {
      date: '2025-10-20',
      titre: 'Réunion',
      heure_debut: '11:00',
      heure_fin: '10:00',
      categorie: 'reunion',
    });
    expect(reponse.status).toBe(400);
    const corps = await reponse.json();
    expect(corps.error.message).toBe("L'heure de fin doit être après l'heure de début.");
  });
});
