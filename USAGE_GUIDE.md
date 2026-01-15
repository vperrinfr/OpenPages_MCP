# IBM OpenPages MCP Server - Usage Guide

This guide provides detailed examples and best practices for using the IBM OpenPages MCP Server with AI assistants like Claude.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Common Use Cases](#common-use-cases)
3. [Query Examples](#query-examples)
4. [Best Practices](#best-practices)
5. [Advanced Operations](#advanced-operations)

## Getting Started

### Initial Setup

1. **Configure Authentication**
   ```bash
   export OPENPAGES_BASE_URL="https://your-server.com/opgrc/api"
   export OPENPAGES_USERNAME="your-username"
   export OPENPAGES_PASSWORD="your-password"
   ```

2. **Test Connection**
   Ask Claude: "Get the list of object types from OpenPages"

3. **Explore Your Environment**
   Ask Claude: "Show me the root folders in OpenPages"

## Common Use Cases

### 1. Finding Objects

#### Search by Name
```
Search for all objects with "audit" in their name
```

#### Query by Type
```
Query all SOXIssue objects created in the last 30 days
```

#### Browse Folders
```
Show me all resources in folder ID 123
```

### 2. Creating Objects

#### Create an Issue
```
Create a new SOXIssue named "Security Vulnerability - SQL Injection" 
with description "Critical security issue found in login module" 
in the IT Security folder
```

#### Create a Risk
```
Create a SOXRisk object named "Data Breach Risk" with high severity
```

#### Create with Custom Fields
```
Create a new SOXControl named "Access Control Policy" with the following fields:
- Status: Active
- Owner: John Doe
- Review Date: 2024-12-31
```

### 3. Updating Objects

#### Update Basic Information
```
Update object 12345 to change the name to "Updated Issue Name" 
and description to "New description"
```

#### Update Custom Fields
```
Update the Status field of object 12345 to "In Progress"
```

### 4. Managing Relationships

#### View Associations
```
Show me all parent and child associations for object 12345
```

#### Add Associations
```
Associate object 12345 with parent object 67890
```

### 5. Workflow Operations

#### Check Workflow Status
```
What is the current workflow status of object 12345?
```

#### Transition Workflow
```
Move object 12345 to "In Review" state in the workflow
```

#### List Available Workflows
```
Show me all workflow definitions for SOXIssue objects
```

## Query Examples

### Basic Queries

#### Select All Objects of a Type
```sql
SELECT [Name], [Description] FROM [SOXBusEntity]
```

#### Filter by Field Value
```sql
SELECT [Name], [Status] FROM [SOXIssue] 
WHERE [Status] = 'Open'
```

#### Filter with LIKE
```sql
SELECT [Name] FROM [SOXControl] 
WHERE [Name] LIKE '%Access%'
```

### Advanced Queries

#### Multiple Conditions
```sql
SELECT [Name], [Status], [Priority] FROM [SOXIssue] 
WHERE [Status] = 'Open' AND [Priority] = 'High'
```

#### Date Filters
```sql
SELECT [Name], [Creation Date] FROM [SOXRisk] 
WHERE [Creation Date] > '2024-01-01'
```

#### Ordering Results
```sql
SELECT [Name], [Priority] FROM [SOXIssue] 
ORDER BY [Priority] DESC
```

### Query with Pagination
```
Query the first 50 SOXBusEntity objects, then get the next 50
```

## Best Practices

### 1. Object Identification

- **Use IDs when possible**: Object IDs are more reliable than paths
- **Full paths for clarity**: When using paths, use full paths starting with `/_op_sox/`
- **Check object existence**: Before updating, verify the object exists

### 2. Field Management

- **Know your schema**: Use `openpages_get_object_type` to understand available fields
- **Use field IDs or names**: Both are supported, but IDs are more stable
- **Validate enum values**: Check valid values for enum fields before setting

### 3. Query Optimization

- **Use specific filters**: Narrow down results with WHERE clauses
- **Limit results**: Use pagination for large result sets
- **Select only needed fields**: Don't use SELECT * for large datasets

### 4. Error Handling

- **Check permissions**: Ensure user has rights to perform operations
- **Validate input**: Verify object types, field names, and values
- **Handle locked objects**: Check if objects are locked before updating

### 5. Security

- **Least privilege**: Use accounts with minimal required permissions
- **Audit trail**: All operations are logged in OpenPages
- **Sensitive data**: Be careful with confidential information in descriptions

## Advanced Operations

### Bulk Operations

#### Create Multiple Objects
```
Create 5 new SOXIssue objects with names "Issue 1" through "Issue 5" 
in the Testing folder
```

#### Query and Update
```
Query all SOXIssue objects with Status "Draft" and update them to "Open"
```

### Working with Associations

#### Find Related Objects
```
Get object 12345 and show all its parent Business Entities
```

#### Create Object with Associations
```
Create a new SOXControl and associate it with Business Entity 67890
```

### Workflow Automation

#### Check Multiple Workflows
```
Show me the workflow status for all objects in folder 123
```

#### Batch Workflow Transitions
```
Find all SOXIssue objects in "Pending Review" status and list their workflow transitions
```

### Reporting

#### Generate Summary
```
Query all SOXRisk objects and summarize by severity level
```

#### Export Data
```
Get all SOXControl objects with their associated Business Entities 
and format as a table
```

### Configuration Management

#### Review System Configuration
```
Show me all enabled tags and currencies in the system
```

#### Check User Profiles
```
List all available user profiles and their descriptions
```

## Integration Patterns

### 1. Data Migration
```
1. Query objects from source system
2. Transform data to OpenPages format
3. Create objects in OpenPages
4. Verify creation and associations
```

### 2. Compliance Reporting
```
1. Query all controls by type
2. Check workflow status
3. Identify overdue items
4. Generate summary report
```

### 3. Risk Assessment
```
1. Search for risk-related objects
2. Get associated controls
3. Check control effectiveness
4. Calculate risk scores
```

### 4. Audit Trail Review
```
1. Query objects by date range
2. Get field audit logs
3. Review association changes
4. Export audit data
```

## Troubleshooting

### Common Issues

#### "Object not found"
- Verify object ID or path is correct
- Check user has read permissions
- Ensure object hasn't been deleted

#### "Permission denied"
- Verify user has required permissions
- Check role assignments
- Review security rules

#### "Invalid field value"
- Check field data type
- Verify enum values are valid
- Ensure required fields are provided

#### "Workflow transition failed"
- Verify transition is valid for current state
- Check user has workflow permissions
- Ensure object meets transition conditions

### Getting Help

1. **Check object type schema**: Use `openpages_get_object_type` to understand structure
2. **Review API documentation**: Refer to the OpenAPI specification
3. **Test with simple operations**: Start with GET operations before CREATE/UPDATE
4. **Check OpenPages logs**: Review server logs for detailed error messages

## Tips for AI Assistants

When working with Claude or other AI assistants:

1. **Be specific**: Provide object IDs, types, and field names clearly
2. **Use natural language**: Describe what you want to accomplish
3. **Iterate**: Start simple and add complexity gradually
4. **Verify results**: Always check the response before proceeding
5. **Ask for explanations**: Request clarification of API responses

## Example Conversations

### Example 1: Creating and Linking Objects
```
User: Create a new business entity called "Finance Department"
Claude: [Creates object, returns ID 12345]

User: Now create a risk called "Budget Overrun" and link it to that business entity
Claude: [Creates risk with association to 12345]

User: Show me the business entity with all its associated risks
Claude: [Retrieves object 12345 with child associations]
```

### Example 2: Workflow Management
```
User: Find all issues that are in "Draft" status
Claude: [Queries and returns list]

User: Move the first three to "In Review" status
Claude: [Transitions workflows for specified objects]

User: Verify the changes
Claude: [Retrieves objects to confirm new status]
```

### Example 3: Reporting
```
User: Give me a summary of all open issues by priority
Claude: [Queries issues, groups by priority, presents summary]

User: Now show me the high priority ones with their owners
Claude: [Queries with filters, displays detailed results]
```

## Additional Resources

- [IBM OpenPages Documentation](https://www.ibm.com/docs/opw)
- [OpenPages REST API Reference](IBM%20OpenPages%20REST%20API%20V2-9.1.json)
- [MCP Protocol Documentation](https://modelcontextprotocol.io)

## Support

For questions or issues:
1. Check this usage guide
2. Review the main README.md
3. Consult IBM OpenPages documentation
4. Open an issue in the repository