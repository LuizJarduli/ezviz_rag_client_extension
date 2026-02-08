import * as vscode from "vscode";
import { ragClient } from "./api/ragClient";
import { WebviewMessage } from "./types";

export class EzvizinhoPanel {
  public static currentPanel: EzvizinhoPanel | undefined;
  public static readonly viewType = "ezvizinho";

  private readonly _panel: vscode.WebviewPanel;
  private readonly _extensionUri: vscode.Uri;
  private _disposables: vscode.Disposable[] = [];

  public static createOrShow(extensionUri: vscode.Uri) {
    const column =
      vscode.window.activeTextEditor?.viewColumn || vscode.ViewColumn.One;

    if (EzvizinhoPanel.currentPanel) {
      EzvizinhoPanel.currentPanel._panel.reveal(column);
      return;
    }

    const panel = vscode.window.createWebviewPanel(
      EzvizinhoPanel.viewType,
      "Ezvizinho",
      column,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [vscode.Uri.joinPath(extensionUri, "media")],
      },
    );

    EzvizinhoPanel.currentPanel = new EzvizinhoPanel(panel, extensionUri);
  }

  private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
    this._panel = panel;
    this._extensionUri = extensionUri;

    this._update();

    this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

    this._panel.webview.onDidReceiveMessage(
      async (message: WebviewMessage) => {
        await this._handleMessage(message);
      },
      null,
      this._disposables,
    );
  }

  private async _handleMessage(message: WebviewMessage) {
    const webview = this._panel.webview;

    try {
      switch (message.type) {
        case "query":
          webview.postMessage({ type: "loading", isLoading: true });
          const result = await ragClient.query(message.text);
          webview.postMessage({ type: "queryResult", data: result });
          webview.postMessage({ type: "loading", isLoading: false });
          break;

        case "getErrorByCode":
          webview.postMessage({ type: "loading", isLoading: true });
          const errorCode = await ragClient.getErrorByCode(message.code);
          webview.postMessage({ type: "errorCode", data: errorCode });
          webview.postMessage({ type: "loading", isLoading: false });
          break;

        case "getAllErrors":
          webview.postMessage({ type: "loading", isLoading: true });
          const errors = await ragClient.getAllErrors();
          webview.postMessage({ type: "allErrors", data: errors });
          webview.postMessage({ type: "loading", isLoading: false });
          break;

        case "ready":
          // Webview is ready, load initial errors
          const initialErrors = await ragClient.getAllErrors();
          webview.postMessage({ type: "allErrors", data: initialErrors });
          break;
      }
    } catch (error) {
      webview.postMessage({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
      webview.postMessage({ type: "loading", isLoading: false });
    }
  }

  public dispose() {
    EzvizinhoPanel.currentPanel = undefined;
    this._panel.dispose();
    while (this._disposables.length) {
      const x = this._disposables.pop();
      if (x) {
        x.dispose();
      }
    }
  }

  private _update() {
    this._panel.webview.html = this._getHtmlForWebview();
  }

  private _getHtmlForWebview(): string {
    const webview = this._panel.webview;
    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, "media", "main.css"),
    );
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, "media", "main.js"),
    );

    const nonce = this._getNonce();

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
  <link href="${styleUri}" rel="stylesheet">
  <title>Ezvizinho</title>
</head>
<body>
  <div class="container">
    <!-- Header with tabs -->
    <header class="header">
      <div class="logo">
        <span class="logo-icon">🦊</span>
        <h1>Ezvizinho</h1>
      </div>
      <nav class="tabs">
        <button class="tab active" data-tab="chat">
          Chat
        </button>
        <button class="tab" data-tab="errors">
          Error List
        </button>
      </nav>
    </header>

    <!-- Chat Tab -->
    <main id="chat-tab" class="tab-content active">
      <div class="query-section">
        <div class="input-wrapper">
          <textarea 
            id="query-input" 
            placeholder="Describe your EZVIZ SDK error..." 
            maxlength="150"
            rows="2"
          ></textarea>
          <span class="char-counter"><span id="char-count">0</span>/150</span>
        </div>
        <button id="submit-btn" class="submit-btn">
          Ask Ezvizinho
        </button>
      </div>

      <div id="loading" class="loading hidden">
        <div class="spinner"></div>
        <span>Searching error database...</span>
      </div>

      <div id="chat-results" class="results">
        <div class="welcome-message">
          <p>Hello! I'm <strong>Ezvizinho</strong>, your EZVIZ SDK error assistant.</p>
          <p>Describe your error above and I'll help you find the solution!</p>
        </div>
      </div>
    </main>

    <!-- Error List Tab -->
    <main id="errors-tab" class="tab-content">
      <div class="search-section">
        <input 
          type="text" 
          id="error-search" 
          placeholder="Filter by code or description..." 
          class="search-input"
        >
      </div>
      <div id="errors-list" class="errors-list">
        <div class="loading-errors">
          <div class="spinner"></div>
          <span>Loading error codes...</span>
        </div>
      </div>
    </main>
  </div>

  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }

  private _getNonce(): string {
    let text = "";
    const possible =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    for (let i = 0; i < 32; i++) {
      text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
  }
}
