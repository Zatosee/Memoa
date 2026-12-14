import { BookOpen, Pencil } from 'lucide-preact';
import type { Activite } from '../metier/types';
import { useStore } from '../lib/store';
import { dayShort, durationMin, formatDuration } from '../metier/dates';
import { Badge, IconTile } from './ui';

/** Ligne du journal : titre, horaires, outils, projet et catégorie. */
export function ActivityRow({ a, showDay = false }: { a: Activite; showDay?: boolean }) {
  const { projets, openActivite } = useStore();
  const projet = projets.find((p) => p.id === a.projet_id);
  const meta = [
    `${showDay ? dayShort(a.date) + '. ' : ''}${a.heure_debut} – ${a.heure_fin}`,
    formatDuration(durationMin(a.heure_debut, a.heure_fin)),
    a.outils.join(', '),
    projet?.nom,
  ].filter(Boolean);
  return (
    <button
      type="button"
      onClick={() => openActivite(a)}
      class="card group flex w-full items-center gap-3.5 px-4 py-3 text-left transition-colors hover:border-primary/40"
    >
      <IconTile>
        <BookOpen size={20} />
      </IconTile>
      <div class="min-w-0 flex-1">
        <div class="truncate text-sm font-semibold">{a.titre}</div>
        <div class="truncate text-xs text-muted">{meta.join(' · ')}</div>
      </div>
      <Badge categorie={a.categorie} />
      <Pencil size={16} class="text-muted opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
    </button>
  );
}
