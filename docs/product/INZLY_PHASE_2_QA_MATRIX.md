# Inzly Phase 2 QA matrix

**Status date:** 26 December 2026 (IST)
**Environment:** isolated Phase 2 worktree; no Firebase runtime environment or browser harness.

| ID | Persona / preconditions | Steps | Expected result | Actual result | Evidence type | Status | Defect / linked change |
|---|---|---|---|---|---|---|---|
| Q-01 | Visitor; clean app checkout | Load `/` | Landing/feed renders without runtime errors | Browser was not run; Firebase environment is unverified | Not run | BLOCKED | Environment gate; no code change |
| Q-02 | Visitor | Use primary navigation and footer | Links reach their intended routes | Not run in browser | Not run | NOT RUN | Browser harness absent |
| Q-03 | Visitor; synthetic public fixture | Open discovery, public idea, creator profile | Public fields and public ideas render | No safe fixture/environment available | Not run | BLOCKED | Environment gate |
| Q-04 | Synthetic basic user; emulator/staging account | Sign up, log in, refresh, log out | Auth state resolves without redirect loop | No authorized account or nonproduction Firebase | Not run | BLOCKED | Environment gate |
| Q-05 | Signed-in synthetic creator | Create a valid public idea, then find it in discovery | Existing flow stores and displays the idea | No authorized account or nonproduction Firebase | Not run | BLOCKED | Environment gate |
| Q-06 | Signed-in synthetic discoverer | Save and unsave a public idea; open Saved | Existing save behavior is reflected in Saved | No authorized account or nonproduction Firebase | Not run | BLOCKED | Environment gate |
| Q-07 | Signed-in synthetic creator | Open Studio/dashboard | Own ideas and available activity render | No authorized account or nonproduction Firebase | Not run | BLOCKED | Environment gate |
| Q-08 | Two synthetic users; authorized nonproduction environment | Open direct chat, send, refresh | Message behavior is reliable | Not run; optional journey excluded | Not run | BLOCKED | Environment gate |
| Q-09 | Visitor | Open unknown route or unavailable record | Useful not-found/unavailable state | Not run in browser | Not run | NOT RUN | Browser harness absent |
| Q-10 | Local code checkout | Run existing unit suite | Existing pure/API tests pass | `npm test`: 9 files / 52 tests passed, exit 0 | Unit | PASS | — |
| Q-11 | Local code checkout | Run lint and typecheck | Checks finish without suppressed errors | `npm run lint` and `npx tsc --noEmit` both exited 0 | Local static checks | PASS | — |
| Q-12 | Local code checkout with no Firebase config | Run production build | Build completes without requiring a production Firebase connection | Build compiled, then prerender of `/_not-found` failed with `auth/invalid-api-key` | Local build | FAIL / BLOCKED BY CONFIG | P0 release blocker; safe nonproduction configuration absent |
| Q-13 | Any role; Firebase emulator | Assert allowed and denied reads/writes | Rules enforce approved policy in both directions | No rules/emulator configuration; no test executed | Not run | BLOCKED | Policy/environment gate |

Mocked/unit checks are not emulator or browser integration evidence. No browser, emulator, staging, or production pass is claimed. This matrix records the current gate state; it must be updated with actual outcomes before any candidate recommendation changes.
