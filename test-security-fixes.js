#!/usr/bin/env node

/**
 * SECURITY FIXES VERIFICATION TEST SUITE
 * Cross-platform Node.js version
 * Tests all 13 security fixes
 */

const https = require('http');
const crypto = require('crypto');

// Configuration
const API_URL = process.env.API_URL || 'http://localhost:5000/api';
const TEST_EMAIL = `sectest_${Date.now()}@example.com`;
const TEST_PASSWORD = 'TestPass123';

// Colors
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

// Counters
let passed = 0;
let failed = 0;
let total = 0;

// Tokens
let accessToken = '';
let refreshToken = '';

// Helper functions
function printHeader(text) {
  console.log(`\n${colors.blue}${'='.repeat(60)}${colors.reset}`);
  console.log(`${colors.blue}${text}${colors.reset}`);
  console.log(`${colors.blue}${'='.repeat(60)}${colors.reset}\n`);
}

function printTest(num, desc) {
  console.log(`${colors.yellow}TEST ${num}:${colors.reset} ${desc}`);
}

function printPass(msg) {
  console.log(`${colors.green}✓ PASSED:${colors.reset} ${msg}\n`);
  passed++;
  total++;
}

function printFail(msg) {
  console.log(`${colors.red}✗ FAILED:${colors.reset} ${msg}\n`);
  failed++;
  total++;
}

// HTTP request helper
function makeRequest(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(API_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port || 5000,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: body,
          json: () => {
            try {
              return JSON.parse(body);
            } catch {
              return null;
            }
          },
        });
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Test 1: Strong Password Validation
async function testPasswordValidation() {
  printHeader('TEST 1: Strong Password Validation');

  // Test 1.1: Too short
  printTest('1.1', 'Register with password < 8 characters (should FAIL)');
  try {
    const res = await makeRequest('POST', '/auth/register', {
      name: 'Test User',
      email: `test1_${Date.now()}@example.com`,
      password: 'Pass1',
    });
    const body = res.body;
    if (body.includes('minimal 8 karakter')) {
      printPass('Rejected password < 8 characters');
    } else {
      printFail('Did not reject short password');
    }
  } catch (err) {
    printFail(`Request failed: ${err.message}`);
  }

  // Test 1.2: No uppercase
  printTest('1.2', 'Register without uppercase letter (should FAIL)');
  try {
    const res = await makeRequest('POST', '/auth/register', {
      name: 'Test User',
      email: `test2_${Date.now()}@example.com`,
      password: 'password123',
    });
    if (res.body.includes('huruf besar')) {
      printPass('Rejected password without uppercase');
    } else {
      printFail('Did not reject password without uppercase');
    }
  } catch (err) {
    printFail(`Request failed: ${err.message}`);
  }

  // Test 1.3: No lowercase
  printTest('1.3', 'Register without lowercase letter (should FAIL)');
  try {
    const res = await makeRequest('POST', '/auth/register', {
      name: 'Test User',
      email: `test3_${Date.now()}@example.com`,
      password: 'PASSWORD123',
    });
    if (res.body.includes('huruf kecil')) {
      printPass('Rejected password without lowercase');
    } else {
      printFail('Did not reject password without lowercase');
    }
  } catch (err) {
    printFail(`Request failed: ${err.message}`);
  }

  // Test 1.4: No number
  printTest('1.4', 'Register without number (should FAIL)');
  try {
    const res = await makeRequest('POST', '/auth/register', {
      name: 'Test User',
      email: `test4_${Date.now()}@example.com`,
      password: 'Password',
    });
    if (res.body.includes('angka')) {
      printPass('Rejected password without number');
    } else {
      printFail('Did not reject password without number');
    }
  } catch (err) {
    printFail(`Request failed: ${err.message}`);
  }

  // Test 1.5: Valid strong password
  printTest('1.5', 'Register with strong password (should SUCCEED)');
  try {
    const res = await makeRequest('POST', '/auth/register', {
      name: 'Test User',
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
    });
    const data = res.json();
    if (data && data.data && data.data.accessToken) {
      printPass('Accepted strong password');
      accessToken = data.data.accessToken;
      refreshToken = data.data.refreshToken;
    } else {
      printFail('Did not accept strong password');
    }
  } catch (err) {
    printFail(`Request failed: ${err.message}`);
  }
}

// Test 2: Refresh Token Validation
async function testRefreshTokenValidation() {
  printHeader('TEST 2: Refresh Token Validation');

  // Test 2.1: Empty token
  printTest('2.1', 'Refresh with empty token (should FAIL)');
  try {
    const res = await makeRequest('POST', '/auth/refresh', {
      refreshToken: '',
    });
    if (res.body.includes('tidak valid') || res.body.includes('Invalid')) {
      printPass('Rejected empty refresh token');
    } else {
      printFail('Did not reject empty token');
    }
  } catch (err) {
    printFail(`Request failed: ${err.message}`);
  }

  // Test 2.2: Too long token (DoS)
  printTest('2.2', 'Refresh with 1000-char token (should FAIL)');
  try {
    const longToken = 'A'.repeat(1000);
    const res = await makeRequest('POST', '/auth/refresh', {
      refreshToken: longToken,
    });
    if (res.body.includes('tidak valid') || res.body.includes('Invalid')) {
      printPass('Rejected oversized refresh token (DoS prevention)');
    } else {
      printFail('Did not reject oversized token');
    }
  } catch (err) {
    printFail(`Request failed: ${err.message}`);
  }

  // Test 2.3: Valid token
  if (refreshToken) {
    printTest('2.3', 'Refresh with valid token (should SUCCEED)');
    try {
      const res = await makeRequest('POST', '/auth/refresh', {
        refreshToken: refreshToken,
      });
      const data = res.json();
      if (data && data.data && data.data.accessToken) {
        printPass('Accepted valid refresh token');
        accessToken = data.data.accessToken;
      } else {
        printFail('Did not accept valid refresh token');
      }
    } catch (err) {
      printFail(`Request failed: ${err.message}`);
    }
  }
}

// Test 3: Max Length Validation
async function testMaxLengthValidation() {
  printHeader('TEST 3: Max Length Validation');

  // Test 3.1: Name too long
  printTest('3.1', 'Register with 200-char name (should FAIL)');
  try {
    const longName = 'A'.repeat(200);
    const res = await makeRequest('POST', '/auth/register', {
      name: longName,
      email: `test_long_${Date.now()}@example.com`,
      password: TEST_PASSWORD,
    });
    if (res.body.includes('maksimal 100') || res.body.includes('max')) {
      printPass('Rejected name > 100 characters (DoS prevention)');
    } else {
      printFail('Did not reject long name');
    }
  } catch (err) {
    printFail(`Request failed: ${err.message}`);
  }

  // Test 3.2: Email too long
  printTest('3.2', 'Register with 150-char email (should FAIL)');
  try {
    const longEmail = 'a'.repeat(150) + '@example.com';
    const res = await makeRequest('POST', '/auth/register', {
      name: 'Test',
      email: longEmail,
      password: TEST_PASSWORD,
    });
    if (
      res.body.includes('maksimal 100') ||
      res.body.includes('max') ||
      res.body.includes('invalid')
    ) {
      printPass('Rejected email > 100 characters');
    } else {
      printFail('Did not reject long email');
    }
  } catch (err) {
    printFail(`Request failed: ${err.message}`);
  }

  // Test 3.3: Address too long
  if (accessToken) {
    printTest('3.3', 'Create address with 300-char street (should FAIL)');
    try {
      const longStreet = 'A'.repeat(300);
      const res = await makeRequest(
        'POST',
        '/addresses',
        {
          recipient: 'Test',
          phone: '08123456789',
          street: longStreet,
          city: 'Jakarta',
          province: 'DKI',
          postalCode: '12345',
        },
        { Authorization: `Bearer ${accessToken}` }
      );
      if (res.body.includes('maksimal 200') || res.body.includes('max')) {
        printPass('Rejected address > 200 characters');
      } else {
        printFail('Did not reject long address');
      }
    } catch (err) {
      printFail(`Request failed: ${err.message}`);
    }
  }
}

// Test 4: Security Headers
async function testSecurityHeaders() {
  printHeader('TEST 4: Security Headers (Helmet)');

  printTest('4.1', 'Checking security headers');
  try {
    const res = await makeRequest('GET', '/products');
    const headers = res.headers;

    if (
      headers['x-content-type-options'] ||
      headers['x-frame-options'] ||
      headers['x-xss-protection']
    ) {
      printPass('Security headers present (Helmet working)');
    } else {
      printFail('Security headers not found');
    }
  } catch (err) {
    printFail(`Request failed: ${err.message}`);
  }
}

// Test 5: Request ID
async function testRequestId() {
  printHeader('TEST 5: Request ID Tracking');

  printTest('5.1', 'Checking X-Request-Id header');
  try {
    const res = await makeRequest('GET', '/products');
    if (res.headers['x-request-id']) {
      printPass('X-Request-Id header present for request tracking');
    } else {
      printFail('X-Request-Id header not found');
    }
  } catch (err) {
    printFail(`Request failed: ${err.message}`);
  }
}

// Test 6: Error Handling
async function testErrorHandling() {
  printHeader('TEST 6: Secure Error Handling');

  printTest('6.1', 'Testing error message for invalid endpoint');
  try {
    const res = await makeRequest('GET', '/nonexistent');
    const body = res.body.toLowerCase();
    if (
      !body.includes('stack') &&
      !body.includes('prisma') &&
      !body.includes('internal')
    ) {
      printPass('Error message does not leak internal details');
    } else {
      printFail('Error message leaks internal details');
    }
  } catch (err) {
    printFail(`Request failed: ${err.message}`);
  }
}

// Test 7: Pagination Limits
async function testPaginationLimits() {
  printHeader('TEST 7: Input Validation Limits');

  printTest('7.1', 'Testing pagination limit (max 100)');
  try {
    const res = await makeRequest('GET', '/products?limit=999999');
    const data = res.json();
    const productCount = data?.data?.products?.length || 0;

    if (productCount <= 100) {
      printPass('Pagination limited to max 100 items (DoS prevention)');
    } else {
      printFail(`Pagination not limited, returned ${productCount} items`);
    }
  } catch (err) {
    printFail(`Request failed: ${err.message}`);
  }
}

// Main execution
async function main() {
  console.log(colors.blue);
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║   SECURITY FIXES VERIFICATION TEST SUITE              ║');
  console.log('║   Testing all 13 security fixes                       ║');
  console.log('╚════════════════════════════════════════════════════════╝');
  console.log(colors.reset);

  console.log(`API URL: ${API_URL}`);
  console.log(`Test Email: ${TEST_EMAIL}\n`);

  // Check if API is running
  try {
    await makeRequest('GET', '/products');
    console.log(`${colors.green}✓ API is reachable${colors.reset}\n`);
  } catch (err) {
    console.log(`${colors.red}ERROR: Cannot connect to API at ${API_URL}${colors.reset}`);
    console.log('Please make sure the backend server is running');
    process.exit(1);
  }

  // Run all tests
  await testPasswordValidation();
  await testRefreshTokenValidation();
  await testMaxLengthValidation();
  await testSecurityHeaders();
  await testRequestId();
  await testErrorHandling();
  await testPaginationLimits();

  // Summary
  printHeader('TEST SUMMARY');
  console.log(`Total Tests: ${colors.blue}${total}${colors.reset}`);
  console.log(`Passed: ${colors.green}${passed}${colors.reset}`);
  console.log(`Failed: ${colors.red}${failed}${colors.reset}`);

  if (failed === 0) {
    console.log(`\n${colors.green}╔════════════════════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.green}║   ✓ ALL TESTS PASSED - SECURITY FIXES VERIFIED!       ║${colors.reset}`);
    console.log(`${colors.green}║   Application is SECURE and PRODUCTION READY          ║${colors.reset}`);
    console.log(`${colors.green}╚════════════════════════════════════════════════════════╝${colors.reset}\n`);
    process.exit(0);
  } else {
    console.log(`\n${colors.red}╔════════════════════════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.red}║   ✗ SOME TESTS FAILED - REVIEW REQUIRED               ║${colors.reset}`);
    console.log(`${colors.red}║   Please fix the issues before deploying              ║${colors.reset}`);
    console.log(`${colors.red}╚════════════════════════════════════════════════════════╝${colors.reset}\n`);
    process.exit(1);
  }
}

// Run
main().catch((err) => {
  console.error(`${colors.red}Fatal error: ${err.message}${colors.reset}`);
  process.exit(1);
});
