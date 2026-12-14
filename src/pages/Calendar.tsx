import { useEffect, useState } from 'preact/hooks';
import { ChevronLeft, ChevronRight, Clock, Plus, Sparkles } from 'lucide-preact';
import { useStore } from '../lib/store';
import { CATEGORIE_LIST, CATEGORIES } from '../lib/categories';
import {
  addDays, dayName, durationMin, formatDuration, formatShort, fromISO, isWeekend, monthLabel, pad, startOfWeek, toMinutes, today, weekDays,
} from '../metier/dates';
import { PageTitle } from '../components/ui';

const H0 = 8; // première heure affichée
const H1 = 20; // heure de fin de grille
const SPAN = (H1 - H0) * 60;
const HOURS = Array.from({ length: H1 - H0 }, (_, i) => H0 + i);

const pct = (min: number) => `${((min - H0 * 60) / SPAN) * 100}%`;

/** Vue hebdomadaire heure par heure (US08). */
export function CalendarPage() {
  const { activites, openActivite } = useStore();
  const [lundi, setLundi] = useState(startOfWeek(today()));
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const jours = weekDays(lundi);
  const dimanche = jours[6];
  const semaine = activites.filter((a) => a.date >= lundi && a.date <= dimanche);
  const totalSemaine = semaine.reduce((s, a) => s + durationMin(a.heure_debut, a.heure_fin), 0);
  const ouvresPasses = jours.filter((d) => !isWeekend(d) && d <= today());
  const manquants = ouvresPasses.filter((d) => !semaine.some((a) => a.date === d));
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const titreSemaine = (() => {
    const a = fromISO(lundi), b = fromISO(dimanche);
    return a.getMonth() === b.getMonth()
      ? `Semaine du ${a.getDate()} au ${b.getDate()} ${monthLabel(dimanche)}`
      : `Semaine du ${formatShort(lundi)} au ${formatShort(dimanche)} ${b.getFullYear()}`;
  })();

  function clickSlot(date: string, e: MouseEvent) {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const startMin = Math.max(H0 * 60, Math.min((H1 - 1) * 60, Math.floor((H0 * 60 + ratio * SPAN) / 30) * 30));
    const fmt = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
    openActivite(undefined, { date, heure_debut: fmt(startMin), heure_fin: fmt(startMin + 60) });
  }

  return (
    <>
      <PageTitle title="Calendrier" subtitle="Visualise tes créneaux renseignés heure par heure et repère ceux à compléter.">
        <button type="button" class="btn-primary" onClick={() => openActivite()}>
          <Plus size={18} /> Nouvelle activité
        </button>
      </PageTitle>

      <div class="flex flex-wrap items-center gap-2.5">
        <button type="button" class="btn-secondary p-2.5" onClick={() => setLundi(addDays(lundi, -7))} aria-label="Semaine précédente"><ChevronLeft size={20} /></button>
        <button type="button" class="btn-secondary p-2.5" onClick={() => setLundi(addDays(lundi, 7))} aria-label="Semaine suivante"><ChevronRight size={20} /></button>
        <h2 class="text-lg font-semibold">{titreSemaine}</h2>
        <button type="button" class="btn-secondary" onClick={() => setLundi(startOfWeek(today()))}>Aujourd’hui</button>
      </div>

      <section class="card overflow-hidden">
        <div class="flex flex-wrap items-center gap-4 px-5 py-4">
          <div class="min-w-0 flex-1">
            <h3 class="text-base font-bold">Créneaux de la semaine</h3>
            <p class="text-xs text-muted">Coloré = activité renseignée · pointillés = à compléter · clic sur un créneau vide pour ajouter</p>
          </div>
          <ul class="flex flex-wrap items-center gap-3.5 text-xs font-medium text-muted">
            {CATEGORIE_LIST.map((c) => (
              <li class="flex items-center gap-1.5" key={c}>
                <span class={`size-3 rounded border-[1.5px] ${CATEGORIES[c].block}`} /> {CATEGORIES[c].label}
              </li>
            ))}
            <li class="flex items-center gap-1.5"><span class="h-1 w-3.5 rounded bg-reu" /> À compléter</li>
          </ul>
        </div>

        <div class="overflow-x-auto">
          <div class="min-w-[960px]">
            <div class="flex border-t border-line bg-bg text-[11px] font-semibold text-muted">
              <div class="w-[136px] shrink-0 px-5 py-3">JOUR</div>
              <div class="flex flex-1">
                {HOURS.map((h) => <div key={h} class="flex-1 border-l border-line py-3 text-center">{pad(h)}:00</div>)}
              </div>
              <div class="w-[84px] shrink-0 border-l border-line py-3 text-center">TOTAL</div>
            </div>

            {jours.map((d) => {
              const list = semaine.filter((a) => a.date === d);
              const total = list.reduce((s, a) => s + durationMin(a.heure_debut, a.heure_fin), 0);
              const isToday = d === today();
              const weekend = isWeekend(d);
              const manque = manquants.includes(d);
              return (
                <div key={d} class={`flex border-t border-line ${isToday ? 'bg-primary-soft/45' : ''}`}>
                  <div class="flex w-[136px] shrink-0 flex-col justify-center px-5">
                    <span class={`text-[13px] font-bold uppercase ${isToday ? 'text-primary' : weekend ? 'text-muted' : ''}`}>{dayName(d)}</span>
                    <span class={`text-xs ${isToday ? 'text-primary' : 'text-muted'}`}>{formatShort(d)}{isToday ? ' · aujourd’hui' : ''}</span>
                  </div>
                  <div
                    class={`relative h-[76px] flex-1 cursor-copy ${weekend ? 'bg-bg/60' : ''}`}
                    onClick={(e) => clickSlot(d, e as unknown as MouseEvent)}
                    title="Cliquer pour ajouter une activité"
                  >
                    {HOURS.map((h, i) => (
                      <span key={h} class="pointer-events-none absolute top-0 h-full border-l border-line" style={{ left: `${(i / HOURS.length) * 100}%` }} />
                    ))}
                    {manque && (
                      <button
                        type="button"
                        class="absolute inset-y-1.5 flex items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-dashed border-reu bg-reu-soft/60 text-[13px] font-semibold text-reu"
                        style={{ left: pct(9 * 60), width: `${(8.5 * 60 / SPAN) * 100}%` }}
                        onClick={(e) => {
                          e.stopPropagation();
                          openActivite(undefined, { date: d });
                        }}
                      >
                        <Plus size={16} /> Journée non renseignée — ajouter tes créneaux
                      </button>
                    )}
                    {list.map((a) => {
                      const s = Math.max(H0 * 60, toMinutes(a.heure_debut));
                      const e = Math.min(H1 * 60, toMinutes(a.heure_fin));
                      if (e <= s) return null;
                      const court = (e - s) < 90;
                      return (
                        <button
                          type="button"
                          key={a.id}
                          onClick={(ev) => {
                            ev.stopPropagation();
                            openActivite(a);
                          }}
                          title={`${a.titre} · ${a.heure_debut} – ${a.heure_fin}${a.outils.length ? ' · ' + a.outils.join(', ') : ''}`}
                          class={`absolute inset-y-1.5 flex flex-col justify-center overflow-hidden rounded-[10px] border px-2.5 text-left ${CATEGORIES[a.categorie].block}`}
                          style={{ left: `calc(${pct(s)} + 3px)`, width: `calc(${((e - s) / SPAN) * 100}% - 6px)` }}
                        >
                          <span class={`truncate font-semibold ${court ? 'text-[11px]' : 'text-xs'}`}>{a.titre}</span>
                          {!court && <span class="truncate text-[11px] font-medium text-muted">{a.heure_debut} – {a.heure_fin}</span>}
                          {!court && a.outils.length > 0 && (
                            <span class="flex items-center gap-1 truncate text-[10px] text-muted">
                              <span class={`size-1.5 shrink-0 rounded-full ${CATEGORIES[a.categorie].dot}`} /> {a.outils.join(', ')}
                            </span>
                          )}
                        </button>
                      );
                    })}
                    {isToday && nowMin > H0 * 60 && nowMin < H1 * 60 && (
                      <span class="pointer-events-none absolute top-0 h-full w-0.5 bg-primary" style={{ left: pct(nowMin) }}>
                        <span class="absolute -top-0.5 -left-[3px] size-2 rounded-full bg-primary" />
                      </span>
                    )}
                  </div>
                  <div class="flex w-[84px] shrink-0 items-center justify-center border-l border-line text-[13px] font-semibold">
                    {total ? formatDuration(total) : <span class="text-muted">—</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 border-t border-line bg-bg px-5 py-3 text-[13px] font-medium text-muted">
          <Clock size={18} />
          {formatDuration(totalSemaine)} renseignées · {manquants.length ? `${manquants.length} journée${manquants.length > 1 ? 's' : ''} à compléter` : 'aucune journée à compléter'}
          <span class="flex-1" />
          <a href="/syntheses" class="btn-ghost"><Sparkles size={18} /> Générer la synthèse de la semaine</a>
        </div>
      </section>
    </>
  );
}
