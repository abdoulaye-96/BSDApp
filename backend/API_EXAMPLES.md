# Exemples de requêtes API

## Base URL
```
http://localhost:5000/api/v1
```

## 1. Authentification

### Inscription (Register)
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "profile": {
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

### Connexion (Login)
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Réponse:**
```json
{
  "user": {
    "_id": "...",
    "email": "user@example.com",
    "role": "learner"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Rafraîchir le token (Refresh Token)
```http
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Obtenir le profil (Get Profile)
```http
GET /api/v1/auth/me
Authorization: Bearer {accessToken}
```

## 2. Ressources

### Lister les ressources
```http
GET /api/v1/resources?page=1&limit=10&q=search&tags=tag1,tag2
```

### Créer une ressource (Authentifié)
```http
POST /api/v1/resources
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "title": "Introduction à React",
  "description": "Un guide complet pour débuter avec React",
  "type": "article",
  "url": "https://example.com/article",
  "tags": ["react", "javascript", "frontend"],
  "format": "article"
}
```

## 3. Formations

### Lister les formations
```http
GET /api/v1/trainings?page=1&limit=10&category=web&level=beginner
```

### S'inscrire à une formation (Authentifié)
```http
POST /api/v1/trainings/{trainingId}/enroll
Authorization: Bearer {accessToken}
```

## 4. Offres d'emploi

### Lister les offres d'emploi
```http
GET /api/v1/jobs?page=1&limit=10&q=developer&location=paris&tags=javascript
```

### Postuler à une offre (Authentifié)
```http
POST /api/v1/jobs/{jobId}/apply
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "coverLetter": "Je suis intéressé par ce poste...",
  "cvUrl": "https://example.com/cv.pdf"
}
```

## 5. Endpoints système

### Health Check
```http
GET /health
```

### Root
```http
GET /api/v1/
```

## Notes

- Tous les endpoints nécessitant une authentification doivent inclure le header `Authorization: Bearer {accessToken}`
- Les tokens d'accès expirent après 15 minutes
- Utilisez le refresh token pour obtenir un nouveau access token
- Les paramètres de pagination: `page` (défaut: 1) et `limit` (défaut: 10)

