import { json, noContent, readBody, type Router } from '../http.js';
import { authed, unwrap } from '../supabase.js';
import { STATUTS } from '../../../src/metier/regles.js';
import { booleen, choix, email, texte } from '../validation.js';

const TEXTES = ['prenom', 'nom', 'formation', 'entreprise', 'poste', 'tuteur', 'rythme'] as const;

export function profilRoutes(r: Router) {
  // Profil de l'utilisateur connecté
  r.get('/profil', authed(async (_ctx, { sb, userId }) => {
    return json(unwrap(await sb.from('profils').select('*').eq('id', userId).single()));
  }));

  // Mise à jour partielle : seuls les champs envoyés sont modifiés (id et email ne le sont jamais)
  r.patch('/profil', authed(async ({ request }, { sb, userId }) => {
    const b = await readBody(request);
    const patch: Record<string, unknown> = {};
    for (const champ of TEXTES) if (champ in b) patch[champ] = texte(b, champ);
    if ('statut' in b) patch.statut = choix(b, 'statut', STATUTS);
    if ('tuteur_email' in b) patch.tuteur_email = email(b, 'tuteur_email');
    if ('rappel_quotidien' in b) patch.rappel_quotidien = booleen(b, 'rappel_quotidien');
    if ('rappel_synthese' in b) patch.rappel_synthese = booleen(b, 'rappel_synthese');

    const query = Object.keys(patch).length
      ? sb.from('profils').update(patch).eq('id', userId).select().single()
      : sb.from('profils').select('*').eq('id', userId).single();
    return json(unwrap(await query));
  }));

  // Suppression du compte et de toutes ses données (cascade en base)
  r.delete('/profil', authed(async (_ctx, { sb }) => {
    unwrap(await sb.rpc('supprimer_mon_compte'));
    return noContent();
  }));
}
