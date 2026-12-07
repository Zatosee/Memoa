import { defineConfig } from 'vitest/config';

// Configuration des tests, séparée de vite.config.ts pour ne pas charger
// les extensions de l'interface (Preact, Tailwind, API locale).
export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
