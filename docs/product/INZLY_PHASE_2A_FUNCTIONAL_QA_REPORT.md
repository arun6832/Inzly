# Inzly Phase 2A functional QA report

**Date:** 26 December 2026

**Branch:** `feature/phase-2a-functionality-stabilisation`

**Environment:** Local app with the existing Firebase client configuration; configured project `inzly-3518e`. The user authorized synthetic account and idea writes only.

## Journey status

| ID | Status | Evidence and limits |
|---|---|---|
| Q1 App startup and public landing | BLOCKED | Production build and local server start passed. The landing page rendered the discovery feed in Edge. Its mount effects also increment the first public idea's `views` field; an existing idea was first in the rendered feed, so one view increment may have reached existing data. A session flag suppressed the site-wide visitor counter. I did not repeat landing-page loads or verify other landing links/routes. |
| Q2 Authentication | BLOCKED | Submitted signup with a synthetic `.invalid` email and confirmed the “Account Created!” state, then opened `/dashboard` in that signed-in browser session. The dashboard remained authenticated after route navigation and showed one owned idea. Login, logout, duplicate email, invalid credentials, and a full refresh persistence check were not completed. A fresh anonymous browser context had previously logged an auth initialization timeout before rendering the form. |
| Q3 Idea creation | PASS | Submitted one public idea titled `[QA] Phase 2A Public Idea - Synthetic Workflow`, category `SaaS`, with synthetic description and simulated Bengaluru location. The app redirected to `/`; the submitted title and description appeared in the feed. The dashboard later showed one owned idea. Validation failures and double-submit behavior were not exercised. |
| Q4 Discovery/feed | BLOCKED | Feed content rendered and included the new synthetic public idea. Card navigation, refresh, pagination/swipe, save/skip, and empty/error states were not verified. Landing-page automatic view writes prevent repeating this journey safely within the approved write scope. |
| Q5 Idea detail | BLOCKED | Not opened. |
| Q6 Public profile and profile editing | BLOCKED | Not opened. |
| Q7 Save and Saved | BLOCKED | Not exercised. Creating a `savedIdeas` record is outside the authorization for synthetic accounts and ideas. |
| Q8 Studio/dashboard | PASS | Signed-in `/dashboard` rendered “Studio.” and showed `YOUR IDEAS 1`, `WAITING ON YOU 0`, `COLLABORATIONS 0`, and a quiet network state. This verifies the basic owned-idea summary only; inbound request/activity variants and missing related records were not tested. |
| Q9 Direct messaging | BLOCKED | No safe second synthetic account was created and no message write was attempted. |

## Browser and responsive evidence

Login and signup were rendered at 360, 390, 768, 1024, and 1440 CSS pixels. DOM measurements showed no horizontal overflow. Before the form fix, dark cards and fields had poor contrast against the app's light global theme. After the fix, 390px and 1440px screenshots were visually inspected and the forms were readable.

Screenshots are local, outside the repository, under `C:\Users\arunp\AppData\Local\Temp\InzlyPhase2AReview\` with names `login-<width>-phase2a.png` and `signup-<width>-phase2a.png`. The inspected post-fix examples are `login-390-phase2a.png`, `signup-390-phase2a.png`, `login-1440-phase2a.png`, and `signup-1440-phase2a.png`. They contain no credentials.

## Known side effect during QA

The landing page runs `incrementView` for its first feed item on mount. The displayed feed began with an existing idea, and the source performs `updateDoc(..., { views: increment(1) })`. The session visitor flag was set before signup, preventing the separate `siteStats/globals.totalVisitors` write. The exact outcome of the existing idea view update cannot be confirmed from this browser run; no attempt was made to reverse it.

No Firebase Rules, indexes, project settings, or production configuration were changed. No existing records were deleted, reset, or bulk-mutated.
