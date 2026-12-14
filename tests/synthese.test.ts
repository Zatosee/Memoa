import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bornesPeriode, calculerStats, redigerSynthese } from '../src/metier/synthese';
import type { Activite } from '../src/metier/types';

// Tests de la génération des synthèses avec une semaine d'exemple :
// lundi 20 au vendredi 24 octobre 2025, le mercredi n'est pas renseigné.

function activite(date: string, debut: string, fin: string, categorie: Activite['categorie']): Activite {
  return { id: date + debut, user_id: 'u1', projet_id: null, date, titre: 'Test', description: '', heure_debut: debut, heure_fin: fin, categorie, outils: [] };
}

const semaine = [
  activite('2025-10-20', '09:00', '12:00', 'developpement'),
  activite('2025-10-20', '14:00', '15:00', 'reunion'),
  activite('2025-10-21', '10:00', '12:00', 'documentation'),
  activite('2025-10-23', '09:00', '12:00', 'developpement'),
  activite('2025-10-24', '09:00', '11:00', 'support'),
];

beforeEach(() => {
  // on fixe la date du jour au vendredi 24 octobre 2025
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2025, 9, 24, 18, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('synthèse', () => {
  it('une semaine va du lundi au vendredi', () => {
    expect(bornesPeriode('semaine', '2025-10-22')).toEqual({ debut: '2025-10-20', fin: '2025-10-24' });
  });

  it('calcule le total d’heures de la semaine', () => {
    const stats = calculerStats(semaine, [], '2025-10-20', '2025-10-24');
    expect(stats.totalMin).toBe(11 * 60);
  });

  it('met la catégorie principale en premier', () => {
    const stats = calculerStats(semaine, [], '2025-10-20', '2025-10-24');
    expect(stats.parCategorie[0].categorie).toBe('developpement');
  });

  it('repère le jour non renseigné', () => {
    const stats = calculerStats(semaine, [], '2025-10-20', '2025-10-24');
    expect(stats.joursManquants).toEqual(['2025-10-22']);
  });

  it('rédige un texte avec les différentes parties', () => {
    const texte = redigerSynthese('semaine', calculerStats(semaine, [], '2025-10-20', '2025-10-24'));
    expect(texte).toContain('Résumé');
    expect(texte).toContain('Réalisations principales');
    expect(texte).toContain('Points à aborder avec le tuteur');
  });

  it('gère une période sans activité', () => {
    const texte = redigerSynthese('jour', calculerStats([], [], '2025-10-22', '2025-10-22'));
    expect(texte).toContain('Aucune activité');
  });
});
