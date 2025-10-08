/**
 * Global type definitions for window.openai API
 * Bridge between iframe and ChatGPT
 */

// Layout globals exposed by the host
export interface OpenAILayoutGlobals {
  /** Current display mode of the iframe */
  displayMode: "compact" | "expanded" | "fullscreen";
  /** Maximum height available for the iframe */
  maxHeight: number;
  /** Current theme (light/dark) */
  theme: "light" | "dark";
  /** Current locale/language */
  locale: string;
}

// Tool payloads scoped to the current message
export interface OpenAIToolPayloads {
  /** Input data passed to the tool */
  toolInput: Record<string, any>;
  /** Output data from the tool */
  toolOutput: any;
  /** Host-persisted widget state */
  widgetState: Record<string, any>;
}

// Actions that can be called from the iframe
export interface OpenAIActions {
  /**
   * Set widget state that persists across interactions
   * @param state - The state object to persist
   */
  setWidgetState<T = Record<string, any>>(state: T): void;

  /**
   * Call a tool with the given input
   * @param toolName - Name of the tool to call
   * @param input - Input parameters for the tool
   */
  callTool(toolName: string, input: Record<string, any>): Promise<any>;

  /**
   * Send a follow-up turn in the conversation
   * @param message - The follow-up message
   */
  sendFollowupTurn(message: string): void;

  /**
   * Request a specific display mode
   * @param mode - The desired display mode
   */
  requestDisplayMode(mode: "compact" | "expanded" | "fullscreen"): void;
}

// Event types
export interface OpenAISetGlobalsEvent extends CustomEvent {
  type: "openai:set_globals";
  detail: OpenAILayoutGlobals;
}

export interface OpenAIToolResponseEvent extends CustomEvent {
  type: "openai:tool_response";
  detail: {
    toolName: string;
    result: any;
    error?: string;
  };
}

// Main window.openai interface
export interface OpenAIWindowAPI
  extends OpenAILayoutGlobals,
    OpenAIToolPayloads,
    OpenAIActions {
  // Additional properties that might be available
  version?: string;
  isReady?: boolean;
}

// Global window interface extension
declare global {
  interface Window {
    openai?: OpenAIWindowAPI;
  }
}

// Event listener types
export type OpenAISetGlobalsEventListener = (
  event: OpenAISetGlobalsEvent
) => void;
export type OpenAIToolResponseEventListener = (
  event: OpenAIToolResponseEvent
) => void;

// Utility types for common use cases
export type ToolInput<T = Record<string, any>> = T;
export type ToolOutput<T = any> = T;
export type WidgetState<T = Record<string, any>> = T;

// Helper type for extracting tool input types
export type ExtractToolInput<T> = T extends { toolInput: infer U } ? U : never;

// Helper type for extracting tool output types
export type ExtractToolOutput<T> = T extends { toolOutput: infer U }
  ? U
  : never;

// Helper type for extracting widget state types
export type ExtractWidgetState<T> = T extends { widgetState: infer U }
  ? U
  : never;
