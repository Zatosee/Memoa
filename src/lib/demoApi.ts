import type { Api } from './api';
import type { Activite, Categorie, Profil, Projet, Session, Synthese } from '../metier/types';
import { addDays, startOfWeek, today } from '../metier/dates';

// Mode démo : toutes les données restent dans le navigateur (localStorage).
// Il permet de tester Memoa sans projet Supabase ; un lien de partage n'y
// fonctionne que dans ce même navigateur.

interface DemoUser {
  id: string;
  email: string;
  hash: string;
}
interface Partage {
  jeton: string;
  synthese_id: string;
  email_destinataire: string;
  envoye_le: string;
  expire_le: string;
}
interface Db {
  users: DemoUser[];
  profils: Profil[];
  activites: Activite[];
  projets: Projet[];
  syntheses: Synthese[];
  partages: Partage[];
}

const DB_KEY = 'memoa-demo-db';
const SESSION_KEY = 'memoa-demo-session';

const uid = () => crypto.randomUUID();
const wait = <T>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 60));

function load(): Db {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as Db;
  } catch {
    /* stockage indisponible : base vide */
  }
  return { users: [], profils: [], activites: [], projets: [], syntheses: [], partages: [] };
}
function save(db: Db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* ignoré */
  }
}

async function hash(pw: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('memoa:' + pw));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}
function writeSession(s: Session | null, remember = true) {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    if (s) (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(s));
  } catch {
    /* ignoré */
  }
}

function emptyProfil(id: string, email: string, prenom: string, nom: string, statut: Profil['statut']): Profil {
  return {
    id,
    email,
    prenom,
    nom,
    statut,
    formation: '',
    entreprise: '',
    poste: '',
    tuteur: '',
    tuteur_email: '',
    rythme: '',
    rappel_quotidien: true,
    rappel_synthese: true,
  };
}

/** Données d'exemple : la semaine en cours et la précédente, avec un mercredi non renseigné. */
function seed(db: Db, userId: string) {
  const now = new Date().toISOString();
  const p = (nom: string, description: string, categorie: Categorie, avancement: number, statut: Projet['statut'] = 'en_cours'): Projet => ({
    id: uid(), user_id: userId, nom, description, categorie, avancement, statut, modifie_le: now,
  });
  const refonte = p('Refonte de l’interface', 'Nouvelle charte graphique et refonte des pages principales de l’application interne.', 'developpement', 68);
  const perf = p('Amélioration des performances', 'Réduction du temps de chargement des tableaux et correction des fuites mémoire.', 'support', 45);
  const doc = p('Documentation technique', 'Guide d’installation, conventions de code et documentation de l’API.', 'documentation', 30);
  const react = p('Formation React', 'Montée en compétences sur React, les hooks et les tests avec Jest.', 'formation', 100, 'termine');
  db.projets.push(refonte, perf, doc, react);

  const lundi = startOfWeek(today());
  const a = (jour: number, debut: string, fin: string, titre: string, categorie: Categorie, outils: string[], projet: Projet | null, description = ''): Activite => ({
    id: uid(), user_id: userId, projet_id: projet?.id ?? null, date: addDays(lundi, jour), heure_debut: debut, heure_fin: fin,
    titre, categorie, outils, description,
  });
  const exemples = [
    a(0, '09:00', '11:30', 'Développement d’une nouvelle page', 'developpement', ['VS Code', 'Figma'], refonte, 'Intégration de la maquette de la page Synthèses.'),
    a(0, '14:00', '15:00', 'Réunion équipe projet', 'reunion', ['Teams'], refonte),
    a(0, '15:30', '18:30', 'Correction de bugs', 'support', ['VS Code', 'GitHub'], perf, 'Correction de 5 bugs remontés par le support.'),
    a(1, '10:00', '12:00', 'Rédaction documentation', 'documentation', ['Notion'], doc, 'Guide d’installation dans Notion.'),
    a(3, '09:00', '12:00', 'Page Synthèses', 'developpement', ['VS Code'], refonte, 'Branchement de la page Synthèses à l’API.'),
    a(3, '13:30', '17:30', 'Formation React avancé', 'formation', ['Udemy'], react),
    a(4, '09:00', '12:00', 'Export PDF', 'developpement', ['VS Code'], refonte),
    a(4, '14:00', '15:00', 'Point tuteur', 'reunion', ['Teams'], null, 'Validation de la maquette mobile.'),
    a(-7, '09:00', '12:00', 'Maquette de l’accueil', 'developpement', ['Figma'], refonte),
    a(-6, '14:00', '17:00', 'Tickets clients', 'support', ['Jira'], perf),
    a(-5, '09:30', '12:00', 'Tests unitaires', 'developpement', ['VS Code', 'GitHub'], refonte),
    a(-4, '10:00', '11:00', 'Rétrospective', 'reunion', ['Teams'], null),
    a(-3, '09:00', '12:00', 'Atelier Git', 'formation', ['GitHub'], react),
  ];
  // Pas d'activité dans le futur
  db.activites.push(...exemples.filter((x) => x.date <= today()));
}

export function createDemoApi(): Api {
  const listeners = new Set<(s: Session | null) => void>();
  const emit = () => listeners.forEach((cb) => cb(readSession()));

  const me = () => {
    const s = readSession();
    if (!s) throw new Error('Non connecté.');
    return s.userId;
  };

  return {
    mode: 'demo',

    async getSession() {
      return wait(readSession());
    },
    onAuthChange(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },

    async signUp({ email, password, prenom, nom, statut }) {
      const db = load();
      const mail = email.trim().toLowerCase();
      if (db.users.some((u) => u.email === mail)) throw new Error('Un compte existe déjà avec cet e-mail.');
      const id = uid();
      db.users.push({ id, email: mail, hash: await hash(password) });
      db.profils.push(emptyProfil(id, mail, prenom.trim(), nom.trim(), statut));
      save(db);
      writeSession({ userId: id, email: mail });
      emit();
    },

    async signIn(email, password, remember) {
      const db = load();
      const mail = email.trim().toLowerCase();
      const user = db.users.find((u) => u.email === mail);
      if (!user || user.hash !== (await hash(password))) throw new Error('E-mail ou mot de passe incorrect.');
      writeSession({ userId: user.id, email: mail }, remember);
      emit();
    },

    async resetPassword() {
      throw new Error('La réinitialisation par e-mail nécessite Supabase (voir le README).');
    },

    async updatePassword(password) {
      const db = load();
      const user = db.users.find((u) => u.id === me());
      if (!user) throw new Error('Non connecté.');
      user.hash = await hash(password);
      save(db);
    },

    async signOut() {
      writeSession(null);
      emit();
    },

    async startDemo() {
      const db = load();
      const mail = 'demo@memoa.fr';
      let user = db.users.find((u) => u.email === mail);
      if (!user) {
        user = { id: uid(), email: mail, hash: await hash('demo1234') };
        db.users.push(user);
        db.profils.push({
          ...emptyProfil(user.id, mail, 'Steve', 'Saissac', 'alternant'),
          formation: 'BUT Informatique – 3e année',
          entreprise: 'Nova Solutions',
          poste: 'Développeur web en alternance',
          tuteur: 'Sophie Bernard',
          tuteur_email: 'tuteur@entreprise.fr',
          rythme: '3 sem. entreprise / 1 sem. école',
        });
        seed(db, user.id);
        save(db);
      }
      writeSession({ userId: user.id, email: mail });
      emit();
    },

    async getProfil() {
      const id = me();
      const p = load().profils.find((x) => x.id === id);
      if (!p) throw new Error('Profil introuvable.');
      return wait(p);
    },
    async updateProfil(patch) {
      const id = me();
      const db = load();
      const i = db.profils.findIndex((x) => x.id === id);
      db.profils[i] = { ...db.profils[i], ...patch, id, email: db.profils[i].email };
      save(db);
      return wait(db.profils[i]);
    },
    async deleteAccount() {
      const id = me();
      const db = load();
      const mesSyntheses = new Set(db.syntheses.filter((s) => s.user_id === id).map((s) => s.id));
      db.users = db.users.filter((u) => u.id !== id);
      db.profils = db.profils.filter((p) => p.id !== id);
      db.activites = db.activites.filter((a) => a.user_id !== id);
      db.projets = db.projets.filter((p) => p.user_id !== id);
      db.syntheses = db.syntheses.filter((s) => s.user_id !== id);
      db.partages = db.partages.filter((p) => !mesSyntheses.has(p.synthese_id));
      save(db);
      writeSession(null);
      emit();
    },

    async listActivites() {
      const id = me();
      return wait(load().activites.filter((a) => a.user_id === id));
    },
    async createActivite(input) {
      const db = load();
      const a: Activite = { ...input, id: uid(), user_id: me() };
      db.activites.push(a);
      save(db);
      return wait(a);
    },
    async updateActivite(id, input) {
      const db = load();
      const i = db.activites.findIndex((a) => a.id === id && a.user_id === me());
      if (i < 0) throw new Error('Activité introuvable.');
      db.activites[i] = { ...db.activites[i], ...input };
      save(db);
      return wait(db.activites[i]);
    },
    async deleteActivite(id) {
      const db = load();
      db.activites = db.activites.filter((a) => !(a.id === id && a.user_id === me()));
      save(db);
    },

    async listProjets() {
      const id = me();
      return wait(load().projets.filter((p) => p.user_id === id));
    },
    async createProjet(input) {
      const db = load();
      const p: Projet = { ...input, id: uid(), user_id: me(), modifie_le: new Date().toISOString() };
      db.projets.push(p);
      save(db);
      return wait(p);
    },
    async updateProjet(id, input) {
      const db = load();
      const i = db.projets.findIndex((p) => p.id === id && p.user_id === me());
      if (i < 0) throw new Error('Projet introuvable.');
      db.projets[i] = { ...db.projets[i], ...input, modifie_le: new Date().toISOString() };
      save(db);
      return wait(db.projets[i]);
    },
    async deleteProjet(id) {
      const db = load();
      db.projets = db.projets.filter((p) => !(p.id === id && p.user_id === me()));
      db.activites = db.activites.map((a) => (a.projet_id === id ? { ...a, projet_id: null } : a));
      save(db);
    },

    async listSyntheses() {
      const id = me();
      return wait(load().syntheses.filter((s) => s.user_id === id));
    },
    async saveSynthese(input, existingId) {
      const db = load();
      const now = new Date().toISOString();
      if (existingId) {
        const i = db.syntheses.findIndex((s) => s.id === existingId && s.user_id === me());
        if (i >= 0) {
          db.syntheses[i] = { ...db.syntheses[i], ...input, genere_le: now };
          save(db);
          return wait(db.syntheses[i]);
        }
      }
      const s: Synthese = { ...input, id: uid(), user_id: me(), genere_le: now };
      db.syntheses.push(s);
      save(db);
      return wait(s);
    },

    async createPartage(syntheseId, emailDestinataire) {
      const db = load();
      if (!db.syntheses.some((s) => s.id === syntheseId && s.user_id === me())) throw new Error('Synthèse introuvable.');
      const jeton = uid().replace(/-/g, '');
      const now = new Date();
      db.partages.push({
        jeton,
        synthese_id: syntheseId,
        email_destinataire: emailDestinataire,
        envoye_le: now.toISOString(),
        expire_le: new Date(now.getTime() + 30 * 864e5).toISOString(),
      });
      save(db);
      return wait(jeton);
    },
    async getPartage(jeton) {
      const db = load();
      const p = db.partages.find((x) => x.jeton === jeton);
      if (!p || new Date(p.expire_le) < new Date()) return wait(null);
      const s = db.syntheses.find((x) => x.id === p.synthese_id);
      if (!s) return wait(null);
      const auteur = db.profils.find((x) => x.id === s.user_id);
      return wait({
        auteur: auteur ? `${auteur.prenom} ${auteur.nom}` : 'Alternant',
        entreprise: auteur?.entreprise ?? '',
        type_periode: s.type_periode,
        date_debut: s.date_debut,
        date_fin: s.date_fin,
        contenu: s.contenu,
        genere_le: s.genere_le,
      });
    },
  };
}
