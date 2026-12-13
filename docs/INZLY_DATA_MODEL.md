# Inzly observed data model

**Date:** 14 December 2026
This is a source-derived inventory, not yet a canonical schema. Fields marked “legacy” or “alternate” are observed compatibility shapes. No migration is proposed until deployed records and Firebase Rules are safely inspected.

## Collections and current writers/readers

| Path | Observed shape | Relationships and lifecycle | Integrity / compatibility issue |
| --- | --- | --- | --- |
| users/{uid} | Signup: id, name, username, email, mode, country, bio, totalLikes, emailVerified, createdAt. Profile edits name/bio/mode. Other readers use trustScore, reportsCount, contributionActivity, photoURL. | uid is Firebase Auth UID. Referenced by ideas, chats, reports, requests and author attribution. | No runtime schema. Mode is mutable profile data. Reputation fields are inconsistently initialized. |
| ideas/{id} | Create: title, idea, category, githubUrl|null, userId, createdAt, problemId|null, executionStatus, currentVersion, location{lat,lng,city,geohash}, visibility. Runtime also reads views, likesCount, engagementScore, authorUsername, authorTrustScore, updatedAt. | userId→users; optional problemId→problems; versions subcollection. | No central schema. Older docs may omit visibility/location/currentVersion. New idea creation is now batched with v1 snapshot; Firebase write acceptance not emulator-tested. |
| ideas/{id}/versions/{versionId} | New lifecycle service writes deterministic `vN`: versionNumber, titleSnapshot, descriptionSnapshot, changelog, statusSnapshot, githubSnapshot, timestamp. | Parent idea; version number follows parent currentVersion. | New create/refine/status writes are atomic locally in source. Legacy snapshots use auto IDs and prior refine logic wrote duplicate/old version numbers; existing records are not migrated. |
| problems/{id} | Current create: title, description, category, userId, createdAt, status=open, location{lat,lng,city,geohash}. | userId→users; may be linked by ideas.problemId. | Map mapper accepts current and legacy forms; map-link selection fetches an older problem outside the first 20. Both have local unit coverage, not browser/emulator coverage. |
| savedIdeas/{id} | userId, ideaId, createdAt. | userId→users; ideaId→ideas. | Duplicate prevention is a client query-then-add; no deterministic ID/transaction. |
| likes/{id} | Feed reads userId and ideaId. | Intended relation user↔idea. | Main idea-like writer not located. Do not infer a complete schema from reader alone. |
| comments/{id} | ideaId, userId, text, createdAt. | ideaId→ideas; userId→users. | Client local spam filter only. |
| questions/{id} | ideaId, userId, question, category, createdAt; upvotes scalar is incremented. | ideaId→ideas; userId→users; answers by questionId. | Repeated upvotes increment scalar; no per-user vote ledger/duplicate prevention. |
| answers/{id} | questionId, userId, text, imageUrl|null, createdAt; upvotes scalar incremented. | questionId→questions; userId→users; image in Storage answers/{questionId}/{uuid}_{filename}. | Same duplicate-vote issue. Upload constraints only client-side 2 MB in observed UI. |
| chats/{id} | participants:string[], updatedAt, lastMessage, lastMessageSender, createdAt. | participants→users; messages subcollection. | Query-then-create can race. Authored initial system text “Start of conversation” may be shown as a real last message. |
| chats/{id}/messages/{id} | Both generated chat route components now call shared send service; writes senderId, text, createdAt. Historical records may use timestamp. | Parent chat. | Writes batch message with parent lastMessage/lastMessageSender/updatedAt. Subscriber merges both schemas, de-duplicates, takes newest 100 and emits chronological order; emulator and legacy production shape unverified. |
| collaborationRequests/{id} | ideaId, requesterId, creatorId, status pending/approved/rejected, message, createdAt, updatedAt. | ideaId→ideas; requester/creator→users. | Request duplicate prevention absent; approval implemented in dashboard and TeamManagement. |
| access_requests/{id} | userId, ideaId, status pending/approved/rejected, timestamp. | userId→users; ideaId→ideas. | UI query and approval policy rely on Firestore Rules not present. |
| nda_acceptance/{id} | userId, ideaId, timestamp. | userId→users; ideaId→ideas. | No terms/agreement version captured in observed writer. |
| idea_views/{id} | userId, ideaId, timestamp. | userId→users; ideaId→ideas. | Per-view write; possible unbounded volume. Dashboard defines view audit type but fetches NDA rows in observed implementation. |
| reports/{id} | reporterId, reportedUserId, ideaId, reason, description, timestamp. | Reporter/target→users; idea→ideas. | No status, moderation owner, or review UI found. |
| siteStats/globals | totalVisitors numeric. | Singleton document. | Home increments only if document already exists; document provisioning is external/unverified. |
| intelligenceAnalyses/{id} | userId, ideaText, title, analysis, model, createdAt, updatedAt, version. | userId→Auth UID. | Admin API validates output/owner; GET serializes timestamps. |
| Storage answers/{questionId}/{name} | Uploaded image; downloadable URL stored on answer. | answer/question. | Rules absent; filename, MIME and size enforcement require server rules (client 2 MB is not sufficient). |

## Status and visibility vocabularies

| Entity | Observed values | Notes |
| --- | --- | --- |
| user.mode | explorer, sparker, builder, catalyst | Signup offers all four. Profile editor offers builder/catalyst only. No centralized entitlement. |
| idea.executionStatus | Thinking, Refining, Building, Launched | Create/refine write values. Building transition now uses transaction to update owner idea and add a version snapshot; local mocked transaction tests pass. Rules/browser persistence remain unverified. |
| idea.visibility | public, restricted, investor | Feed/map filter client-side. No rule source proves enforcement. |
| problem.status | open, solved | Current create writes open. No problem status transition UI found. |
| request.status | pending, approved, rejected | Collaboration and access requests stored in separate collections. |

## Field-name and record-shape discrepancies

| Concern | Current writer | Incompatible reader / effect |
| --- | --- | --- |
| Problem ownership | Create writes userId | Legacy map mapper expected creatorId; corrected mapper now supports both. |
| Problem category | Create writes category | Legacy map mapper expected sector; corrected mapper supports both. |
| Problem public state | Create writes status=open, no visibility | Map only queried visibility=public; corrected map fetch now includes open and legacy public docs. |
| Problem linkage from map | Preview links to /create?problemId=... | Create now parses and preselects the problem; helper fetches by ID when it is outside the latest 20. Unit tested; full browser journey pending. |
| Message timestamp | Canonical shared helper writes createdAt | Legacy timestamp records are dual-read; merged/de-duplicated newest 100 render chronologically. Unit tested; old conversations need emulator validation. |
| Idea/problem text | Idea uses idea; problem uses description | Map maps both into MapIdea.idea; no shared domain model. |
| Request timestamps | collaboration uses createdAt; access/NDA use timestamp | Dashboard sorts both with different fields. |
| Reputation | Signup initializes totalLikes | Other screens use trustScore/reportsCount/contributionActivity; fields/defaults differ. |
| User IDs | ideas use userId; collaboration adds creatorId; older problem shape uses creatorId | Ownership semantics repeated in code. |
| Collection naming | camelCase and underscore collections coexist | Preserve existing names unless migration plan is approved. |

## Query/index inventory

These query shapes need corresponding indexes/rules and regression data:

- ideas by visibility in set + createdAt descending (home feed).
- ideas by userId + createdAt descending (profiles/dashboard).
- savedIdeas/likes by userId; savedIdeas also by ideaId.
- comments/questions by ideaId + createdAt descending.
- answers by questionId + createdAt ascending.
- collaborationRequests by creatorId; requesterId + ideaId; requesterId + status.
- access_requests and nda_acceptance by ideaId in query set, then userId.
- chats by participants array-contains + updatedAt descending.
- messages by createdAt or legacy timestamp ordered descending/ascending.
- users by username equality; leaderboard by chosen score field.
- problems by status or legacy visibility, then client-side location filtering.

No Firestore indexes/deployment config was found; actual deployed index state is unknown.

## Safe evolution plan

1. Obtain a read-only sample/export of deployed document shapes and rules from an authorized operator; do not export secrets or user content into this repository.
2. Confirm canonical product semantics for roles, public profile visibility, likes, problem status, reports and NDA acknowledgement.
3. Introduce shared TypeScript/Zod schemas for new writes first; add compatibility readers for legacy records.
4. Plan an idempotent dry-run migration with counts, validation and rollback before changing stored field names or collection paths.
5. Deploy readers compatible with old+new data before migrating writers/data.
6. Add security emulator rules tests and required indexes before changing rules.

No database migration was run or created in this audit.
