#!/usr/bin/env node

/**
 * Simple test script to verify OpenPages connection
 * Run with: node test-connection.js
 */

import axios from 'axios';

const config = {
  baseUrl: process.env.OPENPAGES_BASE_URL || 'https://localhost/opgrc/api',
  username: process.env.OPENPAGES_USERNAME,
  password: process.env.OPENPAGES_PASSWORD,
  bearerToken: process.env.OPENPAGES_BEARER_TOKEN,
};

console.log('Testing OpenPages Connection...');
console.log('Base URL:', config.baseUrl);
console.log('Auth Method:', config.bearerToken ? 'Bearer Token' : 'Basic Auth');
console.log('---');

async function testConnection() {
  try {
    const auth = config.bearerToken
      ? { headers: { Authorization: `Bearer ${config.bearerToken}` } }
      : config.username && config.password
      ? { auth: { username: config.username, password: config.password } }
      : {};

    const client = axios.create({
      baseURL: config.baseUrl,
      ...auth,
      headers: {
        'Content-Type': 'application/json',
        ...auth.headers,
      },
      // Allow self-signed certificates for testing
      httpsAgent: new (await import('https')).Agent({
        rejectUnauthorized: false,
      }),
    });

    console.log('Test 1: Get Object Types');
    const typesResponse = await client.get('/v2/types', {
      params: { include_field_definitions: false },
    });
    console.log('✓ Success! Found', typesResponse.data.types?.length || 0, 'object types');
    console.log('  Sample types:', typesResponse.data.types?.slice(0, 3).map(t => t.name).join(', '));
    console.log('');

    console.log('Test 2: Get Root Folders');
    const foldersResponse = await client.get('/v2/folders');
    console.log('✓ Success! Found', foldersResponse.data.folders?.length || 0, 'root folders');
    console.log('');

    console.log('Test 3: Get Configuration Tags');
    const tagsResponse = await client.get('/v2/configuration/tags');
    console.log('✓ Success! Found', tagsResponse.data.tags?.length || 0, 'tags');
    console.log('');

    console.log('Test 4: Simple Query');
    const queryResponse = await client.post('/v2/query', {
      statement: 'SELECT [Resource ID] FROM [SOXBusEntity]',
      offset: 0,
      limit: 5,
    });
    console.log('✓ Success! Query returned', queryResponse.data.rows?.length || 0, 'results');
    console.log('');

    console.log('=================================');
    console.log('All tests passed! ✓');
    console.log('Your OpenPages MCP Server is ready to use.');
    console.log('=================================');

  } catch (error) {
    console.error('✗ Test failed!');
    console.error('');
    
    if (error.response) {
      console.error('HTTP Status:', error.response.status);
      console.error('Error:', error.response.data);
    } else if (error.request) {
      console.error('No response received from server');
      console.error('Check your OPENPAGES_BASE_URL and network connectivity');
    } else {
      console.error('Error:', error.message);
    }
    
    console.error('');
    console.error('Troubleshooting:');
    console.error('1. Verify OPENPAGES_BASE_URL is correct');
    console.error('2. Check username/password or bearer token');
    console.error('3. Ensure network connectivity to OpenPages server');
    console.error('4. Verify SSL certificates (or use self-signed for testing)');
    
    process.exit(1);
  }
}

// Check if required environment variables are set
if (!config.baseUrl) {
  console.error('Error: OPENPAGES_BASE_URL is not set');
  process.exit(1);
}

if (!config.bearerToken && (!config.username || !config.password)) {
  console.error('Error: Authentication not configured');
  console.error('Set either OPENPAGES_BEARER_TOKEN or both OPENPAGES_USERNAME and OPENPAGES_PASSWORD');
  process.exit(1);
}

testConnection();

// Made with Bob
