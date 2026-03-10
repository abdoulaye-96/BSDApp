# Guide Postman - Endpoint /api/v1/auth/register

## 📋 Configuration de la requête dans Postman

### Étape 1: Créer une nouvelle requête

1. Ouvrez Postman
2. Cliquez sur **"New"** → **"HTTP Request"**
3. Nommez la requête : `Register User`

### Étape 2: Configurer la méthode et l'URL

1. **Méthode HTTP:** Sélectionnez **POST**
2. **URL:** 
   ```
   http://localhost:5000/api/v1/auth/register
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
4. Collez le JSON suivant :

```json
{
  "email": "test@example.com",
  "password": "password123",
  "profile": {
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

### Étape 5: Envoyer la requête

1. Cliquez sur le bouton **"Send"**
2. Vous devriez recevoir une réponse **201 Created** avec les données de l'utilisateur créé

## ✅ Réponse attendue (Succès - 201)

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
    "updatedAt": "2025-11-27T19:14:49.405Z",
    "__v": 0
  }
}
```

## ❌ Réponses d'erreur possibles

### 400 Bad Request - Validation échouée

**Exemple:** Email manquant ou invalide, mot de passe trop court

```json
{
  "message": "Validation failed",
  "details": {
    "email": "\"email\" is required"
  }
}
```

### 409 Conflict - Email déjà utilisé

```json
{
  "message": "Email already in use"
}
```

## 📝 Exemples de Body JSON

### Exemple 1: Inscription simple
```json
{
  "email": "learner@example.com",
  "password": "password123"
}
```

### Exemple 2: Inscription complète avec profile
```json
{
  "email": "user@example.com",
  "password": "password123",
  "profile": {
    "firstName": "Alice",
    "lastName": "Smith",
    "bio": "Développeuse passionnée"
  }
}
```

## 🔍 Vérifications avant d'envoyer

- ✅ Le serveur backend est démarré (`npm run dev`)
- ✅ L'URL est correcte : `http://localhost:5000/api/v1/auth/register`
- ✅ La méthode est **POST**
- ✅ Le header `Content-Type: application/json` est présent
- ✅ Le body est en format **JSON**
- ✅ L'email est valide et unique
- ✅ Le mot de passe fait au moins 8 caractères

## 💡 Astuce: Créer une Collection Postman

1. Créez une nouvelle collection : **"BSD App API"**
2. Ajoutez une variable d'environnement :
   - Variable: `baseUrl`
   - Valeur: `http://localhost:5000/api/v1`
3. Utilisez `{{baseUrl}}/auth/register` dans vos requêtes

## 🔗 Requêtes suivantes à tester

Après l'inscription, testez :
1. **Login** : `POST {{baseUrl}}/auth/login`
2. **Get Profile** : `GET {{baseUrl}}/auth/me` (nécessite un token)

