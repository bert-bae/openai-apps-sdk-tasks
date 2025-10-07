# MCP Server

A Model Context Protocol (MCP) server built with Express and TypeScript, following turborepo conventions.

## Features

- **MCP Protocol Support**: Full Model Context Protocol implementation
- **Express Integration**: RESTful API endpoints for testing and debugging
- **Session Management**: Multi-session support with transport management
- **Health Monitoring**: Health check endpoint for monitoring
- **TypeScript**: Full type safety

## API Endpoints

### MCP Protocol

- `ALL /mcp` - MCP protocol endpoint for client connections

### Health & Monitoring

- `GET /health` - Health check endpoint

### Testing & Debugging

- `GET /api/tools` - List available MCP tools
- `GET /api/resources` - List available MCP resources
- `GET /api/prompts` - List available MCP prompts

## Development

```bash
# Install dependencies
pnpm install

# Start development server
pnpm run dev

# Build for production
pnpm run build

# Start production server
pnpm run start
```

## MCP Inspector

The MCP Inspector is a web-based tool for testing and debugging MCP servers. It provides an interactive interface to test tools, resources, and prompts.

### Running the Inspector

**Option 1: HTTP Transport (Recommended)**

```bash
# Start the server first (in one terminal)
pnpm run dev

# Then run the inspector (in another terminal)
pnpm run inspector
```

**Option 2: STDIO Transport**

```bash
# Run inspector with STDIO transport (starts server automatically)
pnpm run inspector:stdio
```

The inspector will be available at `http://localhost:6274` and will automatically connect to your MCP server.

### Inspector Features

- **Tools Tab**: Test and execute MCP tools with custom inputs
- **Resources Tab**: View and test available MCP resources
- **Prompts Tab**: Test prompt templates with custom arguments
- **Notifications**: Monitor server logs and notifications
- **Real-time Debugging**: Interactive testing of all MCP functionality

## Environment Variables

- `PORT` - Server port (default: 3001)

## MCP Tools

The server provides the following MCP tools:

1. **echo** - Echo back a message
   - Input: `{ "message": "string" }`

2. **get-time** - Get current timestamp
   - Input: `{}`

## MCP Resources

- **file://server-info** - Basic server information

## MCP Prompts

- **greeting** - A simple greeting prompt
  - Arguments: `{ "name": "string" }` (optional)

## Usage with MCP Clients

Connect to the server using the MCP endpoint:

```
http://localhost:3001/mcp
```

Use the `x-session-id` header for session management.
