# Browser test readiness and critical journeys

**Status: NOT VERIFIED — no browser runner/config/specs or Firebase emulator is available locally.** Do not treat these cases as browser coverage until they run.

## Tooling assessment

**Recommendation: Playwright Test (`@playwright/test`)**, subject to environment approval. The installed Next 16 documentation lists Playwright for end-to-end testing. Playwright Test provides browser fixtures, isolated contexts, web-first assertions and Chromium/Firefox/WebKit projects; its official docs list Node.js latest 22.x, 24.x or 26.x. This project currently has Node 20.11.1, which meets Next 16's minimum 20.9 but does not meet current Playwright's documented Node line. Align local and CI browser runs on Node 22 LTS; retain Next build checks on the same pinned runtime.

References: [Next.js testing guide](https://nextjs.org/docs/app/guides/testing), [Next.js installation requirements](https://nextjs.org/docs/app/getting-started/installation), [Playwright installation and requirements](https://playwright.dev/docs/intro), [Playwright browser installation](https://playwright.dev/docs/browsers).

Local inventory: no `@playwright/test`, `playwright`, or Cypress package; no Playwright/Cypress config or browser specs; no checked-in `.github` CI workflow. Dependencies and browser binaries were not installed because operator approval is pending.

### Setup after operator approval

Run on an approved Node 22 environment and only after the non-production Firebase emulator setup is ready:

```powershell
npm install --save-dev @playwright/test
npx playwright install chromium
npx playwright --version
```

Add a reviewed `playwright.config.ts`, an `e2e/` directory and a separate `test:e2e` script. Start the app and Auth/Firestore/Storage emulators with explicit local configuration only. Keep browser data isolated per test and use emulator-only synthetic accounts. No production account, imported user record, production API key, or production Firebase project may be used.

## Journey plan

| ID | Journey | Setup and assertions | Verification boundary |
|---|---|---|---|
| BW-01 | Signup and profile creation | Fresh Auth Emulator context/account; submit signup; verify profile page fields and expected `users/{uid}` record through emulator test helper. | Browser + emulator; not run. |
| BW-02 | Create an idea | Authenticated builder; grant fixed emulator geolocation; create public idea; verify detail, owner UID and initial version in emulator. | Browser + emulator; not run. |
| BW-03 | Create a problem | Authenticated user with fixed geolocation; submit valid problem; verify map/create handoff and owner-bound record. | Browser + emulator; not run. |
| BW-04 | Discover and save idea | User B discovers User A's public idea, saves once, reloads, checks saved state and absence of a second relation. | Browser + emulator; duplicate safety requires transaction/Rules tests too. |
| BW-05 | Request collaboration | User B opens User A's idea and submits a request; verify pending state and requester identity. Duplicate and forged-field cases require separate mocked/Rules tests. | Browser + emulator; not run. |
| BW-06 | Owner approves collaboration | User A opens the owner request surface and approves; verify one terminal transition and resulting approved membership after lifecycle is implemented. | Blocked on unified approval lifecycle; not run. |
| BW-07 | Participants exchange messages | Owner/member isolated contexts send messages; verify both render one chronological message and listener cleanup on navigation. | Browser + emulator; membership policy must be approved. |
| BW-08 | Owner refines idea | Owner submits revision; verify version increment and immutable prior snapshot; stranger context cannot refine. | Browser + emulator; Rules remain separate requirement. |
| BW-09 | Visitor views public profile | Signed-out context opens public profile; verify approved public fields and only public idea cards. | Browser + emulator; field allowlist approval required. |
| BW-10 | Unauthorized restricted-content access | Stranger context navigates to restricted idea and attempts direct Firestore read; verify denial and no sensitive fields in UI. | Browser UI plus Rules Emulator denial test. UI hiding alone is not a security test. |

### Isolation and execution notes

- Use Auth Emulator users generated per test/run; never reuse real accounts. Store no credentials in test source.
- Use only synthetic Firestore documents in emulator memory. Start from a dedicated emulator project context and clear emulator data between tests; never run cleanup against production.
- Fix geolocation in browser context because idea/problem creation requires location. Keep UI route assertions independent from direct emulator assertions.
- Use two browser contexts for owner/requester/member/stranger cases; do not simulate identity by changing client profile mode.
- Run Rules tests separately through `@firebase/rules-unit-testing`. Browser assertions that a card is hidden do not prove Firestore denial.
- Record browser and emulator outcomes separately from Vitest mocks, TypeScript, lint, build and production verification.
