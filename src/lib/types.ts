// Types du modèle de données (voir supabase/migrations)

export type Statut = 'alternant' | 'stagiaire';

export type Categorie = 'developpement' | 'reunion' | 'support' | 'documentation' | 'formation';

export type TypePeriode = 'jour' | 'semaine' | 'mois' | 'annee';

export interface Profil {
  id: string;
  email: string;
  prenom: string;
  nom: string;
  statut: Statut;
  formation: string;
  entreprise: string;
  poste: string;
  tuteur: string;
  tuteur_email: string;
  rythme: string;
  rappel_quotidien: boolean;
  rappel_synthese: boolean;
}

export interface Activite {
  id: string;
  user_id: string;
  projet_id: string | null;
  date: string; // AAAA-MM-JJ
  titre: string;
  description: string;
  heure_debut: string; // HH:MM
  heure_fin: string; // HH:MM
  categorie: Categorie;
  outils: string[];
}

export type ActiviteInput = Omit<Activite, 'id' | 'user_id'>;

export interface Projet {
  id: string;
  user_id: string;
  nom: string;
  description: string;
  categorie: Categorie;
  avancement: number; // 0 à 100
  statut: 'en_cours' | 'termine';
  modifie_le: string; // ISO
}

export type ProjetInput = Omit<Projet, 'id' | 'user_id' | 'modifie_le'>;

export interface Synthese {
  id: string;
  user_id: string;
  type_periode: TypePeriode;
  date_debut: string;
  date_fin: string;
  contenu: string;
  genere_le: string; // ISO
}

export type SyntheseInput = Omit<Synthese, 'id' | 'user_id' | 'genere_le'>;

/** Ce que voit le tuteur quand il ouvre un lien de partage (sans compte). */
export interface SynthesePartagee {
  auteur: string;
  entreprise: string;
  type_periode: TypePeriode;
  date_debut: string;
  date_fin: string;
  contenu: string;
  genere_le: string;
}

export interface Session {
  userId: string;
  email: string;
}

export interface Inscription {
  email: string;
  password: string;
  prenom: string;
  nom: string;
  statut: Statut;
}
