# Inzly Phase 2A bug fix log

## P1 — Login and signup forms have poor contrast under the active theme

- **Routes/persona:** `/login` and `/signup`, unauthenticated user.
- **Reproduction:** Render the forms in the local app at desktop or mobile widths. The app's global CSS applies a light theme while the forms retained dark gray translucent cards, controls, and muted text.
- **Expected:** Form surfaces, labels, and controls are readable against the active page theme.
- **Actual:** Dark fields and card surfaces produced weak text contrast and made form boundaries difficult to distinguish.
- **Root cause:** The forms supplied dark utility classes that conflicted with the later global light-theme styles.
- **Fix:** Use white card surfaces, light input backgrounds, and visible light-theme borders in the login and signup forms. Keep the existing field structure and submit behavior.
- **Regression evidence:** Opened both routes at 360, 390, 768, 1024, and 1440px; DOM widths showed no horizontal overflow. Visually inspected post-fix login/signup at 390px and 1440px. Screenshot locations are recorded in `INZLY_PHASE_2A_FUNCTIONAL_QA_REPORT.md`.
- **Automated coverage:** Existing test suite, lint, typecheck, and production build all pass. No new automated component test was added.

## Dependency remediation

- Updated direct `next` from `16.2.1` to exact `16.5.3` within major 16. Kept `eslint-config-next` at `16.2.1` after updating it caused new lint failures in unrelated existing code. The lockfile retains `eslint-plugin-react-hooks` 7.0.1 to preserve the established lint behavior.
- Updated compatible `uuid` and `zod` patches through npm resolution. No major dependency upgrade was made.
- Final audit count is 55 (2 low, 29 moderate, 17 high, 7 critical). Remaining direct vulnerable packages include `vitest` (critical; npm fix is major), `firebase-admin` (moderate; fix is major), and `shadcn` (high; no compatible fix offered by the current audit). No bulk audit fix was run.

## No other reproduced defects fixed

The app's landing-page automatic analytics writes were observed during QA and are documented as a limitation. No analytics behavior was changed because this phase preserves product and data semantics, and changing it would need a separate reviewed behavior decision.
