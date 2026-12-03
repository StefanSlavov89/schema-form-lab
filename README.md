# schema-form-lab

A small learning project about **testing forms that are generated from a JSON Schema**,
where the fields, validation rules and visibility rules come from configuration, not from code.

It has two parts:

1. **A tiny web app** (React + Vite) that draws a form from a JSON Schema using
   [react-jsonschema-form (RJSF)](https://rjsf-team.github.io/react-jsonschema-form/).
2. **A Playwright + TypeScript test suite** that reads the **same schema** and uses it to decide
   what to fill and what to expect, instead of hardcoding every form in the tests.

## The idea in one paragraph

When forms are defined by configuration, writing one hand-made test per form doesn't scale:
every schema change means editing tests. Here the tests **read the schema at run time**.
If `minLength` changes from 10 to 20, or a field title changes, the tests adapt automatically.
The goal (in progress, see [Status](#status)) is an engine that *generates* the checks:
required fields, min/max, minLength, enum options and conditional fields.

## Example form: vehicle damage claim

Defined in [`src/schemas/vehicle-damage-claim.schema.json`](src/schemas/vehicle-damage-claim.schema.json):

| Field | Type | Rules |
|---|---|---|
| `damageType` | enum: glass / body / engine | dropdown |
| `description` | text | required, at least 10 characters |
| `incidentDate` | date | required |
| `crackLength` | number | 1–200, **only visible and required when damageType is "glass"** |

The conditional rule uses standard JSON Schema `if` / `then`: `crackLength` is defined only inside
`then`, so RJSF adds it to the form only while the `if` condition (`damageType === "glass"`) is true.

## How to run

> Run every command from **this folder** (the one with `package.json`).
> If `npx` asks to *install* Playwright, you are in the wrong folder.

```bash
npm install                       # install dependencies (once)
npx playwright install chromium   # download the test browser (once)

npm run dev        # start the app at http://localhost:5173 (Ctrl+C to stop)
npm test           # run all tests (starts the app automatically if it isn't running)
npm run test:ui    # Playwright UI mode: watch tests step by step
npm run report     # open the HTML report of the last run
npm run typecheck  # check TypeScript types without running anything
```

## Project structure

```
schema-form-lab/
├─ src/                                   THE APP (kept deliberately small)
│  ├─ main.tsx                            starts React
│  ├─ App.tsx                             renders <Form> from the schema; shows "Claim submitted" on success
│  └─ schemas/
│     └─ vehicle-damage-claim.schema.json THE single source of truth, read by the app AND the tests
│
├─ tests/                                 THE TESTS
│  ├─ schemas.ts                          the only place tests import schema files (+ the ClaimField type)
│  ├─ specs/                              actual test files (*.spec.ts). Only this folder is scanned for tests
│  │  ├─ smoke.spec.ts                    does the form render at all?
│  │  └─ happy-path.spec.ts               fully valid claims are accepted
│  ├─ pages/
│  │  └─ schema-form-page.ts              generic page object for ANY schema form: field(name), fill({...}), submit()
│  ├─ fields/                             page objects per FIELD TYPE (not per form)
│  │  ├─ base-field.ts                    shared: find input by label, check its error message
│  │  ├─ text-field.ts                    <input type="text">
│  │  ├─ number-field.ts                  <input type="number">
│  │  ├─ date-field.ts                    <input type="date"> (expects YYYY-MM-DD)
│  │  ├─ select-field.ts                  <select> for enums; selects by visible label
│  │  └─ field-factory.ts                 schema property → the right field class
│  └─ engine/                             reads the schema and produces test data
│     ├─ json-schema.ts                   TypeScript types for the JSON Schema keywords we support
│     ├─ schema-reader.ts                 finds a property, including inside if/then/else
│     └─ valid-data.ts                    builds a valid value for any property from its rules
│
├─ playwright.config.ts                   test runner settings; starts the app via `webServer`
├─ vite.config.ts, tsconfig.json          app build and TypeScript settings
└─ index.html                             page shell the app is mounted into
```

## How one test flows

Take `happy-path.spec.ts › glass damage with a valid crack length`:

1. `valid('crackLength')` → `findProperty` finds `{ type: 'number', minimum: 1, maximum: 200 }`
   in the schema → `validValueFor` returns the middle of the range: `'100'`.
2. `form.fill({ damageType: 'glass', crackLength: '100', ... })` loops over the fields **in order**.
   For each name, `field(name)` looks up its schema property and `field-factory` creates the right
   field object (select / number / text / date), which then fills the input.
3. Selecting "glass" makes RJSF show the `crackLength` input, so it can be filled next.
4. `form.submit()` clicks Submit; the test expects the success message and no error summary.

## Key decisions

| Decision | Why |
|---|---|
| Locators use `getByLabel` / `getByRole`, never CSS classes | Same way a user (and a screen reader) finds things; survives styling changes |
| Labels matched as `^Title\s*\*?$` | Required fields render as `Title*`; an exact match avoids hitting a similar label |
| Errors checked via `toHaveAccessibleDescription` | RJSF links each error list to its input with `aria-describedby`, so we read *that input's* error, not the duplicate in the top summary |
| Dropdowns selected by **label** | RJSF uses option positions (`"0"`, `"1"`…) as values; the label equals the enum value |
| Dates computed at run time (`today`, local time) | No hardcoded dates; `toISOString()` is avoided because it uses UTC and can be off by a day |
| No `waitForTimeout` | Playwright's `expect(...)` retries automatically until the condition is true |
| `noHtml5Validate` in the app | Otherwise the browser's own popups block submit and RJSF's schema errors never show |
| Unsupported schema types **throw** | A silently skipped field would be a hidden hole in coverage |
| JSON imported `with { type: 'json' }` in tests | Node's native ES modules require it (Vite, used by the app, does not) |

## Status

- [x] App renders the form from the schema, errors shown on submit
- [x] Playwright setup, smoke test
- [x] Field page objects by type, fill helper, typed field names (autocomplete + typo protection)
- [x] Happy-path tests (non-glass, glass with crack length, engine)
- [ ] Schema reader: list all fields and rules, including conditional ones
- [ ] Engine generates tests: required fields, min/max, minLength, enum options, conditional visibility
- [ ] "Break it on purpose" check: change app/schema and confirm the right test fails
- [ ] CI pipeline (install, browsers, run tests, upload HTML report)

## Next steps (planned)

1. **Schema reader:** turn the schema into a flat list of field rules: name, field kind, required,
   min/max, minLength, enum options, and conditions ("visible and required only when
   damageType = glass"). Pure TypeScript, tested without a browser.
2. **Test engine:** loop over those rules and generate Playwright tests:
   - required fields: leave empty → expect the "required" error on that field
   - numbers: boundary values `min − 1`, `min`, `max`, `max + 1`
   - text: `minLength − 1` (error) and `minLength` (valid)
   - enums: the dropdown shows exactly the schema's options
   - conditional fields: hidden by default; shown and required when the condition is met;
     hidden again when it no longer is

   A spec file per form then shrinks to a few lines: load the schema, call the engine.
3. **"Fill everything valid" helper:** fill every currently visible field with valid data,
   so hand-written scenario tests don't break when a new required field is added.
4. **Break it on purpose:** deliberately break the app (suppress an error, hide a field, change
   a limit) and confirm that exactly the right generated test fails. This proves the suite
   catches real regressions instead of always passing.
5. **CI pipeline:** `npm ci` → install browsers → run tests → upload the HTML report as an
   artifact. Written for GitHub Actions here; the same steps map directly to other CI tools
   such as Bitbucket Pipelines or GitLab CI.

## Ideas beyond this prototype

- **API level:** the same JSON Schema can validate REST payloads (for example with Ajv, the
  validator RJSF itself uses), to check that backend and frontend enforce the same rules, and
  to generate invalid payloads for API negative tests.
- **Test data through API/DB, not the UI:** set up preconditions directly, so E2E tests stay
  fast and focus on the flow under test.
- **More forms, zero new test code:** add a schema file, get a generated suite for it.
- **Multi-step workflows:** a page object per workflow step, with the engine applied to each
  step's form.
- **Scale and diagnostics:** more browser projects, sharding in CI, traces and screenshots on
  failure.

## How it was built

Built step by step with an AI coding assistant (Claude Code) as a pair programmer.
Library APIs were checked against the official docs and the installed type definitions
rather than taken on trust, and every step was verified by running the tests.
