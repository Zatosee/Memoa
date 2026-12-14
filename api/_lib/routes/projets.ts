import type { ProjetInput } from '../../../src/metier/types.js';
import { HttpError, json, noContent, readBody, type Router } from '../http.js';
import { authed, unwrap } from '../supabase.js';
import { LIMITES, STATUTS_PROJET } from '../../../src/metier/regles.js';
import { CATEGORIES, choix, entier, idParam, texte } from '../validation.js';

const parse = (b: Record<string, unknown>): ProjetInput => ({
  nom: texte(b, 'nom', { requis: true }),
  description: texte(b, 'description', { max: LIMITES.description }),
  categorie: choix(b, 'categorie', CATEGORIES),
  avancement: entier(b, 'avancement', 0, 100),
  statut: choix(b, 'statut', STATUTS_PROJET),
});

export function projetsRoutes(r: Router) {
  // Liste, du plus récemment modifié au plus ancien
  r.get('/projets', authed(async (_ctx, { sb }) => {
    return json(unwrap(await sb.from('projets').select('*').order('modifie_le', { ascending: false })));
  }));

  r.post('/projets', authed(async ({ request }, { sb, userId }) => {
    const p = parse(await readBody(request));
    return json(unwrap(await sb.from('projets').insert({ ...p, user_id: userId }).select().single()), 201);
  }));

  r.get('/projets/:id', authed(async ({ params }, { sb }) => {
    return json(unwrap(await sb.from('projets').select('*').eq('id', idParam(params.id)).single()));
  }));

  r.put('/projets/:id', authed(async ({ request, params }, { sb }) => {
    const p = parse(await readBody(request));
    const patch = { ...p, modifie_le: new Date().toISOString() };
    return json(unwrap(await sb.from('projets').update(patch).eq('id', idParam(params.id)).select().single()));
  }));

  // Les activités du projet sont conservées (projet_id repasse à null en base)
  r.delete('/projets/:id', authed(async ({ params }, { sb }) => {
    const supprimes = unwrap(await sb.from('projets').delete().eq('id', idParam(params.id)).select('id')) as unknown[];
    if (!supprimes.length) throw new HttpError(404, 'introuvable', 'Ressource introuvable.');
    return noContent();
  }));
}
