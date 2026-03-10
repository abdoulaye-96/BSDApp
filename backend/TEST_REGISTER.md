# Guide de test - Endpoint /api/v1/auth/register

## ✅ Résultats des tests

L'endpoint fonctionne correctement ! Tous les tests sont passés :
- ✓ Inscription avec données valides
- ✓ Détection d'email déjà utilisé (409)
- ✓ Validation des champs requis (400)
- ✓ Validation du format email (400)
- ✓ Validation de la longueur du mot de passe (400)

## 🚀 Méthodes de test

### Méthode 1: Script automatique

```bash
cd backend
node test-register.js
```

### Méthode 2: Requête curl

#### Inscription réussie
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "nouveau@example.com",
    "password": "password123",
    "profile": {
      "firstName": "John",
      "lastName": "Doe"
    }
  }'
```

**Réponse attendue (201 Created):**
```json
{
  "user": {
    "_id": "...",
    "email": "nouveau@example.com",
    "role": "learner",
    "profile": {
      "firstName": "John",
      "lastName": "Doe",
      "skills": []
    },
    "isActive": true,
    "createdAt": "2025-11-27T19:14:49.405Z",
    "updatedAt": "2025-11-27T19:14:49.405Z"
  }
}
```

#### Test d'erreur - Email déjà utilisé
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "nouveau@example.com",
    "password": "password123"
  }'
```

**Réponse attendue (409 Conflict):**
```json
{
  "message": "Email already in use"
}
```

#### Test d'erreur - Données manquantes
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "password": "password123"
  }'
```

**Réponse attendue (400 Bad Request):**
```json
{
  "message": "Validation failed",
  "details": {
    "email": "\"email\" is required"
  }
}
```

### Méthode 3: Postman / Thunder Client

1. **Méthode:** POST
2. **URL:** `http://localhost:5000/api/v1/auth/register`
3. **Headers:**
   ```
   Content-Type: application/json
   ```
4. **Body (JSON):**
   ```json
   {
     "email": "user@example.com",
     "password": "password123",
     "profile": {
       "firstName": "John",
       "lastName": "Doe"
     }
   }
   ```

## 📋 Champs requis

| Champ | Type | Requis | Description |
|-------|------|--------|-------------|
| `email` | string | ✅ | Email valide |
| `password` | string | ✅ | Minimum 8 caractères |
| `role` | string | ❌ | Toujours `learner` |
| `profile` | object | ❌ | Informations supplémentaires (firstName, lastName, etc.) |

## 🔍 Codes de réponse

- **201 Created** : Inscription réussie
- **400 Bad Request** : Données invalides (validation échouée)
- **409 Conflict** : Email déjà utilisé
- **500 Internal Server Error** : Erreur serveur

## 💡 Exemples de requêtes

### Exemple de payload
```json
{
  "email": "learner@example.com",
  "password": "password123",
  "profile": {
    "firstName": "Alice",
    "lastName": "Smith"
  }
}
```

## ⚠️ Notes importantes

1. **Mot de passe** : Minimum 8 caractères requis
2. **Email** : Doit être un format email valide
3. **Profile** : Optionnel, peut contenir n'importe quelles données JSON

## 🔗 Prochaines étapes

Après l'inscription réussie, vous pouvez :
1. Vous connecter avec `/api/v1/auth/login`
2. Récupérer votre profil avec `/api/v1/auth/me` (nécessite un token)

