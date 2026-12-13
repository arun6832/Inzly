# Critical regression scenarios

Local automated status is recorded in `INZLY_MASTER_CHECKLIST.md`. Scenarios below describe expected behavior; untested cases are not represented as passing.

| ID | Scenario | Expected result | Current validation |
|---|---|---|---|
| RT-01 | Visitor opens public discovery | only public records and non-sensitive metadata appear | Not run against Firebase rules |
| RT-02 | User saves then reloads | saved state remains; no duplicate record | Not verified |
| RT-03 | User creates problem with manual/allowed location | validates fields, persists, appears in map query | Problem mapper unit tests pass; creation still requires geolocation; browser journey pending |
| RT-04 | Map opens problem in create page | selected problem loaded even outside recent-page limit | URL resolver and out-of-page fetch selection unit tests pass; browser pending |
| RT-05 | Owner creates/refines idea | initial and subsequent snapshots retain correct sequence/content | Mocked batch/transaction tests pass; emulator/persistence and legacy migration pending |
| RT-06 | Owner changes idea to Building | status changes and a corresponding snapshot/version persists | Mocked transaction/owner/idempotency tests pass; browser and Rules verification pending |
| RT-07 | Unauthorized user reads restricted idea | Firestore denies read regardless of UI | Blocked: rules absent |
| RT-08 | Non-owner approves request | denied | Blocked: rules absent |
| RT-09 | Participant sends message | persisted message and summary update together; appears once | Mocked batch test verifies message and parent summary share one commit; emulator pending |
| RT-10 | Legacy timestamp and canonical createdAt messages | newest 100 render chronologically | Unit tests verify de-duplication, newest 100 and chronological merge; emulator pending |
| RT-11 | Nonparticipant reads chat/sends forged sender | denied | Blocked: rules absent |
| RT-12 | Duplicate question vote | one vote per user and accurate count | Known risk; not fixed |
| RT-13 | Catalyst changes own profile mode | cannot gain privileged content entitlement | Known risk; trusted entitlement absent |
| RT-14 | User deletes account | documented policy-compliant cleanup or retained ownership transfer | Known incomplete cleanup |
| RT-15 | Intelligence request has invalid token/foreign report ID | rejected; no provider call/data disclosure | Route-level coverage pending; existing helper tests pass |
| RT-19 | Notion sync has absent allowlist, absent/invalid token, unauthorized UID or malformed payload | fail closed before any Notion operation | 6 route and 4 helper tests pass; external deployment config not verified |
| RT-20 | Message listener errors or component unmount | safe error surfaced and both listeners stop | mocked listener error-forwarding and cleanup tests pass; browser pending |
| RT-16 | API/provider failure | actionable safe error; no secret/personal data in logs | Partial review |
| RT-17 | Search case variants | same expected result; filters combine correctly | Not verified |
| RT-18 | Mobile and keyboard navigation | all critical actions reachable and layouts usable | Manual browser/accessibility review pending |
