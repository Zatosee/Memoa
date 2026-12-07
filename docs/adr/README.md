# Décisions d'architecture (ADR)

Chaque fichier décrit **une** décision importante : le contexte, ce qui a été décidé, les alternatives écartées et les conséquences. Format inspiré de Michael Nygard.

Ces ADR ont été rédigés en décembre 2026, après coup, pour documenter des choix pris pendant le développement.

| N° | Décision | Statut |
| --- | --- | --- |
| 0001 | [Preact, Vite et TypeScript pour l'interface](0001-preact-vite-typescript.md) | Acceptée |
| 0002 | [Supabase (PostgreSQL et Auth) comme base et gestion des comptes](0002-supabase-postgresql-auth.md) | Acceptée |
| 0003 | [Une API REST entre l'interface et la base](0003-api-rest-intermediaire.md) | Acceptée |
| 0004 | [Un contrat d'accès aux données avec deux implémentations](0004-contrat-api-deux-implementations.md) | Acceptée |
| 0005 | [Synthèse calculée dans l'application, sans IA ni service extérieur](0005-synthese-calculee-localement.md) | Acceptée |
| 0006 | [Export PDF généré dans le navigateur avec jsPDF](0006-export-pdf-navigateur.md) | Acceptée |
| 0007 | [Dates et heures manipulées comme des chaînes de caractères](0007-dates-en-chaines.md) | Acceptée |
| 0008 | [Isolation des données par la Row Level Security, avec la seule clé publique](0008-securite-rls-cle-publique.md) | Acceptée |
| 0009 | [Hébergement sur Vercel, API en une seule fonction serverless](0009-hebergement-vercel.md) | Acceptée |
| 0010 | [Tests automatisés avec Vitest et un client Supabase simulé](0010-tests-vitest.md) | Acceptée |
