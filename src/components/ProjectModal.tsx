import { useState } from 'preact/hooks';
import { Check, Trash2 } from 'lucide-preact';
import { useStore } from '../lib/store';
import type { Categorie, ProjetInput } from '../metier/types';
import { CATEGORIE_LIST, CATEGORIES } from '../lib/categories';
import { ErrorText, Field, Modal } from './ui';

/** Création et modification d'un projet (US12). */
export function ProjectModal() {
  const { projetEditor, closeProjet, saveProjet, deleteProjet } = useStore();
  const edit = projetEditor.projet;
  const [f, setF] = useState<ProjetInput>({
    nom: edit?.nom ?? '',
    description: edit?.description ?? '',
    categorie: edit?.categorie ?? 'developpement',
    avancement: edit?.avancement ?? 0,
    statut: edit?.statut ?? 'en_cours',
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const set = <K extends keyof ProjetInput>(k: K, v: ProjetInput[K]) => setF((x) => ({ ...x, [k]: v }));

  async function submit(e: Event) {
    e.preventDefault();
    if (!f.nom.trim()) return setError('Le nom du projet est obligatoire.');
    setBusy(true);
    try {
      const statut = f.avancement >= 100 ? 'termine' : f.statut;
      await saveProjet({ ...f, nom: f.nom.trim(), description: f.description.trim(), statut }, edit?.id);
      closeProjet();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title={edit ? 'Modifier le projet' : 'Nouveau projet'} subtitle="Un projet regroupe plusieurs activités (dossier d’activités)." onClose={closeProjet} width="max-w-lg">
      <form class="flex flex-col gap-5" onSubmit={submit}>
        <Field label="Nom du projet">
          <input class="input" value={f.nom} onInput={(e) => set('nom', e.currentTarget.value)} placeholder="Ex. Refonte de l’interface" autoFocus />
        </Field>
        <Field label="Description">
          <textarea class="textarea min-h-[84px]" value={f.description} onInput={(e) => set('description', e.currentTarget.value)} />
        </Field>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Catégorie">
            <select class="input" value={f.categorie} onChange={(e) => set('categorie', e.currentTarget.value as Categorie)}>
              {CATEGORIE_LIST.map((c) => (
                <option value={c} key={c}>{CATEGORIES[c].label}</option>
              ))}
            </select>
          </Field>
          <Field label="Statut">
            <select class="input" value={f.statut} onChange={(e) => set('statut', e.currentTarget.value as ProjetInput['statut'])}>
              <option value="en_cours">En cours</option>
              <option value="termine">Terminé</option>
            </select>
          </Field>
        </div>
        <Field label={`Avancement : ${f.avancement} %`}>
          <input type="range" min={0} max={100} step={5} value={f.avancement} onInput={(e) => set('avancement', Number(e.currentTarget.value))} class="w-full accent-primary" />
        </Field>
        <ErrorText message={error} />
        <div class="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
          {edit && (
            <button
              type="button"
              class={confirm ? 'btn-danger mr-auto' : 'btn-secondary mr-auto text-red-600'}
              onClick={async () => {
                if (!confirm) return setConfirm(true);
                await deleteProjet(edit.id);
                closeProjet();
              }}
            >
              <Trash2 size={16} /> {confirm ? 'Confirmer la suppression' : 'Supprimer'}
            </button>
          )}
          <button type="button" class="btn-secondary" onClick={closeProjet}>Annuler</button>
          <button type="submit" class="btn-primary" disabled={busy}>
            <Check size={18} /> Enregistrer
          </button>
        </div>
      </form>
    </Modal>
  );
}
