import type { SyntheseInput } from '../../../src/metier/types.js';
import { HttpError, json, noContent, readBody, type Router } from '../http.js';
import { anonClient, authed, unwrap } from '../supabase.js';
import { LIMITES, MESSAGES, TYPES_PERIODE, periodeValide } from '../../../src/metier/regles.js';
import { choix, date, email, idParam, invalide, texte } from '../validation.js';

function parse(b: Record<string, unknown>): SyntheseInput {
  const s: SyntheseInput = {
    type_periode: choix(b, 'type_periode', TYPES_PERIODE),
    date_debut: date(b, 'date_debut'),
    date_fin: date(b, 'date_fin'),
    contenu: texte(b, 'contenu', { max: LIMITES.contenuSynthese }),
  };
  if (!periodeValide(s.date_debut, s.date_fin)) throw invalide(MESSAGES.periode);
  return s;
}

export function synthesesRoutes(r: Router) {
  // Liste, de la plus récente à la plus ancienne
  r.get('/syntheses', authed(async (_ctx, { sb }) => {
    return json(unwrap(await sb.from('syntheses').select('*').order('genere_le', { ascending: false })));
  }));

  r.post('/syntheses', authed(async ({ request }, { sb, userId }) => {
    const s = parse(await readBody(request));
    const row = { ...s, user_id: userId, genere_le: new Date().toISOString() };
    return json(unwrap(await sb.from('syntheses').insert(row).select().single()), 201);
  }));

  r.get('/syntheses/:id', authed(async ({ params }, { sb }) => {
    return json(unwrap(await sb.from('syntheses').select('*').eq('id', idParam(params.id)).single()));
  }));

  // Régénération ou correction d'une synthèse existante
  r.put('/syntheses/:id', authed(async ({ request, params }, { sb }) => {
    const s = parse(await readBody(request));
    const patch = { ...s, genere_le: new Date().toISOString() };
    return json(unwrap(await sb.from('syntheses').update(patch).eq('id', idParam(params.id)).select().single()));
  }));

  // Supprime la synthèse et ses liens de partage (cascade en base)
  r.delete('/syntheses/:id', authed(async ({ params }, { sb }) => {
    const supprimees = unwrap(await sb.from('syntheses').delete().eq('id', idParam(params.id)).select('id')) as unknown[];
    if (!supprimees.length) throw new HttpError(404, 'introuvable', 'Ressource introuvable.');
    return noContent();
  }));

  // Crée un lien de partage en lecture seule, valable 30 jours
  r.post('/syntheses/:id/partages', authed(async ({ request, params }, { sb }) => {
    const synthese_id = idParam(params.id);
    const b = await readBody(request);
    // Vérifie que la synthèse existe et appartient à l'utilisateur (404 sinon)
    unwrap(await sb.from('syntheses').select('id').eq('id', synthese_id).single());
    const jeton = crypto.randomUUID().replace(/-/g, '');
    const row = { synthese_id, jeton, email_destinataire: email(b, 'email_destinataire') };
    return json(unwrap(await sb.from('partages').insert(row).select('jeton, email_destinataire, envoye_le, expire_le').single()), 201);
  }));

  // Route publique : le tuteur lit la synthèse sans compte, grâce au jeton du lien
  r.get('/partages/:jeton', async ({ params }) => {
    if (!/^[0-9a-f]{32}$/i.test(params.jeton)) throw new HttpError(404, 'introuvable', 'Lien de partage introuvable ou expiré.');
    const rows = unwrap(await anonClient().rpc('lire_partage', { p_jeton: params.jeton })) as unknown;
    const partage = Array.isArray(rows) ? rows[0] : rows;
    if (!partage) throw new HttpError(404, 'introuvable', 'Lien de partage introuvable ou expiré.');
    return json(partage);
  });
}
