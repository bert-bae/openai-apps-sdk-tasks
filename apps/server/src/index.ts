import {
  McpServer,
  ResourceTemplate,
} from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express from "express";
import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const taskSchema = z.object({
  detail: z.string(),
  status: z.enum(["pending", "in_progress", "completed"]),
});

const updateTaskSchema = z
  .object({
    position: z.number(),
  })
  .extend(taskSchema.shape);

let TASKS_MEMORY: z.infer<typeof taskSchema>[] = [
  {
    detail: "Task 1",
    status: "pending",
  },
];

// Create an MCP server
const server = new McpServer({
  name: "tasks-server",
  version: "1.0.0",
});

// Add an addition tool
server.registerTool(
  "tasks/add",
  {
    title: "Add Task",
    description: "Add a task to the list",
    inputSchema: taskSchema.shape,
  },
  async ({
    detail,
    status,
  }: {
    detail: string;
    status: "pending" | "in_progress" | "completed";
  }) => {
    const newTask = { detail, status };
    TASKS_MEMORY.push(newTask);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ success: true, task: newTask }),
        },
      ],
    };
  }
);

server.registerTool(
  "tasks/list",
  {
    title: "List Tasks",
    description: "List all tasks",
  },
  async () => {
    return {
      content: [
        { type: "text", text: JSON.stringify({ tasks: TASKS_MEMORY }) },
      ],
    };
  }
);

server.registerTool(
  "tasks/update",
  {
    title: "Update Task",
    description: "Update a task in the list",
    inputSchema: updateTaskSchema.shape,
  },
  async ({ detail, status, position }: z.infer<typeof updateTaskSchema>) => {
    const taskIndex = TASKS_MEMORY.findIndex((_, index) => index === position);
    if (taskIndex !== -1) {
      TASKS_MEMORY[taskIndex] = { detail, status };
      return {
        content: [{ type: "text", text: JSON.stringify({ success: true }) }],
      };
    }
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ success: false, error: "Task not found" }),
        },
      ],
    };
  }
);

const deleteTaskSchema = z.object({
  position: z.number(),
});

server.registerTool(
  "tasks/delete",
  {
    title: "Delete Task",
    description: "Delete a task from the list",
    inputSchema: deleteTaskSchema.shape,
  },
  async ({ position }: z.infer<typeof deleteTaskSchema>) => {
    const initialLength = TASKS_MEMORY.length;
    TASKS_MEMORY = TASKS_MEMORY.filter((_, index) => index !== position);
    const success = TASKS_MEMORY.length < initialLength;
    return {
      content: [{ type: "text", text: JSON.stringify({ success }) }],
    };
  }
);

// Add a dynamic greeting resource
server.registerResource(
  "greeting",
  new ResourceTemplate("greeting://{name}", { list: undefined }),
  {
    title: "Greeting Resource", // Display name for UI
    description: "Dynamic greeting generator",
  },
  async (uri, { name }) => ({
    contents: [
      {
        uri: uri.href,
        text: `Hello, ${name}!`,
      },
    ],
  })
);

// Set up Express and HTTP transport
const app = express();
app.use(express.json());

app.post("/mcp", async (req, res) => {
  // Create a new transport for each request to prevent request ID collisions
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  res.on("close", () => {
    transport.close();
  });

  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

const port = parseInt(process.env.PORT || "3000");
app
  .listen(port, () => {
    console.log(`Demo MCP Server running on http://localhost:${port}/mcp`);
  })
  .on("error", (error) => {
    console.error("Server error:", error);
    process.exit(1);
  });
