import { describe, expect, it } from 'vitest';
import { CATEGORIES, choix, date, heure, listeTextes, texte } from '../api/_lib/validation';

// Tests des règles de validation de l'API : une donnée invalide doit être refusée.

describe('validation des données', () => {
  it('refuse un titre vide', () => {
    expect(() => texte({ titre: '' }, 'titre', { requis: true })).toThrow('obligatoire');
  });

  it('refuse une date au mauvais format', () => {
    expect(() => date({ date: '20/10/2025' }, 'date')).toThrow();
    expect(date({ date: '2025-10-20' }, 'date')).toBe('2025-10-20');
  });

  it('refuse une heure impossible', () => {
    expect(() => heure({ h: '25:00' }, 'h')).toThrow();
    expect(heure({ h: '09:30' }, 'h')).toBe('09:30');
  });

  it('refuse une catégorie qui n’existe pas', () => {
    expect(() => choix({ categorie: 'sport' }, 'categorie', CATEGORIES)).toThrow();
  });

  it('enlève les outils en double', () => {
    expect(listeTextes({ outils: ['VS Code', 'VS Code', 'Figma'] }, 'outils')).toEqual(['VS Code', 'Figma']);
  });
});
