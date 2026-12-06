# Security Incident and Implementation Handoff

Date: 2026-12-06  
Repository: `antd-form-rules-lib`  
Remote: `git@github.com:MohammedAmr04/antd-form-rules-lib.git`  
Working branch: `codex/security-repair`

## Executive summary

The repository originally contained obfuscated build/test payloads. The payloads were removed and the safe library work was started. During later package verification, a separate user-level Node process was found outside the repository. It contacted `95.135.181.84`, downloaded XOR-obfuscated code, and executed it with `eval`. The process was stopped with `SIGTERM`, but the host must still be treated as compromised until the home directory and restored backups are reviewed.

Do not run `npm install`, `npm ci`, tests, builds, or release commands on the old Fedora installation until the machine is isolated or rebuilt. Do not restore the old `/home` or hidden dotfiles into a new installation.

## Confirmed host evidence

- Suspicious process: PID `19073` (stopped on 2026-12-06).
- Parent: user systemd process PID `1695`.
- Executable: `/home/brazilyy/.nvm/versions/node/v26.13.1/bin/node`.
- Payload behavior observed: HTTP request to `http://95.135.181.84:443/0x/cls`, XOR decoding, and `eval`.
- Related files (not deleted; quarantined only if the maintainer authorizes it):
  - `/home/brazilyy/.node_modules/.npm-ws-runner.js`
  - `/home/brazilyy/.node_modules/.npm-ws.json`
  - `/home/brazilyy/.node_modules/.npm-ws.pid`
- No matching entries were found in the checked user systemd unit list, common autostart paths, shell startup files, or cron directories. This is not proof that persistence is absent.
- The Codex managed deep scan could not start because this local session does not provide a managed filesystem permission profile.

## Disk layout relevant to recovery

`/home` is a Btrfs subvolume on `/dev/nvme0n1p3`, and `/` is on the same partition. It is not a separate physical disk. `/dev/sda` contains an NTFS Windows volume and a BitLocker partition; do not erase it accidentally.

To perform a clean Fedora reinstall, back up only reviewed personal/source files, then reformat the Fedora partition `/dev/nvme0n1p3` and recreate the system without preserving the old `/home`. Copy back only reviewed files; do not copy `.node_modules`, npm caches, `.config`, `.local`, `.bashrc`, `.profile`, or old systemd user configuration.

## Repository remediation completed

Safe commits already created on `codex/security-repair`:

| Commit | Change |
| --- | --- |
| `72021ee` | Removed the injected `init` build payload, restored a clean Jest config, and removed `node init &&` from build. |
| `3a6f90b` | Added safe CI/release checks, fixed lint metadata/docs, configured trusted publishing flow, and bumped package to `1.0.6`. |
| `2c4eb6e` | Added typed local `createValidation` rule maps and removed global configuration API. |
| `f9523d7` | Added form-aware `matchesField` validation and integration coverage. |
| `694c59d` | Added validation parameter guards and numeric/length edge-case tests. |

Before the host incident, the local checks passed: 42 tests, TypeScript typecheck, ESLint, and build. Actual npm publication was intentionally deferred; trusted publishing still requires maintainer configuration and an explicit release decision.

## Task 7 packaging work

The following package-consumer work was committed as `4f70e2a` (`build: ship typed esm and commonjs outputs`):

- `tsup.config.ts` for CJS, ESM, declarations, sourcemaps, and external peer dependencies.
- `package.json` `main`/`module`/`types`/`exports`, `sideEffects: false`, and `build: tsup`.
- `fixtures/consumer/cjs`, `fixtures/consumer/esm`, and `fixtures/consumer/types`.
- `scripts/verify-consumer-fixtures.mjs`.
- CI checks for `dist/index.js`, `dist/index.mjs`, `dist/index.d.ts`, and tarball consumer fixtures.
- Updated `package-lock.json` after adding `tsup` and test tooling.

Before the incident, a locally created tarball passed CJS, ESM, and TypeScript consumer fixtures, and the built output contained no observed payload signatures. The commit was created without rerunning package commands after the host incident. Repeat the full verification in a clean Fedora environment with `npm ci --ignore-scripts`.

## Next Codex session: exact starting procedure

1. Confirm the new host is clean and that the old `/home` was not restored wholesale.
2. Clone the repository and fetch the branch:

   ```bash
   git clone git@github.com:MohammedAmr04/antd-form-rules-lib.git
   cd antd-form-rules-lib
   git fetch origin codex/security-repair
   git switch --track origin/codex/security-repair
   ```

3. Read this file, `docs/superpowers/specs/2026-12-06-library-relaunch-design.md`, and `docs/superpowers/plans/2026-12-06-library-relaunch.md`.
4. Inspect `git status` and review commit `4f70e2a`. Do not assume Task 7 is fully verified until the clean host reruns the checks.
5. Before any install, confirm package scripts and lockfile are expected. Use `npm ci --ignore-scripts`; never run lifecycle scripts from an untrusted copy.
6. Complete Task 7, then Task 8 (Ant Design 5/6 compatibility), Tasks 9–10 (examples/security/contributor docs), and Task 11 (2.0.0 release) in the plan.
7. Keep npm publishing disabled until trusted publishing is configured by the package owner and the final tarball is manually inspected.

## Credential and recovery actions

From a clean device, revoke/rotate npm tokens, GitHub PATs and SSH keys, deployment/cloud credentials, and any secrets that were present on the old host. Keep the quarantined files and relevant logs for forensic review before deletion. A clean reinstall alone does not invalidate credentials that may have been read by the payload.

