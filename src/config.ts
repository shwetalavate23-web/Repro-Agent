// Loads settings from .env so the rest of the code never reads process.env directly.
import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name} in .env (copy .env.example to .env and fill it in)`);
  }
  return value;
}

export const config = {
  jiraBaseUrl: required("JIRA_BASE_URL").replace(/\/$/, ""), // drop trailing slash
  jiraEmail: required("JIRA_EMAIL"),
  jiraToken: required("JIRA_API_TOKEN"),
  appUrl: required("APP_URL"),
};
