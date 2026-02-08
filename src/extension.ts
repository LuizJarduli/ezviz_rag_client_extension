import * as vscode from "vscode";
import { EzvizinhoPanel } from "./EzvizinhoPanel";

export function activate(context: vscode.ExtensionContext) {
  console.log("Ezvizinho extension is now active!");

  const openPanelCommand = vscode.commands.registerCommand(
    "ezvizinho.openPanel",
    () => {
      EzvizinhoPanel.createOrShow(context.extensionUri);
    },
  );

  context.subscriptions.push(openPanelCommand);
}

export function deactivate() {
  console.log("Ezvizinho extension deactivated");
}
