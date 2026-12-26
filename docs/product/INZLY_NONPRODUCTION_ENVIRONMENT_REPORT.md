# Inzly nonproduction environment report

**As of:** 26 December 2026 (IST)
**Decision:** **BLOCKED — no safe Firebase environment is available or authorized.** No Firebase project was selected or contacted.

## Discovery

The clean Phase 2 branch has Firebase client and Admin SDK code, but no `firebase.json`, `.firebaserc`, Firestore Rules, Storage Rules, indexes, or emulator configuration. The Phase 2 worktree has no `node_modules` at initial inspection; dependencies were installed from the committed lockfile for local checks. Firebase CLI and Java/JDK were not found on PATH during discovery. No Playwright configuration or browser test dependency is present. No staging project identifier, access method, test-account provisioning, data boundary, or reset authorization was supplied.

The original user worktree has an ignored `.env.local`; its values were not read, copied, or exposed. The isolated Phase 2 worktree does not receive that file. No environment value was inspected to infer a Firebase project.

## Safeguards and consequence

No Firebase connection, emulator, staging project, production project, deploy, seed, or reset was used. Firebase client source obtains configuration from `NEXT_PUBLIC_FIREBASE_*`; server Admin source can select a project from environment variables. Because there is no proven loopback emulator or authorized staging configuration, authenticated integration and authorization testing are stopped. No Rules were invented or weakened, and no demo bypass was added.

Only deterministic local unit, lint, typecheck, and build checks that do not require Firebase credentials may be run. They do not verify runtime Firebase configuration, authentication, data access, or authorization. A local static preview must not be described as an authenticated demo or an authorization pass.

## Tooling observed

The committed package manifest pins Next.js `16.2.1`, React `19.2.4`, and Vitest `2.1.8`; the Phase 1.5 report records Node `v20.11.1` and npm `10.8.1`. Emulator services and browser versions are not applicable because neither harness is configured.

## To unblock

An operator must either explicitly authorize a loopback-only local Auth/Firestore emulator setup or provide written staging authorization with the exact nonproduction project ID, allowed services, account provisioning method, synthetic-data boundary, and reset permissions. No such authorization is present in this run.
