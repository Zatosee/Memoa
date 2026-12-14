import { useEffect, useMemo, useState } from 'preact/hooks';
import { BookOpen, CalendarDays, Check, ChevronLeft, ChevronRight, Clock, Copy, Download, Link2, Mail, Save, Share2, Sparkles, Wrench } from 'lucide-preact';
import { useStore } from '../lib/store';
import { api } from '../lib/api';
import type { Synthese, TypePeriode } from '../metier/types';
import { CATEGORIES } from '../lib/categories';
import { formatDateTime, formatDuration, today } from '../metier/dates';
import { PERIODES, bornesPeriode, calculerStats, decalerPeriode, libellePeriode, redigerSynthese } from '../metier/synthese';
import { exporterPdf } from '../lib/pdf';
import { ErrorText, Field, IconTile, Modal, PageTitle, ProgressBar, StatCard, Tabs } from '../components/ui';

/** Synthèses : génération par période, relecture, export PDF et partage (US09, US10, US11, US13). */
export function SynthesesPage() {
  const { activites, projets, syntheses, setSyntheses, profil } = useStore();
  const [type, setType] = useState<TypePeriode>('semaine');
  const [ref, setRef] = useState(today());
  const { debut, fin } = bornesPeriode(type, ref);
  const stats = useMemo(() => calculerStats(activites, projets, debut, fin), [activites, projets, debut, fin]);
  const existante = syntheses.find((s) => s.type_periode === type && s.date_debut === debut && s.date_fin === fin);

  const [texte, setTexte] = useState('');
  const [busy, setBusy] = useState(false);
  const [copie, setCopie] = useState(false);
  const [partage, setPartage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTexte(existante?.contenu ?? '');
    setError(null);
  }, [existante?.id, debut, fin]);

  const modifie = existante ? texte !== existante.contenu : false;
  const periode = libellePeriode(type, debut, fin);

  async function enregistrer(contenu: string): Promise<Synthese> {
    const saved = await api.saveSynthese({ type_periode: type, date_debut: debut, date_fin: fin, contenu }, existante?.id);
    setSyntheses(existante ? syntheses.map((s) => (s.id === saved.id ? saved : s)) : [saved, ...syntheses]);
    return saved;
  }

  async function generer() {
    setBusy(true);
    setError(null);
    try {
      const contenu = redigerSynthese(type, stats);
      setTexte(contenu);
      await enregistrer(contenu);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function sauver() {
    setBusy(true);
    try {
      await enregistrer(texte);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const titrePdf = `Synthèse ${PERIODES.find((p) => p.id === type)!.label.toLowerCase()}`;

  return (
    <>
      <PageTitle title="Mes synthèses" subtitle="Génère un compte rendu de ton activité et partage-le avec ton tuteur.">
        <button type="button" class="btn-secondary" disabled={!existante} onClick={() => setPartage(true)} title={existante ? '' : 'Génère d’abord la synthèse'}>
          <Share2 size={18} /> Partager au tuteur
        </button>
        <button type="button" class="btn-primary" onClick={generer} disabled={busy}>
          <Sparkles size={18} /> {existante ? 'Régénérer la synthèse' : 'Générer une synthèse'}
        </button>
      </PageTitle>

      <div class="flex flex-wrap items-center gap-3">
        <Tabs items={PERIODES} value={type} onChange={(v) => setType(v as TypePeriode)} />
        <span class="flex-1" />
        <div class="flex items-center gap-1.5">
          <button type="button" class="btn-secondary p-2.5" onClick={() => setRef(decalerPeriode(type, ref, -1))} aria-label="Période précédente"><ChevronLeft size={18} /></button>
          <span class="btn-secondary pointer-events-none"><CalendarDays size={18} /> {periode}</span>
          <button type="button" class="btn-secondary p-2.5" onClick={() => setRef(decalerPeriode(type, ref, 1))} aria-label="Période suivante"><ChevronRight size={18} /></button>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Clock size={20} />} value={formatDuration(stats.totalMin)} label="Heures renseignées" />
        <StatCard icon={<BookOpen size={20} />} value={String(stats.activites.length)} label="Activités" detail={`sur ${stats.parProjet.length} projet${stats.parProjet.length > 1 ? 's' : ''}`} />
        <StatCard
          icon={<CalendarDays size={20} />}
          value={`${stats.joursRenseignes} / ${stats.joursAttendus}`}
          label="Jours renseignés"
          detail={stats.joursManquants.length ? `${stats.joursManquants.length} à compléter` : 'Période à jour'}
          detailClass={stats.joursManquants.length ? 'text-reu' : 'text-success'}
        />
        <StatCard icon={<Wrench size={20} />} value={String(stats.parOutil.length)} label="Outils utilisés" detail={stats.parOutil[0] ? `${stats.parOutil[0].outil} le plus utilisé` : undefined} />
      </div>

      <div class="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_380px]">
        <section class="card flex flex-col gap-4 p-6">
          <div class="flex flex-wrap items-center gap-3">
            <div class="flex-1">
              <h2 class="text-[17px] font-semibold">Aperçu de la synthèse</h2>
              <p class="text-xs text-muted">
                {existante ? `Générée le ${formatDateTime(existante.genere_le)} · modifiable avant envoi` : 'Pas encore générée pour cette période'}
              </p>
            </div>
            {modifie && (
              <button type="button" class="btn-ghost" onClick={sauver} disabled={busy}><Save size={18} /> Enregistrer les modifications</button>
            )}
          </div>
          {existante || texte ? (
            <textarea
              class="textarea min-h-[340px] leading-relaxed"
              value={texte}
              onInput={(e) => setTexte(e.currentTarget.value)}
              aria-label="Contenu de la synthèse"
            />
          ) : (
            <div class="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line px-6 py-12 text-center">
              <IconTile><Sparkles size={20} /></IconTile>
              <p class="max-w-sm text-sm text-muted">
                {stats.activites.length
                  ? `Memoa va regrouper tes ${stats.activites.length} activités de la période en une synthèse que tu pourras relire et modifier.`
                  : 'Aucune activité sur cette période : la synthèse sera vide.'}
              </p>
              <button type="button" class="btn-primary" onClick={generer} disabled={busy}><Sparkles size={18} /> Générer la synthèse</button>
            </div>
          )}
          <ErrorText message={error} />
          <div class="flex flex-wrap items-center gap-3 border-t border-line pt-4">
            <button
              type="button"
              class="btn-secondary"
              disabled={!texte}
              onClick={async () => {
                await navigator.clipboard.writeText(texte);
                setCopie(true);
                setTimeout(() => setCopie(false), 2000);
              }}
            >
              {copie ? <Check size={18} /> : <Copy size={18} />} {copie ? 'Copié' : 'Copier'}
            </button>
            <button
              type="button"
              class="btn-secondary"
              disabled={!texte}
              onClick={() =>
                exporterPdf({
                  titre: titrePdf,
                  periode,
                  auteur: profil ? `${profil.prenom} ${profil.nom}` : '',
                  entreprise: profil?.entreprise ?? '',
                  contenu: texte,
                  stats,
                })
              }
            >
              <Download size={18} /> Exporter en PDF
            </button>
            <span class="flex-1" />
            <span class="text-xs text-muted">Basée sur {stats.activites.length} activité{stats.activites.length > 1 ? 's' : ''} du journal</span>
          </div>
        </section>

        <div class="flex flex-col gap-4">
          <section class="card flex flex-col gap-4 p-6">
            <h2 class="text-base font-semibold">Répartition par catégorie</h2>
            {stats.parCategorie.length ? (
              stats.parCategorie.map((c) => (
                <div key={c.categorie} class="flex flex-col gap-1.5">
                  <div class="flex text-[13px]">
                    <span class="flex-1 font-medium">{CATEGORIES[c.categorie].label}</span>
                    <span class="text-muted">{formatDuration(c.minutes)} · {Math.round(c.part * 100)} %</span>
                  </div>
                  <ProgressBar value={c.part * 100} class={CATEGORIES[c.categorie].bar} />
                </div>
              ))
            ) : (
              <p class="text-sm text-muted">Aucune activité sur la période.</p>
            )}
          </section>
          <section class="card flex flex-col gap-3 p-6">
            <h2 class="text-base font-semibold">Outils les plus utilisés</h2>
            {stats.parOutil.length ? (
              stats.parOutil.slice(0, 5).map((o) => (
                <div key={o.outil} class="flex items-center gap-2.5">
                  <IconTile class="p-1.5"><Wrench size={18} /></IconTile>
                  <span class="flex-1 text-sm font-medium">{o.outil}</span>
                  <span class="text-sm font-semibold text-muted">{formatDuration(o.minutes)}</span>
                </div>
              ))
            ) : (
              <p class="text-sm text-muted">Aucun outil renseigné.</p>
            )}
          </section>
        </div>
      </div>

      {partage && existante && <PartageModal synthese={existante} periode={periode} onClose={() => setPartage(false)} />}
    </>
  );
}

function PartageModal({ synthese, periode, onClose }: { synthese: Synthese; periode: string; onClose(): void }) {
  const { profil } = useStore();
  const [email, setEmail] = useState(profil?.tuteur_email ?? '');
  const [message, setMessage] = useState('Bonjour, voici ma synthèse. N’hésitez pas à me faire vos retours !');
  const [lien, setLien] = useState<string | null>(null);
  const [copie, setCopie] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function creerLien() {
    setError(null);
    try {
      const jeton = await api.createPartage(synthese.id, email);
      const url = `${window.location.origin}/partage/${jeton}`;
      setLien(url);
      return url;
    } catch (e) {
      setError((e as Error).message);
      return null;
    }
  }

  async function envoyer(e: Event) {
    e.preventDefault();
    const url = lien ?? (await creerLien());
    if (!url) return;
    const sujet = `Synthèse Memoa · ${periode}`;
    const corps = `${message}\n\n${url}\n\n${profil ? `${profil.prenom} ${profil.nom}` : ''}`;
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
  }

  return (
    <Modal title="Partager au tuteur" subtitle={`Synthèse · ${periode}`} onClose={onClose} width="max-w-xl">
      <form class="flex flex-col gap-5" onSubmit={envoyer}>
        <Field label="Destinataire">
          <input type="email" class="input" value={email} onInput={(e) => setEmail(e.currentTarget.value)} placeholder="tuteur@entreprise.fr" required />
        </Field>
        <Field label="Message">
          <textarea class="textarea min-h-[90px]" value={message} onInput={(e) => setMessage(e.currentTarget.value)} />
        </Field>
        <div>
          <span class="field-label">Lien de partage</span>
          {lien ? (
            <div class="flex gap-2">
              <span class="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-bg px-3 text-sm">
                <Link2 size={18} class="shrink-0 text-muted" /> <span class="truncate">{lien}</span>
              </span>
              <button
                type="button"
                class="btn-secondary"
                onClick={async () => {
                  await navigator.clipboard.writeText(lien);
                  setCopie(true);
                }}
              >
                {copie ? <Check size={18} /> : <Copy size={18} />} {copie ? 'Copié' : 'Copier'}
              </button>
            </div>
          ) : (
            <button type="button" class="btn-secondary" onClick={creerLien}><Link2 size={18} /> Créer le lien</button>
          )}
          <p class="mt-1.5 text-xs text-muted">
            Lecture seule · expire dans 30 jours
            {api.mode === 'demo' ? ' · en mode démo, le lien ne s’ouvre que dans ce navigateur' : ''}
          </p>
        </div>
        <ErrorText message={error} />
        <div class="flex justify-end gap-3 border-t border-line pt-5">
          <button type="button" class="btn-secondary" onClick={onClose}>Annuler</button>
          <button type="submit" class="btn-primary"><Mail size={18} /> Envoyer</button>
        </div>
      </form>
    </Modal>
  );
}
