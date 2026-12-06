# Ant Design Form Rules Library Relaunch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Repair the compromised build and test paths, release a safe 1.x patch, then publish a useful, typed, native Ant Design companion as 2.0.0.

**Architecture:** The security patch preserves the existing API. Version 2 replaces module-level configuration with a small closure created per rule map. Rule factories return native Ant Design rules; the cross-field helper returns a native rule function. The package ships ESM, CommonJS, and declarations with no runtime dependencies.

**Tech Stack:** TypeScript, Ant Design Form, Jest/ts-jest, React Testing Library, tsup, npm, GitHub Actions.

**Spec:** [Library relaunch design](../specs/2026-12-06-library-relaunch-design.md)

## Global constraints

- Do not run repository scripts, Jest, or the build until Tasks 1 and 2 remove and independently inspect both opaque payloads.
- Preserve the public 1.x API in the 1.0.6 security patch. Breaking changes belong in 2.0.0.
- Keep runtime dependencies at zero and keep Ant Design as a peer dependency.
- Test Ant Design 5 and 6 before declaring both compatible.
- Publish only from a clean commit after inspecting the actual tarball and verifying all gates.

## Review focus

- Two independent forms must retain their own rule maps: tested in Task 4.
- An unknown rule-set name must fail clearly at runtime and at compile time: tested in Task 4.
- Editing the original password must revalidate its confirmation: tested in Task 5.
- A `Form.List` nested name path must compare the right field: tested in Task 5.
- `InputNumber` numeric values must pass/fail at the boundaries; text input must not be silently treated as numeric: tested in Task 6.

## File map

| Area | Files | Responsibility |
| --- | --- | --- |
| Security patch | `init`, `jest.config.js`, `package.json`, `.github/workflows/publish.yml` | Remove executable payloads and stop unsafe release paths. |
| Typed API | `src/core/createValidation.ts`, `src/core/index.ts`, `src/types/types.ts`, `src/index.ts` | Local typed rule maps and public exports. |
| Rules | `src/rules/*.ts`, `src/rules/index.ts` | Native Ant Design rule creators and cross-field helper. |
| Verification | `tests/*.test.ts`, `tests/*.test.tsx`, `fixtures/consumer/*` | Unit, form integration, type, and package-consumer checks. |
| Packaging | `package.json`, `tsconfig.json`, `tsup.config.ts`, `.github/workflows/*.yml` | Dual-format package, CI, and trusted release. |
| Adoption | `README.md`, `examples/registration/*`, `examples/profile/*`, `MIGRATION.md`, `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md` | Copyable examples and contributor guidance. |

## Phase A — security repair and 1.0.6

### Task 1: Contain and document the injected code

**Files:** Inspect `init`, `jest.config.js`, `package.json`, `.github/workflows/publish.yml`, and commit `9ca674f`; record sensitive findings in a private incident note.

- [ ] Record the current commit, file hashes, and the commit that added the payload; preserve evidence outside the release branch.
- [ ] Check whether local machines or GitHub Actions ran `npm test`, `npm run build`, or release scripts after the injection. Review logs and access history; rotate npm/GitHub credentials and other exposed secrets where execution occurred.
- [ ] Compare the published 1.0.5 tarball with source and enumerate any release jobs that executed the injected build. Do not infer that a clean-looking tarball proves the publishing runner was safe.
- [ ] Open a `codex/security-repair` branch from the current commit and keep the remediation patch narrow.

**Check:** Incident notes identify affected execution environments and credential actions. No project script was executed during investigation.

### Task 2: Remove the payload and restore safe tooling

**Files:** Delete `init`; replace `jest.config.js` with the clean configuration from before `9ca674f`; change `package.json` build script to `tsc`; inspect all executable configuration and workflows.

- [ ] Delete `init` and remove `node init &&` from the build script.
- [ ] Replace the entire Jest config with only the intended preset, environment, extensions, and roots.
- [ ] Search tracked files for the same obfuscation, network loader, unexpected `eval`/process spawning, and new executable lifecycle scripts.
- [ ] Review the diff independently, including the exact final contents of executable config files.

**Check:** `git diff --check`; static inspection shows no opaque code in the build or test entrypoints. Commit `fix: remove injected build and test payloads`.

### Task 3: Prove the 1.x patch and publish it safely

**Files:** `package.json`, `.eslintrc.json`, `package-lock.json`, `README.md`, `.github/workflows/ci.yml`, `.github/workflows/publish.yml`.

- [ ] After Task 2, install with `npm ci --ignore-scripts`; run the existing 31 tests, `tsc --noEmit`, and `npm run build`.
- [ ] Fix the missing `eslint-config-prettier` dependency/configuration and run `npm run lint`. Correct the README's default import and any examples that fail typecheck.
- [ ] Add CI checks for test, typecheck, lint, build, and `npm pack --dry-run --ignore-scripts`; require the packed output to contain `dist/index.js` and `dist/index.d.ts`.
- [ ] Replace `npm install` with `npm ci` in CI and upgrade the GitHub Action versions used by the release job.
- [ ] Configure npm trusted publishing for the package and release workflow, move the publish job to a supported Node/npm version, and remove the long-lived `NPM_TOKEN` path. The npm package owner must authorize this in npm settings.
- [ ] Bump to 1.0.6 only after a clean release candidate; inspect the actual tarball, publish from a clean tag, and smoke-test installation in a separate consumer directory.

**Check:** All CI gates pass; the published 1.0.6 artifact imports successfully in a clean consumer. Commit the tooling changes before tagging.

## Phase B — useful Ant Design 2.0 API

### Task 4: Replace global configuration with typed local maps

**Files:** Create `src/core/createValidation.ts`, `tests/createValidation.test.ts`, `tests/types/createValidation.ts`; modify `src/core/index.ts`, `src/types/types.ts`, `src/index.ts`; remove old global core files in the 2.0 branch.

**Interface:** `createValidation<const T extends Record<string, readonly Rule[]>>(config: T)` returns `{ get<K extends keyof T>(key: K, extraRules?: readonly Rule[]): Rule[] }`.

- [ ] Write failing tests for arbitrary keys (`username`, `workEmail`), rule order, extra rules, fresh arrays, and two independent instances.
- [ ] Write a compile fixture with `@ts-expect-error` for an unknown key; test that valid keys typecheck.
- [ ] Implement the factory without shared module state; throw `Unknown validation field: <key>` for a runtime unknown key.
- [ ] Run focused tests and typecheck, then remove `configValidation`, `getValidation`, `FieldType`, `FieldKey`, and `ValidationConfig` from the 2.0 public API.

**Check:** `get` works directly as `<Form.Item rules={validation.get('username')}>`; no global config remains. Commit `feat: add typed local rule maps`.

### Task 5: Make cross-field validation work in real forms

**Files:** Create `src/rules/matchesField.ts`, `tests/matchesField.test.ts`, `tests/form.integration.test.tsx`; modify `src/rules/index.ts`; remove `src/rules/confirmPassword.ts` in the 2.0 branch.

**Interface:** `matchesField(fieldName: NonNullable<FormItemProps['name']>, message?: string): Rule` returns an Ant Design rule function; it does not add `required`.

- [ ] Test equal values, unequal values, empty optional confirmation, and a nested path such as `['users', 0, 'password']`.
- [ ] In a rendered `Form`, prove `dependencies` revalidates confirmation after the original password changes.
- [ ] Implement the rule using Ant Design's form instance supplied to a rule function; document the required `dependencies` prop.
- [ ] Run focused unit and integration tests; verify the rule type against supported Ant Design majors.

**Check:** The registration example shows an error after changing the original password. Commit `feat: add form-aware field matching`.

### Task 6: Tighten existing rule behavior

**Files:** `src/rules/{minLength,maxLength,numberRange,strongPassword}.ts`, related `tests/*.test.ts`, `tests/form.integration.test.tsx`.

- [ ] Add failing tests for nonnegative integer length bounds, finite numeric bounds, `min > max`, and valid boundary values.
- [ ] Decide and document the client-side password policy exactly; test accepted/rejected strings rather than only checking that a regex exists.
- [ ] Validate invalid factory parameters with clear errors; preserve ordinary Ant Design behavior for optional empty values.
- [ ] Use `InputNumber` in the numeric integration example and document that text `Input` produces a string.

**Check:** Unit and integration tests pass with concrete values and messages. Commit `fix: define rule edge cases`.

### Task 7: Ship a package consumers can import

**Files:** `package.json`, `tsconfig.json`, create `tsup.config.ts`, `fixtures/consumer/*`, `tests/types/*`.

- [ ] Add ESM and CommonJS outputs plus declarations; set `main`, `module`, `types`, and an `exports` map to the actual emitted files. Mark `sideEffects: false` only after confirming imports have no runtime side effects.
- [ ] Keep `antd` as a peer and remove unused runtime dependencies. Keep React as a peer only if the public runtime/API truly requires it.
- [ ] Create separate fixtures that import the packed artifact through `require`, ESM `import`, and TypeScript; compile/run all three.
- [ ] Inspect `npm pack --dry-run --ignore-scripts` after building: only intended `dist`, README, license, and package metadata may ship.

**Check:** All three consumer fixtures pass from the tarball, not source paths. Commit `build: ship typed esm and commonjs outputs`.

### Task 8: Verify Ant Design compatibility

**Files:** `.github/workflows/ci.yml`, integration fixtures/tests, `package.json` peer range.

- [ ] Run the same form integration and consumer tests with Ant Design 5/React 18 and Ant Design 6/React 19 in CI.
- [ ] Verify public type imports, `Rule[]`, `Form.Item.dependencies`, `Form.List` paths, and custom validation messages in both combinations.
- [ ] Widen the peer range to `^5.0.0 || ^6.0.0` only if both combinations pass; otherwise publish an explicitly narrower tested range.

**Check:** Both matrix jobs pass. Commit `test: verify antd 5 and 6 compatibility`.

## Phase C — documentation, community, and release

### Task 9: Write examples and migration guidance

**Files:** `README.md`, `MIGRATION.md`, `examples/registration/*`, `examples/profile/*`, `CHANGELOG.md`.

- [ ] Replace the README with a short install, typed-map quick start, and links to two runnable examples.
- [ ] Registration example: email, password, confirmation with `dependencies`, custom message, and submission result.
- [ ] Profile example: independent rule map, optional field, per-field extra rule, `InputNumber`, and Ant Design `validateMessages` for localization.
- [ ] Add a 1.x-to-2.0 migration table covering global config, field keys, `customRules`, and `confirmPassword`; mark breaking changes in the changelog.
- [ ] Compile and run every example in CI or an automated smoke test.

**Check:** A new React/TypeScript consumer can follow the README without source-code knowledge. Commit `docs: add working forms and migration guide`.

### Task 10: Set contributor and security expectations

**Files:** `CONTRIBUTING.md`, `SECURITY.md`, `.github/ISSUE_TEMPLATE/*`, `.github/pull_request_template.md`, `.github/workflows/ci.yml`.

- [ ] Document local setup, exact test/lint/build commands, coding conventions, and how to propose new rules.
- [ ] Publish a private vulnerability reporting route and supported-version policy in `SECURITY.md`; keep incident-sensitive details out of public templates.
- [ ] Add small issue/PR templates requiring a reproduction, expected behavior, affected Ant Design version, and test evidence.
- [ ] Require CI checks and review on protected branches; prohibit release secrets in pull-request jobs.

**Check:** A contributor can reproduce CI locally and report a security issue privately. Commit `docs: add contributor and security guidance`.

### Task 11: Release 2.0.0 and validate it as a consumer

**Files:** `.github/workflows/publish.yml`, `package.json`, `CHANGELOG.md`.

- [ ] Confirm that the 1.0.6 trusted publishing configuration still points to the intended repository and workflow; keep the release free of a long-lived `NPM_TOKEN`.
- [ ] Run the complete CI matrix, dependency review, and a manual review of executable config, build output, and tarball contents.
- [ ] Publish 2.0.0 from a clean protected tag and verify provenance and the package metadata.
- [ ] Install the published version in a fresh consumer and run both registration and profile smoke tests.
- [ ] Capture feedback from at least two real forms before planning more helpers; add only rules with repeated use cases.

**Check:** Published 2.0.0 passes consumer smoke tests, links to its source/tag, and has a migration guide. Stop if any security or package gate fails.

## Execution order and release gates

`Task 1 → Task 2 → Task 3 (1.0.6) → Tasks 4–8 → Tasks 9–10 → Task 11 (2.0.0)`.

The 1.0.6 release is complete only after the injected entrypoints are removed, affected credentials are handled, CI passes, and the published tarball is checked. The 2.0.0 release is complete only after the API, real-form tests, two Ant Design compatibility jobs, consumer fixtures, working examples, and trusted publication pass.
