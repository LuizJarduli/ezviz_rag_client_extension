# Ezvizinho - EZVIZ Error Assistant

A VS Code extension that provides a chat interface for querying EZVIZ SDK error codes using RAG-powered natural language search.

## Features

- **Natural Language Search**: Describe your error in plain text and get relevant solutions
- **Error Browser**: Browse and filter all available error codes
- **VS Code Theme Integration**: Seamlessly matches your editor theme
- **Fast Responses**: Powered by ChromaDB vector search and Gemini AI

## Installation

### From VSIX (Development)

1. Build the extension:

   ```bash
   cd ezviz_rag_client_extension
   npm install
   npm run compile
   npm run package
   ```

2. Install in VS Code/Cursor/Antigravity:
   - Open Command Palette (Cmd+Shift+P / Ctrl+Shift+P)
   - Run "Extensions: Install from VSIX..."
   - Select the generated `.vsix` file

## Configuration

Open Settings (Cmd+, / Ctrl+,) and search for "Ezvizinho":

| Setting | Description | Default |
|---------|-------------|---------|
| `ezvizinho.apiEndpoint` | Base URL of the EZVIZ RAG Agent API | `http://localhost:3001` |
| `ezvizinho.apiKey` | API key for authentication | (empty) |

## Usage

1. Make sure the EZVIZ RAG Agent is running
2. Open Command Palette and run "Ezvizinho: Open Error Assistant"
3. In the **Chat** tab, describe your error (max 150 characters)
4. View the AI-generated response and related error codes
5. Use the **Error List** tab to browse all available error codes

## Development

```bash
# Install dependencies
npm install

# Watch mode (recompile on changes)
npm run watch

# Launch Extension Development Host
# Press F5 in VS Code
```

## Requirements

- EZVIZ RAG Agent running on the configured endpoint
- Valid API key configured in settings

## License

MIT
