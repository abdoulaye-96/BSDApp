const axios = require('axios');

const API_BASE_URL = process.env.API_URL || 'http://localhost:5000/api/v1';

// Colors for console
const green = '\x1b[32m';
const red = '\x1b[31m';
const yellow = '\x1b[33m';
const blue = '\x1b[34m';
const reset = '\x1b[0m';

function log(message, color = reset) {
  console.log(`${color}${message}${reset}`);
}

async function testRegister() {
  log('\n=== Test de l\'endpoint /api/v1/auth/register ===\n', blue);

  // Test 1: Vérifier que le serveur est accessible
  try {
    log('1. Vérification du serveur...', yellow);
    await axios.get(`${API_BASE_URL.replace('/api/v1', '')}/health`, { timeout: 2000 });
    log('   ✓ Serveur accessible\n', green);
  } catch (error) {
    log('   ✗ Serveur non accessible. Assurez-vous que le serveur est démarré avec: npm run dev\n', red);
    process.exit(1);
  }

  // Test 2: Inscription avec données valides
  const timestamp = Date.now();
  const testEmail = `test${timestamp}@example.com`;
  
  log('2. Test d\'inscription avec données valides...', yellow);
  log(`   Email: ${testEmail}`, yellow);
  
  try {
    const response = await axios.post(
      `${API_BASE_URL}/auth/register`,
      {
        email: testEmail,
        password: 'password123',
        profile: {
          firstName: 'Test',
          lastName: 'User',
        },
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000,
      }
    );

    log('   ✓ Inscription réussie!', green);
    log(`   Status: ${response.status}`, green);
    log('   Réponse:', green);
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    if (error.response) {
      log(`   ✗ Erreur ${error.response.status}: ${error.response.data.message || 'Erreur inconnue'}`, red);
      log('   Détails:', red);
      console.log(JSON.stringify(error.response.data, null, 2));
    } else {
      log(`   ✗ Erreur de connexion: ${error.message}`, red);
    }
  }

  // Test 3: Tentative d'inscription avec email déjà utilisé
  log('\n3. Test d\'inscription avec email déjà utilisé...', yellow);
  try {
    await axios.post(
      `${API_BASE_URL}/auth/register`,
      {
        email: testEmail, // Même email que précédemment
        password: 'password123',
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000,
      }
    );
    log('   ✗ Devrait échouer mais a réussi (problème!)', red);
  } catch (error) {
    if (error.response?.status === 409) {
      log('   ✓ Erreur 409 attendue (email déjà utilisé)', green);
      log(`   Message: ${error.response.data.message}`, green);
    } else {
      log(`   ✗ Erreur inattendue: ${error.response?.status || error.message}`, red);
    }
  }

  // Test 4: Test avec données invalides (email manquant)
  log('\n4. Test avec données invalides (email manquant)...', yellow);
  try {
    await axios.post(
      `${API_BASE_URL}/auth/register`,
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

  // Test 5: Test avec mot de passe trop court
  log('\n5. Test avec mot de passe trop court (< 8 caractères)...', yellow);
  try {
    await axios.post(
      `${API_BASE_URL}/auth/register`,
      {
        email: `test${Date.now()}@example.com`,
        password: 'short', // Trop court
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000,
      }
    );
    log('   ✗ Devrait échouer mais a réussi (problème!)', red);
  } catch (error) {
    if (error.response?.status === 400) {
      log('   ✓ Erreur 400 attendue (mot de passe trop court)', green);
      log(`   Message: ${error.response.data.message}`, green);
    } else {
      log(`   ✗ Erreur inattendue: ${error.response?.status || error.message}`, red);
    }
  }

  // Test 6: Test avec email invalide
  log('\n6. Test avec email invalide...', yellow);
  try {
    await axios.post(
      `${API_BASE_URL}/auth/register`,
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

  // Test 7: Test avec différents rôles
  log('\n7. Test avec différents profils (toujours learner)...', yellow);
  const profiles = [
    { firstName: 'Alice', lastName: 'Smith' },
    { firstName: 'Bakeli', lastName: 'Student', bio: 'Passionné de dev web' },
    { companyName: 'Simplon Dakar', website: 'https://simplon.sn' },
  ];

  for (const profile of profiles) {
    try {
      await axios.post(
        `${API_BASE_URL}/auth/register`,
        {
          email: `testprofile${Date.now()}@example.com`,
          password: 'password123',
          profile,
        },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 5000,
        }
      );
      log('   ✓ Profil créé avec succès', green);
    } catch (error) {
      log(`   ✗ Erreur: ${error.response?.data?.message || error.message}`, red);
    }
  }

  log('\n=== Tests terminés ===\n', blue);
}

// Exécuter les tests
testRegister().catch((error) => {
  log(`\n✗ Erreur fatale: ${error.message}\n`, red);
  process.exit(1);
});

