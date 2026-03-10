# Dépannage - Erreurs communes

## Erreur: Invalid hook call / Cannot read properties of null (reading 'useRef')

### Symptômes
```
Invalid hook call. Hooks can only be called inside of the body of a function component.
Cannot read properties of null (reading 'useRef')
```

### Solutions

1. **Vérifier les versions installées**
   ```bash
   npm list react react-dom react-router-dom
   ```
   Toutes les versions doivent être compatibles.

2. **Réinstaller les dépendances**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Vérifier l'ordre des providers dans App.jsx**
   L'ordre doit être :
   ```jsx
   <BrowserRouter>
     <AuthProvider>
       <Routes>...</Routes>
     </AuthProvider>
   </BrowserRouter>
   ```

4. **Vérifier qu'il n'y a qu'une seule copie de React**
   ```bash
   npm ls react
   ```
   Il ne doit y avoir qu'une seule version de React.

5. **Si le problème persiste, utiliser React 18**
   ```bash
   npm install react@^18.3.1 react-dom@^18.3.1 react-router-dom@^6.26.0
   ```

## Erreur: Module not found

### Solution
```bash
npm install
```

## Erreur: Port déjà utilisé

### Solution
Modifier le port dans `vite.config.js` ou arrêter le processus qui utilise le port.


