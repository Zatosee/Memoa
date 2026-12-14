import { useMemo, useState } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { BookOpen, Plus, Search } from 'lucide-preact';
import { useStore } from '../lib/store';
import type { Categorie } from '../metier/types';
import { CATEGORIE_LIST, CATEGORIES } from '../lib/categories';
import { durationMin, formatDuration, formatLong, startOfWeek, today } from '../metier/dates';
import { joursOuvres } from '../metier/synthese';
import { ActivityRow } from '../components/ActivityRow';
import { Empty, PageTitle } from '../components/ui';

/** Journal de bord : activités groupées par jour, filtre par catégorie et recherche (US07). */
export function JournalPage() {
  const { query } = useLocation();
  const { activites, projets, openActivite } = useStore();
  const [q, setQ] = useState(query.q ?? '');
  const [cat, setCat] = useState<Categorie | ''>('');

  const filtrees = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return activites.filter((a) => {
      if (cat && a.categorie !== cat) return false;
      if (!needle) return true;
      const projet = projets.find((p) => p.id === a.projet_id)?.nom ?? '';
      return [a.titre, a.description, a.outils.join(' '), projet].join(' ').toLowerCase().includes(needle);
    });
  }, [activites, projets, q, cat]);

  const jours = useMemo(() => {
    const map = new Map<string, typeof filtrees>();
    for (const a of filtrees) map.set(a.date, [...(map.get(a.date) ?? []), a]);
    for (const list of map.values()) list.sort((x, y) => x.heure_debut.localeCompare(y.heure_debut));
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtrees]);

  // Jours ouvrés de la semaine en cours sans activité (rappel)
  const manquants = useMemo(() => {
    const avec = new Set(activites.map((a) => a.date));
    return joursOuvres(startOfWeek(today()), today()).filter((d) => !avec.has(d));
  }, [activites]);

  return (
    <>
      <PageTitle title="Journal de bord" subtitle="Renseigne et retrouve tes activités au quotidien.">
        <button type="button" class="btn-primary" onClick={() => openActivite()}>
          <Plus size={18} /> Nouvelle activité
        </button>
      </PageTitle>

      <div class="flex flex-wrap items-center gap-3">
        <label class="flex h-11 min-w-[240px] flex-1 items-center gap-2 rounded-lg border border-line bg-surface px-3 sm:max-w-sm">
          <Search size={18} class="text-muted" />
          <input value={q} onInput={(e) => setQ(e.currentTarget.value)} class="w-full bg-transparent text-sm outline-none" placeholder="Rechercher une activité, un outil, un projet" aria-label="Rechercher dans le journal" />
        </label>
        <select class="input w-auto" value={cat} onChange={(e) => setCat(e.currentTarget.value as Categorie | '')} aria-label="Filtrer par catégorie">
          <option value="">Toutes les catégories</option>
          {CATEGORIE_LIST.map((c) => <option value={c} key={c}>{CATEGORIES[c].label}</option>)}
        </select>
      </div>

      {!q && !cat && manquants.map((d) => (
        <div key={d} class="flex flex-wrap items-center gap-3 rounded-[10px] border border-dashed border-line bg-surface px-4 py-3.5">
          <div class="flex-1">
            <div class="text-[15px] font-semibold">{formatLong(d)}</div>
            <div class="text-[13px] text-muted">Aucune activité renseignée pour cette journée.</div>
          </div>
          <button type="button" class="btn-ghost" onClick={() => openActivite(undefined, { date: d })}>
            <Plus size={18} /> Renseigner la journée
          </button>
        </div>
      ))}

      {jours.length ? (
        jours.map(([date, list]) => {
          const total = list.reduce((s, a) => s + durationMin(a.heure_debut, a.heure_fin), 0);
          return (
            <section key={date} class="flex flex-col gap-2.5">
              <h2 class="text-[15px] font-semibold">
                {formatLong(date)}{' '}
                <span class="font-normal text-muted">· {list.length} activité{list.length > 1 ? 's' : ''} · {formatDuration(total)}</span>
              </h2>
              {list.map((a) => <ActivityRow a={a} key={a.id} />)}
            </section>
          );
        })
      ) : (
        <Empty icon={<BookOpen size={20} />} title={q || cat ? 'Aucun résultat' : 'Ton journal est vide'} text={q || cat ? 'Essaie un autre mot-clé ou une autre catégorie.' : 'Ajoute une activité pour commencer.'} />
      )}
    </>
  );
}
