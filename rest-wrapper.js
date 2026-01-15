#!/usr/bin/env node

/**
 * REST API Wrapper for OpenPages MCP Server
 * Provides HTTP endpoints for integration with Watsonx Orchestrate, Langflow, and other systems
 * 
 * Usage: node rest-wrapper.js
 */

import express from 'express';
import cors from 'cors';
import axios from 'axios';

const app = express();
app.use(express.json());
app.use(cors());

// Configuration from environment variables
const config = {
  baseUrl: process.env.OPENPAGES_BASE_URL || 'https://localhost/opgrc/api',
  username: process.env.OPENPAGES_USERNAME,
  password: process.env.OPENPAGES_PASSWORD,
  bearerToken: process.env.OPENPAGES_BEARER_TOKEN,
};

// Create OpenPages client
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
});

// Error handler middleware
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch((error) => {
    console.error('Error:', error.message);
    const status = error.response?.status || 500;
    const message = error.response?.data || { error: error.message };
    res.status(status).json(message);
  });
};

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'OpenPages MCP REST Wrapper',
    version: '1.0.0',
    openpages_url: config.baseUrl
  });
});

// API Documentation
app.get('/api', (req, res) => {
  res.json({
    name: 'OpenPages MCP REST API',
    version: '1.0.0',
    endpoints: {
      objects: {
        'GET /api/objects/:id': 'Get GRC Object by ID',
        'POST /api/objects': 'Create GRC Object',
        'PUT /api/objects/:id': 'Update GRC Object',
        'DELETE /api/objects/:id': 'Delete GRC Object',
      },
      query: {
        'POST /api/query': 'Query GRC Objects with SQL-like syntax',
      },
      search: {
        'GET /api/search': 'Search GRC Objects',
      },
      types: {
        'GET /api/types': 'List all Object Types',
        'GET /api/types/:id': 'Get Object Type details',
      },
      folders: {
        'GET /api/folders': 'Get root folders',
        'GET /api/folders/:id': 'Get folder details',
        'GET /api/folders/:id/resources': 'List folder contents',
      },
      workflows: {
        'GET /api/workflows': 'List workflow definitions',
        'GET /api/workflows/instances/:id': 'Get workflow instance',
        'POST /api/workflows/instances/:id/transition/:transition': 'Transition workflow',
      },
      associations: {
        'GET /api/objects/:id/associations': 'Get object associations',
      },
      configuration: {
        'GET /api/config/tags': 'Get tags',
        'GET /api/config/currencies': 'Get currencies',
        'GET /api/config/profiles': 'Get profiles',
      },
      processes: {
        'GET /api/processes': 'List processes',
        'GET /api/processes/:id': 'Get process details',
      },
    },
  });
});

// ============================================================================
// GRC Objects Endpoints
// ============================================================================

// Get GRC Object
app.get('/api/objects/:id', asyncHandler(async (req, res) => {
  const response = await client.get(`/v2/contents/${req.params.id}`, {
    params: req.query,
  });
  res.json(response.data);
}));

// Create GRC Object
app.post('/api/objects', asyncHandler(async (req, res) => {
  const response = await client.post('/v2/contents', req.body);
  res.status(201).json(response.data);
}));

// Update GRC Object
app.put('/api/objects/:id', asyncHandler(async (req, res) => {
  const response = await client.put(`/v2/contents/${req.params.id}`, req.body);
  res.json(response.data);
}));

// Delete GRC Object
app.delete('/api/objects/:id', asyncHandler(async (req, res) => {
  await client.delete(`/v2/contents/${req.params.id}`);
  res.status(204).send();
}));

// Get Object Associations
app.get('/api/objects/:id/associations', asyncHandler(async (req, res) => {
  const response = await client.get(`/v2/contents/${req.params.id}/associations`, {
    params: req.query,
  });
  res.json(response.data);
}));

// ============================================================================
// Query & Search Endpoints
// ============================================================================

// Query GRC Objects
app.post('/api/query', asyncHandler(async (req, res) => {
  const response = await client.post('/v2/query', req.body);
  res.json(response.data);
}));

// Search GRC Objects
app.get('/api/search', asyncHandler(async (req, res) => {
  const response = await client.get('/v2/search', { params: req.query });
  res.json(response.data);
}));

// ============================================================================
// Object Types Endpoints
// ============================================================================

// Get all Object Types
app.get('/api/types', asyncHandler(async (req, res) => {
  const response = await client.get('/v2/types', { params: req.query });
  res.json(response.data);
}));

// Get Object Type by ID
app.get('/api/types/:id', asyncHandler(async (req, res) => {
  const response = await client.get(`/v2/types/${req.params.id}`, {
    params: req.query,
  });
  res.json(response.data);
}));

// ============================================================================
// Folders Endpoints
// ============================================================================

// Get root folders
app.get('/api/folders', asyncHandler(async (req, res) => {
  const response = await client.get('/v2/folders');
  res.json(response.data);
}));

// Get folder by ID
app.get('/api/folders/:id', asyncHandler(async (req, res) => {
  const response = await client.get(`/v2/folders/${req.params.id}`);
  res.json(response.data);
}));

// Get folder resources
app.get('/api/folders/:id/resources', asyncHandler(async (req, res) => {
  const response = await client.get(`/v2/folders/${req.params.id}/resources`, {
    params: req.query,
  });
  res.json(response.data);
}));

// ============================================================================
// Workflows Endpoints
// ============================================================================

// Get workflow definitions
app.get('/api/workflows', asyncHandler(async (req, res) => {
  const response = await client.get('/v2/workflows/definitions', {
    params: req.query,
  });
  res.json(response.data);
}));

// Get workflow instance
app.get('/api/workflows/instances/:id', asyncHandler(async (req, res) => {
  const response = await client.get(`/v2/workflows/instances/${req.params.id}`);
  res.json(response.data);
}));

// Transition workflow
app.post('/api/workflows/instances/:id/transition/:transition', asyncHandler(async (req, res) => {
  const response = await client.post(
    `/v2/workflows/instances/${req.params.id}/transition/${req.params.transition}`
  );
  res.json(response.data);
}));

// ============================================================================
// Configuration Endpoints
// ============================================================================

// Get tags
app.get('/api/config/tags', asyncHandler(async (req, res) => {
  const response = await client.get('/v2/configuration/tags', {
    params: req.query,
  });
  res.json(response.data);
}));

// Get currencies
app.get('/api/config/currencies', asyncHandler(async (req, res) => {
  const response = await client.get('/v2/configuration/currencies', {
    params: req.query,
  });
  res.json(response.data);
}));

// Get profiles
app.get('/api/config/profiles', asyncHandler(async (req, res) => {
  const response = await client.get('/v2/configuration/profiles');
  res.json(response.data);
}));

// ============================================================================
// Processes Endpoints
// ============================================================================

// Get processes
app.get('/api/processes', asyncHandler(async (req, res) => {
  const response = await client.get('/v2/processes', { params: req.query });
  res.json(response.data);
}));

// Get process by ID
app.get('/api/processes/:id', asyncHandler(async (req, res) => {
  const response = await client.get(`/v2/processes/${req.params.id}`);
  res.json(response.data);
}));

// ============================================================================
// Server Startup
// ============================================================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('OpenPages MCP REST API Wrapper');
  console.log('='.repeat(60));
  console.log(`Server running on: http://localhost:${PORT}`);
  console.log(`API Documentation: http://localhost:${PORT}/api`);
  console.log(`Health Check: http://localhost:${PORT}/health`);
  console.log('');
  console.log('OpenPages Configuration:');
  console.log(`  Base URL: ${config.baseUrl}`);
  console.log(`  Auth Method: ${config.bearerToken ? 'Bearer Token' : 'Basic Auth'}`);
  console.log('='.repeat(60));
  console.log('');
  console.log('Ready to accept requests!');
  console.log('Press Ctrl+C to stop the server');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\nSIGINT received, shutting down gracefully...');
  process.exit(0);
});

// Made with Bob
