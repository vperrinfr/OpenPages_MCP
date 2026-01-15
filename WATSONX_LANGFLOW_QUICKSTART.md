# Quick Start for Watsonx Orchestrate & Langflow

This guide gets you started with IBM OpenPages integration in **Watsonx Orchestrate** or **Langflow** in under 10 minutes.

## Prerequisites

- Node.js 18+ installed
- Access to IBM OpenPages instance
- Valid OpenPages credentials
- Watsonx Orchestrate or Langflow environment

---

## For Watsonx Orchestrate Users

### Step 1: Install and Configure

```bash
# Clone and setup
git clone <repository-url>
cd mcp-openpages-server
npm install
npm run build

# Configure credentials
export OPENPAGES_BASE_URL="https://your-server.com/opgrc/api"
export OPENPAGES_USERNAME="your-username"
export OPENPAGES_PASSWORD="your-password"
```

### Step 2: Start REST API Wrapper

```bash
# Start the REST wrapper (runs on port 3000)
npm run rest
```

You should see:
```
OpenPages MCP REST API Wrapper
Server running on: http://localhost:3000
API Documentation: http://localhost:3000/api
```

### Step 3: Test the API

```bash
# Test health endpoint
curl http://localhost:3000/health

# Test getting object types
curl http://localhost:3000/api/types

# Test search
curl "http://localhost:3000/api/search?q=audit"
```

### Step 4: Configure in Watsonx Orchestrate

1. **Open Watsonx Orchestrate**
2. **Navigate to Skills → Add Custom Skill**
3. **Choose "REST API" integration**
4. **Configure Base URL:** `http://localhost:3000/api`
5. **Add Authentication** (if needed for your setup)
6. **Import Operations:**

   **Get Object:**
   - Method: GET
   - Path: `/objects/{id}`
   - Description: "Get OpenPages object by ID"

   **Create Object:**
   - Method: POST
   - Path: `/objects`
   - Description: "Create new OpenPages object"

   **Query Objects:**
   - Method: POST
   - Path: `/query`
   - Description: "Query OpenPages objects"

   **Search Objects:**
   - Method: GET
   - Path: `/search`
   - Description: "Search OpenPages objects"

7. **Test the Skills** in Watsonx Orchestrate
8. **Create Workflows** using the OpenPages skills

### Available REST Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/objects/:id` | GET | Get object by ID |
| `/api/objects` | POST | Create object |
| `/api/objects/:id` | PUT | Update object |
| `/api/objects/:id` | DELETE | Delete object |
| `/api/query` | POST | Query objects |
| `/api/search` | GET | Search objects |
| `/api/types` | GET | List object types |
| `/api/workflows` | GET | List workflows |
| `/api/folders/:id/resources` | GET | List folder contents |

### Example Watsonx Orchestrate Workflows

**Workflow 1: Create and Link Objects**
```
1. Create Business Entity (POST /api/objects)
2. Create Risk (POST /api/objects)
3. Link Risk to Business Entity (via associations)
```

**Workflow 2: Compliance Check**
```
1. Query all open issues (POST /api/query)
2. For each issue, check workflow status
3. Generate compliance report
```

---

## For Langflow Users

### Step 1: Install and Configure

Same as Watsonx Step 1 above.

### Step 2: Choose Integration Method

#### Option A: Use REST API (Recommended)

1. **Start REST wrapper:**
   ```bash
   npm run rest
   ```

2. **In Langflow:**
   - Add "HTTP Request" component
   - Set base URL: `http://localhost:3000/api`
   - Configure endpoints as needed

#### Option B: Use Python Client

1. **Create Python wrapper** (see INTEGRATION_GUIDE.md)
2. **Import in Langflow** as custom component
3. **Use with LangChain agents**

### Step 3: Create Langflow Components

#### HTTP Request Component Setup

**Get Object Flow:**
```
Input (object_id) 
  → HTTP Request (GET /api/objects/{id})
  → JSON Parser
  → Output
```

**Query Flow:**
```
Input (query_statement)
  → HTTP Request (POST /api/query)
  → JSON Parser
  → Output
```

**Search Flow:**
```
Input (search_term)
  → HTTP Request (GET /api/search?q={term})
  → JSON Parser
  → Output
```

### Step 4: Create Agent with OpenPages Tools

```
User Input
  → LLM Agent (with OpenPages tools)
  → Tool Selector
  → HTTP Request to OpenPages
  → Response Parser
  → Output to User
```

### Example Langflow Flows

**Flow 1: Smart Search**
```
User Query → LLM → Determine Search Type → 
  If "specific object" → GET /api/objects/:id
  If "query" → POST /api/query
  If "search" → GET /api/search
→ Format Results → Display
```

**Flow 2: Risk Assessment**
```
Input: Business Entity ID →
  GET /api/objects/:id →
  GET /api/objects/:id/associations →
  For each risk:
    GET workflow status →
    Calculate risk score →
  Generate Report
```

**Flow 3: Automated Compliance**
```
Schedule Trigger →
  POST /api/query (get overdue items) →
  For each item:
    Check status →
    Send notification →
    Update workflow →
  Log results
```

### Python Code Example for Langflow

```python
import requests

def get_openpages_object(object_id: str) -> dict:
    """Get OpenPages object - use in Langflow custom component"""
    response = requests.get(
        f"http://localhost:3000/api/objects/{object_id}"
    )
    return response.json()

def query_openpages(statement: str) -> dict:
    """Query OpenPages - use in Langflow custom component"""
    response = requests.post(
        "http://localhost:3000/api/query",
        json={"statement": statement}
    )
    return response.json()

def search_openpages(term: str) -> dict:
    """Search OpenPages - use in Langflow custom component"""
    response = requests.get(
        "http://localhost:3000/api/search",
        params={"q": term}
    )
    return response.json()
```

---

## Common Use Cases

### Use Case 1: Automated Risk Assessment
**Platform:** Watsonx Orchestrate or Langflow

1. Query all business entities
2. For each entity, get associated risks
3. Check risk status and controls
4. Generate risk report
5. Send notifications for high-risk items

### Use Case 2: Compliance Monitoring
**Platform:** Watsonx Orchestrate or Langflow

1. Query all controls by type
2. Check last review date
3. Identify overdue reviews
4. Create remediation tasks
5. Update workflow status

### Use Case 3: Issue Management
**Platform:** Watsonx Orchestrate or Langflow

1. Search for issues by keyword
2. Get issue details and associations
3. Check workflow status
4. Assign to appropriate team
5. Track resolution progress

### Use Case 4: Audit Trail Analysis
**Platform:** Watsonx Orchestrate or Langflow

1. Query objects by date range
2. Get field audit logs
3. Analyze changes
4. Generate audit report
5. Export for compliance

---

## Testing Your Integration

### Test with curl

```bash
# Health check
curl http://localhost:3000/health

# Get object types
curl http://localhost:3000/api/types

# Search
curl "http://localhost:3000/api/search?q=risk"

# Query
curl -X POST http://localhost:3000/api/query \
  -H "Content-Type: application/json" \
  -d '{"statement": "SELECT [Name] FROM [SOXBusEntity]", "limit": 10}'

# Get object
curl http://localhost:3000/api/objects/12345
```

### Test in Watsonx Orchestrate

1. Create a simple skill using GET /api/types
2. Run the skill
3. Verify you get a list of object types
4. Expand to other operations

### Test in Langflow

1. Create HTTP Request component
2. Point to http://localhost:3000/api/types
3. Run the flow
4. Verify response
5. Build more complex flows

---

## Troubleshooting

### REST API Not Starting
```bash
# Check if port 3000 is in use
lsof -i :3000

# Use different port
PORT=8080 npm run rest
```

### Connection to OpenPages Failed
```bash
# Test connection directly
node test-connection.js

# Check credentials
echo $OPENPAGES_BASE_URL
echo $OPENPAGES_USERNAME
```

### Watsonx Orchestrate Can't Reach API
- Ensure REST wrapper is running
- Check firewall settings
- Verify network connectivity
- Use ngrok for external access if needed

### Langflow Component Errors
- Verify Python dependencies installed
- Check HTTP Request component configuration
- Test endpoints with curl first
- Review Langflow logs

---

## Production Deployment

### Docker Deployment

```bash
# Build Docker image
docker build -t openpages-rest-api .

# Run container
docker run -d -p 3000:3000 \
  -e OPENPAGES_BASE_URL=https://your-server.com/opgrc/api \
  -e OPENPAGES_USERNAME=username \
  -e OPENPAGES_PASSWORD=password \
  --name openpages-api \
  openpages-rest-api
```

### Kubernetes Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: openpages-api
spec:
  replicas: 2
  selector:
    matchLabels:
      app: openpages-api
  template:
    metadata:
      labels:
        app: openpages-api
    spec:
      containers:
      - name: openpages-api
        image: openpages-rest-api:latest
        ports:
        - containerPort: 3000
        env:
        - name: OPENPAGES_BASE_URL
          valueFrom:
            secretKeyRef:
              name: openpages-secret
              key: base-url
        - name: OPENPAGES_USERNAME
          valueFrom:
            secretKeyRef:
              name: openpages-secret
              key: username
        - name: OPENPAGES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: openpages-secret
              key: password
```

---

## Next Steps

1. **Explore the full API** - See [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md)
2. **Build workflows** - Create automation in Watsonx or Langflow
3. **Add monitoring** - Track API usage and performance
4. **Scale up** - Deploy to production environment
5. **Integrate with other systems** - Connect to your enterprise tools

---

## Support

- **Full Documentation:** [README.md](README.md)
- **Integration Details:** [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md)
- **Usage Examples:** [USAGE_GUIDE.md](USAGE_GUIDE.md)
- **Issues:** Open a GitHub issue

---

## Quick Reference

### Environment Variables
```bash
OPENPAGES_BASE_URL=https://your-server.com/opgrc/api
OPENPAGES_USERNAME=your-username
OPENPAGES_PASSWORD=your-password
PORT=3000  # Optional, default is 3000
```

### NPM Scripts
```bash
npm install          # Install dependencies
npm run build        # Build TypeScript
npm run rest         # Start REST API wrapper
npm test            # Test connection
```

### Key Endpoints
- Health: `GET /health`
- API Docs: `GET /api`
- Objects: `GET/POST/PUT/DELETE /api/objects/:id`
- Query: `POST /api/query`
- Search: `GET /api/search`

Happy integrating! 🚀