const axios = require('axios');

const API_BASE_URL = process.env.API_URL || 'http://localhost:5000/api/v1';

// Colors
const green = '\x1b[32m';
const red = '\x1b[31m';
const yellow = '\x1b[33m';
const blue = '\x1b[34m';
const reset = '\x1b[0m';

function log(message, color = reset) {
  console.log(`${color}${message}${reset}`);
}

async function testLogin() {
  log('\n=== Test de l\'endpoint /api/v1/auth/login ===\n', blue);

  // Vérifier que le serveur est accessible
  try {
    log('1. Vérification du serveur...', yellow);
    await axios.get(`${API_BASE_URL.replace('/api/v1', '')}/health`, { timeout: 2000 });
    log('   ✓ Serveur accessible\n', green);
  } catch (error) {
    log('   ✗ Serveur non accessible. Démarrez le serveur avec: npm run dev\n', red);
    process.exit(1);
  }

  // D'abord, créer un utilisateur pour tester le login
  log('2. Création d\'un utilisateur de test...', yellow);
  const testEmail = `testlogin${Date.now()}@example.com`;
  const testPassword = 'password123';

  let userCreated = false;
  try {
    await axios.post(`${API_BASE_URL}/auth/register`, {
      email: testEmail,
      password: testPassword,
      profile: {
        firstName: 'Test',
        lastName: 'Login',
      },
    });
    log(`   ✓ Utilisateur créé: ${testEmail}\n`, green);
    userCreated = true;
  } catch (error) {
    log(`   ✗ Erreur lors de la création: ${error.response?.data?.message || error.message}\n`, red);
    log('   ℹ Utilisez un email existant pour tester le login\n', yellow);
  }

  // Test 1: Login avec identifiants valides
  log('3. Test de login avec identifiants valides...', yellow);
  log(`   Email: ${testEmail}`, yellow);
  
  try {
    const response = await axios.post(
      `${API_BASE_URL}/auth/login`,
      {
        email: testEmail,
        password: testPassword,
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000,
      }
    );

    log('   ✓ Login réussi!', green);
    log(`   Status: ${response.status}`, green);
    log('   Réponse:', green);
    console.log(JSON.stringify({
      user: response.data.user,
      hasAccessToken: !!response.data.accessToken,
      hasRefreshToken: !!response.data.refreshToken,
      accessTokenLength: response.data.accessToken?.length || 0,
    }, null, 2));
    
    // Afficher les tokens (tronqués pour la sécurité)
    if (response.data.accessToken) {
      log(`   Access Token: ${response.data.accessToken.substring(0, 50)}...`, green);
    }
    if (response.data.refreshToken) {
      log(`   Refresh Token: ${response.data.refreshToken.substring(0, 50)}...`, green);
    }
  } catch (error) {
    if (error.response) {
      log(`   ✗ Erreur ${error.response.status}: ${error.response.data.message || 'Erreur inconnue'}`, red);
    } else {
      log(`   ✗ Erreur de connexion: ${error.message}`, red);
    }
  }

  // Test 2: Login avec mot de passe incorrect
  log('\n4. Test avec mot de passe incorrect...', yellow);
  try {
    await axios.post(
      `${API_BASE_URL}/auth/login`,
      {
        email: testEmail,
        password: 'wrongpassword',
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000,
      }
    );
    log('   ✗ Devrait échouer mais a réussi (problème!)', red);
  } catch (error) {
    if (error.response?.status === 401) {
      log('   ✓ Erreur 401 attendue (identifiants invalides)', green);
      log(`   Message: ${error.response.data.message}`, green);
    } else {
      log(`   ✗ Erreur inattendue: ${error.response?.status || error.message}`, red);
    }
  }

  // Test 3: Login avec email inexistant
  log('\n5. Test avec email inexistant...', yellow);
  try {
    await axios.post(
      `${API_BASE_URL}/auth/login`,
      {
        email: 'nonexistent@example.com',
        password: 'password123',
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000,
      }
    );
    log('   ✗ Devrait échouer mais a réussi (problème!)', red);
  } catch (error) {
    if (error.response?.status === 401) {
      log('   ✓ Erreur 401 attendue (email inexistant)', green);
      log(`   Message: ${error.response.data.message}`, green);
    } else {
      log(`   ✗ Erreur inattendue: ${error.response?.status || error.message}`, red);
    }
  }

  // Test 4: Login avec données manquantes
  log('\n6. Test avec email manquant...', yellow);
  try {
    await axios.post(
      `${API_BASE_URL}/auth/login`,
      {
        password: 'password123',
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000,
      }
    );
    log('   ✗ Devrait échouer mais a réussi (problème!)', red);
  } catch (error) {
    if (error.response?.status === 400) {
      log('   ✓ Erreur 400 attendue (validation échouée)', green);
      log(`   Message: ${error.response.data.message}`, green);
    } else {
      log(`   ✗ Erreur inattendue: ${error.response?.status || error.message}`, red);
    }
  }

  // Test 5: Login avec email invalide
  log('\n7. Test avec email invalide (format)...', yellow);
  try {
    await axios.post(
      `${API_BASE_URL}/auth/login`,
      {
        email: 'email-invalide',
        password: 'password123',
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000,
      }
    );
    log('   ✗ Devrait échouer mais a réussi (problème!)', red);
  } catch (error) {
    if (error.response?.status === 400) {
      log('   ✓ Erreur 400 attendue (email invalide)', green);
      log(`   Message: ${error.response.data.message}`, green);
    } else {
      log(`   ✗ Erreur inattendue: ${error.response?.status || error.message}`, red);
    }
  }

  log('\n=== Tests terminés ===\n', blue);
  log('💡 Astuce: Copiez le accessToken de la réponse pour tester les endpoints authentifiés!', yellow);
}

testLogin().catch((error) => {
  log(`\n✗ Erreur fatale: ${error.message}\n`, red);
  process.exit(1);
});

