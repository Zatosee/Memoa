import { describe, expect, it } from 'vitest';
import { avancementValide, heuresValides, motDePasseValide, nettoyerOutils, periodeValide } from '../src/metier/regles';

// Tests des règles métier partagées par l'interface et l'API.

describe('règles métier', () => {
  it('une activité doit finir après avoir commencé', () => {
    expect(heuresValides('09:00', '11:30')).toBe(true);
    expect(heuresValides('11:00', '10:30')).toBe(false);
    expect(heuresValides('10:00', '10:00')).toBe(false);
  });

  it('une période ne peut pas finir avant de commencer', () => {
    expect(periodeValide('2025-10-20', '2025-10-24')).toBe(true);
    expect(periodeValide('2025-10-20', '2025-10-20')).toBe(true);
    expect(periodeValide('2025-10-24', '2025-10-20')).toBe(false);
  });

  it("l'avancement d'un projet est un entier de 0 à 100", () => {
    expect(avancementValide(0)).toBe(true);
    expect(avancementValide(100)).toBe(true);
    expect(avancementValide(101)).toBe(false);
    expect(avancementValide(12.5)).toBe(false);
  });

  it('le mot de passe fait 8 caractères minimum dont 1 chiffre', () => {
    expect(motDePasseValide('memoa2026')).toBe(true);
    expect(motDePasseValide('memoa')).toBe(false);
    expect(motDePasseValide('sanschiffre')).toBe(false);
  });

  it('les outils sont nettoyés : espaces, vides et doublons', () => {
    expect(nettoyerOutils([' VS Code ', 'Figma', '', 'VS Code'])).toEqual(['VS Code', 'Figma']);
  });
});
