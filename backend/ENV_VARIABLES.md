# Variables d'environnement

Créez un fichier `.env` à la racine du dossier `backend` avec les variables suivantes :

```env
# MongoDB Configuration
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname?retryWrites=true&w=majority
MONGO_DB=bsdapp

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production

# CORS Configuration
CORS_ORIGIN=http://localhost:5173,http://localhost:3000

# Logging
LOG_LEVEL=info
```

## Description des variables

- **MONGO_URI** : URI de connexion MongoDB (Atlas ou local)
- **MONGO_DB** : Nom de la base de données (défaut: `bsdapp`)
- **PORT** : Port du serveur API (défaut: `5000`)
- **NODE_ENV** : Environnement (`development`, `production`)
- **JWT_SECRET** : Clé secrète pour signer les access tokens JWT
- **JWT_REFRESH_SECRET** : Clé secrète pour signer les refresh tokens JWT
- **CORS_ORIGIN** : Origines autorisées pour CORS (séparées par des virgules)
- **LOG_LEVEL** : Niveau de log (`error`, `warn`, `info`, `debug`)
