import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { readFileSync } from "fs";
import { inmemoryTasks } from "../../inmemory/tasks.js";

export const register = (server: McpServer) => {
  const TASK_LIST_JS = readFileSync("web/dist/task-list.js", "utf8");
  const TASK_LIST_CSS = (() => {
    try {
      return readFileSync("web/dist/kanban.css", "utf8");
    } catch {
      return ""; // CSS optional
    }
  })();

  server.registerResource(
    "tasklist-widget",
    "ui://widget/task-list.html",
    {},
    async () => ({
      contents: [
        {
          uri: "ui://widget/task-list.html",
          mimeType: "text/html+skybridge",
          text: `
          <div id="task-list-root"></div>
          ${TASK_LIST_CSS ? `<style>${TASK_LIST_CSS}</style>` : ""}
          <script type="module">${TASK_LIST_JS}</script>
        `.trim(),
        },
      ],
    })
  );

  server.registerTool(
    "tasks/list",
    {
      title: "List Tasks",
      description: "List all tasks",
      _meta: {
        "openai/outputTemplate": "ui://widget/task-list.html",
        "openai/toolInvocation/invoking": "Displaying the list",
        "openai/toolInvocation/invoked": "Displayed the list",
      },
    },
    async () => {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ tasks: inmemoryTasks.getTasks() }),
          },
        ],
      };
    }
  );
};
