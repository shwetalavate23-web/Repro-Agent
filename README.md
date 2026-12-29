# Repro Agent

An AI agent that reads a Jira issue's **steps to reproduce**, tries them in a real browser with **Playwright**, and reports whether the bug **reproduces**: `reproduced`, `not_reproduced` or `blocked`.

Built with TypeScript, Playwright, the Claude API and the Jira Cloud REST API.

## Progress

- [x] **Step 0:** Project setup (TypeScript, packages, config)
- [x] **Step 1:** Read the Jira issue and convert its description (ADF) to plain text
- [x] **Step 2:** Open the app with Playwright and read the page (accessibility snapshot)
- [ ] **Step 3:** Browser tools for the agent (click, fill, navigate, screenshot…)
- [ ] **Step 4:** Agent loop with Claude tool use, ending in a verdict
- [ ] **Step 5:** Save the result and evidence (screenshots, trace, log)
- [ ] **Step 6:** Comment the result on the Jira ticket, @mentioning the assignee
- [ ] **Step 7:** Test all three verdicts and tune

## Setup

You need Node 20 or newer.

```bash
npm install
npx playwright install chromium
cp .env.example .env    # then fill in your Jira details and APP_URL
```

## Usage (so far)

```bash
npm run repro -- PROJ-123
```

This prints the issue's summary, status, assignee and its description as plain text. It then opens `APP_URL` in headless Chromium and prints the page as an accessibility snapshot: a text outline of its headings, links, buttons and fields.

## Project structure

```
src/
  config.ts   loads settings from .env
  jira.ts     Jira API: getIssue() + adfToText()
  browser.ts  Playwright: openApp() + readPage()
  index.ts    entry point / CLI
```
