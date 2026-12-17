# Inzly Phase 1.5 implementation report

**Branch:** `feature/phase-1-5-codebase-ux-stabilisation`
**Base:** `27f056fc021a4bfc708a6d3dfc972901a5be5f33`
**Status:** Implementation complete. Final checks passed; commit and push evidence is in the branch handover.

## Changes

- `src/components/Navbar.tsx`: composed navigation from focused nav-link and profile-menu components; removed nested interactive controls; added active-route semantics, accessible names, expanded/controlled states, Escape closing and route-change closing. Routes and auth actions are preserved.
- `src/components/layout/PrimaryNavLinks.tsx`: one typed link list rendered as desktop or mobile navigation; active matching includes nested pages.
- `src/components/layout/ProfileMenu.tsx`: isolated profile menu with clear Tab order, outside-click close, Escape close/focus restoration and labelled trigger. Profile/settings/sign-out destinations are preserved.
- `src/lib/navigation.ts`, `src/lib/navigation.test.ts`: pure nested-route active-state helper and unit coverage.
- `src/app/page.tsx`, `src/features/feed/components/FeedEmptyState.tsx`: extracted the feed empty state from page orchestration; refresh still reloads the feed.
- `src/app/globals.css`, `src/app/layout.tsx`, `src/components/SwipeCard.tsx`, `src/components/PreviewSwipeCard.tsx`: removed blanket scrollbar hiding and card hide-scrollbar styling so scrollable content has a visible cue. Existing reduced-motion rules remain.
- `docs/product/INZLY_PHASE_1_5_BASELINE_AND_UX_AUDIT.md`: branch/source baseline, route map, confirmed findings, unverified browser hypotheses and deferred work.

No Firestore query/write, route parameter, business workflow, authorization logic, Firebase schema/rules, package, lockfile or environment file was changed. No component/UI behavior is described as an authorization boundary.

## Verification

Feature-branch baseline before edits: `npm test` 8 files / 49 tests passed; lint, typecheck and build all exited 0. After edits: `npm test` 9 files / 52 tests passed; `npm run lint`, `npx tsc --noEmit` and `npm run build` exited 0. Diff and staged-diff checks are recorded in the branch handover. Vitest prints an existing Vite CJS API deprecation warning. Browser checks are NOT RUN; no Playwright configuration or browser harness is present. Production remains NOT VERIFIED.

## Limitations and rollback

Dashboard, idea detail, profile and discussion presentations were reviewed but not restructured because they are coupled to security-sensitive data flow and PA-05/PA-10 decisions. Viewport-specific visual behavior needs browser validation. Rollback is a revert of the Phase 1.5 commits; no data migration or external system change exists.
