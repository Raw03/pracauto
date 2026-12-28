# OrangeHRM Playwright Automation

This repository contains a Playwright and TypeScript automation framework for OrangeHRM. It exercises login and end-to-end workflows for:

- Creating an administrator user and verifying it in System Users
- Creating a recruitment candidate and verifying it in Candidates
- Assigning a claim and verifying it in Employee Claims

The framework uses page objects, Playwright fixtures, reusable form helpers, environment-based configuration, and Playwright's HTML/list/blob reporting.

## Technology Stack

- Node.js
- Playwright Test
- TypeScript
- dotenv
- GitHub Actions
- Chromium (Desktop Chrome project)

## Project Structure

```text
orangehrm-playwright/
├── .github/workflows/
│   └── playwright.yml       # CI install and test workflow
├── fixtures/
│   └── test.fixture.ts      # Shared page-object fixtures
├── pages/
│   ├── AdminPage.ts
│   ├── ClaimPage.ts
│   ├── LoginPage.ts
│   └── RecruitmentPage.ts
├── tests/e2e/
│   ├── 01-add-admin.spec.ts
│   ├── 02-add-recruitment.spec.ts
│   └── 03-claim-workflow.spec.ts
├── utils/
│   └── orangehrm.helpers.ts # Dropdown and autocomplete helpers
├── recordings/
│   └── claim-recording.ts   # Recorded Playwright exploration artifact
├── playwright.config.ts
├── package.json
├── .env.example
└── .gitignore
```

Generated `test-results/`, `playwright-report/`, `blob-report/`, recordings, and local MCP configuration are intentionally excluded from source control.

## Framework Architecture

### Page Object Model

Each OrangeHRM area is represented by a page object in `pages/`:

- `LoginPage` handles navigation and login.
- `AdminPage` manages the user form, user search, and verification.
- `RecruitmentPage` manages candidate creation and search.
- `ClaimPage` manages claim assignment, search, and verification.

Page objects expose locators and business-level actions, keeping test files focused on scenarios and assertions.

### Fixtures

`fixtures/test.fixture.ts` extends Playwright's base test fixture with `loginPage`, `adminPage`, `recruitmentPage`, and `claimPage`. Every test imports this shared fixture, so page objects are created for the active Playwright page.

### Reusable Helpers

`utils/orangehrm.helpers.ts` provides common interactions for:

- OrangeHRM custom dropdown controls
- OrangeHRM autocomplete fields

The helpers include visibility and value assertions to avoid repeating low-level locator logic.

### Test Design

The e2e specs use named `test.step()` blocks to make reports easier to follow. The Admin and Recruitment tests generate unique names and identifiers. The Claim test creates a uniquely identified remarks value and verifies the resulting claim details.

The Claim test also uses a fixed employee display name; the target OrangeHRM environment must contain that employee.

## Prerequisites

- Node.js LTS
- npm
- Internet access to the configured OrangeHRM URL
- Valid credentials for an account that can perform the tested actions

## Setup

1. Clone the repository.
2. Install dependencies:

```powershell
npm ci
```

3. Install the Chromium browser:

```powershell
npx playwright install chromium
```

4. Create a local environment file:

```powershell
Copy-Item .env.example .env
```

5. Update `.env` with values for the environment.

## Environment Configuration

The framework loads `.env` through dotenv and reads these variables:

| Variable | Purpose |
|---|---|
| `BASE_URL` | OrangeHRM base URL used by Playwright's `baseURL` setting |
| `HRM_USER` | Username used to sign in to OrangeHRM |
| `HRM_PASS` | Password used to sign in to OrangeHRM |

`.env.example` contains the demo base URL and empty credential fields. It does not contain real credentials.

Example format:

```dotenv
BASE_URL=https://opensource-demo.orangehrmlive.com
HRM_USER=
HRM_PASS=
```

Do not commit `.env` or credentials. The test files explicitly stop with a clear missing-credentials error when `HRM_USER` or `HRM_PASS` is absent.

For GitHub Actions, create `Demo`, `Test`, and `Staging` environments and define `BASE_URL`, `HRM_USER`, and `HRM_PASS` as environment secrets in each one. The workflow maps the selected environment's secrets into the test process. All runs check that required values are present and `BASE_URL` is valid. The optional manual credential-diagnostics mode additionally compares Demo configuration with the public Demo values, reporting only match or mismatch.

## Playwright Configuration

The shared configuration:

- Uses `./tests` as the test directory
- Enables `fullyParallel`
- Runs Chromium with Desktop Chrome settings
- Runs in headless mode
- Sets test timeout to 60 seconds
- Sets Playwright assertion timeout to 10 seconds
- Sets action timeout to 15 seconds and navigation timeout to 30 seconds
- Locally, captures a trace on first retry and screenshots only on failure
- In CI, disables traces and screenshots to prevent credentials or page state from being saved in artifacts
- Disables video recording
- Uses `list` and HTML reports locally
- Uses a blob reporter in CI
- Disables retries locally
- Uses 2 retries in CI
- Uses one worker in CI
- Allows `forbidOnly` checks in CI

The HTML report is not opened automatically.

## Test Execution

Run all tests:

```powershell
npm test
```

Run the e2e suite:

```powershell
npm run test:e2e
```

Run a test file:

```powershell
npm run test:admin
npm run test:recruitment
npm run test:claim
```

Run with a visible browser:

```powershell
npm run test:headed
```

Open Playwright UI mode:

```powershell
npm run test:ui
```

Debug tests:

```powershell
npm run test:debug
```

List discovered tests without executing them:

```powershell
npm run test:list
```

Open the generated HTML report:

```powershell
npm run report
```

Direct Playwright commands can also be used for additional filtering:

```powershell
npx playwright test tests/e2e/01-add-admin.spec.ts
npx playwright test -g "Create Admin"
npx playwright test --project=chromium
```

## Parallel Execution

Local and CI behavior is defined in `playwright.config.ts`:

- `fullyParallel: true` allows test files or tests to run in parallel when workers are available.
- `npm run test:parallel` runs Playwright with three workers.
- `npm run test:serial` runs with one worker.
- When `CI` is set, the configuration uses one worker and enables two retries.
- CI execution is therefore intentionally serialized in the current configuration, even though tests are configured as fully parallel.

Use serial execution when validating shared OrangeHRM state or diagnosing a sequential workflow. Use parallel execution for independent scenarios and an environment that can safely handle concurrent browser sessions.

## Reports and Diagnostics

Local runs produce:

- An HTML report in `playwright-report/`
- Detailed test artifacts in `test-results/`
- Screenshots for failed tests
- Traces on the first retry

GitHub Actions merges shard blob reports into a single HTML report and uploads it with a 30-day retention period. CI reports contain test results but no screenshots or traces.

## GitHub Actions

The workflow in `.github/workflows/playwright.yml` runs on pushes and pull requests targeting `main` or `master`, and supports manual runs with environment and runner-count selection. Pull requests use the Demo environment and one shard. It:

1. Checks out the repository.
2. Uses the latest available LTS Node.js release.
3. Runs `npm ci`.
4. Installs Playwright browsers and system dependencies.
5. Validates environment secrets, then runs Playwright in dynamically configured shards.
6. Merges shard reports and uploads one HTML report, including when tests fail.

The job has a 60-minute timeout.

Fork pull requests skip credentialed tests because GitHub does not provide environment secrets to them. CI explicitly enables single-worker execution and does not save screenshots or traces.

## AI-Assisted Development

The repository includes `.mcp.json` for a local Playwright MCP server. This is a development aid that exposes Playwright tooling to a compatible AI coding environment through `npx @playwright/mcp@latest`.

In addition:

- `recordings/claim-recording.ts` is a checked-in example created from an earlier browser recording.
- `.playwright-mcp/` is an ignored local MCP artifact directory.
- AI-assisted tools can be used to explore the application, generate or diagnose scripts, and review test behavior.

AI-generated changes should be validated with Playwright and human code review. Recorded scripts are starting points rather than a substitute for robust page-object methods and assertions.
