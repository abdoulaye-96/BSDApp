const axios = require('axios');

const API_BASE_URL = process.env.API_URL || 'http://localhost:5000/api/v1';

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
};

let accessToken = null;
let refreshToken = null;
let testUser = null;

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSuccess(message) {
  log(`✓ ${message}`, 'green');
}

function logError(message) {
  log(`✗ ${message}`, 'red');
}

function logInfo(message) {
  log(`ℹ ${message}`, 'blue');
}

async function testEndpoint(name, method, url, data = null, headers = {}) {
  try {
    logInfo(`\nTesting: ${name}`);
    const config = {
      method,
      url: `${API_BASE_URL}${url}`,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      timeout: 5000,
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    logSuccess(`${name} - Status: ${response.status}`);
    if (response.data) {
      console.log(JSON.stringify(response.data, null, 2).substring(0, 200) + '...');
    }
    return { success: true, data: response.data };
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      logError(`${name} - Connection refused. Is the server running on ${API_BASE_URL}?`);
    } else {
      const status = error.response?.status || 'N/A';
      const message = error.response?.data?.message || error.message;
      logError(`${name} - Status: ${status} - ${message}`);
      if (error.response?.data) {
        console.log(JSON.stringify(error.response.data, null, 2));
      }
    }
    return { success: false, error: error.response?.data || error.message };
  }
}

async function checkServer() {
  try {
    logInfo('Checking if server is running...');
    await axios.get(`${API_BASE_URL.replace('/api/v1', '')}/health`, { timeout: 2000 });
    logSuccess('Server is running!');
    return true;
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      logError(`\n❌ Server is not running!\n`);
      logError(`Please start the server first with: npm run dev`);
      logError(`Expected server at: ${API_BASE_URL.replace('/api/v1', '')}\n`);
      return false;
    }
    // Try API health endpoint
    try {
      await axios.get(`${API_BASE_URL}/health`, { timeout: 2000 });
      logSuccess('Server is running!');
      return true;
    } catch (e) {
      logError(`\n❌ Server is not running!\n`);
      logError(`Please start the server first with: npm run dev`);
      return false;
    }
  }
}

async function runTests() {
  log('\n=== BSD App API Tests ===\n', 'blue');

  const serverRunning = await checkServer();
  if (!serverRunning) {
    process.exit(1);
  }

  // Test 1: Health check (root level)
  try {
    logInfo('\nTesting: Health Check (root)');
    const response = await axios.get(`${API_BASE_URL.replace('/api/v1', '')}/health`);
    logSuccess(`Health Check - Status: ${response.status}`);
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    logError(`Health Check - ${error.message}`);
  }

  // Test 2: Root endpoint
  await testEndpoint('Root Endpoint', 'GET', '/');

  // Test 3: Register a new user
  const email = `test${Date.now()}@example.com`;
  const password = 'testpassword123';
  const registerResult = await testEndpoint(
    'Register User',
    'POST',
    '/auth/register',
    {
      email,
      password,
      role: 'learner',
      profile: {
        firstName: 'Test',
        lastName: 'User',
      },
    }
  );

  if (registerResult.success) {
    testUser = registerResult.data.user;
    logSuccess(`User created: ${testUser.email}`);
  }

  // Test 4: Login
  const loginResult = await testEndpoint('Login', 'POST', '/auth/login', {
    email,
    password,
  });

  if (loginResult.success) {
    accessToken = loginResult.data.accessToken;
    refreshToken = loginResult.data.refreshToken;
    logSuccess('Login successful - Tokens received');
  }

  // Test 5: Get profile (authenticated)
  if (accessToken) {
    await testEndpoint(
      'Get Profile',
      'GET',
      '/auth/me',
      null,
      { Authorization: `Bearer ${accessToken}` }
    );
  }

  // Test 6: Refresh token
  if (refreshToken) {
    const refreshResult = await testEndpoint('Refresh Token', 'POST', '/auth/refresh', {
      refreshToken,
    });
    if (refreshResult.success) {
      accessToken = refreshResult.data.accessToken;
      logSuccess('Token refreshed');
    }
  }

  // Test 7: Get resources (public)
  await testEndpoint('Get Resources', 'GET', '/resources?page=1&limit=10');

  // Test 8: Create resource (authenticated)
  if (accessToken) {
    await testEndpoint(
      'Create Resource',
      'POST',
      '/resources',
      {
        title: 'Test Resource',
        description: 'This is a test resource',
        type: 'article',
        url: 'https://example.com',
        tags: ['test', 'api'],
      },
      { Authorization: `Bearer ${accessToken}` }
    );
  }

  // Test 9: Get trainings (public)
  await testEndpoint('Get Trainings', 'GET', '/trainings?page=1&limit=10');

  // Test 10: Get job offers (public)
  await testEndpoint('Get Job Offers', 'GET', '/jobs?page=1&limit=10');

  // Test 11: Try to access protected route without token
  await testEndpoint('Protected Route Without Token', 'GET', '/auth/me');

  // Test 12: Try to register with existing email
  if (testUser) {
    await testEndpoint(
      'Register Duplicate Email',
      'POST',
      '/auth/register',
      {
        email: testUser.email,
        password: 'password123',
      }
    );
  }

  log('\n=== Tests Completed ===\n', 'blue');
}

// Run tests
runTests().catch((error) => {
  logError(`\nTest suite failed: ${error.message}`);
  process.exit(1);
});

