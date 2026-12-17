# Inzly Phase 1.5 baseline and UX audit

**Run date:** 17 December 2026
**Repository:** `arun6832/Inzly` (`https://github.com/arun6832/Inzly`)
**Source baseline:** `developing` and `origin/developing` both `27f056fc021a4bfc708a6d3dfc972901a5be5f33` after `git fetch origin`.
**Backup:** `backup/developing-pre-phase1-5-20261217-27f056f`, pushed and verified at baseline SHA.
**Feature:** `feature/phase-1-5-codebase-ux-stabilisation`, created and initially pushed at baseline SHA.
**Starting worktree:** five modified tracked documents from the preceding security-readiness task, ten untracked preceding-task documents/directories, and pre-existing `project_structure.txt`. Nothing staged. The tracked diff hash captured immediately after switching was `1cb7fc200c269b56cd5ba2e8e890934cf6baea40`; cached diff was empty. `project_structure.txt` SHA-256 before and after branch switch: `4D5EDA619F34AFBC837A08C05FA29AC5BC6F93C0A2BB0524B650A4AF45E47EA6`. Prior task files have remained unstaged/uncommitted and are excluded from Phase 1.5 commits.

## Baseline tools and checks

- Node `v20.11.1`, npm `10.8.1`, Next.js `16.2.1`, React `19.2.4`, Tailwind CSS `4`, Vitest `2.1.8`.
- npm scripts: `test` (`vitest run`), `lint` (`eslint`), `build` (`next build`). No package typecheck script; `npx tsc --noEmit` is the safe installed compiler check.
- Configuration inspected: `package.json`, `package-lock.json` (npm lock), `tsconfig.json` (strict), `eslint.config.mjs`, `vitest.config.ts`, `next.config.ts`, app layout and global styles.
- Feature-branch pre-edit checks: `npm test` passed 8 files / 49 tests; `npm run lint` exit 0; `npx tsc --noEmit` exit 0; `npm run build` exit 0, 24 static pages generated. Vitest reports a Vite CJS API deprecation warning.
- Installed Next guidance read: `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md` and `07-mutating-data.md`. Existing client component boundaries and data orchestration were retained.

## Route and component map

App routes include `/`, `/about`, `/careers`, `/create`, `/dashboard`, `/idea/[id]`, `/intelligence`, `/leaderboard`, `/login`, `/map`, `/messages`, `/messages/[chatId]`, `/news`, `/privacy`, `/saved`, `/signup`, `/user/[username]`, plus API routes for intelligence and test-case sync. Shared shell is `src/app/layout.tsx` → `AuthProvider`, `Navbar`, route `<main>`, `Footer`. Existing UI primitives live in `src/components/ui`.

High-level route responsibilities confirmed by source inspection:

- `/`: client feed orchestration (Firestore query, stats, view count, saved interaction) and authenticated swipe presentation; unauthenticated landing is `PublicLanding`.
- `/dashboard`: many Firestore queries, audit/request processing and dashboard presentation.
- `/idea/[id]`: idea fetch, visibility/NDA/request/report/collaboration state and detail UI.
- `/user/[username]`: profile read/edit, public ideas, and current account deletion logic.
- `Navbar`: auth state, responsive navigation, search, profile menu and sign-out.
- `QuestionItem`: question/answer display and writes, upload, voting. Security-sensitive behavior is unchanged.

## Confirmed maintainability and UX findings

- `Navbar` contained nested `<button>` elements inside `Link` elements in both desktop nav and profile links, which creates invalid nested interactive semantics.
- Navbar icon-only controls lacked accessible names/expanded state; nav links had no route-current state; mobile menu lacked Escape close handling.
- The feed empty state JSX lived in the route beside data orchestration, and its decorative emoji rendered as a rocket. A focused empty-state component preserves the existing refresh action.
- Global base CSS forcibly hid scrollbars on all elements, and home/preview swipe cards also used a hide-scrollbar class. This obscured scroll affordance for scrollable content.
- A single navigation list is presented in desktop and mobile layouts; active matching should support nested route paths such as `/messages/[chatId]`.
- Global reduced-motion rules already exist and remain in place.

## Browser-only hypotheses not verified

No browser automation or visual browser was available in the installed project/tooling; no visual verification is claimed. Viewport overflow, menu layering under actual page overlays, 44px target comfort on real devices, text contrast in rendered theme contexts, and dialog/menu focus traversal need browser checks at 360, 390, 768, 1024 and 1440 px. No screenshots were captured.

## Follow-up and out of scope

Dashboard, idea detail, profile and discussion files combine data orchestration with large presentations. Their data flows touch PA-01–PA-10 concerns; no extraction was attempted because it risks changing query order, access state, request behavior, deletion, votes or uploads. Existing Firebase client reads/writes are not authorization enforcement. PA-05 authority remains unresolved; PA-08 remains partially approved; PA-09/PA-10 remain NOT STARTED. Firebase Rules/Functions/configuration, schemas, authentication, business policy and production resources were not changed or accessed.
