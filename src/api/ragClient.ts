import * as vscode from "vscode";
import { ErrorCode, QueryResponse } from "../types";

export class RagClient {
  private getConfig() {
    const config = vscode.workspace.getConfiguration("ezvizinho");
    const endpoint =
      config.get<string>("apiEndpoint") || "http://localhost:3001";
    const apiKey = config.get<string>("apiKey") || "";
    return { endpoint, apiKey };
  }

  private async fetch<T>(path: string, options: RequestInit = {}): Promise<T> {
    const { endpoint, apiKey } = this.getConfig();

    if (!apiKey) {
      throw new Error(
        "API key not configured. Please set ezvizinho.apiKey in settings.",
      );
    }

    const url = `${endpoint}${path}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        (errorData as { error?: string }).error ||
          `Request failed: ${response.status}`,
      );
    }

    return response.json() as Promise<T>;
  }

  /**
   * Query the RAG agent with natural language
   */
  async query(text: string): Promise<QueryResponse> {
    return this.fetch<QueryResponse>("/api/query", {
      method: "POST",
      body: JSON.stringify({ query: text, topK: 5 }),
    });
  }

  /**
   * Get a specific error code by its code number
   */
  async getErrorByCode(code: string): Promise<ErrorCode | null> {
    try {
      return await this.fetch<ErrorCode>(
        `/api/query/error/${encodeURIComponent(code)}`,
      );
    } catch (error) {
      if (error instanceof Error && error.message.includes("404")) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Get all error codes (for Error List tab)
   */
  async getAllErrors(limit: number = 100): Promise<ErrorCode[]> {
    const result = await this.fetch<{ errors: ErrorCode[]; total: number }>(
      `/api/query/errors?limit=${limit}`,
    );
    return result.errors;
  }
}

export const ragClient = new RagClient();
