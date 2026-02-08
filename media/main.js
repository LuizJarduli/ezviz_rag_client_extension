// @ts-check

(function () {
  // @ts-ignore
  const vscode = acquireVsCodeApi();

  // DOM Elements
  const tabs = document.querySelectorAll(".tab");
  const tabContents = document.querySelectorAll(".tab-content");
  const queryInput = /** @type {HTMLTextAreaElement} */ (
    document.getElementById("query-input")
  );
  const charCount = document.getElementById("char-count");
  const submitBtn = /** @type {HTMLButtonElement} */ (
    document.getElementById("submit-btn")
  );
  const loadingEl = document.getElementById("loading");
  const chatResults = document.getElementById("chat-results");
  const errorSearch = /** @type {HTMLInputElement} */ (
    document.getElementById("error-search")
  );
  const errorsList = document.getElementById("errors-list");

  /** @type {Array<{code: string, description: string, solution: string, category: string, moduleCode: string}>} */
  let allErrors = [];

  // ===== Tab Switching =====
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const tabId = tab.getAttribute("data-tab");

      tabs.forEach((t) => t.classList.remove("active"));
      tabContents.forEach((tc) => tc.classList.remove("active"));

      tab.classList.add("active");
      document.getElementById(`${tabId}-tab`)?.classList.add("active");
    });
  });

  // ===== Character Counter =====
  queryInput?.addEventListener("input", () => {
    if (charCount) {
      charCount.textContent = String(queryInput.value.length);
    }
  });

  // ===== Submit Query =====
  submitBtn?.addEventListener("click", () => {
    const query = queryInput?.value.trim();
    if (!query) return;

    vscode.postMessage({ type: "query", text: query });
  });

  // Enter to submit (Shift+Enter for newline)
  queryInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitBtn?.click();
    }
  });

  // ===== Error Search/Filter =====
  errorSearch?.addEventListener("input", () => {
    renderErrorsList(allErrors);
  });

  // ===== Message Handler =====
  window.addEventListener("message", (event) => {
    const message = event.data;

    switch (message.type) {
      case "loading":
        if (loadingEl) {
          loadingEl.classList.toggle("hidden", !message.isLoading);
        }
        if (submitBtn) {
          submitBtn.disabled = message.isLoading;
        }
        break;

      case "queryResult":
        renderQueryResult(message.data);
        break;

      case "errorCode":
        if (message.data) {
          allErrors = [message.data];
          renderErrorsList(allErrors);
        }
        break;

      case "allErrors":
        allErrors = message.data || [];
        renderErrorsList(allErrors);
        break;

      case "error":
        renderError(message.message);
        break;
    }
  });

  // ===== Render Functions =====

  /**
   * @param {{answer: string, sources: Array<{code: string, description: string, solution: string, category: string, moduleCode: string}>}} result
   */
  function renderQueryResult(result) {
    if (!chatResults) return;

    chatResults.innerHTML = `
      <div class="ai-response">
        <div class="ai-response-header">
          <span>💡</span> AI Response
        </div>
        <div class="ai-response-content">${escapeHtml(result.answer)}</div>
      </div>
      ${
        result.sources.length > 0
          ? `
        <div class="sources-section">
          <div class="sources-header">
            <span>📦</span> Related Error Codes
          </div>
          ${result.sources.map(renderErrorCard).join("")}
        </div>
      `
          : ""
      }
    `;
  }

  /**
   * @param {{code: string, description: string, solution: string, category: string, moduleCode: string}} error
   */
  function renderErrorCard(error) {
    return `
      <div class="error-card">
        <div class="error-card-header">
          <div class="error-code">
            <span>⚠️</span>
            <span class="error-code-badge">${escapeHtml(error.code)}</span>
          </div>
          <span class="error-category">${escapeHtml(error.category || error.moduleCode)}</span>
        </div>
        <div class="error-description">${escapeHtml(error.description)}</div>
        <div class="error-solution">
          <span class="solution-icon">💊</span>
          <span class="solution-text">${escapeHtml(error.solution)}</span>
        </div>
      </div>
    `;
  }

  /**
   * @param {Array<{code: string, description: string, solution: string, category: string, moduleCode: string}>} errors
   */
  function renderErrorsList(errors) {
    if (!errorsList) return;

    const searchTerm = errorSearch?.value.toLowerCase() || "";
    const filtered = errors.filter(
      (e) =>
        e.code.toLowerCase().includes(searchTerm) ||
        e.description.toLowerCase().includes(searchTerm) ||
        e.solution.toLowerCase().includes(searchTerm),
    );

    if (filtered.length === 0) {
      errorsList.innerHTML = `
        <div class="no-results">
          <p>No errors found${searchTerm ? ` matching "${escapeHtml(searchTerm)}"` : ""}.</p>
        </div>
      `;
      return;
    }

    errorsList.innerHTML = filtered.map(renderErrorCard).join("");
  }

  /**
   * @param {string} message
   */
  function renderError(message) {
    if (!chatResults) return;

    chatResults.innerHTML = `
      <div class="error-message">
        <span class="error-message-icon">❌</span>
        <span class="error-message-text">${escapeHtml(message)}</span>
      </div>
    `;
  }

  /**
   * @param {string} text
   * @returns {string}
   */
  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  // ===== Initialize =====
  vscode.postMessage({ type: "ready" });
})();
