import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Check, Clock, Plus, Trash2 } from 'lucide-preact';
import { useStore } from '../lib/store';
import type { ActiviteInput, Categorie } from '../metier/types';
import { CATEGORIE_LIST, CATEGORIES, OUTILS_SUGGERES } from '../lib/categories';
import { durationMin, formatDuration, formatLong, today } from '../metier/dates';
import { MESSAGES, heuresValides } from '../metier/regles';
import { ErrorText, Field, Modal } from './ui';

/** Fenêtre « Nouvelle activité » (US03, US04, US05, US06). */
export function ActivityModal() {
  const { activiteEditor, closeActivite, saveActivite, deleteActivite, projets, activites } = useStore();
  const edit = activiteEditor.activite;
  const [f, setF] = useState<ActiviteInput>({
    date: edit?.date ?? activiteEditor.preset?.date ?? today(),
    titre: edit?.titre ?? '',
    description: edit?.description ?? '',
    heure_debut: edit?.heure_debut ?? activiteEditor.preset?.heure_debut ?? '09:00',
    heure_fin: edit?.heure_fin ?? activiteEditor.preset?.heure_fin ?? '10:00',
    categorie: edit?.categorie ?? 'developpement',
    projet_id: edit?.projet_id ?? null,
    outils: edit?.outils ?? [],
  });
  const [nouvelOutil, setNouvelOutil] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const titreRef = useRef<HTMLInputElement>(null);
  useEffect(() => titreRef.current?.focus(), []);

  const set = <K extends keyof ActiviteInput>(k: K, v: ActiviteInput[K]) => setF((x) => ({ ...x, [k]: v }));
  const duree = durationMin(f.heure_debut, f.heure_fin);

  // Outils déjà utilisés en premier, puis les suggestions
  const outilsProposes = useMemo(() => {
    const usage = new Map<string, number>();
    for (const a of activites) for (const o of a.outils) usage.set(o, (usage.get(o) ?? 0) + 1);
    const deja = [...usage.entries()].sort((a, b) => b[1] - a[1]).map(([o]) => o);
    return [...new Set([...deja, ...OUTILS_SUGGERES, ...f.outils])].slice(0, 12);
  }, [activites, f.outils]);

  const toggleOutil = (o: string) =>
    set('outils', f.outils.includes(o) ? f.outils.filter((x) => x !== o) : [...f.outils, o]);

  const ajouterOutil = () => {
    const nom = nouvelOutil.trim();
    if (nom && !f.outils.includes(nom)) set('outils', [...f.outils, nom]);
    setNouvelOutil('');
  };

  async function submit(e: Event) {
    e.preventDefault();
    setError(null);
    if (!f.titre.trim()) return setError('Le titre est obligatoire.');
    if (!heuresValides(f.heure_debut, f.heure_fin)) return setError(MESSAGES.heures);
    setBusy(true);
    try {
      await saveActivite({ ...f, titre: f.titre.trim(), description: f.description.trim() }, edit?.id);
      closeActivite();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  async function remove() {
    if (!edit) return;
    setBusy(true);
    try {
      await deleteActivite(edit.id);
      closeActivite();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal
      title={edit ? 'Modifier l’activité' : 'Nouvelle activité'}
      subtitle={`${formatLong(f.date)} · renseigne ce que tu as fait, Memoa s’occupe de la synthèse.`}
      onClose={closeActivite}
    >
      <form class="flex flex-col gap-5" onSubmit={submit}>
        <Field label="Titre de l’activité">
          <input class="input" value={f.titre} onInput={(e) => set('titre', e.currentTarget.value)} placeholder="Ex. Développement de la page Synthèses" ref={titreRef} />
        </Field>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Date">
            <input type="date" class="input" value={f.date} onInput={(e) => set('date', e.currentTarget.value)} required />
          </Field>
          <Field label="Début">
            <input type="time" class="input" value={f.heure_debut} onInput={(e) => set('heure_debut', e.currentTarget.value)} required />
          </Field>
          <Field label="Fin">
            <input type="time" class="input" value={f.heure_fin} onInput={(e) => set('heure_fin', e.currentTarget.value)} required />
          </Field>
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Catégorie">
            <select class="input" value={f.categorie} onChange={(e) => set('categorie', e.currentTarget.value as Categorie)}>
              {CATEGORIE_LIST.map((c) => (
                <option value={c} key={c}>{CATEGORIES[c].label}</option>
              ))}
            </select>
          </Field>
          <Field label="Projet lié" hint="facultatif">
            <select class="input" value={f.projet_id ?? ''} onChange={(e) => set('projet_id', e.currentTarget.value || null)}>
              <option value="">Aucun projet</option>
              {projets.map((p) => (
                <option value={p.id} key={p.id}>{p.nom}</option>
              ))}
            </select>
          </Field>
        </div>

        <div>
          <span class="field-label">
            Outils utilisés <span class="ml-1.5 text-xs font-normal text-muted">· sélectionne ou ajoute un outil</span>
          </span>
          <div class="flex flex-wrap gap-2">
            {outilsProposes.map((o) => {
              const on = f.outils.includes(o);
              return (
                <button
                  type="button"
                  key={o}
                  onClick={() => toggleOutil(o)}
                  aria-pressed={on}
                  class={`chip ${on ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface hover:bg-bg'}`}
                >
                  {on ? <Check size={14} /> : <Plus size={14} />} {o}
                </button>
              );
            })}
            <span class="chip border-dashed border-line bg-surface p-0 pr-1 pl-3">
              <input
                value={nouvelOutil}
                onInput={(e) => setNouvelOutil(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    ajouterOutil();
                  }
                }}
                class="w-28 bg-transparent py-1.5 text-[13px] outline-none placeholder:text-muted"
                placeholder="Autre outil…"
                aria-label="Ajouter un outil"
              />
              <button type="button" class="rounded-full p-1 text-primary hover:bg-primary-soft" onClick={ajouterOutil} aria-label="Ajouter l’outil">
                <Plus size={14} />
              </button>
            </span>
          </div>
        </div>

        <Field label="Description">
          <textarea class="textarea min-h-[100px]" value={f.description} onInput={(e) => set('description', e.currentTarget.value)} placeholder="Décris ce que tu as fait…" />
        </Field>

        <ErrorText message={error} />

        <div class="flex flex-wrap items-center gap-3 border-t border-line pt-5">
          <div class="flex flex-1 items-center gap-1.5 text-[13px] font-medium text-muted">
            <Clock size={18} /> Durée calculée : {duree > 0 ? formatDuration(duree) : '—'}
          </div>
          {edit &&
            (confirmDelete ? (
              <button type="button" class="btn-danger" disabled={busy} onClick={remove}>
                Confirmer la suppression
              </button>
            ) : (
              <button type="button" class="btn-secondary text-red-600" onClick={() => setConfirmDelete(true)}>
                <Trash2 size={16} /> Supprimer
              </button>
            ))}
          <button type="button" class="btn-secondary" onClick={closeActivite}>Annuler</button>
          <button type="submit" class="btn-primary" disabled={busy}>
            <Check size={18} /> Enregistrer
          </button>
        </div>
      </form>
    </Modal>
  );
}
