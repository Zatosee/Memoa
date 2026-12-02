import { errorResponse, HttpError, json, noContent, Router } from './http.js';
import { estConfiguree } from './supabase.js';
import { activitesRoutes } from './routes/activites.js';
import { profilRoutes } from './routes/profil.js';
import { projetsRoutes } from './routes/projets.js';
import { synthesesRoutes } from './routes/syntheses.js';

// API REST de Memoa. Toutes les routes sont préfixées par /api.
//
//   GET    /health                    état de l'API (public)
//   GET    /profil                    profil de l'utilisateur connecté
//   PATCH  /profil                    modifie le profil
//   DELETE /profil                    supprime le compte et ses données
//   GET    /activites                 liste (?du=&au=&categorie=&projet_id=)
//   POST   /activites                 crée une activité
//   GET    /activites/:id             lit une activité
//   PUT    /activites/:id             remplace une activité
//   DELETE /activites/:id             supprime une activité
//   GET    /projets                   liste
//   POST   /projets                   crée un projet
//   GET    /projets/:id               lit un projet
//   PUT    /projets/:id               remplace un projet
//   DELETE /projets/:id               supprime un projet
//   GET    /syntheses                 liste
//   POST   /syntheses                 enregistre une synthèse
//   GET    /syntheses/:id             lit une synthèse
//   PUT    /syntheses/:id             remplace une synthèse
//   DELETE /syntheses/:id             supprime une synthèse
//   POST   /syntheses/:id/partages    crée un lien de partage (30 jours)
//   GET    /partages/:jeton           lit une synthèse partagée (public)
//
// Sauf mention « public », chaque route attend `Authorization: Bearer <jeton Supabase>`.

const router = new Router();

router.get('/health', async () => json({ status: 'ok', supabase: estConfiguree() }));
profilRoutes(router);
activitesRoutes(router);
projetsRoutes(router);
synthesesRoutes(router);

export async function handle(request: Request): Promise<Response> {
  try {
    if (request.method === 'OPTIONS') return noContent();
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/^\/api(?=\/|$)/, '') || '/';
    const { handler, params } = router.match(request.method, pathname);
    return await handler({ request, url, params });
  } catch (e) {
    if (e instanceof HttpError) return errorResponse(e);
    console.error('[api] erreur inattendue', e);
    return errorResponse(new HttpError(500, 'erreur_interne', 'Erreur interne du serveur.'));
  }
}
