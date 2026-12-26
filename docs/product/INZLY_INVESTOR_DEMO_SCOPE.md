# Inzly investor demo scope

**Target meeting:** 5 January 2027
**Scope status:** Frozen to a public/basic-user walkthrough. Runtime and Firebase journeys are not yet verified because no approved nonproduction environment or demo account has been supplied.

## Product story

Inzly is a place to discover ideas, understand the people behind them, and help promising ideas move forward. The intended loop is **discover → explore → connect → create → manage**. The application contains routes for a public landing/feed, idea details, profiles, authentication, idea creation, saved ideas, dashboard, and messaging. A route existing in source is not evidence that its complete workflow is working or access-controlled.

## Intended walkthrough

The selected journey is: open the landing page; navigate to discovery; inspect a public idea; view its creator's public profile; sign in with a dedicated synthetic demo account; create a public idea with synthetic content; return to discovery; save an idea and open Saved; inspect Studio/dashboard. Direct chat is conditional and excluded from the live path until it works reliably in an authorized nonproduction environment.

Each authenticated step is **BLOCKED / NOT VERIFIED** until an isolated emulator or explicitly authorized staging project and synthetic demo account are available. No credentials are recorded here.

## Personas and data

- **Asha, creator:** synthetic basic user who creates a public idea and manages their own ideas.
- **Dev, discoverer:** synthetic basic user who explores and saves public ideas.
- Use only invented names and fictional idea content, for example a neighborhood tool-sharing directory. Do not use real user, investor, staff, customer, traction, or financial data.
- Store any provisioned account credentials only in the owner's approved local secret store. Do not put credentials in this repository, documentation, logs, or screenshots.

## Included and excluded workflows

Included in scope: public landing/discovery, a public idea and public creator profile, signup/login/logout, public idea creation, save/unsave, Saved, and the creator dashboard, subject to environment and test availability.

Excluded from the investor walkthrough: restricted or investor ideas, Catalyst privileges, access/collaboration approvals, permanent voting, moderation and appeals, uploads, account deletion, and team-chat membership/revocation. Direct one-to-one chat is optional only after safe-environment verification.

## Safe claims

Safe to state: the product is designed to connect idea discovery, creator profiles, creation, and management; the codebase contains these product areas; this walkthrough uses synthetic demo content if a safe environment becomes available. Do not state user counts, traction, conversion, revenue, waitlist, testimonials, production authorization, privacy verification, or production security without dated and independently relevant evidence. Firebase authorization and production security remain **NOT VERIFIED**.
