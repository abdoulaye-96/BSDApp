# Guide de test des APIs

## Prérequis

1. **Démarrer le serveur backend**
   ```bash
   cd backend
   npm run dev
   ```
   Le serveur devrait démarrer sur `http://localhost:5000`

2. **Vérifier que MongoDB est connecté**
   - Assurez-vous que votre fichier `.env` contient une `MONGO_URI` valide
   - Le serveur devrait afficher "MongoDB connected" au démarrage

## Méthode 1: Script de test automatique

Exécutez le script de test Node.js :

```bash
cd backend
node test-api.js
```

Ce script teste automatiquement :
- ✅ Health check
- ✅ Inscription d'un utilisateur
- ✅ Connexion
- ✅ Récupération du profil
- ✅ Rafraîchissement du token
- ✅ Liste des ressources
- ✅ Création d'une ressource
- ✅ Liste des formations
- ✅ Liste des offres d'emploi
- ✅ Gestion des erreurs (routes protégées, emails dupliqués)

## Méthode 2: Tests manuels avec curl

### 1. Health Check
```bash
curl http://localhost:5000/health
```

### 2. Inscription
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "role": "learner"
  }'
```

### 3. Connexion
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Copiez le `accessToken` de la réponse pour les prochaines requêtes.**

### 4. Récupérer le profil (authentifié)
```bash
curl http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 5. Lister les ressources
```bash
curl "http://localhost:5000/api/v1/resources?page=1&limit=10"
```

### 6. Créer une ressource (authentifié)
```bash
curl -X POST http://localhost:5000/api/v1/resources \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "title": "Introduction à React",
    "description": "Guide complet",
    "type": "article",
    "url": "https://example.com",
    "tags": ["react", "javascript"]
  }'
```

## Méthode 3: Utiliser Postman ou Thunder Client

1. Importez les exemples depuis `API_EXAMPLES.md`
2. Créez une collection avec les requêtes
3. Configurez une variable d'environnement `baseUrl` = `http://localhost:5000/api/v1`
4. Pour les routes authentifiées, utilisez le token reçu lors du login

### Workflow recommandé dans Postman:

1. **Register** → Copiez l'email et le password
2. **Login** → Copiez le `accessToken`
3. Configurez l'Authorization globale: `Bearer {accessToken}`
4. Testez les autres endpoints

## Vérification des erreurs

### Erreur de connexion
Si vous voyez `ECONNREFUSED`, le serveur n'est pas démarré.

### Erreur MongoDB
Si vous voyez `MongooseServerSelectionError`, vérifiez votre `MONGO_URI` dans `.env`.

### Erreur 401 Unauthorized
- Vérifiez que le token est valide (non expiré)
- Le format doit être: `Authorization: Bearer {token}`
- Les tokens expirent après 15 minutes, utilisez `/auth/refresh`

### Erreur 400 Bad Request
- Vérifiez le format JSON
- Vérifiez que tous les champs requis sont présents
- Consultez `API_EXAMPLES.md` pour les formats attendus

## Résultats attendus

- ✅ **200 OK** : Requête réussie
- ✅ **201 Created** : Ressource créée (register, create resource)
- ✅ **400 Bad Request** : Données invalides
- ✅ **401 Unauthorized** : Token manquant ou invalide
- ✅ **404 Not Found** : Route ou ressource introuvable
- ✅ **409 Conflict** : Email déjà utilisé (register)

