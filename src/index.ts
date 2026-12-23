// Entry point. Usage: npm run repro -- PROJ-123
import { getIssue } from "./jira.js";

async function main() {
  const key = process.argv[2];
  if (!key) {
    console.error("Usage: npm run repro -- <ISSUE-KEY>   e.g. npm run repro -- PROJ-123");
    process.exit(1);
  }

  // Step 1: read the ticket
  const issue = await getIssue(key.toUpperCase());

  console.log(`\n${issue.key}: ${issue.summary}`);
  console.log(`Status:   ${issue.status}`);
  console.log(`Assignee: ${issue.assignee?.displayName ?? "(unassigned)"}`);
  console.log("\n--- Description ---\n");
  console.log(issue.description || "(no description)");

  // Step 2+: open the app with Playwright (browser.ts)
  // Step 4:  hand the description to Claude and let it reproduce (agent.ts)
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
