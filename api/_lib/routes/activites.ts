import type { SupabaseClient } from '@supabase/supabase-js';
import type { Activite, ActiviteInput } from '../../../src/metier/types.js';
import { HttpError, json, noContent, readBody, type Router } from '../http.js';
import { authed, unwrap } from '../supabase.js';
import { LIMITES, MESSAGES, heuresValides } from '../../../src/metier/regles.js';
import { CATEGORIES, choix, date, dateQuery, heure, idParam, invalide, listeTextes, texte, uuidOuNull } from '../validation.js';

// Une activité est renvoyée avec ses outils sous forme de liste de noms ;
// en base ils passent par la table de liaison activite_outil.

const SELECT = '*, activite_outil(outils(nom))';

type Row = Omit<Activite, 'outils'> & { activite_outil?: { outils: { nom: string } | null }[] };

const toActivite = (row: Row): Activite => {
  const { activite_outil, ...rest } = row;
  return {
    ...rest,
    heure_debut: rest.heure_debut.slice(0, 5),
    heure_fin: rest.heure_fin.slice(0, 5),
    outils: (activite_outil ?? []).map((x) => x.outils?.nom).filter((n): n is string => !!n),
  };
};

function parse(b: Record<string, unknown>): ActiviteInput {
  const a: ActiviteInput = {
    projet_id: uuidOuNull(b, 'projet_id'),
    date: date(b, 'date'),
    titre: texte(b, 'titre', { requis: true }),
    description: texte(b, 'description', { max: LIMITES.description }),
    heure_debut: heure(b, 'heure_debut'),
    heure_fin: heure(b, 'heure_fin'),
    categorie: choix(b, 'categorie', CATEGORIES),
    outils: listeTextes(b, 'outils'),
  };
  if (!heuresValides(a.heure_debut, a.heure_fin)) throw invalide(MESSAGES.heures);
  return a;
}

const colonnes = ({ outils: _outils, ...row }: ActiviteInput) => row;

async function lire(sb: SupabaseClient, id: string): Promise<Activite> {
  return toActivite(unwrap(await sb.from('activites').select(SELECT).eq('id', id).single()) as Row);
}

/** Remplace les outils liés à une activité (crée ceux qui n'existent pas encore). */
async function setOutils(sb: SupabaseClient, userId: string, activiteId: string, noms: string[]) {
  unwrap(await sb.from('activite_outil').delete().eq('activite_id', activiteId));
  if (!noms.length) return;
  unwrap(await sb.from('outils').upsert(noms.map((nom) => ({ user_id: userId, nom })), { onConflict: 'user_id,nom', ignoreDuplicates: true }));
  const outils = unwrap(await sb.from('outils').select('id').eq('user_id', userId).in('nom', noms)) as { id: string }[];
  unwrap(await sb.from('activite_outil').insert(outils.map((o) => ({ activite_id: activiteId, outil_id: o.id }))));
}

export function activitesRoutes(r: Router) {
  // Liste, de la plus récente à la plus ancienne. Filtres optionnels : ?du=&au=&categorie=&projet_id=
  r.get('/activites', authed(async ({ url }, { sb }) => {
    let q = sb.from('activites').select(SELECT);
    const du = dateQuery(url, 'du');
    const au = dateQuery(url, 'au');
    const q_ = url.searchParams;
    if (du) q = q.gte('date', du);
    if (au) q = q.lte('date', au);
    if (q_.has('categorie')) q = q.eq('categorie', choix({ categorie: q_.get('categorie') }, 'categorie', CATEGORIES));
    if (q_.has('projet_id')) q = q.eq('projet_id', idParam(q_.get('projet_id')!));
    const rows = unwrap(await q.order('date', { ascending: false }).order('heure_debut', { ascending: true })) as Row[];
    return json(rows.map(toActivite));
  }));

  r.post('/activites', authed(async ({ request }, { sb, userId }) => {
    const a = parse(await readBody(request));
    const { id } = unwrap(await sb.from('activites').insert({ ...colonnes(a), user_id: userId }).select('id').single()) as { id: string };
    await setOutils(sb, userId, id, a.outils);
    return json(await lire(sb, id), 201);
  }));

  r.get('/activites/:id', authed(async ({ params }, { sb }) => json(await lire(sb, idParam(params.id)))));

  r.put('/activites/:id', authed(async ({ request, params }, { sb, userId }) => {
    const id = idParam(params.id);
    const a = parse(await readBody(request));
    unwrap(await sb.from('activites').update(colonnes(a)).eq('id', id).select('id').single());
    await setOutils(sb, userId, id, a.outils);
    return json(await lire(sb, id));
  }));

  r.delete('/activites/:id', authed(async ({ params }, { sb }) => {
    const supprimees = unwrap(await sb.from('activites').delete().eq('id', idParam(params.id)).select('id')) as unknown[];
    if (!supprimees.length) throw new HttpError(404, 'introuvable', 'Ressource introuvable.');
    return noContent();
  }));
}
