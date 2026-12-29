# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Repro Agent: reads a Jira issue's steps to reproduce,


tries them in a real browser (Playwright) driven by Claude tool use, and reports a verdict: `reproduced`, `not_reproduced` or `blocked`. The project is built incrementally; `README.md` has the step checklist. Currently only Step 0 (setup) and Step 1 (Jira reader) are done. Planned modules (not yet present): `browser.ts` (Playwright, Steps 2-3), `agent.ts` (Claude tool-use loop, Step 4), then result/evidence saving and Jira commenting (Steps 5-6).

## Commands

- `npm install` then `npx playwright install chromium`
- `cp .env.example .env` and fill it in (Jira creds are required at startup; the other vars are for later steps)
- `npm run repro -- PROJ-123`: run the CLI against an issue (currently prints summary, status, assignee, description)
- `npm run typecheck`: `tsc --noEmit`

There is no test runner or linter configured yet.

## Architecture notes

- ESM TypeScript (`"type": "module"`, `NodeNext`): relative imports must use the `.js` extension (e.g. `import { getIssue } from "./jira.js"`). Run directly via `tsx`, no build step.
- `src/config.ts` is the only place that reads `process.env` (via dotenv). `required()` throws on import if a variable is missing, so any module importing `config` needs a populated `.env`. Add new settings there, and only make a variable `required` once its step needs it.
- `src/jira.ts` calls the Jira Cloud REST API v3 with Basic auth (email + API token). Jira returns descriptions as ADF (a JSON tree); `adfToText()` flattens it to plain text (keeping list numbering) so it can be handed to Claude.
- `src/index.ts` is the CLI entry point and orchestrates the steps; later steps are marked as comments there.
