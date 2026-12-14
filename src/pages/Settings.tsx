import { useEffect, useState } from 'preact/hooks';
import { Award, Bell, Check, Folder, KeyRound, LogOut, Trash2 } from 'lucide-preact';
import { useStore } from '../lib/store';
import { api } from '../lib/api';
import type { Profil, Statut } from '../metier/types';
import { ErrorText, Field, PageTitle, Toggle } from '../components/ui';

/** Paramètres : profil, alternance, rappels, suppression du compte (US14). */
export function SettingsPage() {
  const { profil, setProfil } = useStore();
  const [f, setF] = useState<Profil | null>(profil);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState('');

  useEffect(() => setF(profil), [profil]);
  if (!f) return null;

  const set = <K extends keyof Profil>(k: K, v: Profil[K]) => {
    setSaved(false);
    setF({ ...f, [k]: v });
  };

  async function enregistrer() {
    setError(null);
    try {
      const p = await api.updateProfil(f!);
      setProfil(p);
      setSaved(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const text = (k: keyof Profil, label: string, type = 'text') => (
    <Field label={label}>
      <input type={type} class="input" value={f[k] as string} onInput={(e) => set(k, e.currentTarget.value as never)} />
    </Field>
  );

  return (
    <>
      <PageTitle title="Paramètres" subtitle="Gère ton profil, ton alternance et tes rappels.">
        <button type="button" class="btn-secondary" onClick={() => { setF(profil); setSaved(false); }}>Annuler</button>
        <button type="button" class="btn-primary" onClick={enregistrer}>
          <Check size={18} /> {saved ? 'Enregistré' : 'Enregistrer'}
        </button>
      </PageTitle>
      <ErrorText message={error} />

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
        <nav class="card flex h-fit flex-col gap-1 p-2 text-sm">
          {[
            ['#profil', Award, 'Profil'],
            ['#alternance', Folder, 'Alternance'],
            ['#notifications', Bell, 'Notifications'],
            ['#compte', Trash2, 'Compte et sécurité'],
          ].map(([href, Icon, label]) => {
            const I = Icon as typeof Award;
            return (
              <a key={href as string} href={href as string} class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 font-medium hover:bg-bg">
                <I size={18} class="text-muted" /> {label as string}
              </a>
            );
          })}
        </nav>

        <div class="flex flex-col gap-5">
          <section id="profil" class="card flex flex-col gap-4 p-6">
            <div>
              <h2 class="text-base font-semibold">Profil</h2>
              <p class="text-xs text-muted">Ces informations apparaissent sur tes synthèses.</p>
            </div>
            <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
              {text('prenom', 'Prénom')}
              {text('nom', 'Nom')}
              <Field label="E-mail">
                <input class="input bg-bg text-muted" value={f.email} disabled />
              </Field>
            </div>
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Statut">
                <select class="input" value={f.statut} onChange={(e) => set('statut', e.currentTarget.value as Statut)}>
                  <option value="alternant">Alternant</option>
                  <option value="stagiaire">Stagiaire</option>
                </select>
              </Field>
              {text('formation', 'Formation')}
            </div>
          </section>

          <section id="alternance" class="card flex flex-col gap-4 p-6">
            <div>
              <h2 class="text-base font-semibold">{f.statut === 'stagiaire' ? 'Stage' : 'Alternance'}</h2>
              <p class="text-xs text-muted">Utilisé pour pré-remplir le partage au tuteur.</p>
            </div>
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              {text('entreprise', 'Entreprise')}
              {text('poste', 'Poste')}
            </div>
            <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
              {text('tuteur', 'Tuteur')}
              {text('tuteur_email', 'E-mail du tuteur', 'email')}
              {text('rythme', 'Rythme')}
            </div>
          </section>

          <section id="notifications" class="card flex flex-col gap-4 p-6">
            <div>
              <h2 class="text-base font-semibold">Notifications et rappels</h2>
              <p class="text-xs text-muted">Pour ne jamais oublier de renseigner ta journée.</p>
            </div>
            <div class="flex items-center gap-4">
              <div class="flex-1">
                <div class="text-sm font-medium">Rappel quotidien</div>
                <div class="text-xs text-muted">Tous les jours à 17:30 si ta journée n’est pas renseignée</div>
              </div>
              <Toggle label="Rappel quotidien" checked={f.rappel_quotidien} onChange={(v) => set('rappel_quotidien', v)} />
            </div>
            <div class="flex items-center gap-4">
              <div class="flex-1">
                <div class="text-sm font-medium">Synthèse hebdomadaire prête</div>
                <div class="text-xs text-muted">Le vendredi à 16:00, avec un aperçu à relire</div>
              </div>
              <Toggle label="Synthèse hebdomadaire prête" checked={f.rappel_synthese} onChange={(v) => set('rappel_synthese', v)} />
            </div>
          </section>

          <section id="compte" class="card flex flex-col gap-4 p-6">
            <div>
              <h2 class="text-base font-semibold">Compte et sécurité</h2>
              <p class="text-xs text-muted">La suppression efface ton compte et toutes tes données (activités, projets, synthèses, liens de partage).</p>
            </div>
            <div class="flex flex-wrap items-end gap-3">
              <button type="button" class="btn-secondary" onClick={() => api.signOut()}><LogOut size={18} /> Se déconnecter</button>
              <a href="/reinitialisation" class="btn-secondary"><KeyRound size={18} /> Changer mon mot de passe</a>
              <span class="flex-1" />
              <Field label="Tape SUPPRIMER pour confirmer">
                <input class="input w-56" value={confirm} onInput={(e) => setConfirm(e.currentTarget.value)} />
              </Field>
              <button
                type="button"
                class="btn-danger"
                disabled={confirm !== 'SUPPRIMER'}
                onClick={() => api.deleteAccount().catch((e: Error) => setError(e.message))}
              >
                <Trash2 size={18} /> Supprimer mon compte
              </button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
