import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express from "express";
import { z } from "zod";
import dotenv from "dotenv";
import {
  inmemoryTasks,
  taskSchema,
  updateTaskSchema,
} from "./inmemory/tasks.js";
import { register as registerTaskList } from "./features/tasks/task-list.js";

dotenv.config();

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
    inmemoryTasks.addTask(newTask);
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

registerTaskList(server);

server.registerTool(
  "tasks/update",
  {
    title: "Update Task",
    description: "Update a task in the list",
    inputSchema: updateTaskSchema.shape,
  },
  async ({ detail, status, position }: z.infer<typeof updateTaskSchema>) => {
    const taskIndex = inmemoryTasks
      .getTasks()
      .findIndex((_, index) => index === position);
    if (taskIndex !== -1) {
      inmemoryTasks.updateTask({ detail, status, position });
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
    inmemoryTasks.deleteTask(position);
    return {
      content: [{ type: "text", text: JSON.stringify({ success: true }) }],
    };
  }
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
