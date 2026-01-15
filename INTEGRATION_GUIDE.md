# Integration Guide - Watsonx Orchestrate & Langflow

This guide explains how to integrate the IBM OpenPages MCP Server with Watsonx Orchestrate and Langflow.

## Table of Contents

1. [Watsonx Orchestrate Integration](#watsonx-orchestrate-integration)
2. [Langflow Integration](#langflow-integration)
3. [Generic MCP Client Integration](#generic-mcp-client-integration)
4. [API Endpoint Wrapper](#api-endpoint-wrapper)

---

## Watsonx Orchestrate Integration

Watsonx Orchestrate can consume the OpenPages MCP server through its custom skill integration capabilities.

### Option 1: Direct MCP Integration (if supported)

If Watsonx Orchestrate supports MCP protocol directly:

1. **Start the MCP Server**
   ```bash
   export OPENPAGES_BASE_URL="https://your-server.com/opgrc/api"
   export OPENPAGES_USERNAME="your-username"
   export OPENPAGES_PASSWORD="your-password"
   
   node dist/index.js
   ```

2. **Configure in Watsonx Orchestrate**
   - Navigate to Skills → Add Custom Skill
   - Select "MCP Server" as the integration type
   - Provide the server connection details
   - Map the 18 available tools to Orchestrate skills

### Option 2: REST API Wrapper

Since Watsonx Orchestrate works well with REST APIs, we can create a REST wrapper around the MCP server.

**Create `rest-wrapper.js`:**

```javascript
import express from 'express';
import { OpenPagesClient } from './dist/index.js';

const app = express();
app.use(express.json());

const config = {
  baseUrl: process.env.OPENPAGES_BASE_URL,
  username: process.env.OPENPAGES_USERNAME,
  password: process.env.OPENPAGES_PASSWORD,
  bearerToken: process.env.OPENPAGES_BEARER_TOKEN,
};

const client = new OpenPagesClient(config);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'OpenPages MCP REST Wrapper' });
});

// Get GRC Object
app.get('/api/objects/:id', async (req, res) => {
  try {
    const result = await client.getGrcObject(req.params.id, req.query);
    res.json(result);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.message });
  }
});

// Create GRC Object
app.post('/api/objects', async (req, res) => {
  try {
    const result = await client.createGrcObject(req.body);
    res.status(201).json(result);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.message });
  }
});

// Update GRC Object
app.put('/api/objects/:id', async (req, res) => {
  try {
    const result = await client.updateGrcObject(req.params.id, req.body);
    res.json(result);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.message });
  }
});

// Delete GRC Object
app.delete('/api/objects/:id', async (req, res) => {
  try {
    await client.deleteGrcObject(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.message });
  }
});

// Query
app.post('/api/query', async (req, res) => {
  try {
    const result = await client.query(req.body.statement, req.body);
    res.json(result);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.message });
  }
});

// Search
app.get('/api/search', async (req, res) => {
  try {
    const result = await client.search(req.query.q, req.query);
    res.json(result);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.message });
  }
});

// Get Object Types
app.get('/api/types', async (req, res) => {
  try {
    const result = await client.getObjectTypes(req.query.include_fields === 'true');
    res.json(result);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.message });
  }
});

// Get Workflows
app.get('/api/workflows', async (req, res) => {
  try {
    const result = await client.getWorkflowDefinitions(req.query.object_type);
    res.json(result);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.message });
  }
});

// Transition Workflow
app.post('/api/workflows/:id/transition/:transition', async (req, res) => {
  try {
    const result = await client.transitionWorkflow(req.params.id, req.params.transition);
    res.json(result);
  } catch (error) {
    res.status(error.response?.status || 500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`OpenPages REST API Wrapper running on port ${PORT}`);
});
```

**Start the REST wrapper:**
```bash
node rest-wrapper.js
```

**Configure in Watsonx Orchestrate:**
1. Add Custom Skill → REST API
2. Base URL: `http://localhost:3000/api`
3. Define operations for each endpoint
4. Map request/response schemas

### Option 3: OpenAPI Specification for Watsonx

Create an OpenAPI spec that Watsonx Orchestrate can import:

**Create `openapi-wrapper.yaml`:**

```yaml
openapi: 3.0.0
info:
  title: OpenPages MCP API
  version: 1.0.0
  description: REST wrapper for OpenPages MCP Server
servers:
  - url: http://localhost:3000/api
paths:
  /objects/{id}:
    get:
      summary: Get GRC Object
      operationId: getObject
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: Success
          content:
            application/json:
              schema:
                type: object
  /objects:
    post:
      summary: Create GRC Object
      operationId: createObject
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                type_definition_id:
                  type: string
                name:
                  type: string
      responses:
        '201':
          description: Created
  /query:
    post:
      summary: Query GRC Objects
      operationId: queryObjects
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                statement:
                  type: string
      responses:
        '200':
          description: Success
```

---

## Langflow Integration

Langflow can integrate with the MCP server through custom components or API calls.

### Option 1: Custom Langflow Component

Create a custom Langflow component that wraps the MCP server:

**Create `langflow_openpages_component.py`:**

```python
from langflow import CustomComponent
from langchain.tools import Tool
import requests
import json

class OpenPagesComponent(CustomComponent):
    display_name = "OpenPages MCP"
    description = "Interact with IBM OpenPages via MCP Server"
    
    def build_config(self):
        return {
            "base_url": {
                "display_name": "Base URL",
                "info": "OpenPages API base URL",
            },
            "username": {
                "display_name": "Username",
                "password": True,
            },
            "password": {
                "display_name": "Password",
                "password": True,
            },
        }
    
    def build(self, base_url: str, username: str, password: str):
        # Create tools for each MCP operation
        tools = []
        
        def get_object(object_id: str) -> str:
            """Get a GRC Object by ID"""
            response = requests.get(
                f"{base_url}/v2/contents/{object_id}",
                auth=(username, password)
            )
            return json.dumps(response.json(), indent=2)
        
        def query_objects(statement: str) -> str:
            """Query GRC Objects using SQL-like syntax"""
            response = requests.post(
                f"{base_url}/v2/query",
                json={"statement": statement},
                auth=(username, password)
            )
            return json.dumps(response.json(), indent=2)
        
        def search_objects(search_term: str) -> str:
            """Search GRC Objects"""
            response = requests.get(
                f"{base_url}/v2/search",
                params={"q": search_term},
                auth=(username, password)
            )
            return json.dumps(response.json(), indent=2)
        
        tools.append(Tool(
            name="get_openpages_object",
            func=get_object,
            description="Get a GRC Object by ID from OpenPages"
        ))
        
        tools.append(Tool(
            name="query_openpages",
            func=query_objects,
            description="Query OpenPages objects using SQL-like syntax"
        ))
        
        tools.append(Tool(
            name="search_openpages",
            func=search_objects,
            description="Search OpenPages objects"
        ))
        
        return tools
```

### Option 2: HTTP Request Component

Use Langflow's built-in HTTP Request component:

1. **Add HTTP Request Component**
   - Drag "HTTP Request" component to canvas
   - Configure base URL: `https://your-server.com/opgrc/api`
   - Add authentication headers

2. **Create Flow for Each Operation**

   **Get Object Flow:**
   ```
   Input → HTTP Request (GET /v2/contents/{id}) → Output
   ```

   **Query Flow:**
   ```
   Input → HTTP Request (POST /v2/query) → JSON Parser → Output
   ```

   **Search Flow:**
   ```
   Input → HTTP Request (GET /v2/search?q={term}) → Output
   ```

3. **Use with LLM Agent**
   ```
   User Input → LLM Agent → Tool Selector → HTTP Request → Response Parser → Output
   ```

### Option 3: Python API Client for Langflow

Create a Python wrapper that Langflow can use:

**Create `openpages_langflow.py`:**

```python
import requests
from typing import Dict, List, Optional
import json

class OpenPagesClient:
    def __init__(self, base_url: str, username: str = None, password: str = None, bearer_token: str = None):
        self.base_url = base_url
        self.session = requests.Session()
        
        if bearer_token:
            self.session.headers.update({'Authorization': f'Bearer {bearer_token}'})
        elif username and password:
            self.session.auth = (username, password)
        
        self.session.headers.update({'Content-Type': 'application/json'})
    
    def get_object(self, object_id: str, include_associations: str = 'none') -> Dict:
        """Get a GRC Object by ID"""
        response = self.session.get(
            f"{self.base_url}/v2/contents/{object_id}",
            params={'include_associations': include_associations}
        )
        response.raise_for_status()
        return response.json()
    
    def create_object(self, data: Dict) -> Dict:
        """Create a new GRC Object"""
        response = self.session.post(
            f"{self.base_url}/v2/contents",
            json=data
        )
        response.raise_for_status()
        return response.json()
    
    def query(self, statement: str, limit: int = 100) -> Dict:
        """Query GRC Objects"""
        response = self.session.post(
            f"{self.base_url}/v2/query",
            json={'statement': statement, 'limit': limit}
        )
        response.raise_for_status()
        return response.json()
    
    def search(self, search_term: str, types: str = None) -> Dict:
        """Search GRC Objects"""
        params = {'q': search_term}
        if types:
            params['types'] = types
        
        response = self.session.get(
            f"{self.base_url}/v2/search",
            params=params
        )
        response.raise_for_status()
        return response.json()
    
    def get_object_types(self) -> Dict:
        """Get all object types"""
        response = self.session.get(f"{self.base_url}/v2/types")
        response.raise_for_status()
        return response.json()
    
    def get_workflows(self, object_type: str = None) -> Dict:
        """Get workflow definitions"""
        params = {'object_type': object_type} if object_type else {}
        response = self.session.get(
            f"{self.base_url}/v2/workflows/definitions",
            params=params
        )
        response.raise_for_status()
        return response.json()

# Usage in Langflow
def create_openpages_tools(base_url: str, username: str, password: str):
    """Create LangChain tools for OpenPages"""
    from langchain.tools import Tool
    
    client = OpenPagesClient(base_url, username, password)
    
    return [
        Tool(
            name="get_openpages_object",
            func=lambda id: json.dumps(client.get_object(id), indent=2),
            description="Get a GRC Object from OpenPages by ID"
        ),
        Tool(
            name="query_openpages",
            func=lambda stmt: json.dumps(client.query(stmt), indent=2),
            description="Query OpenPages using SQL-like syntax"
        ),
        Tool(
            name="search_openpages",
            func=lambda term: json.dumps(client.search(term), indent=2),
            description="Search OpenPages objects"
        ),
    ]
```

**Use in Langflow:**
1. Import the Python module
2. Create tools using `create_openpages_tools()`
3. Add to Agent component
4. Connect to LLM

---

## Generic MCP Client Integration

For any system that supports MCP protocol:

### MCP Server Configuration

```json
{
  "mcpServers": {
    "openpages": {
      "command": "node",
      "args": ["/path/to/dist/index.js"],
      "env": {
        "OPENPAGES_BASE_URL": "https://your-server.com/opgrc/api",
        "OPENPAGES_USERNAME": "username",
        "OPENPAGES_PASSWORD": "password"
      }
    }
  }
}
```

### Available MCP Tools

All 18 tools are available via MCP protocol:

1. `openpages_get_object` - Get GRC Object
2. `openpages_create_object` - Create GRC Object
3. `openpages_update_object` - Update GRC Object
4. `openpages_delete_object` - Delete GRC Object
5. `openpages_query` - Query objects
6. `openpages_search` - Search objects
7. `openpages_get_object_types` - List object types
8. `openpages_get_object_type` - Get object type details
9. `openpages_get_folders` - Get folders
10. `openpages_get_folder` - Get folder details
11. `openpages_get_folder_resources` - List folder contents
12. `openpages_get_workflows` - List workflows
13. `openpages_get_workflow_instance` - Get workflow instance
14. `openpages_transition_workflow` - Transition workflow
15. `openpages_get_associations` - Get object associations
16. `openpages_get_tags` - Get tags
17. `openpages_get_currencies` - Get currencies
18. `openpages_get_profiles` - Get profiles
19. `openpages_get_processes` - Get processes

---

## API Endpoint Wrapper

For maximum compatibility, expose the MCP server as REST endpoints:

### Installation

```bash
npm install express cors
```

### Complete REST Wrapper

See the `rest-wrapper.js` example above, then:

```bash
# Start the wrapper
PORT=3000 node rest-wrapper.js

# Test endpoints
curl http://localhost:3000/health
curl http://localhost:3000/api/types
```

### Docker Deployment

**Create `Dockerfile`:**

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["node", "rest-wrapper.js"]
```

**Build and run:**
```bash
docker build -t openpages-mcp-rest .
docker run -p 3000:3000 \
  -e OPENPAGES_BASE_URL=https://your-server.com/opgrc/api \
  -e OPENPAGES_USERNAME=username \
  -e OPENPAGES_PASSWORD=password \
  openpages-mcp-rest
```

---

## Integration Comparison

| Feature | Watsonx Orchestrate | Langflow | Generic MCP |
|---------|-------------------|----------|-------------|
| Protocol | REST API preferred | HTTP/Python | MCP native |
| Setup Complexity | Medium | Low | Low |
| Custom Components | Yes | Yes | N/A |
| Authentication | OAuth/Basic | Basic/Token | Configurable |
| Best Approach | REST Wrapper | Python Client | Direct MCP |

---

## Troubleshooting

### Watsonx Orchestrate Issues
- Ensure REST wrapper is accessible
- Check OpenAPI spec is valid
- Verify authentication headers
- Test endpoints with curl first

### Langflow Issues
- Install required Python packages
- Check component imports
- Verify API connectivity
- Test with simple HTTP requests first

### General Issues
- Verify OpenPages credentials
- Check network connectivity
- Review error logs
- Test with `test-connection.js`

---

## Support

For integration-specific questions:
- **Watsonx Orchestrate**: IBM Watsonx documentation
- **Langflow**: Langflow community forums
- **MCP Protocol**: Model Context Protocol docs
- **This Server**: Open an issue on GitHub