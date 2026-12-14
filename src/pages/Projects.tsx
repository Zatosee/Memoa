import { useMemo, useState } from 'preact/hooks';
import { Clock, Folder, Pencil, Plus, Search } from 'lucide-preact';
import { useStore } from '../lib/store';
import { durationMin, formatDuration } from '../metier/dates';
import { Badge, Empty, IconTile, PageTitle, ProgressBar, Tabs } from '../components/ui';

type Filtre = 'tous' | 'en_cours' | 'termine';

/** Projets : dossiers qui regroupent des activités (US12). */
export function ProjectsPage() {
  const { projets, activites, openProjet } = useStore();
  const [filtre, setFiltre] = useState<Filtre>('tous');
  const [q, setQ] = useState('');
  const [tri, setTri] = useState<'recents' | 'nom' | 'avancement'>('recents');

  const liste = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return projets
      .filter((p) => filtre === 'tous' || p.statut === filtre)
      .filter((p) => !needle || (p.nom + ' ' + p.description).toLowerCase().includes(needle))
      .sort((a, b) =>
        tri === 'nom' ? a.nom.localeCompare(b.nom) : tri === 'avancement' ? b.avancement - a.avancement : b.modifie_le.localeCompare(a.modifie_le),
      );
  }, [projets, filtre, q, tri]);

  const nb = (s: Filtre) => (s === 'tous' ? projets.length : projets.filter((p) => p.statut === s).length);

  return (
    <>
      <PageTitle title="Mes projets" subtitle="Organise tes activités par projet et suis leur avancement.">
        <button type="button" class="btn-primary" onClick={() => openProjet()}>
          <Plus size={18} /> Nouveau projet
        </button>
      </PageTitle>

      <div class="flex flex-wrap items-center gap-3">
        <Tabs
          value={filtre}
          onChange={(v) => setFiltre(v as Filtre)}
          items={[
            { id: 'tous', label: `Tous · ${nb('tous')}` },
            { id: 'en_cours', label: `En cours · ${nb('en_cours')}` },
            { id: 'termine', label: `Terminés · ${nb('termine')}` },
          ]}
        />
        <span class="flex-1" />
        <label class="flex h-11 w-full items-center gap-2 rounded-lg border border-line bg-surface px-3 sm:w-72">
          <Search size={18} class="text-muted" />
          <input value={q} onInput={(e) => setQ(e.currentTarget.value)} class="w-full bg-transparent text-sm outline-none" placeholder="Rechercher un projet" aria-label="Rechercher un projet" />
        </label>
        <select class="input w-auto" value={tri} onChange={(e) => setTri(e.currentTarget.value as typeof tri)} aria-label="Trier">
          <option value="recents">Trier : récents</option>
          <option value="nom">Trier : nom</option>
          <option value="avancement">Trier : avancement</option>
        </select>
      </div>

      {liste.length ? (
        <div class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {liste.map((p) => {
            const liees = activites.filter((a) => a.projet_id === p.id);
            const minutes = liees.reduce((s, a) => s + durationMin(a.heure_debut, a.heure_fin), 0);
            const termine = p.statut === 'termine';
            return (
              <article key={p.id} class="card flex flex-col gap-3.5 p-5">
                <div class="flex items-center gap-2">
                  <IconTile><Folder size={20} /></IconTile>
                  <span class="flex-1" />
                  <Badge categorie={p.categorie} />
                  <button type="button" class="rounded-lg p-1.5 text-muted hover:bg-bg" onClick={() => openProjet(p)} aria-label={`Modifier ${p.nom}`}>
                    <Pencil size={16} />
                  </button>
                </div>
                <h3 class="text-base font-semibold">{p.nom}</h3>
                <p class="min-h-[40px] text-[13px] leading-relaxed text-muted">{p.description || 'Pas de description.'}</p>
                <div class="flex flex-col gap-1.5">
                  <div class="flex text-xs">
                    <span class="flex-1 text-muted">Avancement</span>
                    <span class="font-semibold">{termine ? 'Terminé' : `${p.avancement} %`}</span>
                  </div>
                  <ProgressBar value={termine ? 100 : p.avancement} class={termine ? 'bg-success' : 'bg-primary'} />
                </div>
                <div class="flex items-center gap-1.5 text-xs text-muted">
                  <Clock size={16} /> {liees.length} activité{liees.length > 1 ? 's' : ''} · {formatDuration(minutes)}
                  <span class="flex-1" />
                  {termine ? 'Terminé' : 'Modifié'} le {new Date(p.modifie_le).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <Empty icon={<Folder size={20} />} title="Aucun projet" text="Crée un projet pour regrouper les activités d’une même mission.">
          <button type="button" class="btn-primary" onClick={() => openProjet()}><Plus size={18} /> Nouveau projet</button>
        </Empty>
      )}
    </>
  );
}
