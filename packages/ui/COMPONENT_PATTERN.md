# Component Pattern for MCP Integration

## Overview

This package follows a standardized pattern for creating components that can be integrated with MCP (Model Context Protocol) servers.

## Directory Structure

Each component should follow this structure:

```
src/components/
└── ComponentName/
    ├── ComponentName.tsx    # Main component implementation
    ├── sdk.tsx            # MCP SDK entry point
    └── README.md          # Component documentation
```

## SDK Entry Point Pattern

The `sdk.tsx` file should follow this pattern:

```typescript
import React from "react";
import { createRoot } from "react-dom/client";
import { ComponentName } from "../ComponentName";
import "../../styles.css";

// SDK entry point for MCP server integration
const rootElement = document.getElementById("component-name-root");
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(<ComponentName appName="component-name" />);
}
```

## Vite Configuration

Add entries to `vite.config.ts` for each component:

```typescript
lib: {
  entry: {
    index: resolve(__dirname, "src/index.ts"),
    "ComponentName/sdk": resolve(__dirname, "src/components/ComponentName/sdk.tsx"),
  },
  // ... rest of config
}
```

## MCP Server Integration

In your MCP server, load the component bundle:

```typescript
const COMPONENT_JS = readFileSync(
  "node_modules/@repo/ui/dist/ComponentName/sdk.mjs",
  "utf8"
);

server.registerResource(
  "component-widget",
  "ui://widget/component.html",
  {},
  async () => ({
    contents: [
      {
        uri: "ui://widget/component.html",
        mimeType: "text/html+skybridge",
        text: `
<div id="component-name-root"></div>
<script type="module">${COMPONENT_JS}</script>
        `.trim(),
        _meta: {
          "openai/widgetCSP": {
            connect_domains: [],
            resource_domains: [],
          },
          "openai/widgetDescription": "Component description",
          "openai/widgetPrefersBorder": true,
        },
      },
    ],
  })
);
```

## Benefits

- **Standardized**: Consistent pattern across all components
- **Modular**: Each component is self-contained
- **MCP Ready**: Built-in support for MCP server integration
- **Documented**: Each component includes its own documentation
- **Type Safe**: Full TypeScript support throughout
