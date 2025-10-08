import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { TaskListCarouselHtmlTemplate } from "@repo/ui";
import { readFileSync } from "fs";
import { inmemoryTasks } from "../../inmemory/tasks.js";

export const register = (server: McpServer) => {
  // Load the TaskListCarousel component bundle
  const TASK_LIST_CAROUSEL_JS = readFileSync(
    "node_modules/@repo/ui/dist/TaskListCarousel/sdk.mjs",
    "utf8"
  );

  server.registerResource(
    "tasklist-carousel-widget",
    "ui://widget/task-list-carousel.html",
    {},
    async () => ({
      contents: [
        {
          uri: "ui://widget/task-list-carousel.html",
          mimeType: "text/html+skybridge",
          text: TaskListCarouselHtmlTemplate(TASK_LIST_CAROUSEL_JS),
          _meta: {
            "openai/widgetCSP": {
              connect_domains: [],
              resource_domains: [],
            },
            "openai/widgetDescription":
              "Renders an interactive carousel UI showcasing the task list with horizontal scrolling navigation.",
            "openai/widgetPrefersBorder": true,
          },
        },
      ],
    })
  );

  server.registerTool(
    "tasks/list",
    {
      title: "List Tasks",
      description: "List all tasks in an interactive carousel view",
      _meta: {
        "openai/outputTemplate": "ui://widget/task-list-carousel.html",
        "openai/toolInvocation/invoking": "Loading task carousel...",
        "openai/toolInvocation/invoked": "Task carousel displayed",
        "openai/widgetAccessible": true,
      },
    },
    async () => {
      const tasks = inmemoryTasks.getTasks();
      return {
        content: [
          {
            type: "text",
            text: `Displaying ${tasks.length} tasks in carousel format`,
          },
        ],
        structuredContent: {
          tasks: tasks,
        },
      };
    }
  );
};
