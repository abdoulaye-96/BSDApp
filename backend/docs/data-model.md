# Données MongoDB

## Collections principales

- **users**
  - `email`, `passwordHash`, `role`, `profile`
  - Relations : `enrollments.user`, `applications.user`, `jobOffers.postedBy`
  - Index : `email` (unique)

- **resources**
  - Métadonnées pédagogiques internes et externes
  - `externalSource` stocke `provider`, `resourceId`, `syncedAt`
  - Index texte sur `title` et `description`, index multi-clé sur `tags`

- **trainings**
  - Sessions, instructeurs, niveaux
  - Relation n-n avec `users` via `enrollments`

- **jobOffers**
  - Offre d'emploi normalisée
  - Index texte sur `title/company/description`, index `tags`

- **enrollments**
  - Jonction `users` ↔ `trainings`, unique composite `(user, training)`
  - Champs de progression (`status`, `progress`, `score`)

- **applications**
  - Jonction `users` ↔ `jobOffers`, unique composite `(user, jobOffer)`
  - `cvUrl`, `status`, `notes`

- **externalProviders**
  - Configuration d'intégrations (ressource, formation, job)
  - Stocke secrets/auth, `lastSyncAt`, flags d'activation

## Stratégie de seed

1. Créer des utilisateurs seed (admin, formateur, apprenant) avec mots de passe hashés.
2. Insérer ressources internes et trainings de démonstration.
3. Générer quelques offres d'emploi avec tags et localisations variées.
4. Créer providers externes fictifs pour déclencher les jobs de synchro.

Scripts recommandés :

```bash
NODE_ENV=development node src/scripts/seedDatabase.js
```

Le script doit :
- Nettoyer les collections ciblées (`deleteMany`) avec confirmation via variable d'environnement.
- Réutiliser les modèles Mongoose existants pour garantir cohérence de schéma.
- Journaliser les identifiants créés pour faciliter les tests manuels.

