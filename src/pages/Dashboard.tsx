import { BookOpen, CalendarDays, FileText, Folder, Plus, Sparkles } from 'lucide-preact';
import { useStore } from '../lib/store';
import { addDays, durationMin, formatDuration, fromISO, startOfWeek, today } from '../metier/dates';
import { calculerStats } from '../metier/synthese';
import { ActivityRow } from '../components/ActivityRow';
import { Empty, PageTitle, StatCard } from '../components/ui';

export function DashboardPage() {
  const { profil, activites, projets, syntheses, openActivite } = useStore();
  const lundi = startOfWeek(today());
  const vendredi = addDays(lundi, 4);
  const stats = calculerStats(activites, projets, lundi, addDays(lundi, 6));
  const recentes = [...activites]
    .sort((a, b) => (b.date + b.heure_debut).localeCompare(a.date + a.heure_debut))
    .slice(0, 5);
  const enCours = projets.filter((p) => p.statut === 'en_cours').length;
  const termines = projets.filter((p) => p.statut === 'termine').length;
  const derniere = [...syntheses].sort((a, b) => b.genere_le.localeCompare(a.genere_le))[0];
  const manquants = stats.joursManquants.length;

  return (
    <>
      <PageTitle title={`Bonjour ${profil?.prenom ?? ''}`} subtitle="Voici un aperçu de ton activité cette semaine.">
        <button type="button" class="btn-primary" onClick={() => openActivite()}>
          <Plus size={18} /> Nouvelle activité
        </button>
      </PageTitle>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<BookOpen size={20} />} value={String(stats.activites.length)} label="Activités cette semaine" detail={`${formatDuration(stats.totalMin)} renseignées`} detailClass="text-success" />
        <StatCard
          icon={<CalendarDays size={20} />}
          value={`${stats.joursRenseignes} / ${stats.joursAttendus || 5}`}
          label="Jours renseignés"
          detail={manquants ? `${manquants} journée${manquants > 1 ? 's' : ''} à compléter` : 'Semaine à jour'}
          detailClass={manquants ? 'text-reu' : 'text-success'}
        />
        <StatCard icon={<Folder size={20} />} value={String(enCours)} label="Projets en cours" detail={`${termines} terminé${termines > 1 ? 's' : ''}`} />
        <StatCard icon={<FileText size={20} />} value={String(syntheses.length)} label="Synthèses générées" detail={derniere ? `Dernière le ${new Date(derniere.genere_le).toLocaleDateString('fr-FR')}` : 'Aucune pour l’instant'} />
      </div>

      <div class="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_380px]">
        <section class="card flex flex-col gap-3 p-6">
          <div class="flex items-center">
            <h2 class="flex-1 text-[17px] font-semibold">Activités récentes</h2>
            <a href="/journal" class="btn-ghost px-3 py-1.5">Voir le journal</a>
          </div>
          {recentes.length ? (
            recentes.map((a) => <ActivityRow a={a} key={a.id} showDay />)
          ) : (
            <Empty icon={<BookOpen size={20} />} title="Aucune activité" text="Ajoute ta première activité pour commencer ton journal de bord.">
              <button type="button" class="btn-primary" onClick={() => openActivite()}><Plus size={18} /> Nouvelle activité</button>
            </Empty>
          )}
        </section>

        <div class="flex flex-col gap-6">
          <section class="card flex flex-col gap-4 p-6">
            <div class="flex items-center">
              <h2 class="flex-1 text-[17px] font-semibold">Ma semaine</h2>
              <span class="text-sm font-semibold text-muted">{formatDuration(stats.totalMin)}</span>
            </div>
            <div class="grid grid-cols-5 gap-2">
              {Array.from({ length: 5 }, (_, i) => addDays(lundi, i)).map((d) => {
                const min = stats.activites.filter((a) => a.date === d).reduce((s, a) => s + durationMin(a.heure_debut, a.heure_fin), 0);
                const isToday = d === today();
                const manque = stats.joursManquants.includes(d);
                return (
                  <a
                    href="/calendrier"
                    key={d}
                    class={`flex flex-col items-center gap-1 rounded-[10px] px-1 py-2.5 ${isToday ? 'bg-primary text-white' : manque ? 'bg-reu-soft' : 'bg-bg'}`}
                  >
                    <span class={`text-xs font-medium ${isToday ? 'text-white' : 'text-muted'}`}>
                      {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'][i(d)]}
                    </span>
                    <span class="text-[17px] font-bold">{fromISO(d).getDate()}</span>
                    <span class={`text-[11px] font-medium ${isToday ? 'text-white' : manque ? 'text-reu' : 'text-muted'}`}>
                      {min ? formatDuration(min) : '—'}
                    </span>
                  </a>
                );
              })}
            </div>
            {manquants > 0 && (
              <p class="flex items-center gap-1.5 text-xs text-muted">
                <span class="size-2 rounded-full bg-reu" /> {manquants} journée{manquants > 1 ? 's' : ''} à compléter
              </p>
            )}
          </section>

          <section class="flex flex-col gap-3 rounded-xl bg-nav p-6 text-white">
            <div class="flex items-center gap-2 text-[15px] font-semibold"><Sparkles size={20} /> Ta synthèse de la semaine est prête</div>
            <p class="text-[13px] leading-relaxed text-nav-text">
              Memoa a regroupé tes {stats.activites.length} activités du {fromISO(lundi).getDate()} au {fromISO(vendredi).getDate()}. Relis-la et envoie-la à ton tuteur en un clic.
            </p>
            <a href="/syntheses" class="btn-primary self-start"><FileText size={18} /> Voir la synthèse</a>
          </section>
        </div>
      </div>
    </>
  );
}

/** Index du jour dans la semaine (0 = lundi). */
function i(d: string) {
  return (fromISO(d).getDay() + 6) % 7;
}
