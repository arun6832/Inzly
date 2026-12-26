# Inzly investor demo runbook

**Target duration:** 5–7 minutes
**Current readiness:** The authenticated live walkthrough is BLOCKED until a safe nonproduction environment and synthetic account are authorized and verified. Do not use the original worktree's environment file as a shortcut.

## Before the meeting

1. The operator must establish the explicitly authorized loopback emulator or staging environment described in `INZLY_NONPRODUCTION_ENVIRONMENT_REPORT.md` and verify the target identity without exposing secrets.
2. Provision synthetic basic-user accounts and fictional public idea fixtures only in that environment. Keep credentials in the approved local secret store; never place them in this repository or screenshots.
3. Confirm the browser is pointed at the authorized nonproduction app and no production endpoint is selected. If these checks cannot be completed, do not perform authenticated create/save/chat operations.
4. Prepare a manually captured, clearly labeled fallback only after a safe environment exists. No recording or screenshot currently exists.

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

Skip any step that was not verified in the intended environment. Restricted/investor ideas, Catalyst, approvals, voting, moderation/appeals, uploads, deletion, and team-chat membership/revocation are out of scope. Direct chat is optional and should be omitted unless separately verified.

## Fallback and troubleshooting

If authentication, network, or data loading fails, stop the live authenticated path. Use only a previously captured synthetic nonproduction recording/screenshots if available and clearly label them as recorded. At present no fallback assets exist. Do not switch to a production account, seed production, weaken authorization, or improvise claims. Note the issue and continue with the product story and known limitations.

No seed/reset command is provided because no emulator or authorized staging target exists. Never run a reset until the explicit target identity and permissions have been reviewed.
