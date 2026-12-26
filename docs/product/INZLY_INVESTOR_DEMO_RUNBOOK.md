# Inzly investor demo runbook

**Target duration:** 5–7 minutes
**Current readiness:** NO-GO for the full walkthrough. The existing local Firebase project `inzly-3518e` was identified and the user authorized synthetic accounts and ideas. One synthetic signup, public idea creation, and basic Studio/dashboard view passed. Saved, detail, profile, login/logout, and the complete discovery flow remain unverified. See `INZLY_PHASE_2A_RELEASE_READINESS.md`.

## Before the meeting

1. Use only the existing local configuration for project `inzly-3518e`; do not switch projects or use production accounts. The project identity was confirmed without printing secrets.
2. A synthetic signup and one public `[QA]` idea were verified in the authorized project. The synthetic credentials were not retained in this repository. Do not claim login/logout or Saved was verified.
3. Avoid repeating the landing-page test until its automatic view increment is accounted for. The page may increment the first visible idea's view count; one existing idea may have received one increment during QA.
4. No safe fallback recording exists. Screenshots on disk document only the login/signup form responsive review, not an end-to-end investor demo.

## Timed walkthrough after the gate is cleared

| Time | Step | Talk track |
|---|---|---|
| 0:00–0:45 | Open landing page | Inzly helps people discover ideas and the people behind them. |
| 0:45–1:30 | Open discovery and a public idea | Show the idea's public title, problem, proposed solution, category, and progress. |
| 1:30–2:00 | Open creator profile | Show only the public profile and public ideas visible in the approved environment. |
| 2:00–3:30 | Sign in and create a public synthetic idea | Explain the creator loop; do not claim production access control. |
| 3:30–4:30 | Return to discovery and save an idea | Show existing discover/save behavior, if verified. |
| 4:30–5:30 | Open Saved and Studio/dashboard | Show saved item and the creator's own ideas/available activity. |
| 5:30–7:00 | Close with status | State what was shown, what is controlled rollout, and what remains planned/unverified. |

## Phase 2A verified steps

- The login and signup screens rendered at 360, 390, 768, 1024, and 1440px; post-fix login and signup at 390px and 1440px were visually inspected.
- A synthetic signup completed, a public `[QA]` idea was created and appeared in the feed, and Studio/dashboard showed one owned idea.
- These checks do not verify public idea detail, creator profile, login/logout, Saved, or direct messaging. The full timed walkthrough remains NO-GO until those steps are verified within an authorized write scope.

Skip any step that was not verified in the intended environment. Restricted/investor ideas, Catalyst, approvals, voting, moderation/appeals, uploads, deletion, and team-chat membership/revocation are out of scope. Direct chat is optional and should be omitted unless separately verified.

## Fallback and troubleshooting

If authentication, network, or data loading fails, stop the live authenticated path. Use only a previously captured synthetic nonproduction recording/screenshots if available and clearly label them as recorded. At present no fallback assets exist. Do not switch to a production account, seed production, weaken authorization, or improvise claims. Note the issue and continue with the product story and known limitations.

No seed/reset command is provided because no emulator or authorized staging target exists. Never run a reset until the explicit target identity and permissions have been reviewed.
