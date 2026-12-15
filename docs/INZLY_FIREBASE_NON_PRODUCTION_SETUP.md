# Firebase non-production setup guide

**Status: BLOCKED pending product decisions and an authorized non-production project.** These are setup instructions only. Do not use production credentials or target production. No project ID is embedded in this guide.

## Availability checked locally

Node is `v20.11.1` and npm is `10.8.1`. Next.js 16 requires Node 20.9 or later, so the installed Node version meets the app runtime minimum. Current Playwright Test docs list Node 22.x, 24.x or 26.x; see `INZLY_BROWSER_TEST_PLAN.md` before approving browser tooling/runtime alignment.

Current Firebase CLI release notes deprecate emulator Java runtimes below 25 and state CLI v16 will require Java 25+. For a new approved setup, use JDK 25. The Firebase install guide's older generic JDK minimum does not reflect this CLI deprecation note.

| Requirement | Result | Evidence |
|---|---|---|
| Firebase CLI | Missing | No `firebase` command and no `node_modules/.bin/firebase.cmd`; `firebase-tools` absent from package tree. |
| Java runtime | Missing | No `java` command. |
| Emulator Suite | Unavailable locally | Bundled/managed by Firebase CLI, which is absent; no emulator config. |
| `@firebase/rules-unit-testing` | Missing | Package path absent and `npm ls` reports empty. |
| Firestore Rules | Missing | No `firestore.rules` found. |
| Storage Rules | Missing | No `storage.rules` found. |
| Firebase config | Missing | No `firebase.json` or `.firebaserc` found. |
| Firestore indexes | Missing | No `firestore.indexes.json` or `*indexes*.json` found. |

No command read environment values or credentials. No remote Firebase endpoint was contacted.

## Prerequisites

1. Product owner approves the decision report and collection/field authorization matrix.
2. Project owner authorizes a **non-production** Firebase project, test Auth users, and a sanitized Rules/index export for review. Record the approved project ID only in local operator configuration; never invent one or commit credentials.
3. Node/npm are installed. For browser automation align to Node 22; for a new Firebase CLI/emulator setup use JDK 25. Confirm using `node --version`, `npm --version`, and `java -version`.
4. Decide CI runner image and pin Firebase CLI, Java and emulator versions there.

## Install local test tooling after approval

From the repository root:

```powershell
npm install --save-dev firebase-tools @firebase/rules-unit-testing
npx firebase --version
winget install EclipseAdoptium.Temurin.25.JDK
java -version
```

Open a new terminal after the JDK installer if needed so PATH updates are applied. Review the package-lock change and commit the reviewed versions through the normal project process. Do not run `firebase deploy`.

## Configuration sequence after authorization

1. Have the project owner provide the exact non-production project ID and sanitized current Rules/index requirements. Do not obtain or infer a project ID from credentials.
2. Create `firestore.rules`, `storage.rules`, `firestore.indexes.json`, and `firebase.json` only after decisions are approved. Rules must start with default deny, then explicit collection matches. Do not copy the proposal matrix directly as executable policy.
3. Configure Auth, Firestore and Storage emulator ports in the reviewed `firebase.json`; keep emulator configuration separate from production deployment workflows.
4. Add Rules tests using `@firebase/rules-unit-testing`. Include no-auth, owner, requester, collaborator, Catalyst entitlement, moderator, cross-user, forged sender and Storage MIME/size/path cases.
5. Add an emulator-only test script that refuses to run when the emulator host/config is absent. CI should use a demo/emulator project context and no production credentials.
6. After a test script exists, set the local operator variable to the explicitly approved non-production project ID (do not commit it), then invoke the emulators:

```powershell
$env:INZLY_NONPROD_FIREBASE_PROJECT_ID = Read-Host "Enter the owner-approved non-production project ID"
if (-not $env:INZLY_NONPROD_FIREBASE_PROJECT_ID) { throw "A non-production project ID is required" }
npx firebase emulators:exec --project "$env:INZLY_NONPROD_FIREBASE_PROJECT_ID" --only auth,firestore,storage "npm run test:rules"
```

Use only the owner-authorized non-production ID. This command is not runnable in the current workspace: CLI, Java, config, Rules tests and project authorization are missing. Do not run the project's ordinary `npm test` as a substitute for Rules tests. `emulators:exec` must use a reviewed emulator config and the dedicated Rules test script; it must not invoke deploy commands.

## Index review candidates from current source

The data-model inventory identifies query shapes that may require composite indexes: ideas by visibility + creation time; ideas by user + creation time; comments/questions by idea + creation time; chats by participants + update time; collaboration requests by creator or requester/status; access requests and NDA rows by idea; messages by canonical and legacy timestamp; and problems by status/visibility. Validate each against actual supported emulator queries and current index requirements before adding definitions. This list is not an index file and does not imply deployed index availability.

## Verification labels

Record source review, mocked/unit tests, emulator tests, browser tests, CI tests and production verification separately. Emulator success does not prove deployed Rules are active; no production security claim may be made without separately authorized deployed verification.

Version references: [Next.js 16 installation requirements](https://nextjs.org/docs/app/getting-started/installation), [Playwright requirements](https://playwright.dev/docs/intro), [Firebase Emulator installation guide](https://firebase.google.com/docs/emulator-suite/install_and_configure), [Firebase CLI release notes](https://firebase.google.com/support/release-notes/cli), [Eclipse Temurin WinGet installation](https://adoptium.net/installation).
