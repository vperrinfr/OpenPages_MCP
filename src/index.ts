#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import axios, { AxiosInstance } from "axios";

// Configuration interface
interface OpenPagesConfig {
  baseUrl: string;
  username?: string;
  password?: string;
  bearerToken?: string;
}

// OpenPages API Client
class OpenPagesClient {
  private client: AxiosInstance;

  constructor(config: OpenPagesConfig) {
    const auth = config.bearerToken
      ? { headers: { Authorization: `Bearer ${config.bearerToken}` } }
      : config.username && config.password
      ? { auth: { username: config.username, password: config.password } }
      : {};

    this.client = axios.create({
      baseURL: config.baseUrl,
      ...auth,
      headers: {
        "Content-Type": "application/json",
        ...auth.headers,
      },
    });
  }

  // GRC Objects Operations
  async getGrcObject(id: string, params?: any) {
    const response = await this.client.get(`/v2/contents/${id}`, { params });
    return response.data;
  }

  async createGrcObject(data: any) {
    const response = await this.client.post("/v2/contents", data);
    return response.data;
  }

  async updateGrcObject(id: string, data: any) {
    const response = await this.client.put(`/v2/contents/${id}`, data);
    return response.data;
  }

  async deleteGrcObject(id: string) {
    const response = await this.client.delete(`/v2/contents/${id}`);
    return response.status;
  }

  // Query Operations
  async query(statement: string, params?: any) {
    const response = await this.client.post("/v2/query", {
      statement,
      ...params,
    });
    return response.data;
  }

  // Search Operations
  async search(searchTerm: string, params?: any) {
    const response = await this.client.get("/v2/search", {
      params: { q: searchTerm, ...params },
    });
    return response.data;
  }

  // Types Operations
  async getObjectTypes(includeFields = false) {
    const response = await this.client.get("/v2/types", {
      params: { include_field_definitions: includeFields },
    });
    return response.data;
  }

  async getObjectType(typeId: string, includeFields = true) {
    const response = await this.client.get(`/v2/types/${typeId}`, {
      params: { include_field_definitions: includeFields },
    });
    return response.data;
  }

  // Folder Operations
  async getFolders() {
    const response = await this.client.get("/v2/folders");
    return response.data;
  }

  async getFolder(folderId: string) {
    const response = await this.client.get(`/v2/folders/${folderId}`);
    return response.data;
  }

  async getFolderResources(folderId: string, params?: any) {
    const response = await this.client.get(
      `/v2/folders/${folderId}/resources`,
      { params }
    );
    return response.data;
  }

  // Workflow Operations
  async getWorkflowDefinitions(objectType?: string) {
    const response = await this.client.get("/v2/workflows/definitions", {
      params: objectType ? { object_type: objectType } : {},
    });
    return response.data;
  }

  async getWorkflowInstance(id: string) {
    const response = await this.client.get(`/v2/workflows/instances/${id}`);
    return response.data;
  }

  async transitionWorkflow(id: string, transition: string) {
    const response = await this.client.post(
      `/v2/workflows/instances/${id}/transition/${transition}`
    );
    return response.data;
  }

  // Configuration Operations
  async getTags(onlyEnabled = false) {
    const response = await this.client.get("/v2/configuration/tags", {
      params: { only_enabled: onlyEnabled },
    });
    return response.data;
  }

  async getCurrencies(onlyEnabled = false) {
    const response = await this.client.get("/v2/configuration/currencies", {
      params: { only_enabled: onlyEnabled },
    });
    return response.data;
  }

  async getProfiles() {
    const response = await this.client.get("/v2/configuration/profiles");
    return response.data;
  }

  // Association Operations
  async getAssociations(id: string, associationType?: string) {
    const response = await this.client.get(`/v2/contents/${id}/associations`, {
      params: associationType ? { association_type: associationType } : {},
    });
    return response.data;
  }

  async addAssociations(id: string, associations: any[]) {
    const response = await this.client.post(
      `/v2/contents/${id}/associations`,
      { associations }
    );
    return response.status;
  }

  // Process Operations
  async getProcesses(params?: any) {
    const response = await this.client.get("/v2/processes", { params });
    return response.data;
  }

  async getProcess(processId: string) {
    const response = await this.client.get(`/v2/processes/${processId}`);
    return response.data;
  }
}

// MCP Server Setup
const server = new Server(
  {
    name: "openpages-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Get configuration from environment variables
const config: OpenPagesConfig = {
  baseUrl:
    process.env.OPENPAGES_BASE_URL || "https://localhost/opgrc/api",
  username: process.env.OPENPAGES_USERNAME,
  password: process.env.OPENPAGES_PASSWORD,
  bearerToken: process.env.OPENPAGES_BEARER_TOKEN,
};

const client = new OpenPagesClient(config);

// Define available tools
const tools: Tool[] = [
  {
    name: "openpages_get_object",
    description:
      "Get a GRC Object by ID or path. Returns detailed information about the object including fields, associations, and workflow status.",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "The GRC Object ID or path (relative or full)",
        },
        include_associations: {
          type: "string",
          enum: ["none", "both", "parent", "child"],
          description: "Include associations to other GRC Objects",
          default: "none",
        },
        include_workflow: {
          type: "boolean",
          description: "Include associated workflow information",
          default: false,
        },
      },
      required: ["id"],
    },
  },
  {
    name: "openpages_create_object",
    description:
      "Create a new GRC Object. Requires type_definition_id, name, and optional fields.",
    inputSchema: {
      type: "object",
      properties: {
        type_definition_id: {
          type: "string",
          description: "Object Type ID or system name (e.g., 'SOXIssue')",
        },
        name: {
          type: "string",
          description: "Object name",
        },
        description: {
          type: "string",
          description: "Object description",
        },
        primary_parent_id: {
          type: "string",
          description: "Parent object ID or full path",
        },
        fields: {
          type: "array",
          description: "Array of field objects with id/name and value",
        },
      },
      required: ["type_definition_id", "name"],
    },
  },
  {
    name: "openpages_update_object",
    description: "Update an existing GRC Object by ID or path.",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "The GRC Object ID or path",
        },
        name: {
          type: "string",
          description: "Updated object name",
        },
        description: {
          type: "string",
          description: "Updated object description",
        },
        fields: {
          type: "array",
          description: "Array of field objects to update",
        },
      },
      required: ["id"],
    },
  },
  {
    name: "openpages_delete_object",
    description:
      "Soft delete a GRC Object by ID. The object can be retrieved using find deleted resources.",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "The GRC Object ID or path",
        },
      },
      required: ["id"],
    },
  },
  {
    name: "openpages_query",
    description:
      "Execute a SQL-like query on GRC content. Example: SELECT [Name] FROM [SOXBusEntity]",
    inputSchema: {
      type: "object",
      properties: {
        statement: {
          type: "string",
          description: "SQL-like query statement",
        },
        offset: {
          type: "number",
          description: "Number of results to skip (for pagination)",
          default: 0,
        },
        limit: {
          type: "number",
          description: "Maximum number of results to return",
        },
        case_insensitive: {
          type: "boolean",
          description: "Make string comparisons case-insensitive",
          default: false,
        },
      },
      required: ["statement"],
    },
  },
  {
    name: "openpages_search",
    description:
      "Search GRC content using global search. Returns ranked results based on relevance.",
    inputSchema: {
      type: "object",
      properties: {
        q: {
          type: "string",
          description: "Search terms",
        },
        types: {
          type: "string",
          description: "Comma-delimited list of Object Type names or IDs",
        },
        range: {
          type: "string",
          description: "Range of results (e.g., '0-9')",
          default: "0-9",
        },
      },
      required: ["q"],
    },
  },
  {
    name: "openpages_get_object_types",
    description: "Get a list of all GRC Object Types in the system.",
    inputSchema: {
      type: "object",
      properties: {
        include_field_definitions: {
          type: "boolean",
          description: "Include field definitions for each type",
          default: false,
        },
      },
    },
  },
  {
    name: "openpages_get_object_type",
    description:
      "Get detailed information about a specific Object Type including field definitions.",
    inputSchema: {
      type: "object",
      properties: {
        type_id: {
          type: "string",
          description: "Object Type ID or system name",
        },
        include_field_definitions: {
          type: "boolean",
          description: "Include field definitions",
          default: true,
        },
      },
      required: ["type_id"],
    },
  },
  {
    name: "openpages_get_folders",
    description: "Get the root folder resource for OpenPages.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "openpages_get_folder",
    description: "Get specific folder information by ID.",
    inputSchema: {
      type: "object",
      properties: {
        folder_id: {
          type: "string",
          description: "Folder ID",
        },
      },
      required: ["folder_id"],
    },
  },
  {
    name: "openpages_get_folder_resources",
    description: "Get all resources (objects and folders) contained in a folder.",
    inputSchema: {
      type: "object",
      properties: {
        folder_id: {
          type: "string",
          description: "Folder ID",
        },
        include_containees: {
          type: "string",
          enum: ["folder", "grcobject", "both"],
          description: "Types of resources to return",
          default: "both",
        },
        offset: {
          type: "number",
          description: "Pagination offset",
          default: 0,
        },
        limit: {
          type: "number",
          description: "Maximum results per page",
          default: 100,
        },
      },
      required: ["folder_id"],
    },
  },
  {
    name: "openpages_get_workflows",
    description: "Get all workflow process definitions, optionally filtered by object type.",
    inputSchema: {
      type: "object",
      properties: {
        object_type: {
          type: "string",
          description: "Filter by GRC object type (ID or name)",
        },
      },
    },
  },
  {
    name: "openpages_get_workflow_instance",
    description: "Get workflow instance data by instance ID.",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "Workflow instance ID",
        },
      },
      required: ["id"],
    },
  },
  {
    name: "openpages_transition_workflow",
    description: "Transition a GRC object to a new workflow state.",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "Workflow instance ID",
        },
        transition: {
          type: "string",
          description: "Name of the workflow action to perform",
        },
      },
      required: ["id", "transition"],
    },
  },
  {
    name: "openpages_get_associations",
    description: "Get all associations for a GRC Object.",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "GRC Object ID or path",
        },
        association_type: {
          type: "string",
          enum: ["parent", "child"],
          description: "Filter by association type",
        },
      },
      required: ["id"],
    },
  },
  {
    name: "openpages_get_tags",
    description: "Get a list of tags in the system.",
    inputSchema: {
      type: "object",
      properties: {
        only_enabled: {
          type: "boolean",
          description: "Return only enabled tags",
          default: false,
        },
      },
    },
  },
  {
    name: "openpages_get_currencies",
    description: "Get a list of currencies configured in the system.",
    inputSchema: {
      type: "object",
      properties: {
        only_enabled: {
          type: "boolean",
          description: "Return only enabled currencies",
          default: false,
        },
      },
    },
  },
  {
    name: "openpages_get_profiles",
    description: "Get a list of all user profiles in the system.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "openpages_get_processes",
    description: "Get a list of process instances with optional filters.",
    inputSchema: {
      type: "object",
      properties: {
        process_type_id: {
          type: "string",
          description: "Filter by process type ID",
        },
        status: {
          type: "string",
          description: "Filter by process status",
        },
        created_by: {
          type: "string",
          description: "Filter by creator username",
        },
      },
    },
  },
];

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "openpages_get_object": {
        const result = await client.getGrcObject(args.id, {
          include_associations: args.include_associations,
          include_workflow: args.include_workflow,
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_create_object": {
        const result = await client.createGrcObject(args);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_update_object": {
        const { id, ...updateData } = args;
        const result = await client.updateGrcObject(id, updateData);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_delete_object": {
        const result = await client.deleteGrcObject(args.id);
        return {
          content: [
            {
              type: "text",
              text: `Object deleted successfully. Status: ${result}`,
            },
          ],
        };
      }

      case "openpages_query": {
        const { statement, ...params } = args;
        const result = await client.query(statement, params);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_search": {
        const { q, ...params } = args;
        const result = await client.search(q, params);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_get_object_types": {
        const result = await client.getObjectTypes(
          args.include_field_definitions
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_get_object_type": {
        const result = await client.getObjectType(
          args.type_id,
          args.include_field_definitions
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_get_folders": {
        const result = await client.getFolders();
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_get_folder": {
        const result = await client.getFolder(args.folder_id);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_get_folder_resources": {
        const { folder_id, ...params } = args;
        const result = await client.getFolderResources(folder_id, params);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_get_workflows": {
        const result = await client.getWorkflowDefinitions(args.object_type);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_get_workflow_instance": {
        const result = await client.getWorkflowInstance(args.id);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_transition_workflow": {
        const result = await client.transitionWorkflow(
          args.id,
          args.transition
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_get_associations": {
        const result = await client.getAssociations(
          args.id,
          args.association_type
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_get_tags": {
        const result = await client.getTags(args.only_enabled);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_get_currencies": {
        const result = await client.getCurrencies(args.only_enabled);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_get_profiles": {
        const result = await client.getProfiles();
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "openpages_get_processes": {
        const result = await client.getProcesses(args);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: any) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error.message}\n${
            error.response?.data
              ? JSON.stringify(error.response.data, null, 2)
              : ""
          }`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("IBM OpenPages MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});

// Made with Bob
