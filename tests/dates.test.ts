import { describe, expect, it } from 'vitest';
import { durationMin, endOfMonth, formatDuration, startOfWeek } from '../src/metier/dates';

// Tests des fonctions de dates utilisées dans le journal, le calendrier et les synthèses.

describe('dates', () => {
  it('calcule la durée d’une activité en minutes', () => {
    expect(durationMin('09:00', '11:30')).toBe(150);
  });

  it('affiche une durée en heures', () => {
    expect(formatDuration(150)).toBe('2 h 30');
    expect(formatDuration(45)).toBe('45 min');
  });

  it('trouve le lundi de la semaine', () => {
    // le 22 octobre 2025 est un mercredi
    expect(startOfWeek('2025-10-22')).toBe('2025-10-20');
  });

  it('trouve le dernier jour du mois de février', () => {
    expect(endOfMonth('2026-02-10')).toBe('2026-02-28');
  });
});
