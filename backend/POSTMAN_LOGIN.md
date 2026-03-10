# Guide Postman - Endpoint /api/v1/auth/login

## 📋 Configuration de la requête dans Postman

### Étape 1: Créer une nouvelle requête

1. Ouvrez Postman
2. Cliquez sur **"New"** → **"HTTP Request"**
3. Nommez la requête : `Login User`

### Étape 2: Configurer la méthode et l'URL

1. **Méthode HTTP:** Sélectionnez **POST**
2. **URL:** 
   ```
   http://localhost:5000/api/v1/auth/login
   ```

### Étape 3: Configurer les Headers

1. Cliquez sur l'onglet **"Headers"**
2. Ajoutez le header suivant :

| Key | Value |
|-----|-------|
| `Content-Type` | `application/json` |

### Étape 4: Configurer le Body

1. Cliquez sur l'onglet **"Body"**
2. Sélectionnez **"raw"**
3. Dans le menu déroulant à droite, sélectionnez **"JSON"**
4. Collez le JSON suivant (remplacez par vos identifiants) :

```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

> ⚠️ **Important:** Vous devez d'abord créer un compte avec `/auth/register` avant de pouvoir vous connecter !

### Étape 5: Envoyer la requête

1. Cliquez sur le bouton **"Send"**
2. Vous devriez recevoir une réponse **200 OK** avec les tokens

## ✅ Réponse attendue (Succès - 200)

```json
{
  "user": {
    "_id": "6928a32973bbee26a5e4a9e8",
    "email": "test@example.com",
    "role": "learner",
    "profile": {
      "firstName": "John",
      "lastName": "Doe",
      "skills": []
    },
    "isActive": true,
    "createdAt": "2025-11-27T19:14:49.405Z",
    "updatedAt": "2025-11-27T19:14:49.405Z"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2OTI4YTMyOTczYmJlZTI2YTVlNGE5ZTgiLCJyb2xlIjoibGVhcm5lciIsImlhdCI6MTczMjczODg4OSwiZXhwIjoxNzMyNzM5Nzg5fQ...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2OTI4YTMyOTczYmJlZTI2YTVlNGE5ZTgiLCJyb2xlIjoibGVhcm5lciIsImlhdCI6MTczMjczODg4OSwiZXhwIjoxNzMyODI1Mjg5fQ..."
}
```

### 📝 Que faire avec les tokens ?

1. **Copiez le `accessToken`** - Vous en aurez besoin pour les requêtes authentifiées
2. **Sauvegardez le `refreshToken`** - Pour renouveler l'accessToken quand il expire (après 15 minutes)

## ❌ Réponses d'erreur possibles

### 400 Bad Request - Validation échouée

**Exemple:** Email manquant ou invalide

```json
{
  "message": "Validation failed",
  "details": {
    "email": "\"email\" is required"
  }
}
```

### 401 Unauthorized - Identifiants invalides

```json
{
  "message": "Invalid credentials"
}
```

> Cette erreur apparaît si :
> - L'email n'existe pas dans la base de données
> - Le mot de passe est incorrect

## 🔍 Vérifications avant d'envoyer

- ✅ Le serveur backend est démarré (`npm run dev`)
- ✅ L'URL est correcte : `http://localhost:5000/api/v1/auth/login`
- ✅ La méthode est **POST**
- ✅ Le header `Content-Type: application/json` est présent
- ✅ Le body est en format **JSON**
- ✅ **Un compte existe déjà** avec cet email (créé via `/auth/register`)
- ✅ Le mot de passe correspond à celui utilisé lors de l'inscription

## 💡 Workflow recommandé dans Postman

### Étape 1: Créer un compte (si pas déjà fait)

1. Créez une requête **Register**
2. Envoyez la requête pour créer un compte
3. Notez l'email et le password utilisés

### Étape 2: Se connecter

1. Créez une requête **Login**
2. Utilisez les mêmes identifiants que lors de l'inscription
3. Envoyez la requête
4. **Copiez le `accessToken` de la réponse**

### Étape 3: Utiliser le token pour les requêtes authentifiées

1. Créez une requête **Get Profile** (`GET /api/v1/auth/me`)
2. Dans l'onglet **Authorization**, sélectionnez **"Bearer Token"**
3. Collez le `accessToken` copié
4. Envoyez la requête

## 🎯 Exemples de Body JSON

### Exemple 1: Login simple
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Exemple 2: Login avec un autre utilisateur
```json
{
  "email": "user2@example.com",
  "password": "password123"
}
```

## 🔐 Gestion automatique des tokens dans Postman

### Option 1: Variables d'environnement

1. Créez un environnement Postman (icône en haut à droite)
2. Ajoutez une variable : `accessToken`
3. Dans votre script de test (onglet "Tests"), ajoutez :

```javascript
// Sauvegarder le token après le login
if (pm.response.code === 200) {
    const jsonData = pm.response.json();
    pm.environment.set("accessToken", jsonData.accessToken);
    pm.environment.set("refreshToken", jsonData.refreshToken);
}
```

4. Dans vos autres requêtes, utilisez `{{accessToken}}` dans le header Authorization

### Option 2: Collection Variables

1. Dans votre collection, allez dans "Variables"
2. Créez : `accessToken`
3. Utilisez `{{accessToken}}` dans vos requêtes

## 📋 Checklist de test

- [ ] Test avec identifiants valides → **200 OK** avec tokens
- [ ] Test avec email inexistant → **401 Unauthorized**
- [ ] Test avec mot de passe incorrect → **401 Unauthorized**
- [ ] Test avec email manquant → **400 Bad Request**
- [ ] Test avec password manquant → **400 Bad Request**
- [ ] Test avec email invalide (format) → **400 Bad Request**

## 🔗 Requêtes suivantes à tester

Après le login réussi, testez :
1. **Get Profile** : `GET {{baseUrl}}/auth/me` (avec le token)
2. **Refresh Token** : `POST {{baseUrl}}/auth/refresh` (avec le refreshToken)
3. **Create Resource** : `POST {{baseUrl}}/resources` (avec le token)

## ⚠️ Notes importantes

1. **Durée de vie des tokens:**
   - `accessToken` : 15 minutes
   - `refreshToken` : 7 jours

2. **Format du token dans les requêtes:**
   ```
   Authorization: Bearer {accessToken}
   ```

3. **Sécurité:**
   - Ne partagez jamais vos tokens
   - Ne commitez pas les tokens dans votre code
   - Utilisez HTTPS en production

