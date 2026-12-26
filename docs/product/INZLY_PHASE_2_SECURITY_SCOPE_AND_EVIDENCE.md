# Inzly Phase 2 security scope and evidence

## Source findings

The app has Firebase client initialization in `src/lib/firebase.ts`, reading configuration from `NEXT_PUBLIC_FIREBASE_*`, and Firebase Admin initialization in `src/lib/server/firebase-admin.ts`, which can select a project from environment configuration. The clean Phase 2 branch has no Firebase emulator config, Firestore Rules, Storage Rules, or indexes. The original worktree's `.env.local` was not read. No Firebase project was contacted.

The canonical approval register was available as uncommitted user work in the original worktree and was read there without copying or modifying it. Its policy authority was preserved. PA-05 approves separation of access and collaboration requests and retry after rejection, while authority, concurrency, expiry, grant scope, and other lifecycle details remain unresolved. PA-08 remains partially approved with implementation details unresolved. PA-09 and PA-10 are not started. The committed Phase 1.5 docs also record these unresolved areas.

## Controls implemented in this phase

No application authorization, Rules, schema, or Firebase configuration control was implemented. This phase adds evidence and scope documentation only. Existing UI checks or client-side visibility are not treated as authorization controls.

## Evidence by layer

- **Unit:** see the exact baseline command/result in the Phase 2 release candidate report. Unit evidence is limited to existing tests and their scope.
- **Emulator:** BLOCKED; no loopback emulator is configured or available.
- **Browser:** NOT RUN; no Playwright/browser harness and no safe app environment were supplied.
- **CI:** NOT RUN; no workflow run was created or verified.
- **Staging:** NOT RUN; no explicitly authorized staging project was supplied.
- **Production:** **NOT VERIFIED**. No production access, deployment, or data operation occurred.

## Explicitly not tested

Firestore/Storage enforcement, Auth flows, private data isolation, public-profile projection at runtime, restricted idea access, collaborator approval/revocation, chat membership, uploads, deletion/retention, and production configuration were not tested. Static source review and UI behavior cannot establish these properties.

## Remaining owner decisions

Resolve the remaining PA-05 authority, lifecycle, concurrency, expiry, and grant-scope details. Complete PA-08 decisions about vote identity/count projection and outstanding moderation/appeal operational details. Obtain explicit PA-09 storage policy approval and PA-10 deletion/retention approval. Separately authorize an isolated nonproduction environment and define synthetic account/data/reset boundaries before integration testing. No new policy decision is inferred by this report.
