import { useEffect, useState } from 'preact/hooks';
import { FileText } from 'lucide-preact';
import { api } from '../lib/api';
import type { SynthesePartagee } from '../metier/types';
import { formatDateTime } from '../metier/dates';
import { libellePeriode } from '../metier/synthese';
import { Logo } from '../components/ui';

const TITRES = new Set(['Résumé', 'Réalisations principales', 'Répartition du temps', 'Points à aborder avec le tuteur']);

/** Page publique ouverte par le tuteur depuis le lien reçu (US13), sans compte. */
export function SharedPage({ jeton }: { jeton?: string }) {
  const [data, setData] = useState<SynthesePartagee | null | undefined>(undefined);

  useEffect(() => {
    if (!jeton) return setData(null);
    api.getPartage(jeton).then(setData).catch(() => setData(null));
  }, [jeton]);

  return (
    <div class="min-h-full bg-bg">
      <header class="bg-nav px-6 py-5">
        <div class="mx-auto flex max-w-3xl items-center">
          <Logo light />
          <span class="ml-auto text-[13px] text-nav-text">Synthèse partagée · lecture seule</span>
        </div>
      </header>
      <main class="mx-auto max-w-3xl px-6 py-10">
        {data === undefined && <p class="text-muted">Chargement…</p>}
        {data === null && (
          <div class="card p-8 text-center">
            <h1 class="text-xl font-bold">Lien invalide ou expiré</h1>
            <p class="mt-2 text-sm text-muted">Demande à l’alternant de te renvoyer un nouveau lien de partage.</p>
          </div>
        )}
        {data && (
          <article class="card p-8">
            <div class="mb-6 flex items-start gap-3">
              <span class="rounded-[10px] bg-primary-soft p-2 text-primary"><FileText size={22} /></span>
              <div>
                <h1 class="text-2xl font-bold">Synthèse de {data.auteur}</h1>
                <p class="mt-1 text-sm text-muted">
                  {libellePeriode(data.type_periode, data.date_debut, data.date_fin)}
                  {data.entreprise ? ` · ${data.entreprise}` : ''} · générée le {formatDateTime(data.genere_le)}
                </p>
              </div>
            </div>
            <div class="flex flex-col gap-1.5 text-[15px] leading-relaxed">
              {data.contenu.split('\n').map((l, i) =>
                TITRES.has(l.trim()) ? (
                  <h2 key={i} class="mt-4 text-base font-semibold first:mt-0">{l}</h2>
                ) : l.trim() ? (
                  <p key={i}>{l}</p>
                ) : null,
              )}
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
