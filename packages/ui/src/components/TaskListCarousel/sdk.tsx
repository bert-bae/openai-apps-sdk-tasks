import { createRoot } from "react-dom/client";
import { TaskListCarousel } from "./TaskListCarousel";
import "../../styles.css";

// SDK entry point for MCP server integration
// This file is designed to be bundled and loaded by MCP servers
const rootElement = document.getElementById("task-list-carousel-root");
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(<TaskListCarousel appName="task-list-carousel" />);
}
