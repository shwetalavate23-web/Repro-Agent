// Entry point. Usage: npm run repro -- PROJ-123
import { openApp, readPage } from "./browser.js";
import { config } from "./config.js";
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

  // Step 2: open the app and read the page
  console.log(`\nOpening ${config.appUrl} ...`);
  const { browser, page, httpStatus } = await openApp(config.appUrl);
  try {
    const view = await readPage(page);
    console.log(`\nPage:  ${view.title || "(no title)"}`);
    console.log(`URL:   ${view.url}`);
    console.log(`HTTP:  ${httpStatus ?? "(none)"}`);
    console.log("\n--- Page snapshot ---\n");
    console.log(view.snapshot || "(empty page)");

    // Step 4: hand the description to Claude and let it reproduce (agent.ts)
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
