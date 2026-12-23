// Step 1: read a Jira issue and turn its description into plain text.
import { config } from "./config.js";

// Jira Cloud uses Basic auth: base64("email:apiToken")
const authHeader =
  "Basic " + Buffer.from(`${config.jiraEmail}:${config.jiraToken}`).toString("base64");

/** Small helper for calling the Jira REST API. */
async function jiraGet(path: string): Promise<any> {
  const res = await fetch(`${config.jiraBaseUrl}${path}`, {
    headers: { Authorization: authHeader, Accept: "application/json" },
  });

  if (!res.ok) {
    const hint =
      res.status === 401 ? " (check JIRA_EMAIL and JIRA_API_TOKEN)" :
      res.status === 404 ? " (check the issue key and that you can see this project)" : "";
    throw new Error(`Jira GET ${path} failed: ${res.status}${hint}\n${await res.text()}`);
  }
  return res.json();
}

export interface Person {
  accountId: string;
  displayName: string;
}

export interface JiraIssue {
  key: string;
  summary: string;
  status: string;
  description: string; // plain text, converted from ADF
  assignee: Person | null;
}

/** Fetch an issue by key, e.g. "PROJ-123". */
export async function getIssue(key: string): Promise<JiraIssue> {
  const data = await jiraGet(
    `/rest/api/3/issue/${encodeURIComponent(key)}?fields=summary,description,assignee,status`,
  );
  const f = data.fields;

  return {
    key: data.key,
    summary: f.summary ?? "",
    status: f.status?.name ?? "",
    description: adfToText(f.description).trim(),
    assignee: f.assignee
      ? { accountId: f.assignee.accountId, displayName: f.assignee.displayName }
      : null,
  };
}

/**
 * Jira Cloud returns rich text as ADF (Atlassian Document Format): a JSON tree like
 *   { type: "doc", content: [ { type: "paragraph", content: [ { type: "text", text: "Hi" } ] } ] }
 * This walks the tree and builds readable text, keeping list numbering.
 */
export function adfToText(node: any): string {
  if (!node) return "";
  if (typeof node === "string") return node; // Jira Server/DC returns plain wiki text

  switch (node.type) {
    case "text":
      return node.text ?? "";
    case "hardBreak":
      return "\n";
    case "mention":
      return node.attrs?.text ?? "";
    case "inlineCard":
      return node.attrs?.url ?? "";
    case "orderedList":
      return (
        (node.content ?? [])
          .map((item: any, i: number) => `${i + 1}. ${adfToText(item).trim()}`)
          .join("\n") + "\n"
      );
    case "bulletList":
      return (
        (node.content ?? []).map((item: any) => `- ${adfToText(item).trim()}`).join("\n") + "\n"
      );
  }

  // Any other node: convert its children and join them.
  const inner = (node.content ?? []).map(adfToText).join("");
  const isBlock = ["paragraph", "heading", "codeBlock", "blockquote", "panel"].includes(node.type);
  return isBlock ? inner + "\n" : inner;
}
