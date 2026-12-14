import { createContext, type ComponentChildren } from 'preact';
import { useCallback, useContext, useEffect, useMemo, useState } from 'preact/hooks';
import { api } from './api';
import type { Activite, ActiviteInput, Profil, Projet, ProjetInput, Session, Synthese } from '../metier/types';

// État partagé de l'application : session, profil, activités, projets, synthèses.

interface Store {
  session: Session | null;
  ready: boolean;
  loading: boolean;
  profil: Profil | null;
  activites: Activite[];
  projets: Projet[];
  syntheses: Synthese[];
  reload(): Promise<void>;
  saveActivite(input: ActiviteInput, id?: string): Promise<void>;
  deleteActivite(id: string): Promise<void>;
  saveProjet(input: ProjetInput, id?: string): Promise<void>;
  deleteProjet(id: string): Promise<void>;
  setProfil(p: Profil): void;
  setSyntheses(s: Synthese[]): void;
  /** Ouvre la fenêtre « Nouvelle activité » depuis n'importe quel écran. */
  activiteEditor: { open: boolean; activite?: Activite; preset?: Partial<ActiviteInput> };
  openActivite(activite?: Activite, preset?: Partial<ActiviteInput>): void;
  closeActivite(): void;
  projetEditor: { open: boolean; projet?: Projet };
  openProjet(projet?: Projet): void;
  closeProjet(): void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ComponentChildren }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [activites, setActivites] = useState<Activite[]>([]);
  const [projets, setProjets] = useState<Projet[]>([]);
  const [syntheses, setSyntheses] = useState<Synthese[]>([]);
  const [activiteEditor, setActiviteEditor] = useState<Store['activiteEditor']>({ open: false });
  const [projetEditor, setProjetEditor] = useState<Store['projetEditor']>({ open: false });

  useEffect(() => {
    api.getSession().then((s) => {
      setSession(s);
      setReady(true);
    });
    return api.onAuthChange((s) => setSession(s));
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [p, a, pr, sy] = await Promise.all([api.getProfil(), api.listActivites(), api.listProjets(), api.listSyntheses()]);
      setProfil(p);
      setActivites(a);
      setProjets(pr);
      setSyntheses(sy);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session) reload().catch(() => undefined);
    else {
      setProfil(null);
      setActivites([]);
      setProjets([]);
      setSyntheses([]);
    }
  }, [session?.userId]);

  const value = useMemo<Store>(
    () => ({
      session,
      ready,
      loading,
      profil,
      activites,
      projets,
      syntheses,
      reload,
      async saveActivite(input, id) {
        const saved = id ? await api.updateActivite(id, input) : await api.createActivite(input);
        setActivites((list) => (id ? list.map((a) => (a.id === id ? saved : a)) : [...list, saved]));
      },
      async deleteActivite(id) {
        await api.deleteActivite(id);
        setActivites((list) => list.filter((a) => a.id !== id));
      },
      async saveProjet(input, id) {
        const saved = id ? await api.updateProjet(id, input) : await api.createProjet(input);
        setProjets((list) => (id ? list.map((p) => (p.id === id ? saved : p)) : [saved, ...list]));
      },
      async deleteProjet(id) {
        await api.deleteProjet(id);
        setProjets((list) => list.filter((p) => p.id !== id));
        setActivites((list) => list.map((a) => (a.projet_id === id ? { ...a, projet_id: null } : a)));
      },
      setProfil,
      setSyntheses,
      activiteEditor,
      openActivite: (activite, preset) => setActiviteEditor({ open: true, activite, preset }),
      closeActivite: () => setActiviteEditor({ open: false }),
      projetEditor,
      openProjet: (projet) => setProjetEditor({ open: true, projet }),
      closeProjet: () => setProjetEditor({ open: false }),
    }),
    [session, ready, loading, profil, activites, projets, syntheses, activiteEditor, projetEditor],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore doit être utilisé dans StoreProvider');
  return s;
}
