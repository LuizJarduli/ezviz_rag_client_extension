/**
 * Error code stored in ChromaDB
 */
export interface ErrorCode {
  id: string;
  code: string;
  description: string;
  solution: string;
  category: string;
  moduleCode: string;
}

/**
 * Query response from RAG agent
 */
export interface QueryResponse {
  answer: string;
  sources: ErrorCode[];
}

/**
 * Messages from webview to extension
 */
export type WebviewMessage =
  | { type: "query"; text: string }
  | { type: "getErrorByCode"; code: string }
  | { type: "getAllErrors" }
  | { type: "ready" };

/**
 * Messages from extension to webview
 */
export type ExtensionMessage =
  | { type: "queryResult"; data: QueryResponse }
  | { type: "errorCode"; data: ErrorCode | null }
  | { type: "allErrors"; data: ErrorCode[] }
  | { type: "error"; message: string }
  | { type: "loading"; isLoading: boolean };
