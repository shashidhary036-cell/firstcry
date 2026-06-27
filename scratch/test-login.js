const assert = require('assert');

async function testLoginFlow() {
  console.log('Starting end-to-end login and session validation test...');

  try {
    // 1. Test /api/auth/login
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'superadmin@intellitots.com',
        password: 'password123'
      })
    });

    const loginData = await loginResponse.json();
    console.log('Login Response:', loginData);

    assert.strictEqual(loginResponse.status, 200, 'Login HTTP status should be 200');
    assert.strictEqual(loginData.success, true, 'Login response success should be true');
    assert.ok(loginData.token, 'Login response should contain a JWT token');
    assert.strictEqual(loginData.user.email, 'superadmin@intellitots.com', 'User email should match');
    assert.strictEqual(loginData.user.role, 'Super Admin', 'User role should match');
    console.log('✔ Login authentication test passed.');

    // 2. Test /api/auth/me using the token
    const meResponse = await fetch('http://localhost:5000/api/auth/me', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loginData.token}`
      }
    });

    const meData = await meResponse.json();
    console.log('Session Verification Response:', meData);

    assert.strictEqual(meResponse.status, 200, 'Session verification HTTP status should be 200');
    assert.strictEqual(meData.success, true, 'Session verification success should be true');
    assert.strictEqual(meData.user.email, 'superadmin@intellitots.com', 'Session user email should match');
    assert.strictEqual(meData.user.role, 'Super Admin', 'Session user role should match');
    console.log('✔ Session verification (/auth/me) test passed.');

    console.log('🎉 ALL LOGIN FLOW TESTS COMPLETED SUCCESSFULLY!');
  } catch (error) {
    console.error('❌ Test failed with error:', error);
    process.exit(1);
  }
}

testLoginFlow();
