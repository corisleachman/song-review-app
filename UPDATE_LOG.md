# Update Log

Use this file to record meaningful app changes from this point onward.

For each update, document:

- which files were changed
- what we were trying to achieve
- which feature we were developing or what change we were making

This is not meant to replace git history. It is a human-readable product/development log.

---

## 2026-04-16 — Baseline change documentation

### What we were trying to achieve

Create one clear Markdown record of how the current app differs from the original clean install, and establish an ongoing documentation habit for future changes.

### Feature / change being made

Documentation and project process improvement.

### Files changed

- [IMPLEMENTED_CHANGES_FROM_BASELINE.md](/Users/impero/song-review-app/IMPLEMENTED_CHANGES_FROM_BASELINE.md)
- [README.md](/Users/impero/song-review-app/README.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [AGENTS.md](/Users/impero/song-review-app/AGENTS.md)

### Notes

- Added a baseline-to-current summary doc.
- Linked that doc from the main README documentation table.
- Added this ongoing update log for future development entries.
- Updated the project agent guidance so future tasks should record file changes, goal, and feature/change intent.

---

## 2026-04-16 — Database schema documentation sync

### What we were trying to achieve

Make the schema documentation accurately reflect the current app runtime expectations after the Phase 2 workflow, identity, and dashboard work.

### Feature / change being made

Documentation-only schema clarification for songs, actions, and the workspace/auth model.

### Files changed

- [DATABASE.md](/Users/impero/song-review-app/DATABASE.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Documented `songs.account_id` and `songs.status`.
- Documented the expanded `actions` workflow fields and new status values.
- Added the inferred auth/workspace tables: `auth.users`, `profiles`, `accounts`, and `account_members`.
- Marked which tables are new versus extended from the original baseline schema.

---

## 2026-04-17 — Audio engine fixes ported from main

### What we were trying to achieve

Bring the waveform player’s mobile audio, lock-screen playback, and lazy-load behavior from `main` into `clone-clean` without changing layout or broader app architecture.

### Feature / change being made

WaveSurfer and audio-engine logic-only port for the version player page.

### Files changed

- [app/songs/[id]/versions/[versionId]/page.tsx](/Users/impero/song-review-app/app/songs/[id]/versions/[versionId]/page.tsx)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Added lazy audio loading on first play instead of fetching on page view.
- Restored mobile-safe audio behavior by avoiding the live reactive audio graph on iOS/mobile playback.
- Reintroduced `OfflineAudioContext`-based mobile frequency precomputation.
- Reintroduced Media Session metadata and play/pause handlers for lock-screen integration.
- Added the waveform init `loading` guard and debounce pattern from `main`.

---

## 2026-04-17 — Google auth redirect hardening

### What we were trying to achieve

Stop users landing on the app 404 page after returning from Google sign-in when the saved post-login destination is stale or invalid.

### Feature / change being made

Auth return-path resilience for the Google login flow.

### Files changed

- [app/page.tsx](/Users/impero/song-review-app/app/page.tsx)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Added validation and normalization for the post-login `redirectTo` target on the login page.
- If a stale version route is detected, the app now falls back to the parent song entry route instead of sending the user to a 404.
- Unknown or malformed redirect targets now fall back to `/dashboard`.

---

## Template

Copy this block for future entries:

```md
## YYYY-MM-DD — Short change title

### What we were trying to achieve

Short plain-English goal.

### Feature / change being made

Name the feature, fix, cleanup, or improvement.

### Files changed

- /absolute/path/or/repo-relative-path
- /absolute/path/or/repo-relative-path

### Notes

- Optional implementation notes
- Optional risks or follow-up
```

## 2026-04-17 — Settings page legacy fallback compatibility

### What we were trying to achieve

Keep the settings page reachable during the public-MVP transition even when a user reaches it through the legacy password flow, while keeping the real Google-session path unchanged.

### Feature / change being made

Settings page access compatibility patch for legacy-cookie users during the auth cutover.

### Files changed

- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- The page now mirrors the dashboard/song-page fallback pattern: bootstrap first, then legacy identity if bootstrap is unavailable.
- Settings storage is still keyed by the transitional identity string on the API side; this patch only keeps the page reachable and makes that limitation explicit to legacy users.

---

## 2026-04-17 — Phase 2A end-to-end validation planning

### What we were trying to achieve

Capture the real current cutover state and define a structured validation pass for the live auth/bootstrap model without widening scope into new feature work.

### Feature / change being made

Roadmap and validation planning update for the completed Phase 2A cutover.

### Files changed

- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Updated the roadmap to reflect that dashboard, song pages, create-song, and settings page-access cutovers are implemented.
- Added a rollout-log entry marking validation and stabilisation as the next follow-up.

---

## 2026-04-17 — Collaborator invites and membership audit

### What we were trying to achieve

Assess whether the codebase is ready to move from Phase 2A cutover work into the first real collaboration-management slice for public MVP.

### Feature / change being made

Audit and planning checkpoint for collaborator invites and membership management.

### Files changed

- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Confirmed that account/workspace ownership and membership foundations already exist.
- Confirmed that invite creation, acceptance, and member management are not yet implemented.
- Recorded this as the likely first Phase 2B slice rather than widening Phase 2A further.

---

## 2026-04-17 — Phase 2B invite-system planning

### What we were trying to achieve

Turn the collaborator invites audit into a concrete, minimal implementation plan for the first post-cutover collaboration slice.

### Feature / change being made

Planning checkpoint for collaborator invites and membership management.

### Files changed

- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Defined the smallest viable invite system for owner-led band collaboration.
- Kept scope intentionally narrow: owner/member roles only, invite by email, accept after Google sign-in, revoke/remove support, no billing or ownership transfer.

---

## 2026-04-17 — Invite persistence foundation checklist

### What we were trying to achieve

Break the first collaborator-invite implementation slice into the safest possible first step before writing code.

### Feature / change being made

Execution checklist for Phase 2B Slice 1: invite persistence foundation.

### Files changed

- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Locked Step 1 to an additive schema migration only.
- Deferred APIs, acceptance flow, UI, and email sending until the invite table and constraints are validated.

---

## 2026-04-17 — Account invites schema migration

### What we were trying to achieve

Add the smallest safe persistence foundation for collaborator invites before implementing any invite APIs or UI.

### Feature / change being made

Additive schema migration for `account_invites` with duplicate-pending-invite protection and expiry defaults.

### Files changed

- [migrations/20260417_phase_2b_account_invites_up.sql](/Users/impero/song-review-app/migrations/20260417_phase_2b_account_invites_up.sql)
- [migrations/20260417_phase_2b_account_invites_down.sql](/Users/impero/song-review-app/migrations/20260417_phase_2b_account_invites_down.sql)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Added `account_invites` as a dedicated pending-invite table.
- Enforced one active pending invite per `(account_id, normalized_email)`.
- Added a trigger to normalize email-derived fields and maintain `updated_at`.

---

## 2026-04-17 — Invite API audit and planning

### What we were trying to achieve

Confirm whether any owner-side invite persistence API already existed and define the smallest safe API surface for the next implementation step.

### Feature / change being made

Audit and planning checkpoint for owner-only invite create/list/revoke APIs.

### Files changed

- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Confirmed no invite routes exist yet.
- Confirmed current canonical auth/bootstrap and workspace-member helpers are sufficient to implement owner-only invite APIs without widening into acceptance flow or UI.

---

## 2026-04-17 — Invite acceptance public-read checklist

### What we were trying to achieve

Break the invite acceptance feature into the smallest first slice before any membership creation or accept actions are added.

### Feature / change being made

Execution checklist for the public invite read path.

### Files changed

- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Locked Slice A to a public invite page, public invite read API, helper lookup additions, and the smallest middleware change needed to make `/invite/[token]` reachable.
- Deferred accept behavior, Google sign-in handoff, and workspace membership creation to the next slice.

---

## 2026-04-17 — Owner-only invite persistence APIs

### What we were trying to achieve

Add the smallest safe owner-side API surface for invite persistence before building acceptance flow or UI.

### Feature / change being made

Owner-only create/list/revoke invite APIs for the current workspace.

### Files changed

- [lib/accountInvites.ts](/Users/impero/song-review-app/lib/accountInvites.ts)
- [app/api/workspace/invites/route.ts](/Users/impero/song-review-app/app/api/workspace/invites/route.ts)
- [app/api/workspace/invites/[inviteId]/route.ts](/Users/impero/song-review-app/app/api/workspace/invites/[inviteId]/route.ts)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Added centralized email normalization and duplicate/member checks in the shared invite helper.
- Implemented owner-only invite listing, creation, and revoke flows.
- Kept acceptance, UI, email sending, and collaborator removal out of scope.

---

## 2026-04-17 — Public invite read path

### What we were trying to achieve

Make invite links safely readable before implementing invite acceptance or membership creation.

### Feature / change being made

Public invite landing page, token lookup helper logic, and public invite read API.

### Files changed

- [middleware.ts](/Users/impero/song-review-app/middleware.ts)
- [lib/accountInvites.ts](/Users/impero/song-review-app/lib/accountInvites.ts)
- [app/api/invites/[token]/route.ts](/Users/impero/song-review-app/app/api/invites/[token]/route.ts)
- [app/invite/[token]/page.tsx](/Users/impero/song-review-app/app/invite/[token]/page.tsx)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- `/invite/[token]` is now public and avoids auth redirect loops.
- Public invite state is available for pending, revoked, expired, accepted, and invalid tokens.
- Acceptance flow and Google sign-in handoff remain intentionally out of scope for the next slice.

---

## 2026-04-17 — Invite acceptance mutation planning

### What we were trying to achieve

Define the smallest safe next slice so an invited user can join a workspace after sign-in, without widening into sign-in handoff or UI work.

### Feature / change being made

Planning checkpoint for the invite acceptance mutation route.

### Files changed

- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Confirmed no accept mutation exists yet.
- Confirmed the next minimal implementation should be a signed-in `POST /api/invites/[token]/accept` route built on the current auth/bootstrap and `account_members` model.

---

## 2026-04-18 — Invite acceptance mutation route planning refresh

### What we were trying to achieve

Refresh the planning checkpoint for the next invite slice using the current codebase state before implementing the acceptance mutation.

### Feature / change being made

Planning-only audit for the signed-in invite acceptance route.

### Files changed

- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Reconfirmed that no acceptance mutation exists yet.
- Reconfirmed that the next minimal slice should stay limited to `POST /api/invites/[token]/accept` and helper additions in `lib/accountInvites.ts`.

---

## 2026-04-18 — Invite acceptance mutation route

### What we were trying to achieve

Allow a signed-in invited collaborator with the correct Google email to join a workspace without widening into sign-in handoff or UI work.

### Feature / change being made

Signed-in invite acceptance mutation route and narrow acceptance-specific invite helpers.

### Files changed

- [lib/accountInvites.ts](/Users/impero/song-review-app/lib/accountInvites.ts)
- [app/api/invites/[token]/accept/route.ts](/Users/impero/song-review-app/app/api/invites/[token]/accept/route.ts)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Added acceptance-specific membership and invite-finalization helpers.
- Implemented `POST /api/invites/[token]/accept` with signed-in user requirement, email-match enforcement, duplicate-membership protection, and invite finalization.
- Kept Google sign-in handoff, page wiring, and UI out of scope.

---

## 2026-04-18 — Invite page handoff and accept wiring planning

### What we were trying to achieve

Define the smallest page-level slice needed to complete the invited-user journey without widening into broader collaborator UI.

### Feature / change being made

Planning-only audit for invite page sign-in handoff and minimal accept wiring.

### Files changed

- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Confirmed the existing callback `next` flow is likely reusable for invite return-path handoff.
- Confirmed the next minimal slice should focus on `app/invite/[token]/page.tsx`, with no broader auth or collaborator-management expansion.

---

## 2026-04-18 — Invite page handoff and minimal accept wiring

### What we were trying to achieve

Complete the invited-user journey on the invite page with the smallest possible UI layer so signed-out users can return after Google auth and matching signed-in users can accept the invite.

### Feature / change being made

Minimal invite page client action layer for Google sign-in trigger, signed-in state handling, invite acceptance, and dashboard redirect on success.

### Files changed

- [app/invite/[token]/page.tsx](/Users/impero/song-review-app/app/invite/[token]/page.tsx)
- [app/invite/[token]/InviteActions.tsx](/Users/impero/song-review-app/app/invite/[token]/InviteActions.tsx)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Kept the invite page server-rendered and added one small client action component for sign-in and accept behavior.
- Reused the existing callback `next` pattern and existing `POST /api/invites/[token]/accept` route.
- Left owner UI, email delivery, billing, and broader auth changes out of scope.

---

## 2026-04-18 — Collaborator management UI planning

### What we were trying to achieve

Define the smallest useful owner-facing collaborator-management surface for MVP without widening into billing, advanced roles, or broader account-management work.

### Feature / change being made

Planning-only audit for owner invite/member management UI placement, scope, and required API surface.

### Files changed

- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Confirmed there is still no owner-facing collaborator-management UI in the app.
- Confirmed existing invite create/list/revoke APIs and workspace member list API can be reused.
- Confirmed one additional owner-only member removal API will be needed to complete the MVP management surface.

---

## 2026-04-18 — Owner-only member removal API

### What we were trying to achieve

Add the smallest backend surface needed for owner-facing collaborator management by allowing the workspace owner to remove a non-owner member.

### Feature / change being made

Owner-only `DELETE /api/workspace/members/[userId]` route plus narrow workspace membership helper support.

### Files changed

- [app/api/workspace/members/[userId]/route.ts](/Users/impero/song-review-app/app/api/workspace/members/[userId]/route.ts)
- [lib/workspaceMembers.ts](/Users/impero/song-review-app/lib/workspaceMembers.ts)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Restricts removal to authenticated owners in the current workspace only.
- Prevents owner self-removal and does not delete historical collaboration data.
- Leaves settings UI, invite UI, and broader permissions work out of scope.

---

## 2026-04-18 — Collaborator management UI in settings

### What we were trying to achieve

Add the smallest useful owner-facing collaborator management UI so invites and member access can be managed inside the existing settings page.

### Feature / change being made

Settings-page collaborator section for invite creation, current member list, pending invite list, revoke, and remove actions.

### Files changed

- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [app/settings/settings.module.css](/Users/impero/song-review-app/app/settings/settings.module.css)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Reused the existing workspace invite and member APIs plus the new owner-only member removal route.
- Kept the existing theme settings area intact and placed collaborator management below it.
- Non-owner and legacy fallback paths stay safe by avoiding destructive actions.

---

## 2026-04-18 — Invite email delivery audit

### What we were trying to achieve

Verify whether workspace invites currently send email and, if so, what service is responsible for delivery.

### Feature / change being made

Audit-only check of invite creation and existing email-sending paths.

### Files changed

- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Confirmed `POST /api/workspace/invites` currently only creates a pending invite row and does not send email.
- Confirmed Resend is wired for thread notification emails, not invite delivery.

---

## 2026-04-18 — Invite delivery fallback and account menu

### What we were trying to achieve

Make the collaborator flow practically usable by adding manual invite-link fallback, initial invite email delivery, and a visible account menu for the main authenticated app surfaces.

### Feature / change being made

Coordinated pass covering copyable pending invite links, non-blocking Resend invite delivery, and a minimal top-right account menu.

### Files changed

- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [app/settings/settings.module.css](/Users/impero/song-review-app/app/settings/settings.module.css)
- [app/api/workspace/invites/route.ts](/Users/impero/song-review-app/app/api/workspace/invites/route.ts)
- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [components/AccountMenu.tsx](/Users/impero/song-review-app/components/AccountMenu.tsx)
- [components/AccountMenu.module.css](/Users/impero/song-review-app/components/AccountMenu.module.css)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Pending invites can now be copied manually from settings using the existing invite token.
- New invite creation now attempts Resend email delivery but still succeeds if email sending fails.
- Added a shared account menu for dashboard and settings without widening into a shell redesign.

---

## 2026-04-18 — MVP commercialisation planning

### What we were trying to achieve

Define the smallest safe billing and plan-introduction path now that the core collaboration loop is in place.

### Feature / change being made

Planning-only audit for free vs paid structure, billing foundation, and minimal in-app plan visibility.

### Files changed

- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Confirmed there is no billing provider or plan-enforcement code in the app yet.
- Confirmed the smallest next path is a monthly-only free/paid launch with lightweight plan visibility before any broader account-management expansion.

---

## 2026-04-18 — MVP plan foundation without billing

### What we were trying to achieve

Introduce a simple free vs paid plan structure with a free-tier collaborator cap, while keeping real billing providers and checkout flows out of scope.

### Feature / change being made

Account-level plan state, free-tier invite cap enforcement, and minimal plan visibility in settings.

### Files changed

- [lib/plans.ts](/Users/impero/song-review-app/lib/plans.ts)
- [migrations/20260418_phase_3a_account_plan_up.sql](/Users/impero/song-review-app/migrations/20260418_phase_3a_account_plan_up.sql)
- [migrations/20260418_phase_3a_account_plan_down.sql](/Users/impero/song-review-app/migrations/20260418_phase_3a_account_plan_down.sql)
- [lib/bootstrapAccount.ts](/Users/impero/song-review-app/lib/bootstrapAccount.ts)
- [app/api/workspace/invites/route.ts](/Users/impero/song-review-app/app/api/workspace/invites/route.ts)
- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [app/settings/settings.module.css](/Users/impero/song-review-app/app/settings/settings.module.css)
- [DATABASE.md](/Users/impero/song-review-app/DATABASE.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Added `accounts.plan` with `free` as the default through a migration pair.
- Free plan now blocks creating new invites once the collaborator cap is reached, while leaving existing members untouched.
- Settings now shows the current plan and collaborator allowance with a non-functional Upgrade button.

---

## 2026-04-18 — Plan-column bootstrap compatibility fix

### What we were trying to achieve

Fix the post-Google-sign-in bootstrap failure caused by environments where the new `accounts.plan` column has not been applied yet.

### Feature / change being made

Safe code fallback so missing `accounts.plan` defaults to `free` instead of breaking bootstrap or invite-plan lookups.

### Files changed

- [lib/plans.ts](/Users/impero/song-review-app/lib/plans.ts)
- [lib/bootstrapAccount.ts](/Users/impero/song-review-app/lib/bootstrapAccount.ts)
- [app/api/workspace/invites/route.ts](/Users/impero/song-review-app/app/api/workspace/invites/route.ts)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Bootstrap now retries the workspace read without `plan` if the column is missing and defaults that workspace to `free`.
- Invite-plan lookup now does the same so free-tier enforcement remains safe instead of crashing.

---

## 2026-04-18 — Invite auth return-path fix

### What we were trying to achieve

Fix the invite sign-in flow so a user who signs in from `/invite/[token]` returns to that same invite page instead of being normalized away by the login redirect logic.

### Feature / change being made

Allow `/invite/[token]` through the post-login redirect validator on the login page.

### Files changed

- [app/page.tsx](/Users/impero/song-review-app/app/page.tsx)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- The login page already allowed dashboard, settings, and song routes, but invite routes were missing from the allowlist.
- This fix keeps the invite handoff on the intended `/invite/[token]` path after successful Google auth.

---

## 2026-04-18 — Google success handoff fix

### What we were trying to achieve

Fix the post-Google-sign-in case where the login page stayed put even though bootstrap had already succeeded and returned `google=success`.

### Feature / change being made

Make the login page redirect on successful Google bootstrap without depending on an immediate client-side Supabase session read.

### Files changed

- [app/page.tsx](/Users/impero/song-review-app/app/page.tsx)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- The previous logic only redirected when `supabase.auth.getSession()` already returned a client-visible session in the same tick.
- The new logic trusts the server-side bootstrap success signal and immediately continues to the validated `redirectTo` target.

---

## 2026-04-18 — Active workspace preference after invite acceptance

### What we were trying to achieve

Fix the wrong-workspace bug where invite acceptance succeeded but the collaborator still landed in their own personal bootstrapped workspace instead of the inviter's shared workspace.

### Feature / change being made

Store the inviter workspace as an active-workspace cookie after successful invite acceptance and let bootstrap prefer that workspace when the current user is a valid member of it.

### Files changed

- [lib/activeWorkspace.ts](/Users/impero/song-review-app/lib/activeWorkspace.ts)
- [app/api/invites/[token]/accept/route.ts](/Users/impero/song-review-app/app/api/invites/[token]/accept/route.ts)
- [lib/bootstrapAccount.ts](/Users/impero/song-review-app/lib/bootstrapAccount.ts)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- The cookie is only written after successful invite acceptance.
- Bootstrap now prefers the cookie-selected workspace only when membership confirms it is valid for the signed-in user.
- Missing, malformed, or stale cookie values fall back to the existing owner-workspace bootstrap behavior.

---

## 2026-04-18 — Collaborator settings permissions and invite handoff patch

### What we were trying to achieve

Fix two real invite-flow problems from manual testing: members still seeing owner-only collaborator controls in settings, and invite sign-in occasionally dropping users into the dashboard before they returned to the invite page.

### Feature / change being made

Use the canonical membership role from bootstrap to gate owner-only settings controls, and add a one-tab invite return-path fallback through Google auth so the invite flow can resume on `/invite/[token]`.

### Files changed

- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [app/invite/[token]/InviteActions.tsx](/Users/impero/song-review-app/app/invite/[token]/InviteActions.tsx)
- [app/page.tsx](/Users/impero/song-review-app/app/page.tsx)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Settings no longer infers ownership from whether invite loading succeeds; it now uses the canonical bootstrap membership role directly.
- Member users still see collaborator information, but owner-only invite creation and pending-invite actions are no longer rendered for them.
- The invite page now stores a one-tab post-login invite path before starting OAuth, and the login page prefers that path when Google auth returns without a reliable invite redirect target.

---

## 2026-04-18 — Shared authenticated shell foundation

### What we were trying to achieve

Create the smallest reusable authenticated app shell so dashboard and settings can later adopt a fixed left navigation pattern without a broader layout rewrite.

### Feature / change being made

Reusable authenticated shell wrapper plus a fixed left icon sidebar for Dashboard, Settings, and Sign out.

### Files changed

- [components/AppShell.tsx](/Users/impero/song-review-app/components/AppShell.tsx)
- [components/AppShell.module.css](/Users/impero/song-review-app/components/AppShell.module.css)
- [components/AppSidebar.tsx](/Users/impero/song-review-app/components/AppSidebar.tsx)
- [components/AppSidebar.module.css](/Users/impero/song-review-app/components/AppSidebar.module.css)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- The shell is not adopted by any page yet in this step.
- The sidebar sign-out action intentionally reuses the same Supabase plus legacy-cookie clearing behavior already used by the account menu.
- This keeps the new shell isolated and reversible before dashboard/settings adoption.

---

## 2026-04-18 — Dashboard and settings shell adoption

### What we were trying to achieve

Adopt the new authenticated shell on the two primary authenticated hub pages without changing their internal product behavior or widening into song-page layout work.

### Feature / change being made

Wrap dashboard and settings in the shared AppShell and remove the top-right account menu from those two pages.

### Files changed

- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- The shell adoption only changes the outer frame and global navigation entry point.
- Dashboard and settings continue to use their existing page-specific headers and internal content.
- Song pages remain intentionally out of scope for a later optional slice.

---

## 2026-04-18 — Real billing integration planning

### What we were trying to achieve

Define the smallest safe way to introduce real billing now that the collaboration loop, plan state, collaborator cap, and authenticated shell are all in place.

### Feature / change being made

Planning-only audit for a single paid monthly subscription flow covering billing foundation, checkout, webhook sync, and minimal billing management.

### Files changed

- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- The app already has local `free` / `paid` plan state and free-tier collaborator-cap enforcement, but no external billing provider or subscription sync.
- The recommended MVP path is a single monthly paid subscription for the workspace owner using Stripe-hosted checkout, Stripe webhooks for local entitlement sync, and a minimal customer-portal manage-billing path.

---

## 2026-04-18 — Plan-limit upgrade prompts without billing

### What we were trying to achieve

Create a cleaner, testable paywall experience before real billing by turning plan-limit hits into structured upgrade prompts, adding lightweight upgrade-intent logging, and showing simple usage awareness in settings.

### Feature / change being made

Structured plan-limit responses for collaborator and song caps, reusable upgrade modal, lightweight plan-event logging, and free-plan usage visibility in settings.

### Files changed

- [lib/plans.ts](/Users/impero/song-review-app/lib/plans.ts)
- [lib/planEvents.ts](/Users/impero/song-review-app/lib/planEvents.ts)
- [app/api/plan-events/route.ts](/Users/impero/song-review-app/app/api/plan-events/route.ts)
- [app/api/workspace/invites/route.ts](/Users/impero/song-review-app/app/api/workspace/invites/route.ts)
- [app/api/songs/create/route.ts](/Users/impero/song-review-app/app/api/songs/create/route.ts)
- [components/UpgradeModal.tsx](/Users/impero/song-review-app/components/UpgradeModal.tsx)
- [components/UpgradeModal.module.css](/Users/impero/song-review-app/components/UpgradeModal.module.css)
- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Free collaborator-cap hits now return a structured `PLAN_LIMIT_REACHED` payload instead of a generic free-plan error string.
- Free song-cap hits are enforced only on song creation, not on uploads, versions, comments, actions, or existing songs.
- Upgrade clicks currently only log intent and show a minimal coming-soon confirmation; there is still no Stripe, checkout, or pricing page in this slice.

---

## 2026-04-18 — Stripe Checkout MVP billing

### What we were trying to achieve

Let a free workspace owner upgrade to the paid plan through the smallest possible hosted Stripe Checkout flow, without building a full billing lifecycle yet.

### Feature / change being made

Minimal Stripe Checkout billing foundation with owner-only checkout, post-payment activation, and direct upgrade entry points from the app.

### Files changed

- [package.json](/Users/impero/song-review-app/package.json)
- [package-lock.json](/Users/impero/song-review-app/package-lock.json)
- [lib/stripe.ts](/Users/impero/song-review-app/lib/stripe.ts)
- [app/api/billing/checkout/route.ts](/Users/impero/song-review-app/app/api/billing/checkout/route.ts)
- [app/api/billing/activate/route.ts](/Users/impero/song-review-app/app/api/billing/activate/route.ts)
- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [components/UpgradeModal.tsx](/Users/impero/song-review-app/components/UpgradeModal.tsx)
- [components/UpgradeModal.module.css](/Users/impero/song-review-app/components/UpgradeModal.module.css)
- [migrations/20260418_phase_3b_billing_columns_up.sql](/Users/impero/song-review-app/migrations/20260418_phase_3b_billing_columns_up.sql)
- [migrations/20260418_phase_3b_billing_columns_down.sql](/Users/impero/song-review-app/migrations/20260418_phase_3b_billing_columns_down.sql)
- [README.md](/Users/impero/song-review-app/README.md)
- [DATABASE.md](/Users/impero/song-review-app/DATABASE.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Checkout is owner-only and creates a Stripe customer for the current workspace if one does not already exist.
- Successful Stripe return now uses a minimal server activation step on the dashboard to mark the workspace plan as `paid` and store the Stripe subscription identifier.
- This intentionally does not include webhooks, customer portal, downgrade handling, or full subscription lifecycle management yet.

---

## 2026-04-21 — Paid upgrade success experience

### What we were trying to achieve

Turn the technically working paid-upgrade return flow into a more premium, product-feeling success moment without changing the underlying billing behavior.

### Feature / change being made

Reusable upgrade-success modal with lightweight celebration, plus a persistent paid-plan indicator in the authenticated app shell.

### Files changed

- [components/AppShell.tsx](/Users/impero/song-review-app/components/AppShell.tsx)
- [components/AppSidebar.tsx](/Users/impero/song-review-app/components/AppSidebar.tsx)
- [components/AppSidebar.module.css](/Users/impero/song-review-app/components/AppSidebar.module.css)
- [components/UpgradeSuccessModal.tsx](/Users/impero/song-review-app/components/UpgradeSuccessModal.tsx)
- [components/UpgradeSuccessModal.module.css](/Users/impero/song-review-app/components/UpgradeSuccessModal.module.css)
- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- The old dashboard success banner is now replaced by a modal shown only when the Stripe success return is actually activated.
- The modal includes a restrained particle effect, a clearer summary of unlocked capabilities, and a primary CTA toward collaborator management.
- Paid workspaces now surface a small persistent `Pro` indicator in the fixed authenticated sidebar instead of burying paid state only inside settings.

---

## 2026-04-21 — Local plan testing toggle

### What we were trying to achieve

Make it fast to test both free and paid UI states locally after a workspace has already upgraded, without having to loop through Stripe Checkout every time.

### Feature / change being made

Development-only workspace plan toggle in Settings plus a tiny owner-only API route to flip `free` / `paid` locally.

### Files changed

- [app/api/workspace/plan/route.ts](/Users/impero/song-review-app/app/api/workspace/plan/route.ts)
- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [app/settings/settings.module.css](/Users/impero/song-review-app/app/settings/settings.module.css)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- The toggle is blocked in production and is only intended for local testing.
- It changes `accounts.plan` only and does not cancel, recreate, or otherwise mutate the real Stripe subscription state.
- The new controls live inside the existing Plan section in Settings so both free and paid views are easy to exercise during QA.

---

## 2026-04-22 — Mobile song-sheet interaction polish

### What we were trying to achieve

Bring the mobile dashboard song-card interaction closer to the wireframed bottom-sheet behavior by making the `i` affordance feel native to the compact mobile row layout.

### Feature / change being made

Mobile-only dashboard card layout polish for inline meta, attention styling, and bottom-sheet presentation.

### Files changed

- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [app/dashboard/dashboard.module.css](/Users/impero/song-review-app/app/dashboard/dashboard.module.css)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- The mobile grid card now renders a dedicated inline meta line for stage, version, and action-pill content so the title has more room in narrow rows.
- Mobile attention cards now use a stronger left-edge accent and keep the info button visually tinted to match the attention state.
- The existing mobile bottom-sheet interaction remains the single mobile info surface and still dismisses by tapping the dimmed area or the handle.

---

## 2026-04-22 — Mobile shell width fix

### What we were trying to achieve

Fix the authenticated mobile layout after discovering the shared desktop sidebar was still rendering on narrow screens and compressing the dashboard content area.

### Feature / change being made

Shared shell breakpoint fix so the fixed desktop sidebar is hidden on mobile and the content area no longer keeps the desktop left offset.

### Files changed

- [components/AppShell.module.css](/Users/impero/song-review-app/components/AppShell.module.css)
- [components/AppSidebar.module.css](/Users/impero/song-review-app/components/AppSidebar.module.css)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- The bug was in the shared shell, not Chrome device emulation.
- Mobile views were still inheriting the desktop `76px` content offset because the sidebar and content margin had no mobile breakpoint override.
- The fix leaves desktop shell behavior unchanged and only removes the sidebar/offset on screens `768px` wide and below.

---

## 2026-04-22 — Mobile row alignment follow-up

### What we were trying to achieve

Finish the mobile song-row layout so the action icons sit on the title line and the pink action pill is fully visible instead of clipped.

### Feature / change being made

Mobile-only dashboard CSS overrides to beat the lingering desktop-grid card rules on narrow screens.

### Files changed

- [app/dashboard/dashboard.module.css](/Users/impero/song-review-app/app/dashboard/dashboard.module.css)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- The remaining layout bug was caused by older `.desktopGridCard` rules with `!important` still winning on mobile.
- The patch forces the mobile row layout to win, repositions the icon cluster to the top-right, and removes clipping from the inline action pill.
- A subsequent `npm run build` hit unrelated pre-existing route collection errors for `/api/auth/verify-password` and `/api/actions/create`, but the CSS change itself compiled successfully before that failure.

---

## 2026-04-22 — Stripe webhook sync and billing portal

### What we were trying to achieve

Make the existing Stripe upgrade flow trustworthy enough for a real paid MVP by syncing subscription lifecycle changes back into local entitlement state and giving paid owners a minimal self-serve billing-management path.

### Feature / change being made

Stripe webhook sync for core subscription events plus an owner-only customer portal entry point from Settings.

### Files changed

- [lib/stripe.ts](/Users/impero/song-review-app/lib/stripe.ts)
- [app/api/stripe/webhook/route.ts](/Users/impero/song-review-app/app/api/stripe/webhook/route.ts)
- [app/api/billing/portal/route.ts](/Users/impero/song-review-app/app/api/billing/portal/route.ts)
- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [README.md](/Users/impero/song-review-app/README.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Added Stripe webhook signature verification using `STRIPE_WEBHOOK_SECRET`.
- Synced `accounts.plan`, `stripe_customer_id`, and `stripe_subscription_id` from `checkout.session.completed`, `customer.subscription.updated`, and `customer.subscription.deleted`.
- Added a minimal owner-only billing portal route and wired paid owners in Settings to a `Manage billing` button.
- Documented the new webhook secret and local endpoint expectation in the README.

---

## 2026-04-25 — Production login cleanup

### What we were trying to achieve

Remove the redundant legacy password fallback from the public production login screen now that the deployed app should use Google sign-in as the primary access path.

### Feature / change being made

Login page cleanup for the production Google-auth flow.

### Files changed

- [app/page.tsx](/Users/impero/song-review-app/app/page.tsx)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Removed the visible password field and legacy password submit button from the login page.
- Kept the Google sign-in and post-login redirect handling unchanged.
- Supabase Auth URL configuration still needs the production callback URL so deployed Google auth does not fall back to localhost.

---

## 2026-05-01 — Supabase Auth production callback configuration

### What we were trying to achieve

Allow the deployed Google sign-in flow to return to the production Vercel app instead of falling back to localhost.

### Feature / change being made

External Supabase Auth URL configuration checkpoint for the production Google OAuth flow.

### Files changed

- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Supabase Auth Site URL is configured to `https://song-review-app-v2.vercel.app`.
- Supabase Auth Redirect URLs include `http://localhost:3000/auth/callback`.
- Supabase Auth Redirect URLs include `https://song-review-app-v2.vercel.app/auth/callback`.
- Supabase Auth Redirect URLs include the current Vercel branch-preview callback URL.
- Production Google sign-in was verified successfully on `https://song-review-app-v2.vercel.app`.
- Next verification should be an invite sign-in round trip.

---

## 2026-05-01 — Member workspace dashboard resolution fix

### What we were trying to achieve

Ensure invited workspace members land in the shared owner workspace and see the owner-created songs instead of landing in their empty auto-created personal workspace.

### Feature / change being made

Workspace bootstrap selection fix for users who have both a personal owner workspace and a collaborative member workspace.

### Files changed

- [lib/bootstrapAccount.ts](/Users/impero/song-review-app/lib/bootstrapAccount.ts)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Confirmed `cat.libbie@gmail.com` owns an empty personal workspace and is also a member of Coris Leachman's workspace, which currently has songs.
- Bootstrap still respects the active-workspace cookie when present.
- When no active-workspace cookie is present, bootstrap now prefers an existing `member` workspace before falling back to an `owner` workspace.
- `npx tsc --noEmit` passed.

---

## 2026-05-02 — Workspace model and user journey spec

### What we were trying to achieve

Document the product model for signed-in users, workspaces, memberships, workspace switching, and multi-route onboarding before building a switcher UI.

### Feature / change being made

Planning/specification document for the future workspace switcher and multi-workspace UX.

### Files changed

- [WORKSPACE_MODEL.md](/Users/impero/song-review-app/WORKSPACE_MODEL.md)
- [README.md](/Users/impero/song-review-app/README.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Defined the distinction between user identity and workspace.
- Captured the two main entry routes: direct signup and invite-first membership.
- Documented journeys for creating a personal workspace after joining a band workspace, and joining a band after starting solo.
- Captured workspace switcher requirements, empty states, billing implications, open questions, and suggested build order.

---

## 2026-05-02 — Read-only workspace indicator

### What we were trying to achieve

Make the active workspace visible in the authenticated app shell so users can tell which song library they are currently viewing before full workspace switching is built.

### Feature / change being made

First workspace-switcher build slice: read-only current-workspace and role indicator in the shared shell.

### Files changed

- [components/AppShell.tsx](/Users/impero/song-review-app/components/AppShell.tsx)
- [components/AppShell.module.css](/Users/impero/song-review-app/components/AppShell.module.css)
- [components/AppSidebar.tsx](/Users/impero/song-review-app/components/AppSidebar.tsx)
- [components/AppSidebar.module.css](/Users/impero/song-review-app/components/AppSidebar.module.css)
- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Dashboard and Settings now pass canonical workspace name and membership role from `/api/auth/bootstrap` into the shared shell.
- Desktop rail shows a compact workspace mark with role and a full title tooltip.
- Mobile authenticated shell shows a sticky workspace strip because the desktop rail is hidden on narrow screens.
- After visual review, the dashboard header now explicitly labels the active workspace and role so users do not have to interpret the rail marker.
- This is intentionally read-only; switching and workspace creation remain future slices.
- `npx tsc --noEmit` passed.
- `curl -I http://localhost:3000/dashboard` returned the expected unauthenticated `307` redirect.

---

## 2026-05-02 — Workspace list API foundation

### What we were trying to achieve

Create the canonical server-backed read path that a future workspace switcher can use to list every workspace the signed-in user belongs to.

### Feature / change being made

Workspace switcher backend foundation: current-user workspace list API.

### Files changed

- [lib/workspaces.ts](/Users/impero/song-review-app/lib/workspaces.ts)
- [app/api/workspaces/route.ts](/Users/impero/song-review-app/app/api/workspaces/route.ts)
- [API.md](/Users/impero/song-review-app/API.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Added `GET /api/workspaces`.
- The route uses the canonical authenticated identity and returns only workspaces where the current user has a membership.
- The response includes current workspace id, workspace name, role, plan, song count, active state, join date, and creation date.
- This route is read-only; switching workspace remains a later slice.
- `npx tsc --noEmit` passed.
- `curl -i http://localhost:3000/api/workspaces` returned the expected unauthenticated `401`.

---

## 2026-05-02 — Workspace switch mutation route

### What we were trying to achieve

Add the safe server-side mutation that lets a signed-in user switch the active workspace only when they already belong to that workspace.

### Feature / change being made

Workspace switcher backend foundation: validated active-workspace switch route.

### Files changed

- [app/api/workspaces/switch/route.ts](/Users/impero/song-review-app/app/api/workspaces/switch/route.ts)
- [API.md](/Users/impero/song-review-app/API.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Added `POST /api/workspaces/switch`.
- The route requires an authenticated user, validates membership in the requested workspace, and writes the existing active-workspace cookie.
- The response returns the selected workspace and refreshed workspace list for future UI wiring.
- Clients should reload canonical reads such as `/api/auth/bootstrap` and `/api/dashboard` after switching.
- `npx tsc --noEmit` passed.
- Unauthenticated `curl` checks returned the expected `401`.

---

## 2026-05-02 — Shell workspace switcher UI wiring

### What we were trying to achieve

Make the authenticated shell use the new workspace APIs so a signed-in user can see their available workspaces and switch between them without signing out.

### Feature / change being made

Workspace switcher UI wiring for desktop rail and mobile shell surfaces.

### Files changed

- [components/WorkspaceSwitcher.tsx](/Users/impero/song-review-app/components/WorkspaceSwitcher.tsx)
- [components/WorkspaceSwitcher.module.css](/Users/impero/song-review-app/components/WorkspaceSwitcher.module.css)
- [components/AppShell.tsx](/Users/impero/song-review-app/components/AppShell.tsx)
- [components/AppShell.module.css](/Users/impero/song-review-app/components/AppShell.module.css)
- [components/AppSidebar.tsx](/Users/impero/song-review-app/components/AppSidebar.tsx)
- [components/AppSidebar.module.css](/Users/impero/song-review-app/components/AppSidebar.module.css)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Added a reusable client `WorkspaceSwitcher` component.
- The switcher lazy-loads `GET /api/workspaces` when opened.
- Non-active workspaces call `POST /api/workspaces/switch`, then reload the current page so canonical bootstrap/dashboard reads use the new active workspace.
- Desktop rail and mobile shell now use the same switcher logic.
- Workspace creation remains out of scope for this slice.
- `npx tsc --noEmit` passed.
- Unauthenticated `curl` checks against the workspace list/switch APIs returned the expected `401`.

---

## 2026-05-02 — Create-own-workspace switcher action

### What we were trying to achieve

Let an invited member who does not yet own a workspace create a separate personal workspace for their own songs without leaving the switcher.

### Feature / change being made

Workspace creation flow inside the existing workspace switcher.

### Files changed

- [app/api/workspaces/create/route.ts](/Users/impero/song-review-app/app/api/workspaces/create/route.ts)
- [components/WorkspaceSwitcher.tsx](/Users/impero/song-review-app/components/WorkspaceSwitcher.tsx)
- [components/WorkspaceSwitcher.module.css](/Users/impero/song-review-app/components/WorkspaceSwitcher.module.css)
- [components/AppShell.tsx](/Users/impero/song-review-app/components/AppShell.tsx)
- [components/AppSidebar.tsx](/Users/impero/song-review-app/components/AppSidebar.tsx)
- [API.md](/Users/impero/song-review-app/API.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Added `POST /api/workspaces/create`.
- The route creates an owned workspace only for authenticated users who do not already own one.
- The route creates the owner membership, sets the new workspace active, and returns the refreshed workspace list.
- The switcher now shows `Create your own workspace` when the loaded workspace list contains no owner workspace.
- Workspace creation uses an inline form and reloads after success so canonical reads use the new active workspace.
- `npx tsc --noEmit` passed.
- Unauthenticated `curl` checks against the workspace list/create APIs returned the expected `401`.

---

## 2026-05-02 — Workspace-aware dashboard empty states

### What we were trying to achieve

Make empty dashboards explain which workspace is empty so users do not mistake the wrong active workspace for missing songs.

### Feature / change being made

Workspace-aware empty-state copy on the dashboard.

### Files changed

- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Empty song state now names the active workspace.
- Member empty state now points users toward the workspace switcher if they expected a different song library.
- Filtered-empty copy also names the active workspace.
- No permissions or song-creation behavior changed in this slice.
- `npx tsc --noEmit` passed.

---

## 2026-05-02 — Workspace permissions model and audit

### What we were trying to achieve

Clarify whether members should be collaborators or read-only reviewers before making permission changes across shared workspaces.

### Feature / change being made

Documentation and code-audit checkpoint for workspace roles and route permissions.

### Files changed

- [PERMISSIONS_MODEL.md](/Users/impero/song-review-app/PERMISSIONS_MODEL.md)
- [README.md](/Users/impero/song-review-app/README.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Recommended keeping the current `member` role as a collaborator role.
- Documented a future reviewer/commenter role for read-only or comment-only access.
- Confirmed owner-only checks already exist for billing, invites, member removal, and plan state.
- Confirmed members are currently allowed to create songs, upload versions, comment, and update actions.
- Flagged hardening gaps in destructive song deletion, version creation, thread creation, task routes, song reads, and transitional settings persistence.
- No app behavior changed in this slice.

---

## 2026-05-02 — Owner-only song deletion hardening

### What we were trying to achieve

Make destructive song deletion respect the active workspace and role model before continuing with broader member collaboration permissions.

### Feature / change being made

Owner-only song deletion enforcement in the API and dashboard UI.

### Files changed

- [app/api/songs/[songId]/route.ts](/Users/impero/song-review-app/app/api/songs/[songId]/route.ts)
- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [PERMISSIONS_MODEL.md](/Users/impero/song-review-app/PERMISSIONS_MODEL.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Song deletion now requires a signed-in canonical identity.
- The API verifies the song belongs to the active workspace before deleting related actions, versions, threads, comments, and the song record.
- Only workspace owners can delete songs.
- Non-owner members no longer see dashboard delete buttons.
- `npx tsc --noEmit` passed.
- Unauthenticated `DELETE /api/songs/test-id` returned `401 Unauthorized`.

---

## 2026-05-02 — Version creation workspace guard

### What we were trying to achieve

Prevent a signed-in user from creating a version or signed upload URL against a song outside their active workspace.

### Feature / change being made

Active-workspace validation for version creation while keeping collaborator uploads allowed.

### Files changed

- [app/api/versions/create/route.ts](/Users/impero/song-review-app/app/api/versions/create/route.ts)
- [PERMISSIONS_MODEL.md](/Users/impero/song-review-app/PERMISSIONS_MODEL.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Version creation now loads the target song before counting versions or creating a signed upload URL.
- The route returns `404` if the song does not exist.
- The route returns `403` if the song belongs to another workspace.
- Collaborators can still upload versions to songs in their active workspace.
- `npx tsc --noEmit` passed.
- Unauthenticated `POST /api/versions/create` returned `401 Unauthorized`.

---

## 2026-05-02 — Phase 1 workspace route hardening

### What we were trying to achieve

Complete the remaining Phase 1 route hardening so authenticated song, version, thread, task, and cover-art routes respect the active workspace boundary.

### Feature / change being made

Canonical workspace checks across the remaining collaboration read/write routes while keeping normal member collaboration allowed.

### Files changed

- [app/api/songs/[songId]/route.ts](/Users/impero/song-review-app/app/api/songs/[songId]/route.ts)
- [app/api/songs/[songId]/versions/route.ts](/Users/impero/song-review-app/app/api/songs/[songId]/versions/route.ts)
- [app/api/songs/[songId]/tasks/route.ts](/Users/impero/song-review-app/app/api/songs/[songId]/tasks/route.ts)
- [app/api/songs/upload-image/route.ts](/Users/impero/song-review-app/app/api/songs/upload-image/route.ts)
- [app/api/versions/[versionId]/route.ts](/Users/impero/song-review-app/app/api/versions/[versionId]/route.ts)
- [app/api/versions/[versionId]/threads/route.ts](/Users/impero/song-review-app/app/api/versions/[versionId]/threads/route.ts)
- [app/api/threads/create/route.ts](/Users/impero/song-review-app/app/api/threads/create/route.ts)
- [app/api/threads/reply/route.ts](/Users/impero/song-review-app/app/api/threads/reply/route.ts)
- [app/api/tasks/create/route.ts](/Users/impero/song-review-app/app/api/tasks/create/route.ts)
- [app/api/tasks/[taskId]/route.ts](/Users/impero/song-review-app/app/api/tasks/[taskId]/route.ts)
- [app/api/tasks/reorder/route.ts](/Users/impero/song-review-app/app/api/tasks/reorder/route.ts)
- [PERMISSIONS_MODEL.md](/Users/impero/song-review-app/PERMISSIONS_MODEL.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Song and version detail reads now require a signed-in canonical identity and active-workspace access.
- Song versions, song tasks, and version threads reads now verify the parent song/version belongs to the active workspace.
- Thread creation now verifies the version belongs to the submitted song and active workspace before inserting a thread/comment.
- Thread replies now verify the canonical thread/version/song chain belongs to the active workspace.
- Task create, update, delete, and reorder routes now verify task/song workspace access.
- Cover art upload now verifies the target song belongs to the active workspace before uploading and updating the song.
- Collaborators remain able to create songs, upload versions, comment, manage actions, and manage tasks inside shared workspaces.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.
- Unauthenticated probes returned `401 Unauthorized` for song detail, version detail, version threads, thread creation, task creation, and task reorder routes.

---

## 2026-05-02 — Settings model decision

### What we were trying to achieve

Decide whether settings should belong to the signed-in user or to the active workspace before adding more Settings UI controls.

### Feature / change being made

Documentation and model checkpoint for user-level versus workspace-level settings.

### Files changed

- [SETTINGS_MODEL.md](/Users/impero/song-review-app/SETTINGS_MODEL.md)
- [README.md](/Users/impero/song-review-app/README.md)
- [DATABASE.md](/Users/impero/song-review-app/DATABASE.md)
- [FEATURES.md](/Users/impero/song-review-app/FEATURES.md)
- [PERMISSIONS_MODEL.md](/Users/impero/song-review-app/PERMISSIONS_MODEL.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Theme colors are now documented as user-level settings.
- Workspace plan, billing, invites, members, role policy, and future shared branding are documented as workspace-level settings.
- `/api/settings` is explicitly documented as transitional because it is still keyed by `authorName`.
- Recommended future route split is `/api/profile/settings` for user preferences and `/api/workspace/settings` for workspace-owned settings.
- No database schema or app behavior changed in this slice.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-02 — Phase 2 Settings scope UI

### What we were trying to achieve

Start Phase 2 by making the Settings page clearly separate personal preferences from workspace-level administration.

### Feature / change being made

Settings UI copy and layout polish for personal theme, workspace settings, current role, and collaborator permissions.

### Files changed

- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [app/settings/settings.module.css](/Users/impero/song-review-app/app/settings/settings.module.css)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Renamed the color theme area to "Personal theme."
- Added copy clarifying that theme colors follow the signed-in user across workspaces.
- Added a workspace settings header with the active workspace name and current role.
- Added a permission summary for owners and members without adding editable role controls.
- Updated plan and collaborator section copy to clarify workspace scope.
- No persistence, schema, route, or permission behavior changed.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-02 — User-level profile theme settings

### What we were trying to achieve

Move personal theme persistence away from the legacy `authorName` key and onto a stable auth-user keyed model.

### Feature / change being made

User-level profile settings route, database migration, and compatibility fallback for legacy theme settings.

### Files changed

- [app/api/profile/settings/route.ts](/Users/impero/song-review-app/app/api/profile/settings/route.ts)
- [app/api/settings/route.ts](/Users/impero/song-review-app/app/api/settings/route.ts)
- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [lib/profileThemeSettings.ts](/Users/impero/song-review-app/lib/profileThemeSettings.ts)
- [migrations/20260502_profile_settings_up.sql](/Users/impero/song-review-app/migrations/20260502_profile_settings_up.sql)
- [migrations/20260502_profile_settings_down.sql](/Users/impero/song-review-app/migrations/20260502_profile_settings_down.sql)
- [API.md](/Users/impero/song-review-app/API.md)
- [DATABASE.md](/Users/impero/song-review-app/DATABASE.md)
- [FEATURES.md](/Users/impero/song-review-app/FEATURES.md)
- [SETTINGS_MODEL.md](/Users/impero/song-review-app/SETTINGS_MODEL.md)
- [PERMISSIONS_MODEL.md](/Users/impero/song-review-app/PERMISSIONS_MODEL.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Added `profile_settings`, keyed by `profiles.id` / auth user id.
- Added `/api/profile/settings` as the canonical personal theme settings route.
- Updated the Settings page to call `/api/profile/settings`.
- Kept `/api/settings` as a compatibility alias.
- Theme loading falls back to legacy `settings.user_identity` rows when no profile settings row exists or when the migration is not applied yet.
- Theme saving prefers `profile_settings` and falls back to legacy `settings` if the new table is unavailable.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.
- Unauthenticated `GET /api/profile/settings` and `GET /api/settings` returned `401 Unauthorized`.

---

## 2026-05-02 — Production profile settings migration checkpoint

### What we were trying to achieve

Complete Phase 2 step 4 by confirming the production database has the user-level `profile_settings` table required by `/api/profile/settings`.

### Feature / change being made

Production migration checkpoint and online verification handoff.

### Files changed

- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- User confirmed `migrations/20260502_profile_settings_up.sql` was applied in Supabase.
- Code still needs to be pushed and deployed before online theme save/load can be verified.
- Next manual verification is saving/loading personal theme settings online as Coris and Cat.

---

## 2026-05-02 — Member Settings view polish

### What we were trying to achieve

Complete Phase 2 step 6 by making the member view in Settings explain what members can do and why owner-only controls are absent.

### Feature / change being made

Member-facing Settings copy and non-editable access summary.

### Files changed

- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [app/settings/settings.module.css](/Users/impero/song-review-app/app/settings/settings.module.css)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Members now see a note that billing and plan changes are managed by the workspace owner.
- Collaborator section copy now differs for owners and members.
- Members now see a "What you can do" card explaining they can add songs, upload versions, comment, create actions, and manage song tasks.
- No route, schema, permission, or persistence behavior changed.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-02 — Permissions language final pass

### What we were trying to achieve

Complete Phase 2 step 7 by making owner/member permission language consistent across Settings and the permissions model.

### Feature / change being made

Copy and documentation clarification for member collaboration rights and owner-only destructive/admin controls.

### Files changed

- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [PERMISSIONS_MODEL.md](/Users/impero/song-review-app/PERMISSIONS_MODEL.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Settings now explicitly says members can add songs, upload versions, comment, create actions, and manage tasks.
- Settings now explicitly says song deletion, billing, invites, and member removal are owner-managed.
- Permissions matrix now marks collaborator/member song deletion as `No` rather than `Proposed no`.
- No route, schema, permission, or persistence behavior changed.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-02 — Settings layout overflow fix

### What we were trying to achieve

Fix the Settings page appearing oversized inside the app shell and prevent collaborator invite rows from spilling horizontally.

### Feature / change being made

Responsive Settings layout tightening for desktop and mobile QA.

### Files changed

- [app/settings/settings.module.css](/Users/impero/song-review-app/app/settings/settings.module.css)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Reduced Settings max width from `1400px` to `1240px` so it fits the shell content area better.
- Reduced page padding, card padding, section gaps, and heading/control sizes.
- Changed the personal settings grid to use a constrained side panel width.
- Made collaborator cards auto-fit and invite/member rows wrap instead of forcing horizontal overflow.
- Long invite/member text can now wrap within the card.
- No route, schema, permission, or persistence behavior changed.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-03 — Mobile personal theme layout fix

### What we were trying to achieve

Stop the Settings personalisation section from running off the page and being cut off on mobile.

### Feature / change being made

Phone-specific responsive layout for the personal theme controls.

### Files changed

- [app/settings/settings.module.css](/Users/impero/song-review-app/app/settings/settings.module.css)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Stacked color controls vertically on phone-width screens instead of keeping the desktop row.
- Constrained color text inputs to the card width.
- Changed preset buttons to a mobile-safe grid with a single-column fallback on very narrow screens.
- Stacked Save Theme and Reset controls vertically on mobile.
- Kept this as a CSS-only layout fix with no route, schema, permission, or persistence behavior changes.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-03 — Mobile collaborator row height fix

### What we were trying to achieve

Remove the large empty vertical space inside Current members and Pending invites rows on mobile.

### Feature / change being made

Mobile collaborator row sizing correction.

### Files changed

- [app/settings/settings.module.css](/Users/impero/song-review-app/app/settings/settings.module.css)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Reset collaborator row child flex sizing on tablet/mobile so rows use natural content height.
- Kept collaborator actions wrapping inside the row without forcing extra vertical space.
- Kept this as a CSS-only layout fix with no route, schema, permission, or persistence behavior changes.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-03 — Settings navigation and workspace rename polish

### What we were trying to achieve

Tidy the Settings/navigation UI and let workspace owners rename the active workspace from Settings.

### Feature / change being made

Settings UI polish and owner-only workspace name editing.

### Files changed

- [components/AppSidebar.tsx](/Users/impero/song-review-app/components/AppSidebar.tsx)
- [components/AppSidebar.module.css](/Users/impero/song-review-app/components/AppSidebar.module.css)
- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [app/settings/settings.module.css](/Users/impero/song-review-app/app/settings/settings.module.css)
- [app/api/workspace/settings/route.ts](/Users/impero/song-review-app/app/api/workspace/settings/route.ts)
- [API.md](/Users/impero/song-review-app/API.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- The left rail top icon is now the Dashboard/Home control instead of a separate music mark.
- The lower duplicate home nav item was removed.
- The Settings back link now uses a styled pill button treatment.
- Workspace owners can now rename the active workspace from Settings.
- Workspace rename saves through owner-only `PATCH /api/workspace/settings` to `accounts.name`.
- The slow Dashboard/Settings load report is documented as a later performance investigation, not changed in this UI pass.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-03 — Workspace image upload and switcher avatars

### What we were trying to achieve

Let workspace owners add a visual image alongside the workspace name so members can distinguish workspaces in the switcher.

### Feature / change being made

Owner-managed workspace image upload and workspace switcher image rendering.

### Files changed

- [app/api/workspace/settings/route.ts](/Users/impero/song-review-app/app/api/workspace/settings/route.ts)
- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [app/settings/settings.module.css](/Users/impero/song-review-app/app/settings/settings.module.css)
- [components/AppShell.tsx](/Users/impero/song-review-app/components/AppShell.tsx)
- [components/AppSidebar.tsx](/Users/impero/song-review-app/components/AppSidebar.tsx)
- [components/WorkspaceSwitcher.tsx](/Users/impero/song-review-app/components/WorkspaceSwitcher.tsx)
- [components/WorkspaceSwitcher.module.css](/Users/impero/song-review-app/components/WorkspaceSwitcher.module.css)
- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [lib/bootstrapAccount.ts](/Users/impero/song-review-app/lib/bootstrapAccount.ts)
- [lib/canonicalIdentity.ts](/Users/impero/song-review-app/lib/canonicalIdentity.ts)
- [lib/workspaces.ts](/Users/impero/song-review-app/lib/workspaces.ts)
- [migrations/20260503_workspace_images_up.sql](/Users/impero/song-review-app/migrations/20260503_workspace_images_up.sql)
- [migrations/20260503_workspace_images_down.sql](/Users/impero/song-review-app/migrations/20260503_workspace_images_down.sql)
- [API.md](/Users/impero/song-review-app/API.md)
- [DATABASE.md](/Users/impero/song-review-app/DATABASE.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Added `accounts.image_url` migration for workspace images.
- Added owner-only image upload through `POST /api/workspace/settings`.
- Workspace images upload to the existing public `song-images` bucket under `workspace-images/`.
- Bootstrap and workspace list responses now include workspace image URLs, with safe fallbacks if the migration is not applied yet.
- Workspace switcher rail and popup rows render the image when present and fall back to initials otherwise.
- Settings now shows an owner-only workspace image uploader beside the existing workspace rename controls.
- No song, invite, billing, or member permission behavior changed.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-03 — Settings load performance pass

### What we were trying to achieve

Reduce the Settings page's slow initial load by removing avoidable sequential API calls.

### Feature / change being made

Settings summary route and client load simplification.

### Files changed

- [app/api/settings/summary/route.ts](/Users/impero/song-review-app/app/api/settings/summary/route.ts)
- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [API.md](/Users/impero/song-review-app/API.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Added `GET /api/settings/summary` so Settings resolves canonical identity once.
- Settings now loads identity, workspace plan/name/image, personal theme, members, owner invites, and song count from one endpoint.
- Removed the Settings page's full `/api/dashboard` load, which was previously used only to count songs.
- Song count now uses a direct `songs` count query.
- Legacy fallback behavior remains in place for legacy sessions.
- No schema, permission, billing, invite mutation, or song behavior changed.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-03 — Dashboard first-paint performance pass

### What we were trying to achieve

Reduce the Dashboard's initial perceived load time without removing rich activity data.

### Feature / change being made

Fast dashboard summary endpoint with background hydration.

### Files changed

- [app/api/dashboard/summary/route.ts](/Users/impero/song-review-app/app/api/dashboard/summary/route.ts)
- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [API.md](/Users/impero/song-review-app/API.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Added `GET /api/dashboard/summary` for fast song and latest-version metadata.
- Dashboard now renders from summary first, then hydrates full activity/action data in the background.
- The full `/api/dashboard` endpoint remains the canonical rich dashboard data source.
- Existing action sidebar loading remains intact.
- No schema, permission, song mutation, comment, action, or billing behavior changed.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-04 — Member collaboration QA fixes

### What we were trying to achieve

Fix member collaboration failures found during QA and add the requested account-avatar and invite-acceptance polish.

### Feature / change being made

Member author constraint migration, upload error cleanup, Google avatar display, invite acceptance modal, and safer billing portal error handling.

### Files changed

- [migrations/20260504_relax_author_name_checks_up.sql](/Users/impero/song-review-app/migrations/20260504_relax_author_name_checks_up.sql)
- [migrations/20260504_relax_author_name_checks_down.sql](/Users/impero/song-review-app/migrations/20260504_relax_author_name_checks_down.sql)
- [DATABASE.md](/Users/impero/song-review-app/DATABASE.md)
- [lib/currentUser.ts](/Users/impero/song-review-app/lib/currentUser.ts)
- [lib/canonicalIdentity.ts](/Users/impero/song-review-app/lib/canonicalIdentity.ts)
- [app/api/versions/create/route.ts](/Users/impero/song-review-app/app/api/versions/create/route.ts)
- [app/api/billing/portal/route.ts](/Users/impero/song-review-app/app/api/billing/portal/route.ts)
- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [app/dashboard/dashboard.module.css](/Users/impero/song-review-app/app/dashboard/dashboard.module.css)
- [app/invite/[token]/InviteActions.tsx](/Users/impero/song-review-app/app/invite/[token]/InviteActions.tsx)
- [app/songs/[id]/upload/page.tsx](/Users/impero/song-review-app/app/songs/[id]/upload/page.tsx)
- [app/songs/[id]/versions/[versionId]/page.tsx](/Users/impero/song-review-app/app/songs/[id]/versions/[versionId]/page.tsx)
- [app/songs/[id]/versions/[versionId]/version.module.css](/Users/impero/song-review-app/app/songs/[id]/versions/[versionId]/version.module.css)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Added a migration to drop legacy `Coris`/`Al` author-name check constraints from version, thread, comment, action, and legacy settings authored fields.
- Version upload APIs and UI now convert object-shaped errors into readable messages instead of `[object Object]`.
- Google profile avatar URLs now flow through canonical identity.
- Dashboard now shows the signed-in user's avatar in the top-right header.
- Song/version page avatar now uses the Google profile image when available.
- Accepting an invite now lands on Dashboard with a confirmation modal explaining the workspace switch.
- Billing portal now returns a clearer stale Stripe customer error instead of the raw `No such customer` message.
- Invite email delivery was not changed; delivery still depends on Resend/domain configuration and should be verified separately.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-04 — Signed version playback URLs

### What we were trying to achieve

Fix member-uploaded versions opening successfully but failing playback with `Failed to fetch`.

### Feature / change being made

Workspace-checked signed audio URLs for version playback.

### Files changed

- [app/api/versions/[versionId]/route.ts](/Users/impero/song-review-app/app/api/versions/[versionId]/route.ts)
- [app/songs/[id]/versions/[versionId]/page.tsx](/Users/impero/song-review-app/app/songs/[id]/versions/[versionId]/page.tsx)
- [API.md](/Users/impero/song-review-app/API.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Version detail now returns a one-hour signed `audioUrl` after validating workspace access.
- The song/version page now prefers the signed playback URL instead of constructing a public storage URL client-side.
- Public URL fallback remains in place for compatibility.
- No upload, comment, action, billing, invite, or schema behavior changed.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-04 — Verify version audio objects

### What we were trying to achieve

Stop member-uploaded versions from landing on a version page that later fails playback with `Failed to fetch`.

### Feature / change being made

Storage-object verification for version playback and upload handoff.

### Files changed

- [app/api/versions/[versionId]/route.ts](/Users/impero/song-review-app/app/api/versions/[versionId]/route.ts)
- [app/songs/[id]/versions/[versionId]/page.tsx](/Users/impero/song-review-app/app/songs/[id]/versions/[versionId]/page.tsx)
- [app/songs/[id]/upload/page.tsx](/Users/impero/song-review-app/app/songs/[id]/upload/page.tsx)
- [API.md](/Users/impero/song-review-app/API.md)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Version detail now verifies that the audio object exists in the `song-files` bucket before returning a signed playback URL.
- Missing audio objects now surface as `audioMissing: true` so the UI can show a clear reupload message instead of trying to play a broken URL.
- Both version upload entry points now verify the uploaded object before navigating to the version page.
- Existing version rows whose storage object never uploaded will need the audio reuploaded.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-04 — Dashboard signed playback

### What we were trying to achieve

Fix the owner/member playback mismatch where a member-uploaded file could play for the owner but still failed for the member with `Failed to fetch`.

### Feature / change being made

Route Dashboard playback through the same signed, workspace-checked version audio path as the song/version page.

### Files changed

- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [app/songs/[id]/versions/[versionId]/page.tsx](/Users/impero/song-review-app/app/songs/[id]/versions/[versionId]/page.tsx)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Dashboard playback now fetches `/api/versions/[versionId]` and uses the returned signed `audioUrl`.
- Dashboard playback no longer builds direct public Supabase storage URLs from `file_path`.
- The song/version page no longer falls back to public storage URLs when the signed URL is missing.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-04 — Song page native playback fallback

### What we were trying to achieve

Fix member playback on the song/version page after Dashboard playback was confirmed working for the same member-uploaded file.

### Feature / change being made

Fallback from WaveSurfer's fetch/decode path to native browser audio playback when a signed URL can play through `<audio>` but WaveSurfer reports `Failed to fetch`.

### Files changed

- [app/songs/[id]/versions/[versionId]/page.tsx](/Users/impero/song-review-app/app/songs/[id]/versions/[versionId]/page.tsx)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- WaveSurfer remains the primary waveform player.
- If WaveSurfer fails with `Failed to fetch`, the page now starts playback via the underlying browser audio element.
- Native fallback keeps play/pause state, current time, duration, and marker seeking wired.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-04 — Dedicated song page audio fallback

### What we were trying to achieve

Fix the song page fallback appearing to play while producing no audible audio for member accounts.

### Feature / change being made

Use a dedicated native `Audio` element for the song page fallback instead of reusing WaveSurfer's internal media element after WaveSurfer has failed.

### Files changed

- [app/songs/[id]/versions/[versionId]/page.tsx](/Users/impero/song-review-app/app/songs/[id]/versions/[versionId]/page.tsx)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Native fallback now creates and plays a separate browser audio element, matching the Dashboard playback model more closely.
- The failed WaveSurfer media element is paused and disconnected before fallback playback starts.
- Reactive audio analysis now resets if playback switches to a different audio element.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-04 — Keep fallback audio out of analyser path

### What we were trying to achieve

Fix member song-page playback where the timer advanced but no sound was audible and no audio was visualised.

### Feature / change being made

Prevent the native fallback audio element from being routed into the song page reactive Web Audio analyser.

### Files changed

- [app/songs/[id]/versions/[versionId]/page.tsx](/Users/impero/song-review-app/app/songs/[id]/versions/[versionId]/page.tsx)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Native fallback audio now bypasses `ensureReactiveAudioGraph`.
- Any existing reactive `AudioContext` is closed before fallback playback starts.
- This keeps the fallback path closer to the Dashboard's working native audio playback.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-04 — Mobile dashboard sheet/player spacing

### What we were trying to achieve

Prevent the mini-player from covering the mobile dashboard song info sheet's `Open song` button.

### Feature / change being made

Lift the mobile bottom sheet above the active mini-player while preserving both controls.

### Files changed

- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [app/dashboard/dashboard.module.css](/Users/impero/song-review-app/app/dashboard/dashboard.module.css)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- The dashboard bottom sheet gets an extra class while playback is active.
- The active sheet now reserves mini-player height so `Open song` remains tappable.
- Comment notification email work is queued separately because the route already exists but needs configuration and notification-policy review.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-04 — Dashboard artwork playback targets

### What we were trying to achieve

Bring the main-branch mobile dashboard artwork playback interaction into the clean branch and clarify clickability on dashboard cards.

### Feature / change being made

Artwork-level dashboard playback, mobile EQ artwork treatment, centered desktop grid play buttons, and clickable-only pointer behavior for info overlays.

### Files changed

- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [app/dashboard/dashboard.module.css](/Users/impero/song-review-app/app/dashboard/dashboard.module.css)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Tapping/clicking song artwork now plays or pauses the latest version and stops row navigation when audio exists.
- Mobile hides the artwork play button and shows centered animated EQ bars while playing.
- Desktop grid play buttons are centered over artwork.
- Desktop overlay pills for assigned work and awaiting response are real buttons that deep-link to the relevant view.
- Static info overlay and expanded info panels now use default cursor behavior.
- `npx tsc --noEmit` passed.
- `git diff --check` passed.

---

## 2026-05-05 — Owner-controlled comment notification mode

### What we were trying to achieve

Give workspace owners a simple way to control who receives email notifications when a comment is posted, without building a full per-user preference system or @mention tagging.

### Feature / change being made

Owner-only notification mode toggle in Settings (workspace settings section), backed by a new `accounts.notification_mode` column and notification routing logic in the email notify route.

### Files changed

- [migrations/20260505_notification_mode_up.sql](/Users/impero/song-review-app/migrations/20260505_notification_mode_up.sql)
- [migrations/20260505_notification_mode_down.sql](/Users/impero/song-review-app/migrations/20260505_notification_mode_down.sql)
- [lib/bootstrapAccount.ts](/Users/impero/song-review-app/lib/bootstrapAccount.ts)
- [app/api/settings/summary/route.ts](/Users/impero/song-review-app/app/api/settings/summary/route.ts)
- [app/api/workspace/settings/route.ts](/Users/impero/song-review-app/app/api/workspace/settings/route.ts)
- [app/api/email/notify-thread/route.ts](/Users/impero/song-review-app/app/api/email/notify-thread/route.ts)
- [app/settings/page.tsx](/Users/impero/song-review-app/app/settings/page.tsx)
- [app/settings/settings.module.css](/Users/impero/song-review-app/app/settings/settings.module.css)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [public-mvp-roadmap.md](/Users/impero/song-review-app/public-mvp-roadmap.md)

### Notes

- Added `accounts.notification_mode` column with values `all_members` (default) or `owner_only`.
- `all_members`: every workspace member except the commenter receives an email.
- `owner_only`: only the workspace owner receives an email, regardless of who commented. If the owner is the commenter, no email is sent.
- The notify route reads `notification_mode` from the workspace before building the recipient list. Fallback is `all_members` if the column is missing (pre-migration environments).
- `PATCH /api/workspace/settings` now accepts `notification_mode` alongside `name`. At least one field is required.
- Bootstrap `WorkspaceRecord` now includes `notification_mode` with a safe `all_members` fallback.
- Settings summary route exposes `notification_mode` alongside plan.
- Settings UI: owner sees two selectable cards (Notify everyone / Notify owner only). Active mode is highlighted. Members see a read-only description of the current mode.
- `npx tsc --noEmit` passed.

---

## 2026-05-10 — Auth, email and invite flow fixes

### What we were trying to achieve

Complete the Phase 3 QA checklist — specifically get the member invite flow working end to end: invite email delivered, member signs in via Google, member lands in the shared workspace.

### Features / changes made

**1. Supabase client cookie format unification**
The server was writing session cookies via `@supabase/ssr` but the client-side Supabase client (`lib/supabase.ts`) was still using `createClientComponentClient` from the deprecated `@supabase/auth-helpers-nextjs`. The two packages use different cookie formats, so the client always saw no session after Google OAuth — causing the invite page to show "signed out" and loop. Updated `lib/supabase.ts` to use `createBrowserClient` from `@supabase/ssr`.

**2. Auth callback redirect chain fix**
The callback was redirecting through two server-side hops (callback → bootstrap → login). In incognito mode and some browsers, `Set-Cookie` headers on 307 redirect responses are not persisted before the browser follows the next hop, losing the session cookie. Simplified to a single redirect from callback directly to `/?google=success&redirectTo=...`.

**3. Invite email — Resend module-level instantiation bug**
`new Resend(process.env.RESEND_API_KEY)` was called at module level in the invite route. In Vercel serverless functions, `process.env` values are not reliably available at module init time — this produced a broken Resend client that silently accepted send calls but never delivered emails. Moved instantiation inside the `sendInviteEmail` function, matching the pattern used by the comment notification route.

**4. Verified sending domain — song-room.live**
Registered `song-room.live` domain and verified it in Resend (eu-west-1). Updated both invite and comment notification email routes to send from `noreply@song-room.live` instead of `onboarding@resend.dev`. This removes the Resend free-tier restriction that blocked sending to any email other than the account owner.

**5. Duplicate invite resend**
When sending an invite to an email that already had a pending invite, the route previously returned early with `duplicate: true` and silently skipped the email send. Now resends the email and returns `emailSent` status. UI updated to show appropriate message.

**6. Accepted invite auto-redirect**
When an authenticated user lands on an already-accepted invite URL, they were shown a dead-end "invite already used" page. Now detects authenticated state and redirects to dashboard with the `inviteAccepted` success message.

### Files changed

- `lib/supabase.ts`
- `app/auth/callback/route.ts`
- `app/api/workspace/invites/route.ts`
- `app/settings/page.tsx`
- `app/invite/[token]/page.tsx`
- `app/api/auth/bootstrap/route.ts`
- `lib/currentUser.ts`
- `UPDATE_LOG.md`
- `public-mvp-roadmap.md`

### Notes

- The `@supabase/ssr` vs `@supabase/auth-helpers-nextjs` cookie format mismatch was the root cause of multiple auth issues including the stale base64-eyJ cookie warnings in the browser console. Updating `lib/supabase.ts` resolves those warnings too.
- `song-room.live` is now the canonical sending domain for all app emails. If the domain is ever transferred or DNS changes, both email routes need updating.
- QA steps 1–7 now pass. Steps 8–18 pending.

---

## 2026-05-11 — Phase 4 Core Collaboration Polish

### What we were trying to achieve

Improve audio reliability, perceived responsiveness, mobile UX, and dashboard performance.

### Changes made

**1. Audio signed URLs → public URLs**
`/api/versions/[versionId]/route.ts` was generating 1-hour signed URLs for audio delivery. After expiry, playback silently failed. Switched to `getPublicUrl()` — no expiry risk, no cache collision. `song-files` bucket is public with unique file paths per version.

**2. Immediate play button feedback**
Version page play button now sets `isPlaying` optimistically on first tap — button flips to pause icon immediately rather than waiting 2 seconds for audio to buffer. Same pattern applied to dashboard artwork tap — EQ bars appear instantly on tap, paused/dimmed while buffering, animated at full opacity when playing.

**3. MediaSession next/previous track**
Version page: added `nexttrack`/`previoustrack` handlers wired to router navigation between versions. Fixes lock screen, car HUD, and Siri next/previous repeating the same track.
Dashboard: fixed stale closure in `skipTrack` — `queueIndexRef` now tracks current index so MediaSession handlers always have the correct position.

**4. Dashboard song caching — stale-while-revalidate**
Songs are now cached in `localStorage` per identity. On return visits, cached songs render instantly with no loading message. Fresh data fetches silently in the background. Also eliminated the sort-reorder flash caused by two sequential `setSongs` calls (summary endpoint then full endpoint).

**5. Faster version page load**
`setLoading(false)` now fires as soon as song+version data is ready (~1-1.5s). Threads, actions, and tasks load in the background after the page is visible, rather than blocking the initial render.

**6. SR loading animation**
Replaced plain "Loading this version…" text with a full-screen dark loading screen featuring animated SR monogram — white outline with pink stroke-dashoffset fill animation. Placeholder for real Song Room logo when asset is available.

**7. Mobile bottom nav on version page**
Added a fixed bottom nav bar (mobile only, `max-width: 700px`) to the song version page:
- `← Songs` button routes to `/dashboard`
- Workspace switcher grid icon opens `WorkspaceSwitcher` panel as a fixed overlay sheet
- Logout icon signs out and redirects to `/`
- Avatar circle routes to `/settings`
- Existing top `heroNav` bar hidden on mobile
- iOS Safari safe: `translateZ(0)` + `will-change: transform` for stable fixed positioning

**8. WorkspaceSwitcher mobile panel → overlay sheet**
Workspace switcher on mobile now opens as a fixed overlay with blurred backdrop instead of expanding inline and pushing content down. Tap backdrop to dismiss.

**9. Dashboard header hidden on mobile**
The `dashboard_header` (workspace name + avatar row) was rendering as a duplicate below the `AppShell` `mobileWorkspaceBar`. Hidden on mobile via CSS since the workspace bar covers both.

**10. Avatar in workspace bar**
Avatar circle added to the right of the Member/Owner pill in the `WorkspaceSwitcher` mobile trigger row. `avatarUrl` threaded through `AppShell` → `WorkspaceSwitcher`.

**11. Settings collaborator layout**
Invite input given proper height/padding/border styling. Pending invites column widened from `1.4fr` to `1.8fr` to prevent email addresses and action buttons from stacking into narrow single-character columns.

### Files changed

Too many to list individually — major files: `app/songs/[id]/versions/[versionId]/page.tsx`, `app/songs/[id]/versions/[versionId]/version.module.css`, `app/dashboard/page.tsx`, `app/dashboard/dashboard.module.css`, `app/api/versions/[versionId]/route.ts`, `components/WorkspaceSwitcher.tsx`, `components/WorkspaceSwitcher.module.css`, `components/AppShell.tsx`, `app/settings/settings.module.css`

### Notes

- Phase 3 QA all 18 items passing
- Phase 4 active — mobile UX and collaboration polish ongoing
- Real Song Room logo path can be dropped into `app/songs/[id]/versions/[versionId]/page.tsx` SR monogram SVG when asset is ready
- `song-room.live` verified in Resend — all emails now send from `noreply@song-room.live`

## 2026-05-16 — Phase 5 pricing model investigation and implementation plan

### What we were trying to achieve

Rethink the pricing model before going live with Stripe. The original two-tier model (Free/Paid) had no storage tracking, song count as a proxy for the real cost driver, and a single Stripe price ID. Phase 5 required deciding the right model, understanding cost implications, and producing a complete implementation plan before touching any code.

### Feature / change being made

Pricing model investigation and implementation plan — no code changed yet.

### Decisions made

- Model: storage-based pricing per workspace (flat rate, not per-seat)
- Tiers: Free / Pro / Studio
- Storage limits: 500MB free, 10GB Pro, 50GB Studio
- Collaborator limits: 3 free, 10 Pro, unlimited Studio
- Pricing: £0 / £9 per month / £19 per month with annual billing at roughly 20% discount
- Annual prices: Pro £86/year, Studio £190/year
- Hard cap on storage (not metered overages) — upload rejected when limit hit
- Song count limit removed entirely — storage is the real cost driver

### Key findings from investigation

- fileSize is received by the version create route but never written to the database — no file_size column exists on song_versions
- No version delete route exists — no decrement path needed yet, but must be noted for when delete is added later
- getStripePriceId() reads a single env var — needs to expand to four price IDs
- Webhook and activate routes both hardcode the free/paid union — full type system update required across all billing routes
- Settings page imports FREE_SONG_LIMIT and getSongLimitLabel — both being removed
- All billing routes need coordinated update — cannot be done piecemeal

### Files to be changed (planned, not yet implemented)

- migrations/20260516_phase5_storage_pricing_up.sql (new)
- migrations/20260516_phase5_storage_pricing_down.sql (new)
- lib/plans.ts — complete rewrite for three tiers and storage limits
- lib/stripe.ts — expand from one price ID to four (pro/studio x monthly/annual)
- app/api/versions/create/route.ts — storage enforcement and file_size_bytes write
- app/api/billing/checkout/route.ts — accept plan and interval, use correct price ID
- app/api/billing/activate/route.ts — resolve tier from Stripe price ID
- app/api/stripe/webhook/route.ts — resolve tier from price ID on subscription events
- app/api/settings/summary/route.ts — include storage_bytes_used in response
- app/api/workspace/plan/route.ts — support three tiers in dev toggle
- components/UpgradeModal.tsx — add storage limit type and copy
- app/settings/page.tsx — storage usage display and three-tier plan UI

### Notes

- No code has been changed — this entry records the planning phase only
- Implementation to begin after confirmed go-ahead on each step
- UPDATE_LOG and roadmap will be updated again after each confirmed working change

## 2026-05-16 — Phase 5 Step 1 & 2: Database migration and plans rewrite

### What we were trying to achieve

Apply the Phase 5 storage-based pricing schema to the database and rewrite the plans module to support three tiers.

### Feature / change being made

Database migration (run directly in Supabase) and complete rewrite of lib/plans.ts plus all downstream files that referenced the old free/paid binary or song count limits.

### Files changed

- `lib/plans.ts` — complete rewrite: three tiers (free/pro/studio), storage limits (500MB/10GB/50GB), collaborator limits (3/10/unlimited), formatStorageBytes, isStorageLimitReached, planRank, isPlanAtLeast, getPlanDisplayName. Song count limit removed entirely.
- `app/api/songs/create/route.ts` — removed song count enforcement entirely. Songs are no longer gated; storage is the limit.
- `lib/stripe.ts` — added getPlanForStripePriceId() which maps a Stripe price ID to a plan tier. Updated getPlanForStripeSubscriptionStatus return type.
- `app/api/stripe/webhook/route.ts` — updated plan type signatures throughout. handleCheckoutSessionCompleted and handleSubscriptionUpdated now resolve tier from price ID rather than hardcoding paid.
- `components/AppSidebar.tsx` — replaced plan === 'paid' with isPlanAtLeast(plan, 'pro').
- `app/dashboard/page.tsx` — replaced 'paid' plan reference with 'pro', replaced 'songs' limit type with 'storage'.
- `app/settings/page.tsx` — removed FREE_SONG_LIMIT and getSongLimitLabel imports, added storage helpers, updated all plan === 'paid' comparisons to use isPlanAtLeast.

### Database changes (applied directly in Supabase)

- Dropped old accounts_plan_check constraint
- Migrated existing plan = 'paid' rows to plan = 'pro'
- Added new constraint: plan IN ('free', 'pro', 'studio')
- Added accounts.storage_bytes_used BIGINT NOT NULL DEFAULT 0
- Added song_versions.file_size_bytes BIGINT

### Tests run

- npx tsc --noEmit — zero errors

### Notes

- Steps 3 onwards (storage enforcement in upload route, billing checkout/activate updates, settings UI storage bar, Stripe products) are next
- Version delete route does not exist yet — when added later it must decrement storage_bytes_used

## 2026-05-16 — Phase 5 Steps 3–11: Billing routes, storage enforcement, settings UI

### What we were trying to achieve

Complete all remaining Phase 5 code changes — billing checkout/activate, storage enforcement on upload, upgrade modal, settings storage bar, and three-tier dev toggle — before Stripe products are created.

### Feature / change being made

Full implementation of three-tier storage-based pricing across all relevant routes and UI. No Stripe products created yet — price IDs will be wired in once Stripe dashboard setup is complete.

### Files changed

- `lib/stripe.ts` — getStripePriceId() now accepts plan+interval, falls back to legacy STRIPE_PRICE_ID env var. getPlanForStripePriceId() maps price ID to tier.
- `app/api/billing/checkout/route.ts` — accepts { plan, interval } in request body. Uses correct price ID per tier. Guards against checking out for a plan already held or lower.
- `app/api/billing/activate/route.ts` — resolves plan tier from metadata written at checkout time. Writes 'pro' or 'studio' to accounts.plan instead of 'paid'.
- `app/api/stripe/webhook/route.ts` — subscription updated/completed events now resolve tier from price ID via getPlanForStripePriceId().
- `app/api/versions/create/route.ts` — checks storage_bytes_used + incoming file size against plan limit before issuing upload URL. Writes file_size_bytes to song_versions. Increments accounts.storage_bytes_used after successful insert.
- `app/api/workspace/plan/route.ts` — dev toggle now accepts free/pro/studio.
- `app/api/settings/summary/route.ts` — includes storage_bytes_used in workspace payload.
- `components/UpgradeModal.tsx` — added storage limit type with plan-aware copy. Added targetPlan prop. Checkout call now passes plan+interval.
- `app/settings/page.tsx` — storage usage bar (used/limit with colour warning at 90%), three-tier plan display using getPlanDisplayName, studio button in dev toggle, UpgradeModal receives targetPlan.
- `app/settings/settings.module.css` — storageBar and storageBarFill styles added.

### Tests run

- npx tsc --noEmit — zero errors

### Notes

- All price ID env vars (STRIPE_PRICE_PRO_MONTHLY, STRIPE_PRICE_PRO_ANNUAL, STRIPE_PRICE_STUDIO_MONTHLY, STRIPE_PRICE_STUDIO_ANNUAL) still need to be added to Vercel after Stripe products are created
- The old STRIPE_PRICE_ID env var remains as a fallback — safe to leave in place until new vars are confirmed working
- storage_bytes_used bootstrap reads use a cast because WorkspaceRecord type does not yet include the new column — safe at runtime since the column exists in DB
- When a version delete route is added later it must decrement storage_bytes_used

## 2026-05-18 — Phase 5: Pricing page and upgrade flow

### What we were trying to achieve

The upgrade button and limit modal were going straight to Stripe checkout with Pro monthly hardcoded — no plan selection, no tier comparison, no annual option. Users needed a proper place to see and choose between Free, Pro, and Studio before entering payment.

### Feature / change being made

New /upgrade page with side-by-side plan comparison and monthly/annual billing toggle. Both upgrade entry points (settings button and limit modal) now route to this page instead of going directly to Stripe.

### Files changed

- `app/upgrade/page.tsx` (new) — full pricing page with three-column plan grid, monthly/annual toggle, animated price switching, per-plan CTA buttons. Free CTA goes back. Pro and Studio CTAs call /api/billing/checkout with the correct plan and interval.
- `app/upgrade/upgrade.module.css` (new) — styles for pricing page using existing design tokens. Popular badge on Pro card, gradient CTAs, glassmorphism cards.
- `components/UpgradeModal.tsx` — simplified to a lightweight nudge. No longer calls checkout directly. Shows contextual copy (collaborator limit or storage limit) with a See plans button that routes to /upgrade.
- `app/settings/page.tsx` — Upgrade button now calls router.push('/upgrade') instead of hitting the checkout API directly. Removed startingCheckout state.
- `components/AppSidebar.tsx` — fixed hardcoded 'Paid' label. Sidebar now shows getPlanDisplayName(plan) and 'Active' caption for paid tiers.

### Tests run

- npx tsc --noEmit — zero errors

### Notes

- The /upgrade page handles both monthly and annual billing. Annual prices shown as per-month equivalent with total billed per year.
- Free plan CTA routes back rather than doing anything — safe for users who land on the page by mistake.
- Dashboard upgrade flow was already via UpgradeModal — no change needed there.

## 2026-05-18 — Upgrade page: differentiated tier copy

### What we were trying to achieve

The three plan cards on /upgrade looked identical — same number of bullet points, same feature set, only storage and collaborator numbers differed. The page needed each tier to feel genuinely distinct without adding arbitrary song count limits.

### Feature / change being made

Rewrote the plan feature lists to lead with what matters at each tier, added contextual notes beneath key features, and added priority support as a genuine Studio-only differentiator.

### Approach

Kept storage-based pricing (no song count limits added). Fixed the presentation instead:
- Free: clean, minimal list — honest about the limits, no oversell
- Pro: storage note calls out the 20x jump, collaborator note says 'Full band + guests'
- Studio: storage framed around use case (stems, multitracks), collaborators described as 'No ceiling, ever', priority support added as exclusive feature

Added featureNote sub-label styling (italic, tertiary colour) beneath qualifying features.

### Files changed

- `app/upgrade/page.tsx` — rewrote PLANS array with FeatureItem type supporting text + optional note field. Added featureNote rendering in JSX.
- `app/upgrade/upgrade.module.css` — added featureText and featureNote styles.

### Tests run

- npx tsc --noEmit — zero errors

### Notes

- Priority support on Studio is a commitment — flagged for awareness when support volume increases
- Song count limits were considered and rejected: storage is the real cost driver, song limits would frustrate users before they are genuinely invested

## 2026-05-18 — Settings page: full rebuild with subroute architecture

### What we were trying to achieve

The settings page was a single 1,200-line page with no clear hierarchy — theme customisation at the top, plan buried mid-page, collaborators and notifications blended together, identical wall of content for owners and members. Needed a clear, navigable structure with signposted sections.

### Feature / change being made

Complete rebuild of /settings as a subroute architecture with a fixed left nav and a shared data context bootstrapped once in the layout.

### Architecture decisions

- URL-based routing (/settings/workspace, /settings/plan, /settings/collaborators, /settings/appearance) — deep-linkable and back-button safe
- Shared SettingsProvider (lib/settingsContext.tsx) bootstraps data once in the layout, all section pages consume via useSettingsData / useSettingsActions — no redundant fetches on section switch
- Layout (app/settings/layout.tsx) owns the two-column shell, nav, AppShell wrapper, and UpgradeModal
- /settings/page.tsx redirects to /settings/workspace (owner) or /settings/appearance (member)
- Owner-only nav items (Workspace, Plan & Billing, Collaborators) hidden entirely from member nav
- Member experience: Workspace and Plan show concise read-only views; Collaborators shows their own access summary and the member list (read-only)
- Mobile: nav stacks vertically above content, nav items wrap into a horizontal row
- Permissions summary cards removed — contextual information folded into each section
- Appearance moved to bottom of nav (personal, secondary concern)

### Files created

- lib/settingsContext.tsx — SettingsProvider, useSettingsData, useSettingsActions, all shared types
- app/settings/workspace/page.tsx — workspace name, image, notification mode
- app/settings/plan/page.tsx — plan summary grid, storage bar, billing CTA, dev toggle
- app/settings/collaborators/page.tsx — invite, members list, pending invites, past invites
- app/settings/appearance/page.tsx — colour controls, presets, save/reset

### Files changed

- app/settings/layout.tsx — rewritten as two-column shell with left nav and SettingsProvider wrapper
- app/settings/page.tsx — rewritten as redirect-only (no UI)
- app/settings/settings.module.css — complete rewrite for new layout system

### Tests run

- npx tsc --noEmit — zero errors

## 2026-05-18 — Phase 5 marked complete, referral programme added to roadmap

### What we were trying to achieve

Mark Phase 5 (Pricing Review & Stripe Rollout) as complete following confirmation that all pricing code is deployed, Stripe products are live, price IDs are in Vercel, and the upgrade flow is working end to end. Add a referral programme as a new roadmap phase.

### Changes

- public-mvp-roadmap.md: Phase 5 status updated to Complete, all workstream items ticked
- public-mvp-roadmap.md: Phase 6.5 (Referral Programme) added with full spec — mechanic, database schema, API routes, UI, and open questions

### Referral model decided

- Reward trigger: referred user upgrades to any paid plan
- Reward: one month free on referrer's current plan, applied as a Stripe credit
- No reward for free-tier sign-ups
- One reward per referred user
- Referred user gets no discount at launch (can add later)
- Credits via Stripe customerBalanceTransactions — no custom billing logic needed

### No code changed — planning and documentation only


## 2026-05-20 — Proper RLS policies applied to all tables

### What we were trying to achieve

Supabase flagged a critical security alert: tables in the song-review-v2 project were publicly accessible because Row-Level Security was enabled but all policies used `USING (true)` — meaning any request with the project URL could read, edit, or delete all data without authentication.

### Feature / change being made

Replaced all blanket `Allow all USING (true)` policies with properly scoped RLS policies across all 11 tables. Policies are now gated on `auth.uid()` (Supabase Auth) and workspace membership via `account_members`.

### Policy logic per table

- **profiles / profile_settings** — users can only read and write their own row (`id = auth.uid()` / `user_id = auth.uid()`)
- **settings (legacy)** — any authenticated user; acceptable as a transitional table with no sensitive isolation requirement
- **accounts** — SELECT for any member; INSERT by creator; UPDATE/DELETE restricted to workspace owners
- **account_members** — SELECT for any member of the same workspace; INSERT/DELETE restricted to owners
- **songs / actions** — SELECT/INSERT/UPDATE for any workspace member; DELETE restricted to owners
- **song_versions / song_tasks** — SELECT/INSERT/UPDATE for any workspace member; DELETE restricted to owners
- **comment_threads / comments** — SELECT/INSERT for any workspace member (chained through song_versions → songs → account_members)

### Files added

- `migrations/20260520_rls_policies_up.sql` — idempotent migration: drops all existing policies by name before recreating, safe to re-run
- `migrations/20260520_rls_policies_down.sql` — rollback: restores blanket `Allow all` policies

### Notes for v2

- All API routes using the service role key bypass RLS by design and are unaffected
- The `settings` legacy table retains a permissive policy; once `profile_settings` fully replaces it this can be tightened
- Migration is idempotent — `DROP POLICY IF EXISTS` before every `CREATE POLICY` means it can be re-run safely if needed
- Confirmed working: login, dashboard, songs, versions, comments all functional after applying

## 2026-05-22 — Phase 6: Referral programme — full implementation

### What we were trying to achieve

Build the complete referral system: cookie-based attribution on signup, 50% off 3 months for referred users at checkout, 50% off one month per conversion for the referrer (up to 5 times), and a settings page showing link, history, and credits earned.

### Files created

- `migrations/20260522_phase6_referrals_up.sql` — referral_codes and referrals tables, generate_referral_code() Postgres function
- `migrations/20260522_phase6_referrals_down.sql` — rollback
- `lib/referrals.ts` — shared DB helpers: getOrCreateReferralCode, getReferralCodeByCode, attributeReferralOnSignup, getPendingReferralForAccount, markReferralConverted, markReferralRewarded. Constants: REFERRAL_REWARD_CAP (5), REFERRAL_COOKIE_NAME, REFERRAL_COOKIE_MAX_AGE.
- `app/api/referrals/code/route.ts` — GET, returns or creates the signed-in user's active referral code and shareable URL
- `app/api/referrals/summary/route.ts` — GET, returns referral stats, masked email history, and credit totals for the settings UI
- `app/r/[code]/route.ts` — public GET, validates code, drops httpOnly ref cookie, redirects to signup
- `app/settings/referrals/page.tsx` — settings section: referral link with copy button, rewards summary cards, referral history list, how-it-works steps

### Files changed

- `middleware.ts` — /r/ added to public paths (no auth redirect)
- `lib/bootstrapAccount.ts` — reads tsr_ref cookie on new account creation, calls attributeReferralOnSignup best-effort
- `app/api/billing/checkout/route.ts` — detects pending referral for monthly plan checkouts, applies STRIPE_REFERRAL_COUPON_ID silently, marks referee_coupon_applied
- `app/api/stripe/webhook/route.ts` — rewrote cleanly, added invoice.paid handler: marks conversion, cap check, applies Stripe customer balance credit to referrer, marks rewarded
- `app/settings/layout.tsx` — Referrals added to settings nav between Collaborators and Appearance
- `app/settings/settings.module.css` — referralCredit and howItWorksList styles added

### Referral model implemented

- Referrer reward: 50% off one month of their plan per conversion, max 5 rewards total. Applied as Stripe customer balance credit on invoice.paid (billing_reason: subscription_create).
- Referee reward: 50% off first 3 months on monthly plans. Applied as Stripe coupon at checkout. Annual plans pay full price — copy guides users toward monthly.
- Cap: soft cap of 5 rewards checked at reward time, not link-sharing time. Excess referrals marked ineligible with reason cap_reached.
- Self-referral protection, duplicate referral protection, and ineligible_reason field for all edge cases.
- reward_eligible_at set to now() at launch — schema ready to add a holding period later.
- Referrer must have a Stripe customer ID to receive credit. If not yet on a paid plan, referral left as converted for manual resolution.

### Stripe setup required

- Coupon created in Stripe: 50% off, repeating, 3 months, no customer-facing code. ID stored as STRIPE_REFERRAL_COUPON_ID in Vercel.
- Add invoice.paid to the webhook endpoint event list in Stripe dashboard.

### Tests run

- npx tsc --noEmit — zero errors
- Migration applied in Supabase: success, no rows returned

## 2026-05-22 — Phase 6: Referral programme implementation

### What we were trying to achieve

Build the complete referral infrastructure — database, API routes, cookie landing, webhook reward logic, checkout coupon, and settings UI.

### What was already built (discovered in repo)

- `lib/referrals.ts` — full helper library with getOrCreateReferralCode, attributeReferralOnSignup, getPendingReferralForAccount, markReferralConverted, markReferralRewarded
- `app/api/referrals/code/route.ts` — returns or creates referral code for signed-in user
- `app/api/referrals/summary/route.ts` — referral stats and history for settings UI
- `app/r/[code]/route.ts` — public landing route, drops httpOnly cookie, redirects to signup
- `lib/bootstrapAccount.ts` — already calling attributeReferralOnSignup on first sign-in
- `app/settings/referrals/page.tsx` — partially built

### What was added or completed this session

- `middleware.ts` — added /r/ to public routes so referral landing works for signed-out visitors
- `app/api/billing/checkout/route.ts` — detects pending referral for monthly plan checkouts, applies STRIPE_REFERRAL_COUPON_ID (50% off 3 months) silently. Annual plan checkouts excluded from coupon — referrer still earns credit but referee pays full annual price.
- `app/api/stripe/webhook/route.ts` — added invoice.paid handler. Fires only on billing_reason = subscription_create (first invoice). Finds pending referral for the account, checks 5-reward cap, looks up referrer's stripe_customer_id, applies Stripe customer balance credit via createBalanceTransaction, marks referral as rewarded. If Stripe credit fails, leaves status as converted for safe retry.
- `app/settings/referrals/page.tsx` — completed: referral link with copy button, 3-card reward progress summary, numbered how-it-works list, referral history with masked emails and status pills
- `app/settings/layout.tsx` — Referrals added to nav between Collaborators and Appearance (visible to all users, not owner-only)
- `app/settings/settings.module.css` — howItWorksList styles added
- `migrations/20260522_phase6_referrals_up.sql` — referral_codes and referrals tables, generate_referral_code() Postgres function. Applied in Supabase.
- `migrations/20260522_phase6_referrals_down.sql` — rollback migration

### Confirmed decisions

- Referrer reward: 50% off one month per conversion, max 5 rewards, applied as Stripe credit
- Referee reward: 50% off first 3 months on monthly plans only (Stripe coupon applied at checkout)
- Annual plan referees: no coupon (already saving ~20%), referrer still earns credit
- Reward trigger: invoice.paid with billing_reason = subscription_create (not checkout.session.completed)
- Holding period: none at launch, reward_eligible_at set to converted_at
- Credit cap: 5 rewards per referrer (soft cap checked at reward time)

### Required Stripe dashboard action

Add invoice.paid to the webhook endpoint event listeners in Stripe dashboard:
Developers -> Webhooks -> Song Review production billing webhook -> Edit -> add invoice.paid

### Environment variable required

STRIPE_REFERRAL_COUPON_ID must be set in Vercel with the coupon ID from the Stripe coupon created (50% off, repeating 3 months, no customer-facing code)

### Tests run

- npx tsc --noEmit — zero errors

## 2026-05-25 — Phase 6 complete: referral system smoke tested end to end

### What we tested

Full referral journey in Stripe test mode:

1. Referral link generated at /settings/referrals (TSR-Z3XUJ)
2. Incognito window — visited /r/TSR-Z3XUJ — redirected to login correctly, cookie dropped
3. Signed up with fresh Google account (consistencyisthechallenge@gmail.com)
4. Supabase confirmed referrals row written with status = pending
5. Visited /upgrade as referred user — Stripe checkout showed "Referral — 50% off first 3 months" coupon applied automatically, total due £4.50 instead of £9.00
6. Completed checkout with test card 4242 4242 4242 4242 — landed on "Welcome to Pro" screen
7. Stripe webhook delivered checkout.session.completed and invoice.paid — both 200 OK
8. Supabase confirmed referrals row updated to status = rewarded, rewarded_at populated, credit_amount_pence = 450

### Bug found and fixed during testing

The invoice.paid webhook handler assumed the referrer always has a stripe_customer_id. Free tier users who have never paid have no Stripe customer record. Fix: when stripe_customer_id is null on the referrer's account, create a Stripe customer for them at reward time, save the ID to accounts, then apply the credit. The credit sits on their Stripe balance and automatically reduces their first invoice when they eventually upgrade.

Additionally: in test mode the referrer's existing stripe_customer_id was a live mode ID (cus_UXclw1k4MnwmuG) invisible to the test Stripe API. This is expected test mode behaviour — in production both IDs would be live mode and the credit applies correctly.

### Files changed

- app/api/stripe/webhook/route.ts — handleInvoicePaid rewritten to create Stripe customer for free-tier referrers before applying credit

### Switched back to live mode after testing

All Vercel env vars restored to live mode values. Live mode customer ID restored in Supabase.

### Known items to address in later phases

- Welcome to Pro screen shows "Unlimited songs" and "Unlimited collaborators" — copy is incorrect for both tiers and the confetti animation needs work. Deferred to Phase 8 (Final Visual Polish).
- Dashboard nudge for free users (referral awareness banner) — deferred, can add post-launch.

---

## 2026-06-07

**What we were trying to achieve:**
Phase 7 — TSR v3 brand token swap across the entire clone-clean app.

**Feature / change:**
Full palette and font change from Pulse pink/purple branding to TSR v3 warm off-black and deep red.

**Files changed:**
- `styles/globals.css` — root token definitions rewritten: --color-primary #ff1493→#C0392B, --color-bg-darkest #0d0914→#0E0A0A, removed purple/cyan vars, border radius vars set to 0, Outfit font removed (DM Sans only), glassmorphism helpers removed
- `app/dashboard/dashboard.module.css` — 26 colour/radius substitutions
- `app/settings/settings.module.css` — 9 substitutions
- `app/songs/[id]/song.module.css` — 4 substitutions
- `app/songs/[id]/versions/[versionId]/version.module.css` — 34 substitutions
- `app/upgrade/upgrade.module.css` — 7 substitutions (already used CSS vars, just needed default update)
- `app/identify/identify.module.css` — 2 substitutions
- `app/page.module.css` — 4 substitutions
- `components/AppShell.module.css` — 1 substitution
- `components/UpgradeModal.module.css` — 1 substitution
- `components/WorkspaceSwitcher.module.css` — 2 substitutions
- `lib/settingsContext.tsx` — DEFAULT_THEME updated to TSR v3 values
- `app/settings/appearance/page.tsx` — Pulse preset updated to TSR v3 red/off-black

**Notes:**
- `lib/themeManager.ts` confirmed dead code (no imports anywhere) — left untouched
- Rounded corners removed throughout (border-radius: 0 on all non-avatar/non-circle elements)
- Glassmorphism purple gradients replaced with flat dark surfaces
- Pink/purple rgba values replaced with red rgba equivalents
- Pre-audit identified 122 hits across 14 files; all resolved
- Vercel will auto-deploy on push — check live site for any missed hardcoded values
- Phase 7 complete

---

## 2026-06-07 — Phase 7 follow-up fixes (confirmed working)

**What we were trying to achieve:**
Clean up remaining pink/purple/old-radius values missed in the initial Phase 7 token swap, and fix a build-breaking CSS syntax error.

**Changes made:**
- `app/dashboard/dashboard.module.css` — fixed spaced rgba(255, 20, 147) variants, removed border-radius: 999px pill shapes, fixed indigo rgba(99,102,241) status pill colours to TSR v3, fixed purple-dark card body background rgba(22,15,35) → off-black, fixed remaining #ff69b4 pink text (6 instances), fixed infoPanel and cardInfoOverlay dark purple backgrounds
- `app/settings/settings.module.css` — fixed spaced rgba(255, 20, 147) variants
- `app/songs/[id]/versions/[versionId]/version.module.css` — fixed border-radius: 999px pill shapes, purple rgba values, dark purple modal backdrop
- `app/identify/identify.module.css` — fixed radial gradient pink/cyan glows, dark purple backdrop
- `app/page.module.css` — fixed radial gradient pink/cyan glows, dark purple backdrop
- `app/upgrade/upgrade.module.css` — fixed purple rgba box-shadows
- `components/AppSidebar.module.css` — fixed sidebar rail background rgba(11,8,18) → off-black, plan pill gradient → flat surface, brand icon glow removed
- `components/UpgradeSuccessModal.module.css` — CRITICAL: rewrote cleanly to fix PostCSS build error caused by regex stripping multi-value background property and leaving orphaned gradient lines
- `components/AccountMenu.module.css` — border-radius cleanup
- `components/WorkspaceSwitcher.module.css` — pink rgba and border-radius cleanup

**Root cause of build failure:**
Regex-based gradient removal stripped the gradient from multi-value `background` shorthand properties, leaving orphaned comma-separated values on subsequent lines. PostCSS could not parse these as valid CSS. Fix: rewrote UpgradeSuccessModal.module.css from scratch with correct TSR v3 tokens.

**Lesson learned:**
For future CSS token swaps, always rewrite multi-value `background` properties explicitly rather than using regex to strip individual values from them. Validate with a CSS parser before committing.

**Status:** Build confirmed passing. Phase 7 complete.


---

## 2026-06-13 — Loading animation: SONG/ROOM Thunder letterforms

**What we were trying to achieve:**
Replace the temporary S+R placeholder loading animation with something properly branded. The S and R were hand-drawn bezier approximations that looked rough and did not match the TSR visual language.

**Feature/change:**
Loading animation on every page now shows SONG on one line and ROOM on the line below, using real Thunder BlackLC letterforms extracted from the font file. The draw animation is identical to the Create Together animation on the login screen (stroke-dashoffset with per-letter stagger) but at 50% of the size. The animation runs once and stays frozen (same fill=freeze behaviour as the login page).

**Files changed:**
- `app/songs/[id]/versions/[versionId]/page.tsx` — replaced the loading return block with new SONG/ROOM SVG
- `app/songs/[id]/versions/[versionId]/version.module.css` — removed old loadingLogoOutline, loadingLogoFill, keyframes fillUp, and loadingLabel rules; simplified loadingLogoWrap to width:170px; height:auto; overflow:visible
- `app/loading.tsx` — new file — root-level Next.js loading UI covering dashboard, settings, song page, and all other routes without their own loading.tsx

**Notes:**
- Letter paths derived from Thunder BlackLC OTF via fonttools SVGPathPen + TransformPen, scaled to match the login page coordinate space (upem=1000 scale=0.2, Y-flip + offset). Same transform as the existing wireframe paths.
- SVG viewBox 0 0 342.8 334 with SONG row at y=0 and ROOM row at y=144. Displayed at 170px wide via CSS.
- app/loading.tsx is a server component (no use client) so it renders on every route without hydration overhead.
- The Loading label text was removed as the letterforms are self-explanatory.

---

## 2026-06-22 — Cover art upload 500ing in production (confirmed working)

**What we were trying to achieve:**
Cover art uploads on the dashboard and song/version page were failing on `song-room.live` — image picked, nothing displayed afterward, `songs.image_url` stayed `null` in the database. No error was visible to the user.

**Investigation:**
- Confirmed via Vercel runtime logs that `POST /api/songs/upload-image` was returning `500` in production, with the failure originating in the Sharp resize step (before storage upload or the DB update ever ran) — consistent with the `image_url: null` Coris found in Supabase.
- Ruled out file format/corruption: the test file was a valid 138KB JPEG.
- Ruled out stale build cache: redeployed with "Use existing Build Cache" unticked, confirmed a genuinely clean `npm install`, error persisted unchanged.
- First attempted fix — marking `sharp` as a Next.js server external package (`experimental.serverComponentsExternalPackages`) — did not resolve it.
- Root-caused by running `next build` locally and inspecting the `.next/server/.../route.js.nft.json` trace manifest: Sharp's native `linux-x64` binary *was* being correctly bundled, ruling out a Next.js file-tracing problem entirely.
- Found the actual cause in Sharp's own loader source (`node_modules/sharp/dist/sharp.cjs`): `sharp >=0.33.0` added a runtime check requiring the host CPU to support the **x86-64-v2 microarchitecture** for its prebuilt linux-x64 binary. Vercel's serverless compute doesn't satisfy this check — a known, widely-reported issue (`lovell/sharp#3870`, `lovell/sharp#4543`, multiple Vercel community threads), and the production error text matched those reports verbatim.

**Root cause:**
`sharp@^0.35.1` (added in the 2026-06-07 image-resize commit) requires x86-64-v2 CPU instructions on its prebuilt Linux x64 binary, which Vercel's serverless functions don't support. This was the first time Sharp processing actually ran in production on `clone-clean`, so it isn't a regression of previously-working code — it failed from the point that dependency was added.

**Fix:**
- `package.json` — pinned `sharp` to `0.32.6` (last version before the x86-64-v2 requirement was introduced; same resize/jpeg/toBuffer API, no other code changes needed)
- `package-lock.json` — regenerated for the pinned version
- `next.config.js` — kept `experimental.serverComponentsExternalPackages: ['sharp']` as a harmless defensive addition (not the actual fix, but reasonable practice for native modules)
- `app/api/songs/upload-image/route.ts` — wrapped the Sharp call in its own try/catch, returning a clear `400` (bad/unsupported file) or `500` (processing unavailable) with a real message instead of a bare 500
- `app/dashboard/page.tsx`, `app/songs/[id]/versions/[versionId]/page.tsx` — surfaced upload failures to the user (`window.alert`) instead of failing silently with only a `console.error`

**Files changed:**
- `package.json`
- `package-lock.json`
- `next.config.js`
- `app/api/songs/upload-image/route.ts`
- `app/dashboard/page.tsx`
- `app/songs/[id]/versions/[versionId]/page.tsx`

**Before/after:**
- Before: image upload appeared to do nothing; `image_url` stayed `null`; no error shown anywhere.
- After: cover art uploads successfully on both dashboard and song/version page; any future upload failure (bad file, transient processing issue) now shows a visible message instead of failing silently.

**Tests run:**
- `npx tsc --noEmit` — passed
- `npx next build` — passed locally; confirmed via `.nft.json` that `sharp-linux-x64.node` (libvips 8.14.5) is correctly traced into the function bundle
- Confirmed working in production by Coris on `www.song-room.live` after deploy

**Notes for v2 consumer build:**
- Do not bump `sharp` past `0.32.x` on this project without first confirming Vercel has resolved the x86-64-v2 binary issue (check `lovell/sharp#3870` for status) — `^0.35.1` will silently break cover art and any other image-processing route again.
- The earlier "Restored build cache" / Next.js bundling theories were both investigated and ruled out before finding the real cause — see commit history (`7bff7b1`, `ec346a2`) for the full trail if this resurfaces in a different form.

---

## 2026-06-22 — Desktop dashboard grid card: duplicate "assigned to me" pill pushing icon row down (confirmed working)

**What we were trying to achieve:**
On the desktop dashboard, grid view, an "N assigned to me" (or "N actions") pill was appearing directly under the song artwork by default, below the "In progress" status badge. This pushed the divider, latest-version/comment-count row, and the icon row (info / rename / cover art / delete) further down the card. That info was meant to only appear inside the info overlay triggered by clicking the info (i) icon — not in the card's default static state.

**Root cause:**
`cardStatusRow` in the desktop grid card (`app/dashboard/page.tsx`) rendered the status pill *and* an unconditional `cardActionPill` (`getMetaPillLabel(song)` — "N assigned to me" / "N actions") whenever `song.unresolvedActionCount > 0`. This was a duplicate: the exact same information already renders correctly inside `cardInfoOverlay`'s `overlayAssignRow`, which is properly gated behind `isOverlayOpen` (the info icon toggle). The static copy in `cardStatusRow` should never have existed outside the overlay.

**Fix:**
Removed the duplicate `cardActionPill` block from `cardStatusRow` in the desktop grid card, leaving only the song status pill in the default view. The overlay (toggled by the info icon) remains the only place the assigned-to-me/awaiting-response pills and "Open work" count appear.

**Files changed:**
- `app/dashboard/page.tsx`

**Before/after:**
- Before: "N assigned to me" pill always visible under the artwork on any song with unresolved actions, inconsistently pushing the icon row to a different vertical position card-to-card.
- After: default grid card shows only title, status pill, divider, and the meta/comment row before the icon row — consistent height across cards. Assigned-to-me/awaiting-response info only appears when the info icon is clicked.

**Scope note:**
Desktop list view was checked and is unaffected — its equivalent meta pill renders inline on the title's metadata row (separator-delimited, not stacked), so it never pushed the icon row and wasn't part of this issue. No change made there.

**Tests run:**
- `npx tsc --noEmit` — passed
- `npx next build` — passed locally
- Confirmed working in production by Coris on `www.song-room.live` after deploy

---

## 2026-07-18 — Stage 1 code-review security hardening

### What we were trying to achieve

Close the highest-confidence authorization, information-disclosure, and unsafe image-processing gaps identified by the full `clone-clean` code review without changing storage architecture, framework versions, or database schema.

### Feature / change being made

First staged security hardening pass for comment notifications, action creation, and cover-art uploads.

### Files changed

- `app/api/actions/create/route.ts`
- `app/api/email/notify-thread/route.ts`
- `app/api/songs/upload-image/route.ts`
- `app/api/threads/create/route.ts`
- `app/api/threads/reply/route.ts`
- `app/dashboard/page.tsx`
- `app/songs/[id]/versions/[versionId]/page.tsx`
- `lib/internalRequestAuth.ts`
- `UPDATE_LOG.md`

### Notes

- Notification requests now require a short-lived server-generated HMAC signature and validate the comment, thread, version, song, actor membership, and workspace relationship before sending.
- Notification content is read from canonical database records; recipient email addresses and raw membership/profile data are no longer returned or logged.
- Action creation now proves that its source comment belongs to the selected song before the service-role client links or later exposes it.
- Cover-art processing now authenticates before multipart parsing, enforces a 5MB JPEG/PNG/WebP limit, caps decoded pixel count, and returns safe errors.
- Client-side cover-art pickers mirror the server constraints for faster feedback.

### Verification

- `npx tsc --noEmit --incremental false` — passed.
- `npm run build` — passed; the pre-existing `/api/auth/bootstrap` dynamic-render warning remains for a later stage.

---

## 2026-07-18 — Stage 2A schema reproducibility and Stripe idempotency

### What we were trying to achieve

Make the public-comments feature reproducible from migrations and prevent Stripe webhook retries or partial failures from applying referral credit more than once.

### Feature / change being made

Migration-backed database integrity and payment-webhook idempotency.

### Files changed

- `app/api/stripe/webhook/route.ts`
- `lib/referrals.ts`
- `migrations/20260718_public_comments_up.sql`
- `migrations/20260718_public_comments_down.sql`
- `migrations/20260718_stripe_webhook_idempotency_up.sql`
- `migrations/20260718_stripe_webhook_idempotency_down.sql`
- `UPDATE_LOG.md`

### Notes

- Added the missing song visibility columns, public comments table, validation constraints, index, RLS enablement, and service-role-only grants.
- Added an atomic Stripe event ledger that rejects concurrent/processed duplicates and permits failed or abandoned work to retry.
- Referral customer creation and balance credits now use deterministic Stripe idempotency keys.
- Failed Stripe or database writes now fail the webhook so Stripe can retry instead of silently marking incomplete work successful.
- The webhook temporarily falls back to Stripe operation-level idempotency if the ledger migration has not yet been applied, allowing a migration-first rollout.

### Verification

- `npx tsc --noEmit --incremental false` — passed.
- SQL was reviewed statically; no local PostgreSQL/Supabase CLI is available to execute the migrations against a disposable database.

---

## 2026-07-18 — Stage 2B version upload integrity

### What we were trying to achieve

Prevent quota bypass, unsafe object names, duplicate version numbers, inaccurate storage totals, and common orphan rows in the signed audio-upload flow.

### Feature / change being made

Two-phase version uploads with database-backed allocation and finalization.

### Files changed

- `app/api/versions/create/route.ts`
- `app/api/versions/[versionId]/finalize/route.ts`
- `app/api/versions/[versionId]/route.ts`
- `app/songs/[id]/upload/page.tsx`
- `app/songs/[id]/versions/[versionId]/page.tsx`
- `migrations/20260718_account_storage_schema_up.sql`
- `migrations/20260718_account_storage_schema_down.sql`
- `migrations/20260718_version_upload_integrity_up.sql`
- `migrations/20260718_version_upload_integrity_down.sql`
- `UPDATE_LOG.md`

### Notes

- Added the previously undocumented storage counter, version file-size column, and current free/pro/studio plan constraint to migration history.
- Version numbers are allocated while locking the parent song, eliminating concurrent count-plus-one races.
- Storage paths are generated server-side with random object IDs rather than embedding user-supplied filenames.
- File size and extension are validated before issuing a signed URL; the stored object is then inspected for actual size and audio content type.
- Storage usage and upload finalization are committed atomically after object verification and a second quota check.
- Failed client uploads attempt to remove their pending row/object, and pending versions cannot be played as completed uploads.
- Compatibility fallbacks keep the existing path working if application code reaches production before PostgREST has refreshed the new functions, but migration-first deployment remains required.

### Verification

- `npx tsc --noEmit --incremental false` — passed.
- SQL was reviewed statically; migration execution still requires a disposable Supabase/PostgreSQL environment.

---

## 2026-07-18 — Stage 3 dashboard and landing-page performance

### What we were trying to achieve

Reduce duplicate dashboard work, prevent cross-workspace cache reuse, and lower the landing page's initial network and per-frame rendering cost.

### Feature / change being made

Page-load, refresh, caching, query-index, and animation performance improvements.

### Files changed

- `app/api/auth/bootstrap/route.ts`
- `app/api/dashboard/route.ts`
- `app/dashboard/page.tsx`
- `app/page.tsx`
- `app/page.module.css`
- `migrations/20260718_dashboard_query_indexes_up.sql`
- `migrations/20260718_dashboard_query_indexes_down.sql`
- `UPDATE_LOG.md`

### Notes

- The dashboard response now includes its action list, removing the duplicate `/api/actions` request on initial load and focus refresh.
- Dashboard song/activity caches are scoped by user and workspace, expire after five minutes, remove the old unscoped keys, and are cleared for the current workspace on sign-out.
- Focus and visibility events within one second are coalesced so a tab return does not immediately issue the same reload twice.
- Added composite indexes matching the dashboard's workspace, version, action, thread, comment, and membership lookups.
- The landing page initially references one background image and preloads each next slide only when it is needed instead of causing all six to download at once.
- The equalizer uses 72 transform/opacity animations instead of 120 height/background writes, stops in hidden tabs, and renders a static reduced-motion variant.
- Auth bootstrap is now explicitly dynamic/no-store, removing the production-build static-generation warning and avoiding raw bootstrap errors in responses.

### Verification

- `npx tsc --noEmit --incremental false` — passed.
- `npm run build` — passed, and the previous `/api/auth/bootstrap` dynamic-server warning is gone.
- First-load JavaScript remained effectively flat: landing page 158kB before/after; dashboard 180kB → 181kB after adding scoped cache/action response handling.
- Static call-path inspection confirms initial/focus dashboard loading no longer calls `loadActions()` separately; it remains only for targeted action mutations.

---

## 2026-07-18 — Stage 4 accessibility and responsive resilience

### What we were trying to achieve

Remove the highest-confidence keyboard, focus, zoom, motion, form-label, and small-screen usability barriers identified during the code review without redesigning the interface.

### Feature / change being made

Standards-based accessibility and responsive hardening for authentication, menus, dialogs, workspace switching, and version uploads.

### Files changed

- `app/layout.tsx`
- `app/page.tsx`
- `app/page.module.css`
- `app/songs/[id]/upload/page.tsx`
- `components/AccountMenu.tsx`
- `components/UpgradeModal.tsx`
- `components/UpgradeSuccessModal.tsx`
- `components/WorkspaceSwitcher.tsx`
- `components/WorkspaceSwitcher.module.css`
- `lib/useDialogFocus.ts`
- `styles/globals.css`
- `UPDATE_LOG.md`

### Notes

- Restored browser pinch zoom and added a consistent visible keyboard-focus treatment.
- Added reduced-motion behavior for global CSS animation and the landing-page SVG headline.
- Authentication fields now have programmatic labels, status/error announcements, real terms/privacy links, and a mobile layout that can scroll when forms expand.
- Upgrade dialogs and the mobile workspace sheet now trap focus, close with Escape, and restore the prior focus target.
- The account menu supports keyboard entry, arrow-key navigation, Home/End, and Escape.
- The version upload drop zone is keyboard-operable, form controls are labelled, and upload errors are announced.
- Mobile sign-out uses a 44px target; tightly packed dashboard card actions retain their existing 24px target to avoid creating overlap at narrow widths.

### Verification

- `npx tsc --noEmit --incremental false` — passed.
- `npm run build` — passed; landing first-load JavaScript remains 158kB and dashboard remains 181kB.
- Headless Chrome at 1440×900 and 375×667 — home page returned 200 with no framework error overlay, labelled email/password fields rendered, keyboard focus had a visible 2px outline, and the expanded login/forgot-password flows had no horizontal overflow.
- Reduced-motion emulation rendered no SVG animation elements or running document animations.

---

## 2026-07-18 — Stage 5 supported framework, dependency, and response hardening

### What we were trying to achieve

Remove known dependency vulnerabilities, restore an executable lint check, and add safe baseline browser-response protections without combining the change with a React major upgrade or storage-privacy migration.

### Feature / change being made

Dedicated Next.js 15 security upgrade and compatibility checkpoint.

### Files changed

- `package.json`
- `package-lock.json`
- `next.config.js`
- `next-env.d.ts`
- `eslint.config.mjs`
- `app/icon.svg`
- Dynamic route handlers under `app/api/**/[parameter]/route.ts`
- `app/auth/callback/route.ts`
- `app/invite/[token]/page.tsx`
- `app/invite/[token]/InviteActions.tsx`
- `app/listen/[songId]/layout.tsx`
- `app/r/[code]/route.ts`
- `app/songs/[id]/page.tsx`
- `app/songs/[id]/versions/[versionId]/page.tsx`
- `app/privacy/page.tsx`
- `app/terms/page.tsx`
- `lib/currentUser.ts`
- `UPDATE_LOG.md`

### Notes

- Upgraded unsupported Next.js 14.2.35 to the supported 15.5.20 backport and migrated dynamic route parameters and cookie reads to the asynchronous request API.
- Kept React at 18.3.1, which Next.js 15.5 supports, so framework security work is not combined with a separate React major-version migration.
- Updated Supabase, Stripe, Wavesurfer, and Resend; removed the unused deprecated Supabase auth-helper package.
- Overrode Next.js's vulnerable PostCSS transitive version with patched PostCSS 8.5.10.
- Added ESLint 9 with the Next.js Core Web Vitals/TypeScript configuration. Existing explicit-`any` debt is reported as warnings so the new check is usable without an unrelated type refactor.
- Added `nosniff`, frame denial, strict referrer, limited browser permissions, and one-year HSTS headers; disabled the framework disclosure header. A restrictive CSP remains a separate report-only rollout because the app currently uses inline styles and external fonts/images.
- Replaced broken legal-page font URLs and added the missing application icon, eliminating their 404 requests.
- The supported Next.js runtime increases shared first-load JavaScript: landing 158kB → 175kB and dashboard 181kB → 193kB. This is recorded as a known security-versus-payload tradeoff for later measurement.

### Verification

- `npm audit` — 0 vulnerabilities (previously 1 moderate and 3 high across four vulnerable packages).
- `npm run lint` — passed with 46 existing warnings and 0 errors.
- `npx tsc --noEmit --incremental false` — passed.
- `npm run build` — passed on Next.js 15.5.20.
- Headless Chrome verified `/`, `/privacy`, and `/terms` at a 375×667 viewport with 200 responses, no framework error overlay, and no horizontal overflow.
- Runtime header inspection confirmed all configured security headers and confirmed `X-Powered-By` is absent.

---

## 2026-07-18 — Mandatory post-update handoff protocol

### What we were trying to achieve

Make every substantial implementation handoff tell the user exactly what they need to do, where to do it, how to verify it, when to stop, and what should happen next.

### Feature / change being made

Repository-level agent workflow and rollout-reporting protocol.

### Files changed

- `AGENTS.md`
- `UPDATE_LOG.md`

### Notes

- Added mandatory `Your Actions` and `Next Step` sections to every completed-task response.
- Added a major-update protocol that distinguishes code-complete, preview/staging, deployed, and production-complete states.
- Required exact external-service instructions, expected results, failure evidence, rollout order, rollback guidance, stop conditions, and explicit user/agent ownership.
- Required each handoff to end with one recommended next step and to verify external work before describing production as complete.

### Verification

- Documentation was reviewed against the existing required workflow and output format.
- No application code, schema, dependencies, environment variables, or deployment settings were changed.

---

## 2026-07-18 — Preview-safe notification email initialization

### What we were trying to achieve

Allow preview builds to compile when notification email delivery is intentionally not configured, while preserving the route's existing runtime skip behavior.

### Feature / change being made

Lazy Resend client initialization in the thread-notification API route.

### Files changed

- `app/api/email/notify-thread/route.ts`
- `UPDATE_LOG.md`

### Notes

- Resend 4 rejects a missing API key when its client is constructed. The notification route constructed that client at module scope, so Next.js failed while collecting route data before the existing missing-key fallback could run.
- The route now trims and validates `RESEND_API_KEY` before constructing the client only when an email is actually ready to send.
- Missing preview configuration continues to return the existing `missing-resend-api-key` skip response; configured environments keep the same delivery path.

### Verification

- `npm run lint` — passed with 46 existing warnings and 0 errors.
- `npx tsc --noEmit --incremental false` — passed.
- `RESEND_API_KEY= npm run build` — passed, including page-data collection for `/api/email/notify-thread`.

---

## 2026-07-18 — Preserve public listening during two-phase uploads

### What we were trying to achieve

Keep existing public song URLs playable while the upload-integrity migration introduces pending version rows.

### Feature / change being made

Finalized-version selection and response minimization for the public song endpoint.

### Files changed

- `app/api/public/song/[songId]/route.ts`
- `app/listen/[songId]/page.tsx`
- `UPDATE_LOG.md`

### Notes

- Public URLs remain keyed by song ID and the `song-files` bucket/path contract is unchanged.
- After the upload-integrity migration, the public endpoint ignores versions whose audio upload has not been finalized, so an interrupted upload cannot replace the last playable public version.
- A legacy query fallback keeps the endpoint compatible before the new column exists during the migration-first rollout.
- The public response now returns only the version fields used by the listener instead of exposing the complete database row and storage path.

### Verification

- `npm run lint` — passed with 46 existing warnings and 0 errors.
- `npx tsc --noEmit --incremental false` — passed.
- `RESEND_API_KEY= npm run build` — passed on Next.js 15.5.20.
- A read-only local production-server check against the currently configured pre-migration Supabase schema returned `200` for an existing public song, supplied an audio URL, exercised the missing-column fallback, and confirmed `file_path` was absent from the public response.

---

## 2026-07-25 — Double-post on thread replies (confirmed working)

**What we were trying to achieve:**
On the version page, hitting the reply send button posted the comment, but there was a network delay and no feedback that it was sending. Users (Coris) assumed it hadn't worked, clicked again, and the comment double-posted.

**Root cause:**
`submitReply` in the version page had no in-flight guard and its button was only disabled on empty text — so a second click during the request fired a second POST to `/api/threads/reply`. The new-thread path (`submitThread`) already guarded this with the `posting` state; replies didn't.

**Fix:**
Reused the existing `posting` state for replies: `submitReply` now early-returns if already posting, sets `posting` for the duration, disables the reply input and button, and shows "Posting…" in the reply row while sending. Added error handling with a toast on failure.

**Files changed:**
- `app/songs/[id]/versions/[versionId]/page.tsx`

**Before/after:**
- Before: rapid double-click on reply → two identical comments, no sending feedback.
- After: button + input disable on submit, "Posting…" shows, second click is ignored — one comment per submit.

**Tests run:**
- Vercel production build passed (deploy READY).
- Confirmed working in production by Coris.

---

## 2026-07-25 — Comment channel redesign: avatars + names, two-sided, reliable author identity (confirmed working)

**What we were trying to achieve:**
Comments rendered all in red and stacked on one side when two accounts talked, because "you vs them" was decided by a first-name string (`c.author === identity`) and both test accounts resolved to "Coris". Wanted a scalable channel that works from a 2-person back-and-forth to a 5-member band, identified by avatar (Google profile photo) + name, no per-person colour.

**Root cause:**
`comments` stored only an `author` name string (with `Coris`/`Al` hardcoded from email aliases), so identity collided and no stable per-user reference existed. `profiles` had no `avatar_url`, and only the live signed-in user carried a Google photo — other members' photos weren't persisted anywhere.

**Fix (schema + code):**
- SQL migration (run manually in Supabase, v2 project `hxtsuhmqrufcdplidtov`): added `profiles.avatar_url`, added `comments.author_user_id uuid references profiles(id)` + index, and best-effort backfilled `author_user_id` for existing Coris/Al comments by email alias.
- `bootstrapAccount.ts`: persist the Google `avatar_url` to `profiles` on sign-in (only when present, never overwrite with null).
- `threads/create` + `threads/reply`: stamp each new comment with `author_user_id`.
- `versions/[versionId]/threads` GET: return each comment's `author_user_id` and resolved `author_avatar_url` (batch profile lookup).
- Version page + CSS: avatar + name message rows, match "you" by `author_user_id === currentUserId` (falls back to name), neutral bubbles (dropped the red "own" fill), fixed an operator-precedence bug in the author label, grouped consecutive messages from the same sender, initials fallback avatar (and `onError` fallback if a photo fails to load). Mark-as-action button now sizes to content on both sides.

**Files changed:**
- `lib/bootstrapAccount.ts`
- `app/api/threads/create/route.ts`
- `app/api/threads/reply/route.ts`
- `app/api/versions/[versionId]/threads/route.ts`
- `app/songs/[id]/versions/[versionId]/page.tsx`
- `app/songs/[id]/versions/[versionId]/version.module.css`
- SQL migration run manually (profiles.avatar_url, comments.author_user_id + backfill)

**Before/after:**
- Before: two accounts both rendered as "Coris" in red, stacked on one side; no avatars.
- After: you on the right, others on the left, neutral bubbles, avatar (Google photo, initials fallback) + name per run; own-match by stable user id. Other members' photos populate as they next sign in; until then, initials.

**Notes for v2 consumer build:**
- Google avatar URLs (`googleusercontent.com`) load with `referrerPolicy="no-referrer"` to avoid 403s; keep that if the img tag is refactored or moved to `next/image`.
- Route reads/writes were written to tolerate the pre-migration schema, but the migration is now applied — new comments carry `author_user_id` going forward.

**Tests run:**
- Vercel production build passed (deploy READY) for each commit.
- Confirmed working in production by Coris across two accounts.

## 2026-07-25 — Mobile lock-screen next/prev replayed the same track (confirmed working)

**What we were trying to achieve:**
Playing a song from the dashboard list, then using the phone's lock-screen media controls: pressing "next" restarted the current track instead of advancing to the next song.

**Root cause:**
The dashboard player tracks the current queue position in two places — `queueIndex` (React state) and `queueIndexRef` (a ref). The on-screen controls read the state; the Media Session lock-screen `nexttrack`/`previoustrack` handlers read the ref (via `skipTrack`). `queueIndexRef` was only updated by auto-advance (`handlePlayerEnded`) and `skipTrack` itself — **not** by `playSong` when a user taps a song. So after a manual tap the ref was stale (typically one behind the real position), and `skipTrack('next')` computed `queueIndexRef.current + 1`, which landed on the currently-playing song and reloaded it. Auto-advance on the open page worked because it updates the ref.

**Fix:**
`playSong` now sets `queueIndexRef.current` alongside `setQueueIndex(...)`, keeping the ref in sync with state so the lock-screen handlers read the correct index.

**Files changed:**
- `app/dashboard/page.tsx`

**Before/after:**
- Before: lock-screen "next" after tapping a song → restarts the same track.
- After: lock-screen next/prev advance through the song queue correctly.

**Scope note:**
The queue is the songs list (next SONG, not next version) — behaviour was correct by design; only the index the lock-screen handlers read was stale.

**Tests run:**
- Vercel production build passed (deploy READY).
- Confirmed working on device by Coris.

## 2026-07-25 — Go-live: marketing homepage at song-room.live, login moved to /login (confirmed working)

**What we were trying to achieve:**
Point song-room.live at the marketing site while keeping the app on the same domain. Chosen topology: everything served by Vercel (root). `/` = marketing, `/login` = login, `/dashboard` etc. = app. The app and its Google/Supabase auth stay on song-room.live (no subdomain migration).

**Changes:**
- **Login moved:** `app/page.tsx` + `app/page.module.css` → `app/login/`. Login now lives at `/login`.
- **Marketing at `/`:** added `public/marketing.html` (production copy of the marketing page) + a `next.config.js` `beforeFiles` rewrite `{ source: '/', destination: '/marketing.html' }`. Production copy edits vs the main-branch wireframe: removed `noindex`, canonical + og:url → `https://song-room.live/`, CTAs `login-v17.html` → `/login`, favicon/apple-touch and Be-Kind.mp4/poster → absolute GitHub Pages URLs.
- **Middleware:** `/login` and `/marketing.html` added to public routes; unauthenticated redirect target changed from `/` to `/login`; `/blog` whitelisted as public (ready for the SEO engine).
- **Login-link repoints:** all client-side `'/?redirectTo='` → `'/login?redirectTo='` in `app/songs/[id]/versions/[versionId]/page.tsx` (x2), `app/songs/[id]/upload/page.tsx` (x2), `app/dashboard/page.tsx`, `lib/useProtectedRoute.ts`, `lib/settingsContext.tsx`; `app/identify/page.tsx` unauth push → `/login`. Sign-out flows (`window.location.assign('/')`) left as-is → now land on the marketing home.
- **OAuth post-auth redirect base:** `app/auth/callback/route.ts` (x3) and `app/api/auth/bootstrap/route.ts` (x3) built `new URL('/', …)` with `google=success` — pointed at the old login at `/`. Changed to `/login` so the login page's session-sync handler runs and forwards to the requested route.
- **Build fix:** `app/auth/reset-password/page.tsx` imported the login CSS via `../../page.module.css`; updated to `../../login/page.module.css` after the move.

**Root cause of the two issues hit during cutover:**
- First build ERROR: reset-password shared the login page's CSS module by relative path; moving the login file broke it. (Production never changed — the failed build didn't deploy.)
- Google login landed on marketing: the OAuth callback still redirected to `/` (now static marketing) instead of the login page that completes the session sync. Fixed by repointing callback + bootstrap to `/login`.

**Files changed:**
- `app/login/page.tsx`, `app/login/page.module.css` (moved), removed `app/page.tsx` + `app/page.module.css`
- `public/marketing.html` (new)
- `next.config.js`, `middleware.ts`
- `app/auth/callback/route.ts`, `app/api/auth/bootstrap/route.ts`
- `app/auth/reset-password/page.tsx`
- `app/songs/[id]/versions/[versionId]/page.tsx`, `app/songs/[id]/upload/page.tsx`, `app/dashboard/page.tsx`, `app/identify/page.tsx`, `lib/useProtectedRoute.ts`, `lib/settingsContext.tsx`

**Before/after:**
- Before: `song-room.live/` = login page (Next app); no public marketing; blog assumed to be served by GitHub Pages.
- After: `song-room.live/` = indexable marketing page (canonical song-room.live), `/login` = login, protected routes → `/login?redirectTo=…`, Google + email login land on the dashboard, `/blog` pre-cleared for the SEO engine to publish into `public/blog`.

**Notes for the marketing operating system / SEO engine (PR #3):**
- Production host for song-room.live is now Vercel (clone-clean), not GitHub Pages. The marketing source of truth is `public/marketing.html` on clone-clean; the main-branch wireframe is now only a preview.
- The blog must be served by Vercel: SEO engine should output to `public/blog` and open PRs against `clone-clean` (not main). `/blog` is already whitelisted in middleware. Fix blog nav links (brand → `/`, CTA → `/login`); keep canonical `https://song-room.live/blog/…` and `SITE_URL`.
- Open: apex vs www — song-room.live 308-redirects to www.song-room.live while canonical is set to the apex; alignment still to be decided.

**Tests run:**
- Vercel production builds passed (deploys READY) for each commit.
- Verified live: `/` serves marketing (indexable), `/login` serves login, `/dashboard` logged-out → `/login?redirectTo=%2Fdashboard`, `/auth/callback` (no code) → `/login?...`, and Google login confirmed reaching the dashboard by Coris.

---

## 2026-07-30 — Refresh staged review against current clone-clean

### What we were trying to achieve

Bring the staged code-review PR up to date with the current `clone-clean` branch before applying its database migrations to the new Supabase staging environment.

### Feature / change being made

Base-branch reconciliation and newly published runtime dependency security patches.

### Files changed

- `package.json`
- `package-lock.json`
- `UPDATE_LOG.md`
- Current `clone-clean` changes merged into `codex/staged-code-review-fixes`

### Notes

- Preserved both sides of the appended update log while merging the current base branch; all application-code changes merged automatically.
- Updated the supported Next.js 15 line to a patched 15.5.21-or-newer release (resolved to 15.5.22), Sharp to 0.35.3, and PostCSS to 8.5.18.
- Added a Node.js 20.9-or-newer engine requirement because Sharp 0.35 requires that runtime.
- Forced Next.js's optional Sharp dependency to the same patched 0.35.3 version so the vulnerable nested copy is not installed.
- The remaining full-audit findings are confined to ESLint's development-only legacy glob stack. Forcing its patched major glob dependency breaks ESLint's import contract, so that toolchain migration remains separate from runtime security.

### Verification

- `npm audit --omit=dev` — 0 vulnerabilities.
- `npm run lint` — passed with 48 warnings and 0 errors.
- `npx tsc --noEmit --incremental false` — passed.
- Production build — passed on Next.js 15.5.22 with placeholder build-time service credentials.
- Full `npm audit` — 9 high-severity development-only findings in the ESLint/minimatch/brace-expansion chain; no production dependencies affected.

---

## 2026-08-01 — Align collaborator limits across pricing tiers

### What we were trying to achieve

Make the collaborator offer consistent across the public pricing page, in-app upgrade flow, and server-side plan enforcement: Free supports up to 5 collaborators, while Pro and Studio support unlimited collaborators.

### Feature or change

Pricing tier and collaborator-limit alignment.

### Changed files

- `lib/plans.ts` — changed the canonical limits to 5 collaborators on Free and unlimited on Pro and Studio; simplified the limit message to the only capped plan.
- `app/upgrade/page.tsx` — updated the Free and Pro pricing-card collaborator copy.
- `public/marketing.html` — updated the public pricing cards to show 5 collaborators on Free and unlimited collaborators from Pro.
- `public-mvp-roadmap.md` — recorded the agreed collaborator policy in the queued plan-gating specification.
- `UPDATE_LOG.md` — documented this change.

---

## 2026-08-07 — Beta feedback: database layer (beta_feedback table)

### What we were trying to achieve

Lay the foundation for open-beta feedback capture and the Founding Tester reward programme ahead of the song-room.live launch. This slice creates only the database table; the `/api/feedback` route and the banner + feedback FAB UI are the next slices.

### Feature / change being made

New `beta_feedback` table on the v2 consumer Supabase project (`hxtsuhmqrufcdplidtov`). One row per submission; the table doubles as the triage queue (`status`) and the Founding Tester reward ledger (`reward_*` columns).

### Files changed

- [migrations/20260807_beta_feedback_up.sql](/Users/impero/song-review-app/migrations/20260807_beta_feedback_up.sql)
- [migrations/20260807_beta_feedback_down.sql](/Users/impero/song-review-app/migrations/20260807_beta_feedback_down.sql)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Migration written by Claude, run manually by Coris in the Supabase SQL Editor against the v2 project. Confirmed run successfully.
- RLS enabled deny-all (no policies): anon/authenticated cannot read or write; the service-role client used by `/api/feedback` bypasses RLS. Public feedback is write-only through the API.
- `message` has a DB-level length floor (10–2000 chars) so low-effort junk can't land.
- `ip_hash` stores sha256(ip + salt) for per-IP rate limiting of logged-out submissions; the raw IP is never stored. Requires a `FEEDBACK_IP_SALT` env var when the API route is built.
- Reward is two-phase: `reward_eligible` is set on admin approval during beta (issues nothing); unique Stripe promo codes (coupon `founding_tester_6mo`) are batch-issued at launch when plan gating (Phase 10) ships.
- Founding Tester cap = 100, enforced in the admin approval route (count of `reward_eligible = true`), not as a DB constraint, so the ceiling can be raised without a migration.
- Next slices: `/api/feedback` route (honeypot, length + rate-limit guards), then the permanent beta top banner and the position-flipping feedback FAB/panel.

---

## 2026-08-07 — Beta feedback: submission route (/api/feedback)

### What we were trying to achieve

Give the beta banner and feedback FAB something to post to: a public submission endpoint that writes into the `beta_feedback` table with anti-spam guards, and without emailing the admin on every submission (the table is the triage queue).

### Feature / change being made

New `POST /api/feedback` route on the public build. Validates a submission, rate-limits it, captures silent context, and inserts one `beta_feedback` row.

### Files changed

- [app/api/feedback/route.ts](/Users/impero/song-review-app/app/api/feedback/route.ts)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Confirmed working: production build READY (commit `d2e502d`) plus live smoke tests — short message → 400, bad type → 400, honeypot filled → 200 with no DB write. None of the tests wrote a row.
- Guards: honeypot (hidden `website` field → silent fake success), message length 10–2000, type allowlist (bug|idea|other), and a per-identity rate limit of 5/hour (by `user_id` when logged in, else by salted IP hash).
- Logged-out submitters must supply an email; logged-in users are resolved via `getCurrentAuthenticatedUser()` (session).
- Silent context captured: `page_url`, `user_agent`, `viewport` (from client), plus `app_version` from `VERCEL_GIT_COMMIT_SHA` and a salted `ip_hash` (needs `FEEDBACK_IP_SALT` — now set in the clone-clean Vercel project).
- Uses the shared module-level `supabaseServer` (service-role) client, matching repo convention. No admin email is sent — feedback is reviewed from the `beta_feedback` table.
- Next: the permanent beta top banner and the feedback FAB + panel that POST here (FAB flips bottom-left on the waveform/player route); then the admin triage/approve action (sets `reward_eligible`, cap 100); then launch-time batch issue of `founding_tester_6mo` Stripe codes.

---

## 2026-08-07 — Beta feedback: banner + FAB/panel UI

### What we were trying to achieve

Surface the beta context and a one-tap feedback path in the live app, wired to `/api/feedback`, without disrupting the public artist-share experience.

### Feature / change being made

Two client components: an app-wide feedback FAB + panel, and a permanent beta banner scoped to the authenticated shell.

### Files changed

- [components/BetaFeedback.tsx](/Users/impero/song-review-app/components/BetaFeedback.tsx)
- [components/BetaFeedback.module.css](/Users/impero/song-review-app/components/BetaFeedback.module.css)
- [components/BetaBanner.tsx](/Users/impero/song-review-app/components/BetaBanner.tsx)
- [components/BetaBanner.module.css](/Users/impero/song-review-app/components/BetaBanner.module.css)
- [app/layout.tsx](/Users/impero/song-review-app/app/layout.tsx) (mount FAB app-wide)
- [components/AppShell.tsx](/Users/impero/song-review-app/components/AppShell.tsx) (mount banner in content)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Confirmed: production build READY (commit `8654b64`); FAB verified rendering on `/login`; banner correctly absent on login/public; Coris confirmed the visual in the authenticated shell.
- FAB mounted in root layout → appears on all app-router pages (login, dashboard, listen, songs). Flips to bottom-left on the `/songs/[id]/versions/[versionId]` player route to clear the transport. The static landing page at `/` (served from `public/`) is outside the app router, so no FAB there.
- Banner mounted as the first child of AppShell content → authenticated shell only; NOT on public `/listen`, login, or the marketing surface. Straw `#F0E48C` (no global token exists — kept local), black text, hard bottom border, zero radius. Sticky on desktop, static on mobile (avoids colliding with the sticky mobile workspace bar). Spans the content column, not across the 76px sidebar rail.
- Banner "send us feedback →" link and the FAB open the same panel via a window CustomEvent (`song-room:open-feedback`) — no app-wide context provider needed.
- Panel: Bug/Idea/Other chips, message textarea, honeypot, and progressive email disclosure (email field appears only when the API signals it's needed, i.e. logged-out submitters). Posts to `/api/feedback`.
- No admin email on submission, by design — feedback is reviewed from the `beta_feedback` table / the upcoming admin triage view.

---

## 2026-08-07 — Beta banner on front-door surfaces (login + marketing)

### What we were trying to achieve

Make open-beta status visible to logged-out visitors — on the marketing landing page and the login page — so people know it's beta before they sign in. The artist-share `/listen` surface is deliberately left clean.

### Feature / change being made

Added the beta banner to the two front-door surfaces, with different mounts because they're built differently.

### Files changed

- [app/login/page.tsx](/Users/impero/song-review-app/app/login/page.tsx)
- [app/login/page.module.css](/Users/impero/song-review-app/app/login/page.module.css)
- [public/marketing.html](/Users/impero/song-review-app/public/marketing.html)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Confirmed by Coris on desktop + mobile after a mobile-overlap fix.
- Login: BetaBanner added as a new first grid row (`grid-template-rows` gained a row). On mobile the login page abandons the grid for absolute positioning, so the banner wrapper is pinned `position:absolute; top:0; z-index:3` and the nav dropped to `top:35px` to avoid overlap (this was the mobile bug Coris caught).
- Marketing (static `public/marketing.html`): informational straw strip (BETA pill + "open beta" message), fixed at `top:0`, with the fixed nav moved from `top:0` to `top:34px`. No feedback link there — the app FAB/panel doesn't run on the static page; can be linked to `/login` later if wanted.
- Banner still NOT shown on `/listen` (artist-share) — intentional.
- Commits: `d60949bd` (add), `ac376690` (mobile fix).

---

## 2026-08-07 — Admin beta-feedback triage view (/admin/feedback)

### What we were trying to achieve

Give the creator a place to read incoming beta feedback and approve quality submissions, with approval doubling as the Founding Tester reward gate — no per-submission emails.

### Feature / change being made

An `ADMIN_EMAILS`-gated triage page plus two admin API routes.

### Files changed

- [lib/isAdmin.ts](/Users/impero/song-review-app/lib/isAdmin.ts)
- [app/api/admin/feedback/route.ts](/Users/impero/song-review-app/app/api/admin/feedback/route.ts)
- [app/api/admin/feedback/[id]/route.ts](/Users/impero/song-review-app/app/api/admin/feedback/%5Bid%5D/route.ts)
- [app/admin/feedback/page.tsx](/Users/impero/song-review-app/app/admin/feedback/page.tsx)
- [app/admin/feedback/FeedbackTriage.tsx](/Users/impero/song-review-app/app/admin/feedback/FeedbackTriage.tsx)
- [app/admin/feedback/feedback.module.css](/Users/impero/song-review-app/app/admin/feedback/feedback.module.css)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)

### Notes

- Confirmed working by Coris — the triage view renders live feedback with the cap counter, filters, and Approve/Reject/Spam.
- Gate: `ADMIN_EMAILS` env var (comma-separated, case-insensitive), checked in the page (`notFound()` for non-admins) and both API routes (404). Deny-all if unset. Auth middleware also redirects anon → `/login?redirectTo=/admin/feedback`. Verified anon denied (307/404), admin allowed.
- **`ADMIN_EMAILS` must match the user's SESSION email exactly.** Coris's is `corisleachman@googlemail.com`; set both the `@googlemail.com` and `@gmail.com` variants if unsure (Google alias). A temporary diagnostic page was used to surface the session email, then removed.
- GET lists `beta_feedback` (status filter: new/approved/rejected/spam/all) plus a "Founding Testers N/100 eligible" counter. PATCH `approve` sets `status=approved`, stamps `reviewed_at/by`, and sets `reward_eligible=true` only while under the 100 cap (past the cap it approves without a slot). Reject/Spam set status only.
- No Stripe code issuance here — approval only flags `reward_eligible`. Unique `founding_tester_6mo` code issuance is the launch-time batch job (Phase 10).
- Commits: `26a54aff` (build), `66312cec` (temp diagnostic), `d770fedd` (diagnostic removed).

This completes the open-beta feedback + Founding Tester capture workstream for the beta phase; the remaining reward issuance is gated to Phase 10 (plan gating).

---

## 2026-08-09 — Fix: status dropdown in desktop card (grid) view

### What we were trying to achieve

Backlog bug: in desktop card/grid view, the track status dropdown (writing / in progress / mixing / mastering / finished) was missing — it only appeared in list view.

### Feature / change being made

Ported the list-view status `<select>` into the grid card, then dropped the read-only pill so grid matches list (dropdown only).

### Files changed

- [app/dashboard/page.tsx](/Users/impero/song-review-app/app/dashboard/page.tsx)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md)
- [PRODUCT_BACKLOG.md](/Users/impero/song-review-app/PRODUCT_BACKLOG.md)

### Notes

- Root cause: the grid branch of the song card rendered only a read-only `.cardStatusPill`; the status `<select>` existed solely in the list branch (and the info sheet). Not a styling bug — the control was never added to grid.
- Fix: reused the existing `updateSongStatus` handler + `SONG_STATUS_VALUES` + `.cardStatusSelect` in the grid `.cardStatusRow`. Then removed the pill span and the now-unused `statusPillClass` helper so the build stays clean.
- Confirmed working by Coris (dropdown changes status in card view; wanted the pill dropped). Commits: `b9c03461` (add dropdown), `be268dce` (drop pill).

---

## 2026-08-09 — Feature: per-user audio visualizer toggle

### What we were trying to achieve

Backlog: let users turn off the reactive audio visualizer on the song player, as a persisted per-user preference in Settings.

### Feature / change being made

A per-user `visualizer_enabled` preference (in `profile_settings`), a dedicated API, an Appearance toggle, and player gating.

### Files changed

- [migrations/20260809_profile_settings_visualizer_up.sql](/Users/impero/song-review-app/migrations/20260809_profile_settings_visualizer_up.sql) / `_down.sql` (run 2026-08-09)
- [app/api/profile/visualizer/route.ts](/Users/impero/song-review-app/app/api/profile/visualizer/route.ts) (new)
- [app/settings/appearance/page.tsx](/Users/impero/song-review-app/app/settings/appearance/page.tsx)
- [app/songs/[id]/versions/[versionId]/page.tsx](/Users/impero/song-review-app/app/songs/%5Bid%5D/versions/%5BversionId%5D/page.tsx)
- [UPDATE_LOG.md](/Users/impero/song-review-app/UPDATE_LOG.md) / [PRODUCT_BACKLOG.md](/Users/impero/song-review-app/PRODUCT_BACKLOG.md)

### Notes

- Confirmed working by Coris (toggle saves; player honours it).
- `profile_settings` gained `visualizer_enabled BOOLEAN NOT NULL DEFAULT true` (migration run in the public DB `hxtsuhmqrufcdplidtov`).
- Dedicated `/api/profile/visualizer` GET/POST, kept separate from the theme system. The POST re-loads the user's current theme and includes it in the upsert, so a first-time row gets correct colours and existing rows are never altered.
- Player gates the 3 reactive hero canvases on the preference (default true until the fetch resolves; the visualizer only animates during playback, so no flash in practice). When off, the canvases aren't rendered → `getReactiveCanvasEntries` returns `[]` → the draw loop no-ops. Waveform + transport untouched.
- Not gated: the reactive analyser/audio-graph setup still runs when off (harmless; possible future perf optimisation).
- Commit: `0ef7554a`.

---

## 2026-08-09 — Playlist sharing (surface 1): in-app manage flow + APIs

### What we were trying to achieve

Backlog "public sharing - sequential playlists": build the in-app half first (create/manage/publish playlists) before the public player.

### Feature / change being made

Playlist CRUD APIs + a Playlists area (list + manage) + a sidebar link.

### Files changed

- `lib/playlistAccess.ts` (new)
- `app/api/playlists/route.ts`, `app/api/playlists/[id]/route.ts`, `app/api/playlists/[id]/songs/route.ts`, `app/api/playlists/[id]/songs/[songId]/route.ts`
- `app/playlists/layout.tsx`, `app/playlists/page.tsx`, `app/playlists/[id]/page.tsx`, `app/playlists/playlists.module.css`
- `components/AppSidebar.tsx` (Playlists link)
- `UPDATE_LOG.md`

### Notes

- Confirmed working by Coris (create, name, add/reorder/remove songs, publish, share link).
- Backed by the `playlists` + `playlist_songs` tables (migration run 2026-08-09). Account-scoped: routes resolve the caller's account (`resolved.identity.workspaceId`) and verify the playlist belongs to it via `lib/playlistAccess` (defence beyond RLS). Added songs must belong to the same account.
- Reorder = PATCH `/songs` with `orderedSongIds`; add appends at `max(position)+1`; remove deletes the join row; `updated_at` bumped on mutations.
- Publish = PATCH `is_public`; the share link shown is `/listen/playlist/[id]`. The public PLAYER (surface 2) is not built yet, so the link does not play.
- Commit: `7f8fd520`.

---

## 2026-08-09 — Playlist sharing (surface 2): public sequential player

### What we were trying to achieve

Complete playlist sharing: a public, no-login page that plays a published playlist's songs in sequence.

### Feature / change being made

The public API + the `/listen/playlist/[id]` sequential player.

### Files changed

- `app/api/public/playlist/[id]/route.ts` (new)
- `app/listen/playlist/[id]/page.tsx`, `listen-playlist.module.css`, `layout.tsx` (new)
- `UPDATE_LOG.md`

### Notes

- Confirmed working by Coris (real share link plays + auto-advances, logged out).
- `/api/public/playlist/[id]`: service role + explicit `is_public` check (404 if not public, no existence leak). Serves each song's LATEST version audio via `getPublicUrl` on `song-files` — songs play through the playlist even if not individually `is_public` (decision #2). Latest-version-per-song resolved in one query.
- Player: plain `<audio>` (no WaveSurfer/analyser — avoids the `createMediaElementSource`/`crossOrigin` mobile pitfalls). `play()` called inside the tap gesture (mobile-safe). Track list, transport, click-to-seek progress bar, auto-advance on `ended`. Middleware already treats `/listen/*` as public.
- Metadata layout gives link previews without leaking private playlist titles.
- Commit: `e12e2dc4`.

---

## 2026-08-09 — Playlist sharing: immersive public player + fixes

### What we were trying to achieve

Make the public playlist player match the single-song share page (big artwork, artwork-coloured background, reactive equaliser, lock-screen playback with background auto-advance), and fix bugs found in testing.

### Feature / change being made

Rebuilt the public playlist player to mirror `/listen/[songId]`, plus three fixes.

### Files changed

- `app/listen/playlist/[id]/page.tsx` (immersive rebuild)
- `app/listen/playlist/[id]/listen-playlist.module.css` (single-song styling base + EQ sizing)
- `app/api/public/playlist/[id]/route.ts` (embed-drop fix)
- `app/api/playlists/[id]/route.ts` (in-app detail hardened)
- `UPDATE_LOG.md`, `public-mvp-roadmap.md`, `PRODUCT_BACKLOG.md`

### Notes

- Confirmed working by Coris (desktop + mobile: audio, reactive EQ, per-track artwork/background, lock-screen artwork/controls + background auto-advance through all tracks, EQ sizing).
- **Immersive player** mirrors the single-song page's proven engine: WaveSurfer owns the audio element (no `crossOrigin` — Supabase CORS headers suffice, per `AUDIO_PLAYER_FIXES.md`), desktop live `AnalyserNode`, mobile `OfflineAudioContext` precompute from `ws.getDecodedData()`. Media Session gives per-track artwork/title + play/pause/next/previous so a shared playlist cycles in the background / on the lock screen. Reused the single-song `listen.module.css` as the styling base. Did NOT touch the working single-song page. Commit `c4cc132d`.
- **Fix — track switching:** reusing one WaveSurfer + `ws.load()` while playing kept track 1 audible. Now tear down + recreate the engine (and reset the analyser source) per track / next / prev / auto-advance. Commit `47a871dc`.
- **Fix — newest track missing from the public player:** the `playlist_songs -> songs(...)` FK embed inner-joins and silently dropped a membership row (confirmed via debug: raw membership = 6 rows, embed = 5). Now fetch membership plainly + resolve song meta via a direct `.in(id)`; latest version resolved per song. Applied to the public API and hardened the in-app detail API against the same risk. Commits `26d3867d` (public), `fc371874` (manage).
- **EQ sizing:** taller (160px), flush to the bottom of the player block (`playerContent`/`waveformWrap` bottom padding -> 0). Commit `caf49a25`.
- **Key learning:** avoid PostgREST to-one FK embeds (`parent.select('..., child(...)')`) when you need the full parent row set — they can inner-join-drop rows. Fetch the parent plainly and resolve related rows with a direct `.in(...)`.

---

## 2026-08-09 — UI polish: playlist manager layout + sidebar/header tidy-up

### What we were trying to achieve

Tidy several rough edges after the playlist work: the manager's publish placement and title field, the left sidebar's consistency/tooltips, and relocating the plan sticker.

### Feature / change being made

Layout + styling polish across the playlist manager, the app sidebar, and the dashboard header.

### Files changed

- `app/playlists/[id]/page.tsx`, `app/playlists/playlists.module.css`
- `components/AppSidebar.tsx`, `components/AppSidebar.module.css`
- `components/WorkspaceSwitcher.module.css`
- `app/dashboard/page.tsx`, `app/dashboard/dashboard.module.css`

### Notes

- Confirmed working by Coris.
- **Playlist manager:** publish block (Draft/Public + share link) moved directly under the title row, above the song columns, with a 30px bottom margin. Title input's 1px border removed (reads as editable heading; no focus outline, per request). Commits `5ee7917b`, `b9518ce8`, `7dd39ca2`.
- **Sidebar:** Dashboard icon now uses the same `navButton` treatment as the rest (was a permanent red-filled brand box); top icons grouped for consistent spacing. Slow browser `title` tooltips replaced with instant (~90ms), styled tooltips (surface panel, hard border, caret, right-aligned). Rail `z-index` 40 -> 50 so tooltips render above the beta banner (z-index 45). Workspace rail avatar 38 -> 44px to match the nav buttons; navTop gap 18px. Commits `7dd39ca2`, `12bf43a3`.
- **Plan sticker:** removed from the left nav; now a small tier badge in the dashboard header beside the profile avatar (shown for pro+). NOTE: only appears on the dashboard for now (that's where the top-right avatar lives) — to be revisited when the free/pro/studio tier lockup is designed, likely into a shared top bar for cross-page consistency. Commit `12bf43a3`.
- Kept the unicode nav glyphs (⌂ ≡ ⚙ ⎋); swapping to SVG icons is a possible follow-up.

---

## 2026-08-10 — Feature: multi-uploader (batch create-on-drop)

### What we were trying to achieve

Replace the slow, multi-step single-song uploader with a fast batch flow: drop several tracks, they upload in parallel in the background while you tidy names, then optional per-track artwork.

### Feature / change being made

New `/upload` flow (two steps) wired into the dashboard "New song" entry points.

### Files changed

- `app/upload/layout.tsx`, `app/upload/page.tsx`, `app/upload/upload.module.css` (new)
- `app/dashboard/page.tsx` (New-song entry points -> `/upload`)
- `UPDATE_LOG.md`, `public-mvp-roadmap.md`, `PRODUCT_BACKLOG.md`

### Notes

- Confirmed working by Coris (multiple batches upload fine).
- Model: **create-on-drop**. Per dropped audio file, in parallel: `POST /api/songs/create` -> `POST /api/versions/create` (signed URL) -> `XHR PUT` direct to storage with live progress. Reuses existing endpoints; no new infra, no migration.
- Titles auto-cleaned from filename (strip ext, `_`/`-` -> spaces, title-case), editable inline, saved via `PATCH /api/songs/[id]` on blur + on continue.
- Step 2: per-track artwork via `/api/songs/upload-image` (Sharp); local preview for instant feedback.
- Hardening: per-file **Retry** (deletes the half-made song, re-runs fresh), **Discard** (deletes all created songs), unsupported-file notice, correct `Content-Type` per format, and a post-upload **verify** (mirrors the single-song uploader) so a broken/partial upload errors for retry instead of silently succeeding.
- NOTE: one specific pre-existing MP3 plays with warped timing in its first ~30s. Confirmed **file-specific** (other tracks fine; the issue follows that one file across re-uploads) — a VBR-MP3 / player-decoding quirk, NOT an uploader or data-integrity problem.
- Commits: `3531ce2f` (slice 1), `028ed943` (slice 2), `a2ab133f` (hardening).

---

## 2026-08-10 — Playlist share preview + custom cover

### What we were trying to achieve
Give shared playlists a social preview image, and let artists set a custom cover (e.g. EP art) that represents the playlist.

### Feature / change being made
Playlist share metadata now carries an image; a custom cover can be uploaded on the manage page and overrides the default.

### Files changed
- `migrations/20260810_playlists_image_up.sql` / `_down.sql` (adds `playlists.image_url`; Coris ran UP against `hxtsuhmqrufcdplidtov`)
- `app/listen/playlist/[id]/layout.tsx` (OG/Twitter image)
- `app/api/playlists/[id]/image/route.ts` (new — POST upload / DELETE remove, Sharp)
- `lib/playlistAccess.ts`, `app/api/playlists/[id]/route.ts` (expose `image_url`)
- `app/playlists/[id]/page.tsx`, `app/playlists/playlists.module.css` (cover control)

### Notes
- Confirmed working by Coris.
- Share image resolves as: custom cover (`playlists.image_url`) if set, else the first track's artwork. Twitter card = `summary_large_image` when an image exists.
- Upload reuses the Sharp pipeline (1200px fit-inside, JPEG 85%, `song-images` bucket, `playlist-{id}-{ts}.jpg`); manage page has a cover slot + "Remove cover" (reverts to first-track art).
- Commits: `93e6d2a8` (first-track default), `2515012a` (custom cover).

---

## 2026-08-10 — Site social preview image

### What we were trying to achieve
Shares of `song-room.live` should show a branded preview image (brand name + what the app does).

### Feature / change being made
Added `song-room-preview.jpg` (1200x630) and wired Open Graph / Twitter tags.

### Files changed
- `public/song-room-preview.jpg` (new, 1200x630)
- `middleware.ts` (serve the image publicly — added to `publicRoutes`)
- `public/marketing.html` (OG/Twitter image -> the new image)
- `app/layout.tsx` (`metadataBase` + OG/Twitter; brand title "The Song Room" replacing the stale "Song Review")

### Notes
- Confirmed working by Coris. Image serves 200 at `https://www.song-room.live/song-room-preview.jpg`.
- The app gates `public/` files by default (why the old OG image lived on GitHub Pages); added the path to the middleware `publicRoutes` so it serves from the app domain. Tags use the direct `www` URL to avoid the apex->www redirect for scrapers.
- Reminder: social platforms cache OG data; a re-scrape (e.g. Facebook Sharing Debugger) is needed to refresh a previously-shared link.
- Commits: `e277bf9b`, `ec7602ae`, `d16dd044`, `48c7356c`.

---

## 2026-08-10 — Copy: em dashes -> regular dashes (marketing + login)

### What we were trying to achieve
Coris prefers regular dashes over em dashes in the preview text and across the marketing + login pages.

### Files changed
- `public/marketing.html` (37 — preview meta + visible copy)
- `app/layout.tsx` (2 — app-route preview description)
- `app/login/page.tsx` (5), `app/login/page.module.css` (9) — all code comments

### Notes
- Confirmed by Coris. Preserved one decorative pricing-list bullet (`.tier-features li::before { content: '—' }`); flagged for a future call.
- Commit: `a25d00f5`.

---

## 2026-08-11 - Supabase migration baseline and staging repair

### What we were trying to achieve

Make Supabase branches reproduce the real production schema and storage setup instead of starting with only a small subset of the application's tables.

### Feature / change being made

Canonical Supabase migration history under `supabase/migrations`, plus reproducible public media buckets for staging and future preview branches.

### Files changed

- `supabase/migrations/20260730171202_remote_schema.sql`
- `supabase/migrations/20260807090000_beta_feedback.sql`
- `supabase/migrations/20260809100000_profile_settings_visualizer.sql`
- `supabase/migrations/20260809110000_playlists.sql`
- `supabase/migrations/20260810100000_playlists_image.sql`
- `supabase/migrations/20260811080000_storage_buckets.sql`
- `UPDATE_LOG.md`

### Notes

- Fetched the existing 30 July production baseline from Supabase migration history. It contains all 18 core public tables, functions, constraints, indexes, grants, and RLS policies.
- Copied the four August migrations that had been run manually in production into the canonical Supabase migration directory, then recorded their complete SQL as applied in production migration history without rerunning them.
- Added an idempotent storage migration for the public `song-files` and `song-images` buckets. Their public status preserves single-song links, public playlists, artwork, and social share images.
- Recreated `code-review-staging` as a persistent, data-free branch. The replacement branch has all 21 production tables and both public storage buckets.
- Production application data and schema objects were not changed. Only migration-history metadata was repaired.

---

## 2026-08-11 - Staged code-review database rollout

### What we were trying to achieve

Apply the reviewed security, upload-integrity, and query-performance changes to an isolated Supabase branch before they reach production.

### Feature / change being made

Canonical staged-review migrations, database verification, and a referral-code function repair found by Supabase lint.

### Files changed

- `supabase/config.toml`
- `supabase/migrations/20260811100000_public_comments_hardening.sql`
- `supabase/migrations/20260811110000_stripe_webhook_idempotency.sql`
- `supabase/migrations/20260811120000_account_storage_schema.sql`
- `supabase/migrations/20260811130000_version_upload_integrity.sql`
- `supabase/migrations/20260811140000_dashboard_query_indexes.sql`
- `supabase/migrations/20260811150000_fix_generate_referral_code.sql`
- `app/upload/page.tsx`
- `app/api/public/playlist/[id]/route.ts`
- `app/api/dashboard/route.ts`
- `app/api/dashboard/summary/route.ts`
- `app/songs/[id]/page.tsx`
- `app/api/songs/[songId]/versions/route.ts`
- `app/api/admin/feedback/[id]/route.ts`
- `app/api/playlists/[id]/route.ts`
- `app/api/playlists/[id]/image/route.ts`
- `app/api/playlists/[id]/songs/route.ts`
- `app/api/playlists/[id]/songs/[songId]/route.ts`
- `app/listen/playlist/[id]/layout.tsx`
- `package.json`
- `package-lock.json`
- `UPDATE_LOG.md`

### Notes

- Applied each migration to `code-review-staging` separately and checked its security or data-integrity behavior before continuing.
- Confirmed Stripe webhook claiming is idempotent and version upload finalisation only increments storage once.
- Added seven indexes for common dashboard, version, action, comment, and membership reads.
- Fixed the ambiguous `code` variable in `generate_referral_code()`, which caused the function to fail database lint and could fail at runtime if called.
- Updated the multi-uploader to finalise each uploaded object before verification, and to cancel pending version rows after a failed upload.
- Public playlists now ignore pending versions, while retaining a compatibility fallback for environments where the finalisation column has not been deployed yet.
- Public playlist song lookups are constrained to the playlist workspace, protecting against accidental cross-workspace membership data when the service role reads the public feed.
- Dashboard, song entry, and version-list reads ignore interrupted pending uploads so users aren't sent to incomplete audio records.
- Updated the pinned PostCSS override to its patched release, which also removes the vulnerable transitive Nano ID release from the production dependency tree.
- Updated the recent feedback and playlist routes to Next 15's asynchronous route-parameter contract so production builds can validate them.
- Hosted Auth and API configuration is intentionally absent from `supabase/config.toml`; don't run `supabase config push` until production settings have been captured and reviewed.

---

## 2026-08-11 - Environment-aware public song links

### What we were trying to achieve

Allow public song sharing to be tested against an isolated preview database without sending listeners to the production application, where the staging song does not exist.

### Feature / change being made

The song share modal now builds its listen URL from the hostname currently serving the app, matching the existing public-playlist behaviour.

### Files changed

- `app/songs/[id]/versions/[versionId]/page.tsx`
- `UPDATE_LOG.md`

### Notes

- Production visitors still receive a production-domain link.
- Preview visitors now receive a preview-domain link, keeping the application and Supabase environment paired correctly.
- No database, storage, authentication, or production configuration was changed.

---

## 2026-08-11 - Environment-aware workspace invite links

### What we were trying to achieve

Keep emailed collaborator invites in the environment where they were created, so staging invitations do not point recipients to localhost or production.

### Feature / change being made

Workspace invitation emails now build their acceptance URL from the current request origin for both new and resent invitations.

### Files changed

- `app/api/workspace/invites/route.ts`
- `UPDATE_LOG.md`

### Notes

- Removed the localhost fallback from emailed invite links.
- Production requests still generate production links, while preview requests generate preview links.
- Manual invite-link copying already used the current browser origin and was unchanged.

---

## 2026-08-11 - Reliable environment-aware comment notifications

### What we were trying to achieve

Ensure timestamped comments and replies send collaborator notifications from protected staging deployments without trying to contact localhost or delaying the comment response.

### Feature / change being made

Comment notification delivery now runs directly as supported post-response work instead of making a fragile HTTP request back into the same deployment.

### Files changed

- `app/api/threads/create/route.ts`
- `app/api/threads/reply/route.ts`
- `app/api/email/notify-thread/route.ts`
- `lib/threadNotifications.ts`
- `UPDATE_LOG.md`

### Notes

- Removed the localhost fallback from comment and reply notification delivery.
- Kept the signed internal notification endpoint for authenticated HTTP callers.
- Preserved the existing recipient, membership, and notification-mode checks.
- Notification links now use the environment where the comment or reply was posted.
- Resend API errors are treated as delivery failures instead of being logged as successful sends.

---

## 2026-08-11 - Workspace-aware song access message

### What we were trying to achieve

Explain a deliberate workspace permission denial clearly when someone opens a song notification while a different workspace is selected.

### Feature / change being made

The version page now distinguishes a workspace access denial from a temporary loading failure and gives the user a useful recovery instruction.

### Files changed

- `.impeccable.md`
- `app/songs/[id]/versions/[versionId]/page.tsx`
- `UPDATE_LOG.md`

### Notes

- Preserved the HTTP status from failed initial version-page requests so a 403 can be rendered intentionally.
- Replaced the generic loading-failure heading with workspace-specific access copy for 403 responses.
- Removed the ineffective Retry action from this permission state. Other loading failures retain Retry.
- Saved the project's design context for future interface work.

---

## 2026-08-12 - Authenticated dashboard performance instrumentation

### What we were trying to achieve

Establish a trustworthy Stage 3 baseline for the slow authenticated dashboard before changing its data flow.

### Feature / change being made

Preview-safe request timing for authentication, workspace bootstrap, dashboard queries, response assembly, and opt-in client readiness measurements.

### Files changed

- `app/api/auth/bootstrap/route.ts`
- `app/api/dashboard/route.ts`
- `app/dashboard/page.tsx`
- `lib/bootstrapAccount.ts`
- `lib/canonicalIdentity.ts`
- `lib/requestTiming.ts`
- `UPDATE_LOG.md`

### Notes

- Added `Server-Timing` headers to the authenticated bootstrap and dashboard endpoints.
- Preview logs report only timing stages, response status, request identifiers, and record counts. They do not include user IDs, emails, workspace IDs, song titles, or comment text.
- Dashboard visits with `?perf=1` use one anonymous trace identifier across bootstrap and dashboard requests and log when songs become visible.
- Adding `cache=skip` to the trace URL bypasses the dashboard's local read cache for one cold-load measurement without deleting browser data; the fresh response still seeds the next warm run.
- Normal dashboard query order and caching are unchanged. Authorization, database schema, and production configuration are also unchanged.

---

## 2026-08-12 - Shared account bootstrap concurrency

### What we were trying to achieve

Reduce the repeated server and database delay paid by authenticated dashboard requests without changing account creation, authentication, or workspace selection rules.

### Feature / change being made

First measured Stage 4 performance batch for the canonical account bootstrap.

### Files changed

- `lib/bootstrapAccount.ts`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- Profile persistence and membership resolution now run concurrently because neither depends on the other.
- A valid active-workspace membership now avoids the redundant query for every membership belonging to the user.
- New-account creation still waits until both profile and membership checks finish, preserving the existing first-login sequence.
- The measured dashboard baseline and active review findings are recorded in `CODEBASE_REVIEW.md`.
- Preview traces confirmed that profile and membership stages overlap, removing 307 to 425 ms of serialized database waiting across the two identity calls made by an initial dashboard visit.
- End-to-end request chains still varied from 2.12 to 4.15 seconds, so no stable whole-page percentage improvement is claimed from this batch.
- No database schema, cache scope, authentication rule, or production configuration was changed.

---

## 2026-08-12 - Dashboard member-query reduction

### What we were trying to achieve

Remove database work that delays every dashboard response even when no assigned actions need collaborator names.

### Feature / change being made

Second measured Stage 4 performance batch for the authenticated dashboard query path.

### Files changed

- `app/api/dashboard/route.ts`
- `lib/workspaceMembers.ts`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- The dashboard no longer loads the entire workspace member directory alongside every versions and actions query.
- With no assigned actions, member and profile queries are skipped entirely.
- When actions are assigned, the lookup is restricted to those user IDs, still checks workspace membership, and runs alongside thread loading.
- Settings, collaborator management, invitations, and other routes retain the existing full workspace-member behavior.
- In a comparable high-latency preview sample, the dashboard `related` stage fell from 606 ms to 360 ms, a 41% reduction, and no assigned-member lookup ran for the zero-action workspace.
- Whole-route time remained dominated by variable identity and later comment-query stages, so this batch is recorded as a stage improvement rather than a stable page-load percentage.
- No database schema, permission rule, cache scope, or production configuration was changed.

---

## 2026-08-12 - Dashboard version and thread query consolidation

### What we were trying to achieve

Remove another sequential database round trip from the authenticated dashboard without changing which versions, threads, or comments are displayed.

### Feature / change being made

Third measured Stage 4 performance batch for the authenticated dashboard query path.

### Files changed

- `app/api/dashboard/route.ts`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- Finalized song versions now include their comment-thread fields through the existing database relationship.
- The dashboard no longer performs a separate thread query after loading versions.
- Comments remain a separate, workspace-constrained lookup using only thread IDs returned with finalized versions.
- The previous trace showed that the removed thread stage cost 310 ms.
- The preview response retained four songs, five versions, two threads, and three comments, with no separate `threads` timing stage.
- On latency-matched samples, the whole dashboard route fell from 2,236 ms to 1,980 ms, an 11% reduction, while identity timing stayed within 10 ms.
- No database schema, permission rule, cache scope, or production configuration was changed.

---

## 2026-08-12 - Dashboard thread and comment query consolidation

### What we were trying to achieve

Remove the final sequential comment round trip from the authenticated dashboard while preserving comment counts, activity summaries, and awaiting-response signals.

### Feature / change being made

Fourth measured Stage 4 performance batch for the authenticated dashboard query path.

### Files changed

- `app/api/dashboard/route.ts`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- Comment fields now load under their existing comment threads inside the finalized-version query.
- The dashboard no longer performs a separate comments query after versions and threads have loaded.
- Comment and thread IDs still drive the same in-memory action, activity, count, and awaiting-response assembly.
- The previous comparable trace showed that the removed comments stage cost 313 ms.
- The deployed preview retained four songs, five versions, two threads, and three comments, with no separate `threads` or `comments` timing stage.
- The comparable post-identity dashboard data path fell from about 1,027 ms to 617 ms, a 40% reduction. The whole route reached 1,366 ms in that sample, but identity variability means the data-path comparison is the reliable result.
- The user's cold dashboard check passed, and the preview runtime error scan remained clean.
- No database schema, permission rule, cache scope, or production configuration was changed.

---

## 2026-08-12 - Single-request dashboard initialization

### What we were trying to achieve

Remove the repeated authenticated identity and account-bootstrap work from the initial dashboard journey without racing first-account creation or weakening workspace validation.

### Feature / change being made

Fifth measured Stage 4 performance batch for the authenticated dashboard request path.

### Files changed

- `app/api/dashboard/route.ts`
- `app/dashboard/page.tsx`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- The authorized dashboard response now includes the canonical identity and workspace plan it already resolved.
- Initial dashboard loading uses that one response for session state and dashboard content instead of calling `/api/auth/bootstrap` and then `/api/dashboard` in series.
- First-account creation remains inside one canonical server request, so the unsafe parallel-request race is not introduced.
- Focus refreshes and other authenticated screens keep their existing behavior.
- The user's cold preview check and workspace switching both passed. Each switch returned 200 and showed the correct zero-song or four-song workspace.
- The traced cold visit contained one dashboard request and no bootstrap request. Compared with the closest preceding preview, total server work fell from about 2,825 ms across two requests to 1,750 ms in one request, a 38% reduction.
- The browser reported songs visible at 3,084 ms on that cache-bypassed visit. The request returned four songs, five versions, two threads, and three comments.
- No database schema, permission rule, cache scope, or production configuration was changed.

---

## 2026-08-12 - Concurrent active-workspace bootstrap

### What we were trying to achieve

Remove a remaining sequential database wait from canonical identity resolution after the dashboard switched to one request.

### Feature / change being made

Sixth measured Stage 4 performance batch for authenticated workspace bootstrap.

### Files changed

- `lib/bootstrapAccount.ts`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- When the HTTP-only active-workspace cookie is present, candidate workspace loading now starts alongside membership validation and the existing profile sync.
- Candidate workspace data is used only after the user's membership in that exact workspace has passed validation.
- A stale or invalid cookie still falls back to the user's canonical membership selection. First-account creation remains ordered after membership checks.
- The user's cold four-song dashboard check passed with the same five versions, two threads, and three comments.
- On that cold active-workspace trace, identity fell from 1,063 ms to 652 ms, a 39% reduction, and the full dashboard response fell from 1,750 ms to 1,188 ms, a 32% reduction.
- Warm samples remain variable because one concurrent Supabase read sometimes queues, so this is recorded as a cold-path improvement rather than a universal response-time percentage.
- No database schema, permission rule, cookie format, or production configuration was changed.

---

## 2026-08-12 - Public playlist performance instrumentation

### What we were trying to achieve

Measure the public playlist's per-song latest-version query wave before replacing it, without logging public IDs, titles, or song names.

### Feature / change being made

Stage 4 baseline instrumentation for the public playlist API.

### Files changed

- `app/api/public/playlist/[id]/route.ts`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- Preview logs now report playlist lookup, workspace lookup, ordered membership, scoped songs, and latest-version stage durations.
- Logs contain only response status, anonymous request timing, and record/query counts. Public identifiers and content are excluded.
- Playlist authorization, track order, pending-upload filtering, storage URLs, and fallback behavior are unchanged.
- The user's cold and warm public playlist checks both retained three ordered, playable tracks.
- Baseline responses took 1,240 ms and 1,409 ms. Each used three latest-version requests and spent 319 ms in that stage.
- No database schema, permission rule, cache policy, or production configuration was changed.

---

## 2026-08-12 - Public playlist query consolidation

### What we were trying to achieve

Reduce public playlist database requests without restoring the earlier response-row truncation that caused a newest track to disappear.

### Feature / change being made

Measured Stage 4 performance batch for the public playlist API.

### Files changed

- `app/api/public/playlist/[id]/route.ts`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- Latest playable versions now load through one combined query for ordinary playlists instead of one query per song.
- Version results paginate in 500-row pages and long song-ID lists split into bounded batches, so playlists with extensive version history do not depend on the server response row limit.
- Workspace-name and ordered playlist-membership reads now overlap after the playlist's public status has passed validation.
- Pending-upload filtering, missing-column fallback, cross-workspace song filtering, track order, and storage URL behavior are preserved.
- Direct preview verification returned the same three ordered tracks with one version query instead of three.
- The verified response took 1,278 ms versus the comparable 1,409 ms baseline, about 9% faster. Latest-version query count fell 67%.
- The user's public-player check confirmed that the first and last tracks both play.
- No database schema, permission rule, cache policy, or production configuration was changed.

---

## 2026-08-12 - Final readiness audit security and deletion hardening

### What we were trying to achieve

Finish the Stage 5 production-readiness audit, close any release-blocking permission or data-integrity gaps, and keep all verification isolated to staging.

### Feature / change being made

Remove permissive RLS policies, make song deletion release storage usage atomically, clean up deleted media objects, and record the final audit and rollout state.

### Files changed

- `app/api/songs/[songId]/route.ts`
- `migrations/20260520_rls_policies_up.sql`
- `migrations/20260520_rls_policies_down.sql`
- `migrations/20260812_remove_permissive_rls_policies_up.sql`
- `migrations/20260812_remove_permissive_rls_policies_down.sql`
- `migrations/20260812_song_deletion_storage_accounting_up.sql`
- `migrations/20260812_song_deletion_storage_accounting_down.sql`
- `supabase/migrations/20260812200000_remove_permissive_rls_policies.sql`
- `supabase/migrations/20260812201000_song_deletion_storage_accounting.sql`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- Removed the legacy song policy that allowed every role to read every song row and the authenticated settings policy that overrode workspace-scoped access.
- Changed the historical RLS rollback into a deliberate no-op because restoring blanket access is unsafe.
- Added a service-role-only song-deletion transaction that locks the affected records, subtracts finalized audio bytes from workspace usage, uses database cascades for related rows, and returns storage paths for object cleanup.
- The API removes returned audio paths and the current cover in batches. If object cleanup fails after the database transaction, the response reports pending cleanup while the deleted rows and workspace quota remain correct.
- Applied both new canonical migrations only to `code-review-staging`; all 14 local and staging migration versions now align.
- Verified that staging contains a private-song fixture and anonymous access to that fixture is blocked after the policy migration.
- A rollback-safe deletion fixture released exactly 123 bytes, returned one audio path, deleted the song, and left its temporary workspace at zero bytes. The temporary workspace was removed.
- `supabase db lint --linked --level warning` reported no schema errors.
- `npm audit --omit=dev` reported zero known production dependency vulnerabilities.
- Both Vercel checks passed for commit `30dd23b0`.
- The user-facing preview regression passed: a disposable uploaded song deleted normally, remained absent after refresh, and was also removed from the playlist that contained it.
- Production remains unchanged. Code and staging gates are complete; the draft PR stays open and unmerged pending explicit approval for the migration-first production rollout.

---

## 2026-08-13 - Production rollout record and static-asset middleware exclusion

### What we were trying to achieve

Close the staged review rollout accurately and prevent authentication middleware from refreshing stale sessions for static files such as `/icon.svg`.

### Feature / change being made

Record the completed migration-first production rollout and narrow the auth middleware matcher to application page routes.

### Files changed

- `middleware.ts`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- Applied all eight pending canonical migrations to production before merging application code; all 14 local and production migration versions align and linked database lint reports no schema errors.
- Anonymous production reads return no private songs, and privileged deletion and Stripe RPCs reject anonymous callers.
- Squash-merged PR #2 as `648019f9` and promoted the identical validated preview tree as production deployment `dpl_Eo9XPBCMdnxLUXJFYxwHMHcuiLXj`.
- Live homepage, login, protected dashboard, public song, public playlist, signed-in dashboard, song-open, and playback checks passed. Vercel reported no `5xx` entries.
- One already-used refresh token was logged for `/icon.svg` with a `307` response and no user-facing failure. The matcher now excludes any path ending in a file extension, avoiding authentication work for icons, scripts, stylesheets, images, and similar static assets.
- The middleware remains defense in depth. API routes continue to enforce their own authorization.
- Eleven focused matcher cases passed, covering protected pages, API paths, Next.js assets, the app icon, and ordinary static files.
- Targeted middleware lint, full TypeScript checking, the placeholder-environment production build, and `npm audit --omit=dev` passed. Existing repository-wide lint warnings remain non-blocking and unchanged.

---

## 2026-08-13 - Critical regression contract suite

### What we were trying to achieve

Turn the highest-risk security and data-integrity checks from the staged review into an executable safety net for future changes.

### Feature / change being made

Add a dependency-free Node test command covering authentication routing, workspace boundaries, public sharing, upload integrity, privileged database functions, RLS cleanup, and deletion accounting.

### Files changed

- `package.json`
- `tests/critical-contracts.test.mjs`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- `npm test` now validates the actual middleware matcher against protected, API, Next.js asset, and ordinary static-file paths.
- The existing `prebuild` step runs the suite before deployment assets are prepared, so a broken contract fails the Vercel build.
- Invite-email tests prevent localhost links by requiring both invite paths to use the incoming request origin.
- Workspace and public-sharing checks guard active-workspace ownership, explicit public status, finalized uploads, comment permission, and batched public-playlist version reads.
- Upload and deletion checks guard row locking, quota accounting, finalized-byte handling, storage cleanup reporting, and service-role-only RPC access.
- The unsafe RLS rollback is checked to ensure it cannot recreate blanket policies.
- These are source-level contract tests. Live database, browser, and accessibility behavior still require separate integration coverage.

---

## 2026-08-13 - Playlist cover upload hardening

### What we were trying to achieve

Prevent oversized, unsupported, or extreme-resolution playlist covers from consuming avoidable server memory and image-decoding work.

### Feature / change being made

Bring playlist-cover validation in line with the established song-cover upload boundary.

### Files changed

- `app/api/playlists/[id]/image/route.ts`
- `app/playlists/[id]/page.tsx`
- `tests/critical-contracts.test.mjs`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- Requests over the multipart allowance are rejected before `formData()` parsing.
- Empty files, files over 5 MB, and MIME types other than JPEG, PNG, or WebP are rejected before creating the input buffer.
- Sharp now fails on decode errors and refuses inputs over 40 megapixels before resizing to the existing 1200-pixel JPEG output.
- The playlist file picker now advertises only the server-supported formats.
- The deployment-gated contract suite checks the limits and validation order so future edits cannot silently remove them.
- Preview verification confirmed that a normal JPEG persisted after refresh and appeared on the public share page.
- The oversized-file check exposed misleading optimistic feedback: the rejected local image remained in the thumbnail and the inline message only said `Upload failed`. Client validation now runs before upload, rejected files never replace the displayed cover, and an accessible dialog explains the limit and offers to choose another image.
- The final preview recheck passed: the saved cover remained unchanged, the prominent size dialog appeared, Escape closed it, and `Choose another image` reopened the picker.
- Google preview sign-in required the exact temporary Vercel hostname in Supabase Auth Redirect URLs. Once allowed, OAuth stayed on the preview host and the corrected build could be tested.
- No database schema, storage policy, dependency, or deployment configuration changed.

---

## 2026-08-13 - Backlog gate responsive layout fixes

### What we were trying to achieve

Keep persistent beta and privacy controls clear of dashboard playback, and make the homepage description readable on phones without obscuring the animated headline.

### Feature / change being made

Responsive safe-area coordination for the dashboard mini-player and a mobile-specific hero-grid composition.

### Files changed

- `app/dashboard/page.tsx`
- `components/BetaFeedback.module.css`
- `public/cookie-consent.css`
- `public/marketing.html`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Notes

- The dashboard measures the rendered mini-player and publishes its height through the shared `--tsr-player-safe-area` CSS property.
- Cookie consent and beta feedback controls add that safe area to their normal bottom spacing, including mobile spacing and the expanded cookie banner.
- Closing the player or leaving the dashboard removes the temporary CSS property so other pages retain their existing positions.
- On screens up to 900 pixels wide, the descriptive bento panel now occupies row 2 and the decorative image cells move to row 3, separating the copy from the bottom-aligned animated headline.
- Contract tests guard the shared offset and mobile grid placement.
- Source-path verification confirmed that public playlists advance when a track finishes, the desktop card status selector uses the canonical status update handler, the visualizer preference is persisted and respected by the song player, and the email login controls call Supabase sign-in, sign-up, and password-reset methods.
- Responsive browser checks at 390 by 844 and 1440 by 900 found zero overlap between the description and headline, no error overlay, and no console errors.
- All 18 contract tests, TypeScript checking, focused lint, and the placeholder-environment production build passed. Existing lint warnings remain unchanged.
- No database, authentication, billing, storage, dependency, or deployment configuration changed.

---

## 2026-08-14 - Desktop player rail clearance

### What we were trying to achieve

Keep the desktop Settings and Sign out controls accessible when the dashboard mini-player is open.

### Feature / change being made

Keep the dashboard player clear of the persistent 76-pixel desktop navigation rail and move Cookie settings into that rail.

### Files changed

- `components/AppShell.tsx`
- `components/AppSidebar.tsx`
- `app/dashboard/dashboard.module.css`
- `public/cookie-consent.css`
- `public/cookie-consent.js`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Notes

- The desktop mini-player now begins at the right edge of the navigation rail instead of covering it.
- Cookie settings is now a labelled desktop sidebar action, so it no longer covers the sidebar or song-card controls.
- The consent controller listens for the sidebar action and opens the existing cookie preferences banner without duplicating consent logic.
- Mobile and public pages keep the existing floating Cookie settings control. The mobile player remains full-width because the desktop rail is hidden there.
- Contract coverage checks the desktop player offset, mobile fallback, and shared cookie-settings action.
- All 18 contract tests, TypeScript checking, and focused lint passed.

---

## 2026-08-14 - Google-only beta authentication

### What we were trying to achieve

Stop first-time workspace invitees from mistaking an existing-account email login form for account creation.

### Feature / change being made

Use Google as the only login and account-creation path during beta.

### Files changed

- `app/invite/[token]/InviteActions.tsx`
- `app/invite/[token]/page.tsx`
- `app/login/page.tsx`
- `app/login/page.module.css`
- `PRODUCT_BACKLOG.md`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Notes

- Signed-out invitees now see one Google action and an explanation that Song Room creates a new account automatically when needed.
- The invite-specific email/password form and its existing-user authentication call were removed.
- The login page now has one Continue with Google action for both returning and first-time users.
- Email/password login, email signup, password reset, and their unused interface styles were removed from the beta login page.
- The invite OAuth callback still returns users to the original invite before acceptance.
- Email/username accounts and additional providers such as Microsoft are recorded in `PRODUCT_BACKLOG.md` for post-beta evaluation.
- Contract coverage guards the Google-only invite and login boundary.
- All 19 contract tests, TypeScript checking, focused lint, and the placeholder-environment production build passed. Existing repository warnings remain unchanged.

---

## 2026-08-14 - Song page floating-control clearance

### What we were trying to achieve

Prevent Cookie settings and Beta Feedback from overlapping in the bottom-left corner of song-version pages.

### Feature / change being made

Give the left-positioned song-page Feedback control a shared Cookie settings clearance on desktop and mobile.

### Files changed

- `components/BetaFeedback.tsx`
- `components/BetaFeedback.module.css`
- `public/marketing.html`
- `public/cookie-consent.css`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Notes

- Feedback remains on the left of song-version pages so it still clears the player transport area.
- Feedback now stacks above Cookie settings instead of occupying the same fixed corner.
- The shared clearance is 56 pixels on desktop and 52 pixels on screens up to 720 pixels wide, matching the Cookie settings spacing in each context.
- Other routes keep Feedback in its existing bottom-right position.
- Contract coverage guards the shared desktop and mobile clearance values.
- All 19 contract tests, TypeScript checking, focused lint, and the placeholder-environment production build passed. Existing repository warnings remain unchanged.

---

## 2026-08-14 - Cookie preferences moved into Settings

### What we were trying to achieve

Remove the permanent Cookie settings control from the product interface after a visitor has accepted or rejected analytics cookies.

### Feature / change being made

Keep the initial consent banner, move later preference changes into Settings, and return Beta Feedback to the bottom-right position.

### Files changed

- `app/settings/layout.tsx`
- `app/settings/privacy/page.tsx`
- `components/AppShell.tsx`
- `components/AppSidebar.tsx`
- `components/BetaFeedback.tsx`
- `components/BetaFeedback.module.css`
- `public/cookie-consent.js`
- `public/cookie-consent.css`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Notes

- First-time visitors still receive the existing analytics accept-or-reject banner.
- Accepting or rejecting no longer creates a permanent floating Cookie settings button.
- The always-visible Cookie settings action was removed from the authenticated app sidebar.
- Settings now includes a Privacy & cookies page whose Cookie settings button opens the canonical consent panel.
- Beta Feedback now uses its established bottom-right position on song pages and other routes.
- No consent storage key, Google Analytics loading behaviour, or saved preference semantics changed.
- All 19 contract tests, TypeScript checking, focused lint, JavaScript syntax checking, and the placeholder-environment production build passed. Existing repository lint warnings remain unchanged.

---

## 2026-08-14 - Feedback clears the mini-player on first playback

### What we were trying to achieve

Keep the fixed Feedback control above the dashboard mini-player from the first song selected, rather than only after switching to another song.

### Feature / change being made

Populate the dashboard playback queue before the first `playingId` render so the mini-player mounts in time for the existing safe-area measurement effect.

### Files changed

- `app/dashboard/page.tsx`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Notes

- The existing mini-player measurement, resize observation, and Feedback positioning remain unchanged.
- Regression coverage now protects the queue-before-render ordering required on first playback.
- All 19 contract tests, TypeScript checking, focused lint, and the placeholder-environment production build passed. Existing repository lint warnings remain unchanged.

---

## 2026-08-14 - Prominent dashboard mini-player

### What we were trying to achieve

Make the dashboard player easier to notice and operate by using the empty middle of the bar instead of concentrating track information at one edge and controls at the other.

### Feature / change being made

Recompose the mini-player into a track identity area, a central transport and scrubber area, and a separate close control.

### Files changed

- `app/dashboard/page.tsx`
- `app/dashboard/dashboard.module.css`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Notes

- Artwork, track title, and queue position form the left identity group.
- Previous, play or pause, next, Shuffle, Loop, elapsed time, total time, and the scrubber now occupy the centre of the desktop player.
- The play control, artwork, contrast, and timeline have stronger visual weight while preserving Song Room's existing palette.
- Mobile uses a separate identity row above the transport and timeline so no playback control is removed.
- Shuffle randomises the player queue while leaving the dashboard song order unchanged, and restores the original queue when switched off.
- Loop repeats the current song through the native audio loop behaviour.
- Core playback, ordinary queue progression, Media Session handling, and safe-area measurement remain on their existing paths.
- All 20 contract tests, TypeScript checking, focused lint, and the placeholder-environment production build passed. Existing repository lint warnings remain unchanged.

---

## 2026-08-14 - Keyboard-accessible primary controls

### What we were trying to achieve

Make important upload, navigation, artwork, and public-playlist actions operable without a mouse or touchscreen.

### Feature / change being made

First focused follow-up for `A11Y-001`, replacing confirmed pointer-only surfaces with native buttons while preserving their existing application handlers.

### Files changed

- `app/upload/page.tsx`
- `app/upload/upload.module.css`
- `app/playlists/[id]/page.tsx`
- `app/playlists/playlists.module.css`
- `app/dashboard/page.tsx`
- `app/dashboard/dashboard.module.css`
- `app/listen/playlist/[id]/page.tsx`
- `app/listen/playlist/[id]/listen-playlist.module.css`
- `tests/critical-contracts.test.mjs`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- The initial uploader, add-more control, per-song artwork picker, and playlist-cover picker now use native buttons that activate with Enter or Space and retain drag-and-drop where applicable.
- The dashboard Add song card and mini-player song identity now use native buttons without changing their existing routes.
- Public-playlist track rows now use native buttons, identify the current track, and announce each track's playlist position.
- Existing upload, playback, and navigation handlers are unchanged. Browser-default button styling is reset only on the converted controls.
- Contract coverage guards each converted surface. Modal focus management, compact touch targets, and normal-text contrast remain separate follow-ups.

---

## 2026-08-16 - Embeddable playlist player (Pro/Studio)

### What we were trying to achieve

Let Pro and Studio workspaces put a public playlist on their own websites, so a shared playlist can live inside a blog post, artist site, or press page rather than only behind a song-room.live link.

### Feature / change being made

New frameable `/embed/playlist/[id]` route rendering a self-contained, branded WaveSurfer player that reflows to its container width. Gated to Pro/Studio server-side; the manager share box now offers the copy-paste iframe snippet (or an upgrade prompt on Free).

### Files changed

- `next.config.js`
- `middleware.ts`
- `app/embed/playlist/[id]/page.tsx` (new)
- `app/embed/playlist/[id]/layout.tsx` (new)
- `app/embed/playlist/[id]/EmbedPlayer.tsx` (new)
- `app/embed/playlist/[id]/embed.module.css` (new)
- `app/api/playlists/[id]/route.ts`
- `app/playlists/[id]/page.tsx`
- `app/playlists/playlists.module.css`
- `UPDATE_LOG.md`
- `public-mvp-roadmap.md`

### Notes

- Framing: split the security headers so `/embed/*` omits `X-Frame-Options` and sends `Content-Security-Policy: frame-ancestors *`, making it embeddable on any site; every other route keeps `X-Frame-Options: DENY`. Verified in production (embed route 200 + CSP present + no XFO; `/dashboard` still 307 to login with XFO DENY).
- Middleware: `/embed/` added to the public bypass (mirrors `/listen/`) so third-party frames are not redirected to login.
- Gating is enforced server-side on the route (public + account plan at least pro), not just hidden in the UI, so the iframe URL cannot be hand-crafted to bypass it. Free/private playlists get a branded locked/unavailable card. Route is `noindex`.
- Manager: GET now returns the workspace plan; the Public share box shows the iframe copy block directly under the Copy-link row for Pro/Studio, or an "Embedding is a Pro feature" upgrade prompt (to `/settings/plan`) for Free.
- Default snippet is `width="100%" height="240"`; the player reflows via CSS container queries (drops thumbnails and footer link in narrow sidebars).
- Engine was ported faithfully from the `/listen` immersive player (destroy+recreate per track, desktop live Web Audio / mobile OfflineAudioContext precompute, Media Session) into a standalone `EmbedPlayer` rather than refactored into a shared hook, to avoid regressing the shipped player. Follow-up: extract a shared `usePlaylistPlayer` hook as the single source of truth.
- Verification: local `tsc --noEmit` clean, all 20 contract tests pass, focused lint 0 errors (2 pre-existing `<img>` warnings consistent with the listen player). Production build READY; Coris-confirmed the embed works end to end.

---

## 2026-08-17 - Dialog focus and semantics accessibility closeout

### What we were trying to achieve

Make every active dashboard, feedback, and song-version dialog usable without a pointer and announce its purpose clearly to assistive technology.

### Feature / change being made

Apply the existing shared dialog-focus lifecycle to the remaining overlays, complete their dialog labelling, and preserve the current visual design and application handlers.

### Files changed

- `app/dashboard/page.tsx`
- `app/songs/[id]/versions/[versionId]/page.tsx`
- `app/songs/[id]/versions/[versionId]/version.module.css`
- `components/BetaFeedback.tsx`
- `tests/critical-contracts.test.mjs`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- New-song, delete-song, accepted-invite, mobile song-sheet, Beta Feedback, public sharing, action editing, version upload, and version-picker overlays now receive initial focus, contain Tab and Shift+Tab, close with Escape when allowed, and return focus to their trigger.
- Dialog titles and descriptions are connected with `aria-labelledby` and `aria-describedby`; destructive deletion uses `alertdialog`.
- Upload progress is exposed as a progress bar, upload errors use an alert role, and the current version is exposed in the picker.
- Existing creation, deletion, sharing, upload, playback, and navigation behavior is unchanged.
- All 22 contract tests, TypeScript checking, focused lint, and the placeholder-environment production build passed. Focused lint reported zero errors and 18 existing warnings.
- A local Chromium check confirmed Feedback receives initial focus, wraps Tab and Shift+Tab, closes with Escape, returns focus to its trigger, and produces no browser console errors.
- On 19 August, Coris confirmed that the authenticated dashboard and song-page dialogs in the PR #18 preview contained forward and reverse Tab navigation, closed with Escape, and returned focus to their opening controls. Both Vercel deployment checks passed after the staging Supabase variables were made available to all Preview branches.

---

## 2026-08-19 - Readable red text and touch-target accessibility

### What we were trying to achieve

Close the remaining measured accessibility gaps without making Song Room's compact desktop interface feel oversized.

### Feature / change being made

Introduce a text-only readable red and give compact controls a minimum 44-pixel target on coarse-pointer devices. The darker brand red remains unchanged for CTA backgrounds and borders.

### Files changed

- `styles/globals.css`
- `app/dashboard/dashboard.module.css`
- `app/songs/[id]/versions/[versionId]/version.module.css`
- `app/upload/upload.module.css`
- `app/playlists/playlists.module.css`
- `app/settings/settings.module.css`
- `app/listen/[songId]/listen.module.css`
- `app/listen/playlist/[id]/listen-playlist.module.css`
- `app/embed/playlist/[id]/embed.module.css`
- `app/upgrade/upgrade.module.css`
- `app/privacy/page.tsx`
- `app/terms/page.tsx`
- `components/AccountMenu.module.css`
- `components/BetaFeedback.module.css`
- `tests/critical-contracts.test.mjs`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- `#ED4D3B` is reserved for small red text and icons. It measures from 5.37:1 on the darkest app background to 4.53:1 on the lightest audited dark surface.
- Mouse-oriented desktop sizing is unchanged. The larger hit areas apply only when the device reports a coarse pointer.
- Small visual toggles retain their current appearance inside larger real button targets.
- A source contract prevents the audited surfaces from returning to low-contrast `#C0392B` text and requires their coarse-pointer target rules.
- All 23 contract tests, TypeScript checking, focused lint, and the placeholder-environment production build passed. The build reported existing lint warnings only.
- Code is complete and deployed to the PR #19 preview. The user confirmed that all audited buttons worked on mobile without an interaction defect. Separate homepage layout observations found during that check are recorded in `PRODUCT_BACKLOG.md`.

---

## 2026-08-19 - Mobile homepage backlog capture

### What we were trying to achieve

Preserve the mobile homepage issues found while verifying the accessibility preview, without expanding the active accessibility change into a homepage redesign.

### Feature / change being made

Documentation-only backlog update covering delayed copy, bento image focal positioning, CTA reach and clipping, display-heading legibility, and an open mobile hero hierarchy exploration.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Confirmed defects are separated from the proposed “Song Room” hero-animation direction, which still needs a visual comparison before implementation.
- No application code or current PR behavior changed.

---

## 2026-08-19 - Accessibility production closeout

### What we were trying to achieve

Bring the review record into line with the completed production rollouts before starting another implementation batch.

### Feature / change being made

Documentation-only closeout for playlist-cover hardening and the three accessibility follow-ups, with the remaining findings left clearly separated from completed work.

### Files changed

- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- PR #15 merged as `da9330ce`; PRs #17, #18, and #19 merged as `0401508c`, `923372a8`, and `800fc8dd`.
- Both Vercel production checks passed for PR #19. The live privacy and login routes returned `200`, unauthenticated dashboard access correctly redirected to login, and the live privacy response contained the readable-red production artifact.
- No application code, database schema, environment variables, or production configuration changed in this closeout.
- The clipped and difficult-to-reach mobile homepage CTA is now the highest-priority confirmed interface defect in `PRODUCT_BACKLOG.md`.

---

## 2026-08-19 - Mobile homepage CTA safe-area fix

### What we were trying to achieve

Keep the main homepage signup action visible and easy to reach on an iPhone without beginning the larger mobile hero redesign.

### Feature / change being made

Phone-only homepage layout correction that removes the duplicate top navigation CTA and keeps the existing hero CTA inside the usable viewport and iOS safe area.

### Files changed

- `public/marketing.html`
- `tests/critical-contracts.test.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Desktop and tablet navigation remain unchanged; the phone rule also covers short landscape viewports.
- The phone hero now grows when its content needs more room instead of clipping inside a fixed `100vh` and 600-pixel minimum.
- The primary hero CTA remains “Start for free”, is centred in the lower action row, and has a 48-pixel minimum height.
- The separate “Song Room” hero-animation exploration is not part of this fix.

---

## 2026-08-20 - Immediate mobile homepage description

### What we were trying to achieve

Show the homepage explanation as soon as its mobile bento section renders instead of leaving an empty text panel during the staggered image entrance.

### Feature / change being made

Phone-only motion correction that keeps the core description visible from first paint while preserving the existing bento sequence for the remaining image cells.

### Files changed

- `public/marketing.html`
- `tests/critical-contracts.test.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The description cell was fourth in a 1.4-second JavaScript stagger, delaying the copy by roughly 4.5 seconds.
- Phone portrait and short wide layouts now bypass that parent-cell opacity delay.
- Reduced-motion users receive the same immediate copy.
- The larger mobile hero hierarchy and animation exploration remains separate.
- PR #22 preview verification passed on an iPhone: the description appeared immediately as expected.

---

## 2026-08-20 - Mobile bento lead-image composition

### What we were trying to achieve

Keep people recognisable when homepage bento images are cropped on phones without leaving excessive empty headroom.

### Feature / change being made

Phone-only composition that uses one larger, centre-cropped lead image with the explanatory copy over its lower portion, followed by four supporting image cells.

### Files changed

- `public/marketing.html`
- `tests/critical-contracts.test.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The first preview changed every phone image to top-centred framing. Real-device testing showed too much empty space above some subjects and left them visibly cut off.
- The revision restores centred framing and fixes the underlying constraint by making the text-bearing lead cell roughly half the phone viewport high.
- Both crossfade layers inherit the same centred crop, while desktop composition remains untouched.
- Hidden bento cells now skip crossfade preloading, avoiding needless mobile image transfers.
- The crowded mobile dashboard song filters were captured as a separate backlog item; no dashboard UI changed in this slice.
- The revised PR #23 preview was approved on an iPhone on 2026-08-21.

---

## 2026-08-21 - Compact mobile dashboard song filter

### What we were trying to achieve

Stop the dashboard song filters from occupying several rows before the song list on phones.

### Feature / change being made

Mobile-only toolbar adaptation that presents the existing song filters and counts in one native selector beside Sort and New song.

### Files changed

- `app/dashboard/page.tsx`
- `app/dashboard/dashboard.module.css`
- `tests/critical-contracts.test.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Filtering logic and desktop filter pills are unchanged.
- The mobile selector uses the existing filter options and state, including needs-attention, assigned-to-me, and every song stage.
- Filter, Sort, and New song retain 44-pixel touch targets. On screens no wider than 340 pixels, the New song control keeps its accessible name while showing only the plus icon.
- PR #24 preview verification passed on 2026-08-21: the compact toolbar, every song-filter option, list and empty-state updates, Sort, New song, mobile overflow, and unchanged desktop filter pills all behaved as expected.

---

## 2026-08-21 - Clearer mobile homepage display headings

### What we were trying to achieve

Keep the condensed homepage headings bold and recognisable on phones without their heavy strokes crowding into a block.

### Feature / change being made

Phone-only display type treatment that uses Thunder Bold, a larger fluid scale, and more line separation while preserving the existing copy and desktop design.

### Files changed

- `public/marketing.html`
- `tests/critical-contracts.test.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The 393-pixel baseline rendered the problem heading at 64px in Thunder Black with a 47.36px line advance.
- The revised phone rule renders that heading at 86.46px in Thunder Bold with a 72.63px line advance. The display remains condensed and forceful, but the letters and lines are easier to distinguish.
- Supporting display headings use a smaller companion tier so feature and showcase sections do not become oversized.
- Local checks at 320, 393, 430, and 600 pixels found no horizontal page or heading overflow. Desktop typography is outside the new media rule.
- PR #25 preview verification passed on a real phone on 2026-08-21. The revised headings were clear, and no unwanted collision or section height was reported.

---

## 2026-08-21 - Pricing order and annual billing default

### What we were trying to achieve

Make the public pricing section read as a clear upgrade path on every screen and present the annual saving without requiring visitors to find the toggle first.

### Feature / change being made

Consistent Free, Pro, Studio ordering plus Annual as the initial billing period on the marketing homepage.

### Files changed

- `public/marketing.html`
- `tests/critical-contracts.test.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The pricing markup was already ordered Free, Pro, Studio. A mobile CSS rule moved the featured Pro card ahead of Free when the grid stacked.
- Removing that override preserves the expected upgrade sequence while the red treatment and “Most popular” badge continue to recommend Pro.
- Annual now begins active in the HTML and the controller, preventing a monthly-price flash before JavaScript runs. Pro begins at £7.17 per month with £86 billed yearly; Studio begins at £15.83 per month with £190 billed yearly.
- Monthly remains available from the same control and retains its original prices and billing notes.
- Revised PR #25 preview verification passed on a real phone on 2026-08-22. Plans appeared as Free, Pro, Studio; Annual was selected initially; and switching to Monthly and back restored the correct prices and billing states.

---

## 2026-08-22 - Mobile Song Room bento hero

### What we were trying to achieve

Make the phone homepage communicate people creating together while giving the Song Room name a clear, memorable position in the opening screen.

### Feature / change being made

Approved variation C of the mobile homepage hierarchy: the full collaborator bento remains, “Song Room” is drawn over the upper half of the lead image, and the former phone “Create Together” sign-off is removed.

### Files changed

- `public/marketing.html`
- `tests/critical-contracts.test.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The new phone wordmark reuses the real Thunder outline paths and letter timing already used by Song Room loading screens.
- The approved concise phone explanation stays attached to the lead image, all four supporting collaborator images are present from first paint, and the primary CTA remains in the lower safe-area region. The fuller desktop explanation is unchanged.
- The small phone navigation logo is hidden so the animated wordmark becomes the first clear brand statement.
- Reduced-motion users receive the completed outline immediately. Tablet and desktop hero artwork, layout, and navigation are unchanged.
- A narrow-phone adjustment keeps the wordmark clear of the explanation at 320 pixels without reducing the CTA targets.
- Local visual verification passed at 320, 393, and 430-pixel phone widths plus a 1440-pixel desktop width. Preview verification on a real iPhone is still required before rollout.
- Preview feedback tightened the hierarchy before merge: the visible top of the Song Room drawing now uses the same inset as its left edge, the explanation has a consistent measured gap below the wordmark instead of drifting with image height, and its heading is at least the same size as the supporting text.
- A final phone preview adjustment moves the complete explanation group 12 pixels lower while preserving the heading-to-body spacing and desktop composition.
- Follow-up phone feedback adds a separate 12-pixel breathing space above “What is The Song Room?” so the yellow heading no longer crowds the outlined wordmark.
- The final PR #26 preview passed verification on a real phone on 2026-08-22, including the wordmark inset, heading separation, supporting copy hierarchy, collaborator-image composition, and lower-page actions.

---

## 2026-08-22 - Mobile interface production closeout

### What we were trying to achieve

Bring the product backlog and staged review record into line with the completed mobile production rollouts before starting another technical batch.

### Feature / change being made

Documentation-only closeout for the mobile homepage CTA, immediate copy, bento composition, compact dashboard filter, heading and pricing treatment, and final Song Room hero hierarchy.

### Files changed

- `PRODUCT_BACKLOG.md`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- PRs #21 to #26 merged as `779501d5`, `d3237af0`, `ec006494`, `a3afc4b1`, `b056cdc9`, and `d5181516`.
- Both Vercel statuses succeeded for every merge. The affected phone flows passed real-device preview checks, and the final live homepage returned `200` with the approved Song Room wordmark and copy-spacing rules.
- No application code, database schema, environment variables, or production configuration changed in this closeout.
- No confirmed P1 finding remains from the staged review. TEST-001 is the recommended next focused batch, starting with a scoped behavioral browser and automated-accessibility test plan.

---

## 2026-08-22 - Public browser and accessibility regression suite

### What we were trying to achieve

Close the staged review's browser-testing gap with a small repeatable suite that doesn't need a real account or access to production data.

### Feature / change being made

Desktop and mobile Chromium checks for the public homepage, Google-only login, primary keyboard journeys, cookie consent persistence, reduced motion, phone-width overflow, and serious or critical automated accessibility regressions.

### Files changed

- `.github/workflows/browser-accessibility.yml`
- `.gitignore`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`
- `package.json`
- `package-lock.json`
- `playwright.config.mjs`
- `tests/browser/public-accessibility.spec.mjs`

### Notes

- The suite uses placeholder public Supabase values and never signs into an account, so pull-request runs can't mutate staging or production data.
- Axe found an existing serious contrast result on the homepage feature numbers and footer. Those exact selectors are a documented, removable baseline; every new serious or critical finding still fails CI.
- Failed GitHub Actions runs retain the Playwright report, screenshots, test results, and retry trace for seven days.
- The local visual check at 393 by 852 showed the complete approved mobile composition with no framework error overlay or browser console error.

### Production closeout

- PR #28 squash-merged into `clone-clean` as `0cc61bf6` on 2026-08-22.
- The browser-accessibility job and both Vercel preview checks passed before merge. Both production deployments passed afterward.
- The live homepage and Google-only login route returned `200`, and the workflow file is present on `clone-clean`.

---

## 2026-08-22 - Homepage contrast baseline removal

### What we were trying to achieve

Remove every known serious or critical homepage accessibility exception without flattening the approved dark editorial hierarchy.

### Feature / change being made

Colour-only contrast correction for the oversized feature numbers, footer wordmark, footer links, and copyright text, followed by removal of their temporary Axe baseline.

### Files changed

- `public/marketing.html`
- `tests/browser/public-accessibility.spec.mjs`
- `tests/critical-contracts.test.mjs`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- The 80-pixel feature numbers move from 1.13:1 to 3.50:1 using a muted red that remains secondary to the main headings.
- The small red footer wordmark now measures 4.90:1, while links and copyright text move from 4.42:1 to 4.61:1 with a minimal neutral shift.
- Layout, typography, content, animation, and interaction are unchanged.
- Desktop and mobile Chromium pass Axe with no serious or critical allowlist entries.
- Axe scans make only the existing scroll-reveal transition instantaneous, preventing machine speed from measuring text halfway through a 700ms opacity fade while keeping the final colour checks strict.
- PR #29 preview verification passed. The user confirmed the numbered feature treatment and footer look correct, with no visual issue reported.

### Production closeout

- PR #29 squash-merged into `clone-clean` as `d3d78f8c` on 2026-08-22.
- Both Vercel production deployments passed. The live homepage and login returned `200`, the expected readable colour tokens were present, and a live desktop Axe scan found no serious or critical violations.

---

## 2026-08-22 - Report-only Content Security Policy

### What we were trying to achieve

Start CONFIG-001 without risking a production outage by observing CSP violations before enforcing any new browser restriction.

### Feature / change being made

Route-aware `Content-Security-Policy-Report-Only` headers for the app and embeddable playlist player, plus a bounded same-origin report collector for sanitized Vercel runtime logging.

### Files changed

- `next.config.js`
- `app/api/csp-report/route.ts`
- `tests/critical-contracts.test.mjs`
- `tests/browser/public-accessibility.spec.mjs`
- `playwright.config.mjs`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Notes

- The policy reflects the browser sources currently used by Supabase auth and storage, Google Analytics, Google fonts and avatars, and GitHub-hosted marketing media.
- The header is report-only and cannot block page scripts, styles, images, audio, fonts, API traffic, authentication, or checkout navigation.
- Existing enforced framing remains unchanged: normal routes retain `X-Frame-Options: DENY`, while `/embed/*` remains intentionally frameable through its existing `frame-ancestors *` policy.
- `/api/csp-report` accepts the standard CSP and Reporting API content types, rejects bodies over 16 KB, processes at most 10 reports per request, strips query strings and hashes, and never logs policy text or script samples.
- Contract tests cover the standard and embed header variants plus report-input safeguards. The browser suite checks the real response header and valid/oversized report responses.
- Local verification passed: 32 contract tests, 7 browser checks across desktop and mobile Chromium with 3 expected project-specific skips, lint with no errors and 53 pre-existing warnings, the production build, and the production-dependency audit with zero known vulnerabilities. Preview observation and production rollout remain pending, and CSP enforcement is explicitly outside this change.
- Preview verification on 2026-08-23 passed Google sign-in, dashboard loading, song playback, upload, public sharing, and playlist embedding. The repeated `/_next/static/css/... was preloaded but not used` browser messages are non-blocking Next.js preload timing warnings and are unrelated to CSP.
- The report collector captured preview-only Vercel Toolbar sources at `https://vercel.live` and a real Google Tag Manager image beacon at `https://www.googletagmanager.com/a`. The toolbar is not part of Song Room and remains excluded; `img-src` now includes `https://www.googletagmanager.com` for the legitimate beacon.
- The observed preview requests returned only successful or redirect statuses in the available runtime window, with no 5xx status.
- Revised local verification passed all 32 contract tests and a complete optimized Next.js build using the same inert Supabase placeholders as public CI. The normal build command's first run stopped only because this restarted local workspace had no Supabase variables loaded.
- Revised preview deployment `dpl_E477RGjURnc6QbXdJuJceSGuVKVq` reached Ready and all PR checks passed. The landing page loaded after analytics consent, and deployment-specific runtime inspection found no CSP reports, error or fatal logs, or failed application requests.

---

## 2026-08-23 - Tier signup and upgrade journey assessment

### What we were trying to achieve

Turn the homepage pricing choices into distinct beta-ready signup journeys and decide where plan suggestions or automated emails can help without interrupting the core collaboration experience.

### Feature / change being made

Documentation-only product and technical specification for tier-aware Google signup, post-auth plan confirmation, contextual upgrade prompts, lifecycle-email boundaries, and funnel measurement.

### Files changed

- `TIER_SIGNUP_AND_UPGRADE_JOURNEY.md`
- `PRODUCT_BACKLOG.md`
- `public-mvp-roadmap.md`
- `UPDATE_LOG.md`

### Notes

- Current code confirms that all three homepage plan buttons point to `/login`, while the login callback carries only a restricted post-auth destination and `/upgrade` does not read the selected plan or annual homepage default.
- The recommended route contract uses one Google authentication system with separate Free, Pro, and Studio entry URLs. Paid users confirm the preselected choice before Stripe; workspace invites take priority and checkout stays owner-only.
- Existing limit prompts are the right starting point for in-product upgrades. Generic launch popups and promotional nurture are excluded from beta.
- The attached Flow and Apollo emails were treated only as reference material. Trial-expiry messaging is appropriate only for a real trial; pricing-abandonment email is deferred until Song Room has consent handling, durable events, deduplication, and evidence that the message is useful.
- No application code, database schema, environment variable, email automation, or production behaviour changed in this assessment.

---

## 2026-08-23 - Tier-aware signup and plan confirmation

### What we were trying to achieve

Keep a visitor's Free, Pro, or Studio choice from the homepage through Google account creation, then take them to the right first destination without sending anyone to Stripe automatically.

### Feature / change being made

Allowlisted tier entry routes, plan-aware Google login copy and redirect handling, owner-aware paid-plan confirmation, and checkout-return preservation.

### Files changed

- `lib/signupIntent.ts`
- `app/signup/[plan]/page.tsx`
- `middleware.ts`
- `app/login/page.tsx`
- `app/login/page.module.css`
- `app/upgrade/page.tsx`
- `app/upgrade/upgrade.module.css`
- `app/api/billing/checkout/route.ts`
- `public/marketing.html`
- `tests/critical-contracts.test.mjs`
- `tests/browser/public-accessibility.spec.mjs`
- `TIER_SIGNUP_AND_UPGRADE_JOURNEY.md`
- `PRODUCT_BACKLOG.md`
- `public-mvp-roadmap.md`
- `UPDATE_LOG.md`

### Notes

- Free, Pro, and Studio now have distinct homepage routes. The paid links follow the annual/monthly control, while the normal Sign in link remains neutral.
- One Google auth system remains canonical. Only allowlisted plan, billing, and checkout-cancellation destinations can cross the callback boundary, and a stored workspace invite wins over pricing intent.
- Paid selections open a confirmation screen with the exact plan and price. Workspace role and current plan come from `/api/auth/bootstrap`; only an owner of an eligible workspace can start the existing Stripe checkout route.
- Cancelling Stripe returns to the same selected plan and billing period. Middleware keeps that safe query through a fresh login if the session has expired.
- The newly exercised upgrade page also received readable small-print colours after Axe exposed existing serious contrast failures.
- Local contract, TypeScript, and desktop/mobile browser checks pass. Preview Google OAuth, real Stripe test checkout/cancellation, production rollout, and durable funnel storage remain pending.

---

## 2026-08-26 - Tier-aware signup Preview verification

### What we were trying to achieve

Validate the external Preview configuration and the owner paid-plan journey before deciding whether PR #31 is ready for production.

### Feature / change being made

Verification notes for the Vercel Preview Stripe Test separation, Google account handoff, all four paid-price mappings, and cancellation return.

### Files changed

- `PRODUCT_BACKLOG.md`
- `TIER_SIGNUP_AND_UPGRADE_JOURNEY.md`
- `public-mvp-roadmap.md`
- `UPDATE_LOG.md`

### Notes

- Preview now has its own Stripe Test secret and four test price IDs. The existing live prices and referral coupon are Production-only, and the Production webhook configuration was not changed.
- Refreshed Preview deployment `dpl_6WHLuBoKseuGXv5StTP8Y3Zt2TDj` reached Ready for commit `e63b768aa612878719be1656bf4dc9ba19535e0c` after the latest production base was merged. All PR checks passed and the merge state was clean.
- The real Google owner flow reached the selected Pro annual confirmation. Stripe Sandbox showed all four expected Preview prices: Pro at £9/month or £86/year and Studio at £19/month or £190/year.
- Cancelling Checkout returned to the same Preview selection and showed that the plan had not changed. This passed for the original Pro annual journey and the final Studio monthly check. Deployment-specific inspection found no error or fatal runtime logs during the test window.
- The real-device mobile Pro annual path passed, including the Preview return, selected price, Stripe Sandbox handoff, and cancellation return.
- No payment was submitted. Preview webhook delivery and the Production rollout remain pending.

## 2026-08-26 — SEO discoverability (robots + sitemap) + dependency scanning

### What we were trying to achieve

Work through a pre-launch checklist (SEO, security, UX) against the live build and close the concrete gaps. The site had no robots.txt, no sitemap.xml, and no automated dependency scanning.

### Feature / change being made

Added Next.js App Router `robots.ts` and `sitemap.ts` for crawler discoverability, and enabled Dependabot for dependency scanning. Logged the remaining checklist items to PRODUCT_BACKLOG.md.

### Files changed

- `app/robots.ts` (new)
- `app/sitemap.ts` (new)
- `PRODUCT_BACKLOG.md` (pre-launch checklist audit appended)
- `.github/dependabot.yml` (new — on the `main` default branch, as Dependabot requires)

### Notes

- Confirmed working: production deploy `dpl_iAQPNVMhkN3s48sTmPuPgSG3VFs1` (commit `aa86caa`) reached Ready; live at https://song-room.live/robots.txt and https://song-room.live/sitemap.xml.
- Output uses the non-www host because `NEXT_PUBLIC_APP_URL=https://song-room.live`; consistent with the marketing canonical.
- Dependabot config must live on the default branch, so it sits on `main` with `target-branch: clone-clean` (update PRs open against production). `sharp` is ignored to preserve the 0.32.6 pin required by Vercel.
- The npm-audit CI workflow (`.github/workflows/dependency-audit.yml`) was NOT committed — the PAT lacks the Workflows permission; it needs to be added manually in the GitHub UI.
- Secret rotation (Supabase service-role key, Resend key, GitHub PAT) is being handled separately.


## 2026-08-26 — Public /trust page (security & launch readiness)

### What we were trying to achieve

Give the security + discoverability showcase a permanent home on our own domain (rather than the GitHub Pages wireframe), so it can be linked and shown publicly — including in launch content.

### Feature / change being made

New public `/trust` route presenting the in-place security and SEO/discoverability measures as two checked-off sections. Public-safe: only genuine, implemented measures are shown — no gaps, keys, project IDs, or internal paths.

### Files changed

- `app/trust/page.tsx` (new — follows the `/privacy` + `/terms` self-contained page pattern: inline styles, sticky nav, ThunderLC title)
- `middleware.ts` (added `/trust` to `publicRoutes` so it renders unauthenticated)
- `app/sitemap.ts` (added `/trust`)

### Notes

- Confirmed working: production deploy `dpl_G3F56vGYy9oSyuWKhLsQ8i46Q1ew` (commit `a84d1e3`) reached Ready; live at https://www.song-room.live/trust (HTTP 200, unauthenticated), and present in the sitemap.
- Design mirrors the approved launch-readiness wireframe (straw-yellow check grid) inside the app's legal-page chrome.
- Content is a manual snapshot: when a new protection ships (e.g. signup bot protection), update the item lists + the "12/11" counts in `app/trust/page.tsx`.
- The original GitHub Pages version remains at `wireframes/Song Room Branding/launch-readiness-v1.html` as the design reference.

---

## 2026-08-27 - Stripe customer recovery before Checkout

### What we were trying to achieve

Restore paid-plan Checkout for workspaces whose saved Stripe customer ID belongs to an old or deleted Stripe account, as exposed by the PR #31 production smoke test.

### Feature / change being made

Validate an existing Stripe customer before creating a subscription Checkout Session. If Stripe confirms that the customer is missing or deleted, create a replacement under the currently configured Stripe account and save its ID to the same workspace before continuing.

### Files changed

- `app/api/billing/checkout/route.ts`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Notes

- Valid Stripe customers continue through the existing Checkout path without being changed.
- Only a confirmed missing or deleted customer triggers replacement. Authentication, permissions, rate limits, and other Stripe failures still stop Checkout and surface through the existing error response.
- No Stripe object, Supabase record, environment variable, Preview deployment, or Production deployment was changed while preparing this local hotfix.
- Preview verification and production rollout remain pending.

---

## 2026-08-27 - Plan confirmation hierarchy

### What we were trying to achieve

Remove the conflicting double highlight shown after a user cancels Stripe Checkout and returns to a specific plan confirmation page.

### Feature / change being made

Reserve the strong card border and primary paid action for the selected plan during a plan-specific confirmation journey. Keep the Pro “Most popular” treatment on the normal comparison screen, where it remains useful.

### Files changed

- `app/upgrade/page.tsx`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Notes

- A Studio confirmation now highlights Studio alone, hides the Pro promotional badge, and gives alternative plans quieter actions.
- A Pro confirmation behaves the same way in reverse.
- The general “Choose your plan” view still highlights Pro as the most popular option.
- The change is visual hierarchy only. Plan selection, prices, workspace permissions, and Stripe Checkout behaviour are unchanged.

---

## 2026-08-27 - Current-plan hierarchy and Settings return path

### What we were trying to achieve

Make the general plan comparison reflect the workspace's actual account state and keep users inside Plan & Billing when they cancel a Stripe Checkout that started there.

### Feature / change being made

Give the current workspace plan the strong comparison-card treatment and a “Your current plan” badge. Carry a strictly validated Settings return context through Checkout cancellation so the Back control returns to Plan & Billing instead of the dashboard.

### Files changed

- `app/settings/plan/page.tsx`
- `app/upgrade/page.tsx`
- `app/upgrade/upgrade.module.css`
- `app/api/billing/checkout/route.ts`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Notes

- The current plan is now the only strongly highlighted card on the general comparison screen. Pro can retain a quieter “Most popular” recommendation without competing with workspace state.
- Plan-specific confirmation journeys still highlight only the selected plan.
- Only the exact `settings` return value is accepted by the Checkout route. Other values fall back to the existing dashboard return behaviour.
- No Stripe products, prices, customers, subscriptions, environment variables, or production settings were changed.

---

## 2026-08-28 — Dashboard background audio: reliable auto-advance + next-track preload

### What we were trying to achieve

The dashboard mini-player stopped advancing to the next track once the phone was locked or backgrounded — e.g. playing from the dashboard, pocketing the phone for a run, or handing off to a car. Playback reached the end of a track and stalled instead of moving on. In the car, the head-unit controls showed no "next" option, and after manually skipping the artwork and controls didn't refresh. Goal: make end-of-track auto-advance and the lock-screen / car (CarPlay / Android Auto) controls work reliably while the app is backgrounded, and preload the upcoming track so changeovers are smooth.

### Feature / change being made

Bug fix + enhancement to the dashboard `<audio>` playback engine. Track changes no longer wait on the network and now happen synchronously inside the `ended` / Media Session task, so they are permitted while the screen is locked. Added background whole-queue URL resolution at play time, single-next-track byte preloading via a hidden audio element, and Media Session `setPositionState` for lock-screen / CarPlay position and next/prev reliability.

### Files changed

- `app/dashboard/page.tsx`

### Notes

- Root cause: `onEnded → handlePlayerEnded` `await`ed a `/api/versions/[id]` fetch to resolve the next track's public URL *before* calling `play()`. A locked mobile tab freezes that fetch, and even when it resolves, a `play()` that lands after an `await` is blocked in the background — so playback died at the end of track 1 and the car's Media Session went stale (no next control, stale artwork).
- Fix: `hydrateUpcomingUrls()` resolves every upcoming track's URL in the background as soon as playback starts (public `getPublicUrl` URLs, no expiry, safe to resolve ahead of time). `startResolvedTrack()` / `moveToIndex()` perform a synchronous `src`-swap + `play()` when the URL is already resolved (the normal case); an async resolve is only used as a foreground fallback. `handlePlayerEnded` and `skipTrack` are now synchronous.
- Preload: exactly one next track's bytes are warmed via a hidden `<audio preload="auto">` element. Intentionally one track only — mobile browsers throttle byte-level preload on backgrounded elements, and buffering 2–3 tracks ahead wastes cellular data for tracks the listener may skip.
- Media Session: added `setPositionState` on `loadedmetadata` / `timeupdate` / `durationchange` for accurate lock-screen / CarPlay scrubbing and reliable next/prev. Background URL resolution runs silently (no `window.alert` on a locked phone).
- Deploy: production `dpl_7rY4dNcVkxsyaM1x9YbamMrUMG32` (commit `fd40abf`) reached Ready; passed the `npm test` prebuild gate and `npx tsc --noEmit`.
- **Verification status: VERIFIED (auto-advance).** Confirmed on a real mobile device on Wi-Fi, and in-car over cellular (2016 BMW X5 — Bluetooth only, no CarPlay/Android Auto): with the phone locked and off Wi-Fi, playback now rolls from one track to the next on its own. This was the original reported failure and it is resolved.
- **Known limitation (not a regression, not fixable from the web app):** On the iDrive head unit, rotating the controller / using the wheel to *browse the track list* shows only the currently-playing track, and selecting it replays that track. A web app cannot publish a browsable queue to the OS media session — the Web Media Session API only exposes the *current* track's metadata, so iOS/Android hand the car a single-item list. Native apps (e.g. Spotify) populate this via platform queue APIs that are unavailable to web pages. The car controls a web app *can* drive are play/pause and skip next/previous via AVRCP passthrough (`nexttrack` / `previoustrack` handlers). Dedicated skip-button behaviour on this specific head unit is still to be confirmed separately.

---

## 2026-08-28 - PR #40 plan journey Preview verification

### What we were trying to achieve

Confirm that Stripe customer recovery, plan-card hierarchy, and the Settings return path work together in the real Preview journey before production rollout.

### Feature / change being made

Verification-only closeout for the PR #40 Preview. No application behaviour was changed in this entry.

### Files changed

- `UPDATE_LOG.md`

### Notes

- The general plan comparison correctly highlighted the workspace's actual plan with the “Your current plan” badge while keeping the Pro recommendation visually quieter.
- Starting a Pro or Studio upgrade from Settings reached Stripe Test Checkout without the stale-customer error.
- Cancelling Checkout returned to the selected plan confirmation, where only that plan was highlighted.
- The confirmation page's Back control returned to Settings → Plan & Billing instead of the dashboard.
- No Stripe payment was submitted. Production rollout remains pending.

---

## 2026-08-28 - Mobile global navigation and priority mobile backlog

### What we were trying to achieve

Restore the authenticated destinations that disappeared when the desktop sidebar is hidden on mobile, and capture two beta-priority mobile usability gaps while they were fresh.

### Feature / change being made

Connect the existing accessible account-menu pattern to the mobile workspace header. The profile control now exposes Dashboard, Playlists, Settings, and Sign out without adding more permanent controls to the already tight header. Record the missing signed-out Login route and the proposed single Edit journey for mobile song management without implementing those separate changes yet.

### Files changed

- `components/AccountMenu.tsx`
- `components/AccountMenu.module.css`
- `components/WorkspaceSwitcher.tsx`
- `components/WorkspaceSwitcher.module.css`
- `tests/critical-contracts.test.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The workspace name remains the trigger for switching workspaces. The profile image or account initial is now the trigger for global account navigation.
- The menu preserves arrow-key navigation, Escape-to-close, visible focus, and coarse-pointer targets of at least 44 pixels.
- Desktop navigation, workspace switching, account permissions, song behaviour, and billing behaviour are unchanged.
- The two newly logged backlog items need their own scoped design and implementation work.

---

## 2026-08-28 - Preserve profile photos across the mobile app shell

### What we were trying to achieve

Keep the authenticated profile image visible after moving from the dashboard into Settings, Playlists, or Upload through the new mobile account menu.

### Feature / change being made

Carry the canonical avatar URL already returned by the Settings summary through `SettingsProvider` and into every Settings-backed `AppShell`. Record the separate mobile Settings section-navigation problem without changing that layout in this fix.

### Files changed

- `lib/settingsContext.tsx`
- `app/settings/layout.tsx`
- `app/playlists/layout.tsx`
- `app/upload/layout.tsx`
- `tests/critical-contracts.test.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- No extra profile request was added. Settings reuses `identity.avatarUrl` from its existing canonical summary response.
- The initial remains the fallback when an account genuinely has no profile image.
- Authentication, workspace switching, navigation destinations, permissions, and profile storage are unchanged.

---

## 2026-08-28 - PR #41 mobile navigation Preview verification

### What we were trying to achieve

Confirm on a real mobile viewport that the restored account navigation reaches Settings and keeps the authenticated profile image visible across the app shell.

### Feature / change being made

Verification-only closeout for the PR #41 Preview. No application behaviour changed in this entry.

### Files changed

- `UPDATE_LOG.md`

### Notes

- The mobile profile control displayed the new account menu correctly and opened Settings from the dashboard.
- The first Settings check exposed a missing profile photo because its provider discarded the canonical avatar URL; that regression was corrected in commit `a3a3511d` without adding another request.
- The refreshed Preview then showed the same real profile image in Settings as the dashboard.
- The wrapped Settings section navigation was captured separately as P2 beta polish. It was not changed in PR #41.
- All 35 contracts, TypeScript, the browser accessibility job, and both Vercel Preview deployments passed before this manual check.
- Production rollout remains pending.

---

## 2026-08-29 - Expose Login in the signed-out mobile homepage

### What we were trying to achieve

Give returning mobile users an immediately visible route into their existing account instead of making them hunt for a desktop-only Sign in link or reuse a signup route.

### Feature / change being made

Keep “Start for free” as the primary phone action and replace the phone-only “See how it works” action with a distinct “Log in” link. Larger screens keep their existing navigation and explainer action.

### Files changed

- `public/marketing.html`
- `tests/critical-contracts.test.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The Login action uses the existing `/login` route and a 44-pixel minimum touch target.
- Signup routing, Google authentication, desktop navigation, and the desktop “See how it works” link are unchanged.
- Preview verification passed on PR #42. Production rollout remains pending.

---

## 2026-08-29 - PR #42 mobile Login Preview verification

### What we were trying to achieve

Confirm on a real mobile viewport that returning signed-out users can immediately reach Login without weakening the Free signup journey.

### Feature / change being made

Verification-only closeout for the PR #42 Preview. No application behaviour changed in this entry.

### Files changed

- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- “Start for free” and “Log in” were both visible in the opening mobile view.
- “Log in” reached the existing account login journey.
- “Start for free” continued to open the Free signup journey.
- Preview verification passed. Production rollout remains pending.

---

## 2026-08-29 - Consolidate mobile song management into one Edit sheet

### What we were trying to achieve

Remove the four competing management icons from every compact mobile song row while keeping every existing song-management capability easy to reach.

### Feature / change being made

Show one accessible pencil control on mobile and use the existing full-screen song sheet as the single place to rename a song, change its cover image, update its stage, inspect activity, open it, or start the confirmed deletion flow. Keep the existing desktop controls unchanged.

### Files changed

- `app/dashboard/page.tsx`
- `app/dashboard/dashboard.module.css`
- `tests/critical-contracts.test.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The song artwork and row remain the primary route into the song; Edit is not the only navigation path.
- Title and cover changes reuse the existing APIs and upload validation.
- Delete remains owner-only and still requires the existing confirmation dialog.
- The Edit control and sheet actions use touch targets of at least 44 pixels. The sheet is keyboard-labelled, focus-trapped, Escape-dismissible, and scrollable on short screens.
- Preview and production verification remain pending.

---

## 2026-08-29 - Refine the PR #43 mobile Edit sheet hierarchy

### What we were trying to achieve

Keep the sheet's primary Open song action immediately visible on taller phones, prevent the global Feedback control from covering it, and move destructive deletion away from routine editing controls.

### Feature / change being made

Place a 90%-opaque Open song button over the lower part of the artwork, move the owner-only Delete song action into a visually separated danger area at the end of the sheet, and raise the modal sheet above page-level floating controls. Capture a separate future reduction of the global Feedback button without changing that component in this slice.

### Files changed

- `app/dashboard/page.tsx`
- `app/dashboard/dashboard.module.css`
- `tests/critical-contracts.test.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Tapping elsewhere on the artwork still closes the sheet; the overlaid action stops propagation and opens the song.
- Delete remains owner-only and still enters the existing confirmation flow.
- The refined PR #43 Preview passed its real-device mobile check. The final copy polish removes the redundant visible “Danger zone” heading while retaining the consequence text and right-aligned Delete song action; a refreshed Preview visual check remains pending.
- The compact bug-icon treatment for Feedback is backlog-only.

---

## 2026-08-29 - PR #43 mobile Edit sheet Preview verification

### What we were trying to achieve

Confirm on a real mobile device that the consolidated song-management sheet is clearer, keeps its primary action visible, and separates destructive deletion from routine editing.

### Feature / change being made

Verification-only closeout for the PR #43 Preview. No application behaviour changed in this entry.

### Files changed

- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The single Edit button passed and was judged substantially clearer than the former four-icon row.
- Open song remained visible over the artwork, the editing controls worked, and the global Feedback control no longer covered sheet actions.
- Delete song remained at the end of the sheet, retained its consequence text and confirmation flow, and no longer displayed the redundant “Danger zone” heading.
- All 36 contracts, TypeScript, the browser accessibility job, and both Vercel Preview deployments passed.
- PR #43 is clean and mergeable against `clone-clean`. Production remains unchanged pending explicit merge authority.

---

## 2026-08-30 - Compact the mobile Settings navigation

### What we were trying to achieve

Replace the large wrapping grid of Settings links on phones with a clearer section switcher that uses less vertical space.

### Feature / change being made

Show one labelled native section selector on mobile, keep its options restricted by the existing owner permissions, and preserve the current desktop Settings sidebar without introducing a second navigation data source.

### Files changed

- `app/settings/layout.tsx`
- `app/settings/settings.module.css`
- `tests/critical-contracts.test.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The selector shows the active Settings section and routes through the existing Next.js navigation path.
- Its native interaction, visible label, focus ring, and 44-pixel minimum height cover touch and keyboard use.
- Preview and real-device verification remain pending.

---

## 2026-08-30 - Remove the collapsed edit-sheet rail from the mobile player

### What we were trying to achieve

Remove the stray one-pixel rule that appeared across the mobile playback controls and made the player look visually split.

### Feature / change being made

Hide the collapsed song edit sheet's top border while the mini-player is open. The sheet keeps its divider when it is actually visible, and the mini-player returns to its existing translucent treatment.

### Files changed

- `app/dashboard/dashboard.module.css`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Notes

- Rendered DOM inspection identified the exact one-pixel element as `.bottomSheetWithPlayer`, whose collapsed top border was left 76 pixels above the viewport edge behind the player controls.
- Making only the border colour transparent did not work because the sheet's opaque background still painted underneath the transparent border box. The collapsed state now removes the border width entirely.
- The two earlier player-surface changes were reverted because the player itself was not painting the line.
- Playback state, queue behaviour, transport layout, safe-area spacing, and player stacking are unchanged.
- Corrected Preview passed all automated checks and was verified on an iPhone 17 Pro Max and in Chrome's mobile emulator. The unwanted rule is gone and the transport controls continue to work normally.

---

## 2026-09-01 - Return complete referral links in every environment

### What we were trying to achieve

Fix referral links that appeared as a relative path such as `/r/TSR-GNPKT` when the optional public app URL variable was absent.

### Feature / change being made

Build referral links from the authenticated API request origin so Preview links point to the current Preview and production links point to the live site.

### Files changed

- `app/api/referrals/code/route.ts`
- `app/api/referrals/summary/route.ts`
- `app/r/[code]/route.ts`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Notes

- The referral code and reward logic are unchanged.
- Both referral endpoints now follow the request-origin pattern already used by workspace invites and Stripe return URLs.
- The referral entry route now redirects with an absolute URL from the same request origin. This fixes the Vercel runtime error raised by its former relative `/?ref=...` redirect.
- Preview verification passed. The Settings field displayed the complete Preview URL, copying it preserved the full address, and opening the referral route redirected successfully instead of returning HTTP 500.

---

## 2026-09-01 - PR #44 Preview verification

### What we were trying to achieve

Confirm the compact mobile Settings navigation and the corrected referral journey together before merging PR #44.

### Feature / change being made

Verification-only closeout for the PR #44 Preview. No additional application behaviour changed in this entry.

### Files changed

- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The mobile Settings section selector passed and replaced the former wrapping link grid.
- The desktop Settings sidebar remained unchanged.
- The authenticated Settings header displayed the user's profile image correctly.
- Referral fields returned complete environment-specific URLs, and opening the copied Preview link completed the referral redirect without an HTTP 500 response.
- All GitHub checks and both Vercel Preview deployments passed. Production remains unchanged pending the approved squash merge.

---

## 2026-09-02 - Start the consolidated commenting workspace

### What we were trying to achieve

Turn waveform seeking back into an effortless listening action and move timestamped collaboration into a dedicated responsive comments workspace.

### Feature / change being made

Record the approved user journey, responsive behaviour, accessibility requirements, data boundaries, failure handling, acceptance criteria, and rollback plan before changing the authenticated version page. Close the already-verified PR #44 rollout record at the same time.

### Files changed

- `COMMENTING_WORKFLOW_REDESIGN.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- PR #44 squash-merged as `2fb7cd8e`; the `song-review-app-v2` production deployment completed successfully.
- The live homepage returned 200, protected Settings redirected to the allowlisted login destination, and the live referral entry redirected without an HTTP 500 response.
- The commenting change is confined to the authenticated version review experience and should reuse the current thread APIs and canonical server data.
- No database migration, storage change, billing change, new dependency, or external configuration is planned.

---

## 2026-09-02 - Build the consolidated commenting workspace and compact Feedback control

### What we were trying to achieve

Make waveform seeking quick and interruption-free, give timestamped conversations a stable review surface, and replace the oversized floating Feedback button with a discreet bug control.

### Feature / change being made

Separate waveform seeking from comment creation, move existing threads and replies into one responsive comments workspace, preserve comment-linked actions and deep links, and keep unfinished drafts recoverable during failures and guarded during navigation.

### Files changed

- `app/songs/[id]/versions/[versionId]/VersionCommentsPanel.tsx`
- `app/songs/[id]/versions/[versionId]/page.tsx`
- `app/songs/[id]/versions/[versionId]/version.module.css`
- `components/BetaFeedback.tsx`
- `components/BetaFeedback.module.css`
- `tests/critical-contracts.test.mjs`
- `COMMENTING_WORKFLOW_REDESIGN.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Empty waveform taps and clicks now seek only. Keyboard users can seek in five-second steps with the arrow keys, jump with Home and End, and hear the current slider value.
- `Add comment at {time}` pauses playback, captures the playhead time, and opens the same comments component as a fixed desktop rail, compact side drawer, or phone sheet.
- Existing markers open the matching conversation. A new comment within two seconds of an existing thread offers Reply or Start separate comment rather than merging silently.
- Existing thread, reply, action, notification, deep-link, version, and workspace data paths remain unchanged.
- Failed posts retain their draft and timestamp. Leaving or changing version with a draft asks before discarding it.
- The Feedback form is unchanged, but its large labelled trigger is now a 44-pixel bug icon with an accessible name and expanded state.
- Marketing copy now describes free waveform seeking followed by an explicit timestamped comment action, matching the shipped interaction.
- `npm test`, TypeScript checking, focused ESLint, and the Next.js compile/type phase pass. The local full build reaches page-data collection and then stops because local Supabase variables are intentionally absent; Preview will provide the environment-backed production build check.
- No migration, new dependency, external configuration, or production change is included.
- Draft PR #46 is open against `clone-clean`, and the `song-review-app-v2` Preview completed its environment-backed build successfully.
- Automated browser accessibility, Preview deployment, and Vercel checks all pass.
- Preview routing sends a signed-out `/dashboard` visit to `/login?redirectTo=%2Fdashboard`, preserving the intended destination.
- The Preview renders the Feedback trigger as a 44 by 44 pixel accessible control. Its dialog opens, reports its expanded state, closes with Escape, and restores focus to the trigger.
- The Preview homepage now shows the corrected seek-first commenting copy.
- Authenticated song review behaviour still requires the approved consolidated manual test deck before PR #46 can leave draft or merge.

---

## 2026-09-02 - Refine the PR #46 commenting experience after device testing

### What we were trying to achieve

Remove crowding from the desktop comments header, make new comments feel immediate, and restore the shared beta and Feedback controls on the mobile song page.

### Feature / change being made

Reflow the narrow comments header into two rows, render thread and reply submissions optimistically while the canonical server request completes, and reserve the measured mobile navigation height for global floating controls.

### Files changed

- `app/songs/[id]/versions/[versionId]/VersionCommentsPanel.tsx`
- `app/songs/[id]/versions/[versionId]/page.tsx`
- `app/songs/[id]/versions/[versionId]/version.module.css`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Notes

- New threads and replies now appear in the conversation immediately with a quiet `Sending…` state. The canonical APIs and database remain authoritative.
- Successful requests replace the temporary record and revalidate threads in the background. Failed requests remove the temporary record, restore the exact draft, and keep the existing error recovery path.
- The timestamp, thread actions, and All comments control now occupy a structured two-row header rather than competing for one narrow line.
- The version page now renders the shared beta banner used elsewhere in the authenticated app.
- The mobile bottom navigation publishes its measured height through `--tsr-player-safe-area`, keeping the global Feedback trigger visible above it across device safe areas.
- No API contract, database schema, storage, billing, dependency, or production configuration changed.

---

## 2026-09-02 - PR #46 consolidated Preview verification passed

### What we were trying to achieve

Close the approved desktop and real-device mobile test deck before requesting authority to merge the commenting workspace into production.

### Feature / change being made

Verification-only closeout for the PR #46 Preview. No application behaviour changed in this entry.

### Files changed

- `COMMENTING_WORKFLOW_REDESIGN.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Waveform seeking remained independent from comment creation on desktop and mobile.
- The desktop comments rail, compact drawer, phone sheet, markers, replies, nearby-thread choice, Mark as action, deep links, and draft guard passed.
- The refined thread header no longer overlaps its timestamp or crowds the All comments control.
- Optimistic new comments and replies appeared immediately, then reconciled with the canonical server response without duplication.
- The mobile beta banner and compact Feedback control remained visible without covering the fixed navigation or song controls.
- All repository, browser accessibility, and Vercel Preview checks passed on commit `981bcb65`.
- PR #46 remains a draft and production is unchanged pending explicit merge approval.

---

## 2026-09-02 - PR #46 production closeout

### What we were trying to achieve

Close the consolidated commenting and compact Feedback rollout after the approved merge and confirm that the live deployment remained healthy.

### Feature / change being made

Verification-only production closeout for PR #46. No application behaviour changed in this entry.

### Files changed

- `COMMENTING_WORKFLOW_REDESIGN.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- PR #46 squash-merged into `clone-clean` as `0c78ae81`.
- Production deployment `dpl_3ENYccxC1rxauqmi5KkzRt1EWXYo` reached Ready and serves both live Song Room domains.
- The live homepage and login returned 200, the protected dashboard retained its allowlisted login redirect, and the homepage contained the corrected seek-first review copy.
- The initial production runtime error scan returned no errors.
- No migration, external configuration change, or irreversible rollout step was involved.
- Rollback remains a revert of `0c78ae81` or restoration of the preceding Vercel production deployment.

---

## 2026-09-02 - Prepare CSP enforcement candidate

### What we were trying to achieve

Move the tuned Content Security Policy from observation to browser enforcement without changing its known-good source allowlist or the embeddable playlist framing contract.

### Feature / change being made

Replace the route-aware `Content-Security-Policy-Report-Only` header with `Content-Security-Policy`, while keeping the sanitized same-origin report collector and `Reporting-Endpoints` header active for blocked-request monitoring.

### Files changed

- `next.config.js`
- `tests/critical-contracts.test.mjs`
- `tests/browser/public-accessibility.spec.mjs`
- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The available seven-day Vercel production log window contains no CSP warnings or reports.
- A fresh production crawl covered the homepage with analytics consent, login, privacy, terms, trust, blog pages, an invalid invite, a public-listen error state, and an embed error state. No `securitypolicyviolation` events or CSP console errors were observed.
- A source diff from PR #30 found no new third-party browser origin. Supabase, Google Analytics, Google fonts and avatars, and GitHub-hosted media remain covered by the existing policy.
- Normal routes still enforce `frame-ancestors 'none'` and `X-Frame-Options: DENY`. Embed routes still omit `X-Frame-Options` and enforce `frame-ancestors *` as part of the full policy.
- All 39 contract tests, TypeScript, focused ESLint, 13 applicable browser checks across desktop and mobile Chromium, and the optimized Next.js production build pass. The build retains its pre-existing lint warnings.
- Code is local only. Preview deployment and authenticated verification remain pending explicit Git/GitHub authority. Production remains on the report-only policy.
- Roll back the candidate by reverting the focused header commit. After production rollout, the preceding production deployment remains the immediate operational rollback.

---

## 2026-09-02 - PR #47 enforced CSP Preview verification passed

### What we were trying to achieve

Close the authenticated browser and console release gate before moving the tuned Content Security Policy from report-only observation into production enforcement.

### Feature / change being made

Verification-only closeout for the PR #47 Preview. No application behaviour or allowlist source changed in this entry.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Draft PR #47 and both Vercel Preview checks passed on commit `caf49abe`.
- Primary deployment `dpl_FD6sxrB2nhWKoi5cMk5X9r4o27G4` reached Ready and served the enforced header against the staging Supabase origin.
- Standard routes retained `frame-ancestors 'none'` and `X-Frame-Options: DENY`; the embed route retained the complete enforced policy with `frame-ancestors *` and no `X-Frame-Options` header.
- The signed-out dashboard redirect, report collector, Google sign-in, authenticated dashboard, playback, song review, comments, actions, Plan and Billing journey, and Stripe Test Checkout cancellation path passed.
- The Preview runtime error scan was clean. A deliberate synthetic violation returned 204 and was the only CSP report in the inspected window.
- The browser console showed Vercel's Preview-only injected Toolbar script being blocked from `https://vercel.live`. This is not Song Room application code and remains intentionally excluded rather than widening the production policy for optional Preview tooling.
- `content.js`, `about:blank`, Chrome runtime messaging, and `Grammarly-check.js` messages were browser-extension activity and did not affect the tested journeys.
- No migration, dependency, environment variable, or irreversible rollout step is involved. Production remains on report-only until PR #47 merges and its production deployment is verified.

---

## 2026-09-03 - PR #47 production closeout

### What we were trying to achieve

Finish the approved CSP rollout and verify that enforcement did not block a real Song Room resource or change the embed framing contract.

### Feature / change being made

Verification-only production closeout for PR #47. No application behaviour or allowlist source changed in this entry.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- PR #47 squash-merged into `clone-clean` as `7e4faacd0c7ccd1ef35b700f53ecd7ef4399db16`.
- Primary production deployment `dpl_Fw7k7gH1UrK9Z18EtHJKpi3BsLst` and secondary deployment `dpl_85UaWqDEFCEmxUGmhVM2QbNL6EMB` reached Ready.
- The live homepage and login returned 200, and the signed-out dashboard retained `/login?redirectTo=%2Fdashboard`.
- Standard responses contain `Content-Security-Policy`, not `Content-Security-Policy-Report-Only`, with the production Supabase origin, `frame-ancestors 'none'`, and `X-Frame-Options: DENY`.
- The embed response retains the complete enforced policy with `frame-ancestors *` and no `X-Frame-Options` header.
- The production runtime scan found no application error, 5xx response, genuine blocked Song Room resource, or CSP report. Vercel's injected Preview Toolbar warning did not apply to production application code.
- Rollback is a revert of `7e4faacd` or restoration of primary deployment `dpl_3ENYccxC1rxauqmi5KkzRt1EWXYo`, the preceding `clone-clean` production baseline at `0c78ae81`.

---

## 2026-09-03 - Harden signed audio uploads before beta

### What we were trying to achieve

Close the remaining audio-upload validation gap before beta without changing authentication, plans, storage accounting, or the supported audio formats.

### Feature / change being made

Bind file extensions to accepted MIME types before allocating a signed upload, store one canonical Content-Type, verify actual size and a bounded audio/container signature before finalization, and add matching Supabase Storage bucket restrictions.

### Files changed

- `lib/audioUploadPolicy.mjs`
- `app/api/versions/create/route.ts`
- `app/api/versions/[versionId]/finalize/route.ts`
- `app/upload/page.tsx`
- `app/songs/[id]/upload/page.tsx`
- `app/songs/[id]/versions/[versionId]/page.tsx`
- `supabase/migrations/20260903163658_audio_upload_bucket_restrictions.sql`
- `tests/critical-contracts.test.mjs`
- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Read-only checks confirmed that `song-files.file_size_limit` and `song-files.allowed_mime_types` are currently unset in staging and production.
- MP3, WAV, M4A, AAC, FLAC, OGG, AIF, and AIFF keep their existing 200 MB product limit. Browser MIME aliases are accepted, while the upload request uses the extension's canonical audio type.
- Empty, oversized, unsupported-extension, and extension/MIME mismatch requests are rejected before a signed URL is issued. Invalid JSON now returns 400 instead of falling into the generic 500 response.
- Finalization checks the stored object's actual size, path extension, canonical-compatible MIME metadata, and at most 64 KB of format-identifying bytes. Failed stored-object validation removes the object and pending version through the existing cleanup path.
- A temporary Storage inspection failure returns retryable 409 and leaves the pending object intact, matching the existing client retry behaviour.
- The migration adds a 200 MB `song-files` bucket cap and an allowlist covering the accepted canonical and browser MIME values. It has not been applied to staging or production.
- All 41 contract tests, TypeScript, focused ESLint with no errors, and the optimized Next.js production build pass. Existing repository lint warnings remain.
- Code is local only on `codex/audio-upload-hardening`. No migration, Preview deployment, commit, push, pull request, or production change has been made.
- Rollout should apply the migration to staging first, deploy a Preview, then test representative valid formats plus empty, oversized, mismatched, and renamed non-audio files. Stop before production if a supported real audio file is rejected or an invalid object finalizes.
- Rollback is an application revert plus a forward bucket update restoring `file_size_limit` and `allowed_mime_types` to `NULL`; existing stored audio objects are not rewritten or deleted by this migration.

---

## 2026-09-04 - Verify audio upload hardening on staging

### What we were trying to achieve

Prove that the shared upload policy and Storage bucket restrictions accept supported audio while stopping empty, oversized, unsupported, and disguised files before any production rollout.

### Feature / change being made

Staging migration and authenticated Preview verification for the beta audio-upload hardening candidate.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Commit `7a79faaf4955bc9214b874dd60f743afaf67ce5a` is pushed on `codex/audio-upload-hardening`. No pull request has been opened.
- Migration `20260903163658_audio_upload_bucket_restrictions.sql` is applied to staging project `ivifkrtupqizyqqsxdty` only. The staging `song-files` bucket now has a 209,715,200-byte cap and the intended accepted MIME list. Production is unchanged.
- Primary Preview deployment `dpl_8FB7HadGRBZqKxa1MP1vRLvLKT6F` and secondary deployment `dpl_Bxzdy8mYCH83q4kS6Fad7vZMaSuz` reached Ready. Both Vercel commit statuses and the GitHub Preview Comments check passed.
- Authenticated uploads finalized successfully for MP3, WAV, and M4A fixtures. Empty, 201 MB, and unsupported `.txt` fixtures were stopped in the client with specific messages.
- A renamed non-audio `.mp3` reached the signed-upload boundary but failed the server signature check with 400. The existing cleanup request removed its pending version and storage object; read-only staging checks found only the three valid finalized fixtures.
- The primary deployment's 250-entry runtime sample contained no 5xx response or error-level event. Browser console checks found no application error. Known Vercel Preview Toolbar CSP reports remain unrelated to Song Room resources.
- Rollback before production is an application revert plus a forward bucket update restoring the staging `file_size_limit` and `allowed_mime_types` values to `NULL`. The migration does not rewrite or delete existing audio.
- The three valid fixtures remain on the shared staging test song as explicit verification evidence. Removing them is a separate destructive cleanup action.

---

## 2026-09-07 - Open audio upload hardening draft PR

### What we were trying to achieve

Put the staging-verified audio upload restrictions into a focused review against the real production branch without changing production.

### Feature / change being made

GitHub review handoff for the beta audio-upload hardening candidate.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Draft PR #48 is open from `codex/audio-upload-hardening` into `clone-clean` and GitHub reports it mergeable.
- Both Vercel checks, Preview Comments, and the public browser and accessibility suite passed on the reviewed implementation and staging-verification tree.
- The pull request records the migration-first production order, stop conditions, and forward bucket rollback.
- Production remains on `clone-clean` commit `7e4faacd`; the production Supabase bucket and live deployments are unchanged.

---

## 2026-09-07 - Recover stalled signed audio upload responses

### What we were trying to achieve

Keep a fully transferred audio file from leaving the interface and pending version stuck forever when Storage persists the object but does not finish its PUT response.

### Feature / change being made

Shared post-transfer response recovery for all three signed audio upload journeys.

### Files changed

- `lib/signedAudioUpload.mjs`
- `app/api/versions/[versionId]/finalize/route.ts`
- `app/upload/page.tsx`
- `app/songs/[id]/upload/page.tsx`
- `app/songs/[id]/versions/[versionId]/page.tsx`
- `tests/critical-contracts.test.mjs`
- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- PR #48 merged as `6f655f23` after production migration `20260903163658` was applied and verified. Primary deployment `dpl_3sL1SuU2q7LvzENQ4Li9JWmaBSzQ` reached Ready.
- The live 201 MB rejection and renamed non-audio signature rejection passed. The invalid pending upload and object were removed, and the runtime scan remained clear of 5xx and error-level events.
- A valid AIFF uploaded all 475,278 bytes and appeared in Storage with canonical `audio/aiff` metadata, but the browser's PUT never emitted completion or error. No finalization request followed, leaving the version pending and the interface at 100%.
- Draft PR #50 opened against `clone-clean` at commit `687e7c9a`. All GitHub and Vercel checks passed, and primary Preview deployment `dpl_G2wv7TvFteAdrSBrZooXNcX2cXqz` reached Ready.
- A clean authenticated Preview upload of the 475,278-byte `preview-recovery-check.aiff` fixture reproduced the stall. `/api/versions/create` returned 201 and the interface showed 100%, but no finalization request followed after 17 seconds.
- Rounded completion without an exact byte-count event was the first working hypothesis. The next Preview build used the displayed percentage but the valid AIFF again remained at 100% after 17 seconds. Repeated progress resetting the timer was a second hypothesis; neither was captured in event telemetry.
- The shared uploader now arms its 15-second response timer once on the first displayed 100% event. Later progress events cannot postpone recovery indefinitely.
- If the Storage response remains open after that timer, the client proceeds to the server finalizer, which still proves object presence, actual size, MIME, and file signature before committing the version.
- Normal 2xx completion, non-2xx rejection, network errors, progress reporting, cleanup, and final verification retain their existing behaviour.
- On 17 September, candidate `c3e0f2e9` also reproduced the stall on Ready Preview `dpl_B6wGmjj1J32y8EAAgNmNhWmrPhtD`. The verified 475,278-byte AIFF was selected in Chrome, allocation returned 201, and no finalization request appeared despite the visible 100% state. The loaded page asset was `page-dbca185b7d8cb777.js`; all four PR checks passed.
- Added opt-in `?uploadDebug=1` console diagnostics to identify whether the shared uploader starts its grace timer, fires it, or receives a Storage response or error. Diagnostics include only fixed event names, elapsed time, byte counts, and HTTP status, never signed URLs, tokens, filenames, or file content. Recovery behaviour is unchanged by this diagnostic slice.
- Preview `dpl_A8JyLAgUmUphDvZJuqdwbo1C8Xi1` reached Ready with all checks passing. The diagnostic AIFF test produced four uploader events within 600ms, but the browser connector rendered their object payloads only as `Object`. Diagnostics now use serialized JSON and the review-page finalizer records request/response boundaries. This avoids mistaking an unfinished runtime-log entry for proof that a request was never sent.
- Ready Preview `dpl_BBP3HxbWRkJ5QAHrWG5dL4z72MW7` at `f98deed0` provided readable evidence: Storage returned 200 after 923ms and `finalize_requested` followed immediately. The interface remained at 100% without a finalizer response. For this test, the broken boundary is finalization, not direct upload completion. Added Preview-only, explicitly requested server stage markers to identify which finalizer operation is pending; markers contain only fixed stage names and elapsed time. Production tracing remains disabled.
- Candidate `38117657` passed all four PR checks and primary Preview `dpl_4X7qCnDCzfy6QCKMLuze9EUesKu4` reached Ready. Storage returned 200 after 603ms. The finalizer's last server marker was `signature_fetch_started` at 1,734ms, with no download headers or client response afterward. A staging-only read confirmed version `e70940cb-6ba2-401a-8e52-6591a41d0547` is unfinalized and its object has the correct 475,278-byte size and `audio/aiff` metadata. Staging reports `ACTIVE_HEALTHY`; an existing public M4A range GET returned 206 and 64 bytes in 1.18 seconds from the local terminal. Underlying signed-download failure remains undiagnosed. Local contracts (43/43), TypeScript, and focused lint passed; the review page retains its existing five lint warnings. No signature check was bypassed or pending test data deleted. Rollout stays paused while the signed range GET is investigated.
- Continued signed-download investigation with a Preview-only native HTTPS comparison, enabled only by the existing explicit upload-debug header. It reads at most the requested signature prefix and destroys the request after ten seconds. Only numeric status/byte counts or fixed error categories are recorded; the signed URL, token, filename, and file content stay unlogged. The normal fetch and authoritative signature validation still run afterward. This distinguishes a signed-endpoint failure from the framework fetch transport without changing production behaviour.
- The pending production AIFF version and object remain untouched until explicit cleanup approval. PR #50 remains draft; production is unchanged and its upload closeout is not complete.

### 2026-09-17 - Correct the finalizer diagnosis and bound signature-read lifetime

- Full invocation logs supersede the earlier CLI log summaries: the signed GET DID return headers. On `856c31fe`, native HTTPS received 206 and 65,536 bytes, followed by framework fetch headers and `signature_body_started`; the body read never finished and Preview requests timed out with 504 after 300 seconds. Earlier claims of missing headers were incorrect.
- The installed Next.js fetch wrapper tees responses for deduplication. Cancelling one branch can wait for the unconsumed cached branch. A regression using Next's own `cloneResponse` reproduces that wait when the source remains open.
- Moved bounded signature reading into `lib/audioSignatureRead.mjs`. The request now carries an explicit abort signal, which opts out of Next response deduplication, has a ten-second read deadline, and aborts its owned transport on completion. Body cleanup is initiated without awaiting a tee cancellation promise.
- Removed the temporary native HTTPS comparison. Signed delivery, the 64 KiB prefix cap, membership checks, metadata restrictions, signature validation, quota accounting, and finalization RPC remain intact.
- Changed files: the finalizer route, new signature reader, `tests/audio-signature-read.test.mjs`, contract tests, and the review/backlog/log documents. Local tests passed 47/47; TypeScript and focused ESLint passed. Preview upload verification is still required before rollout.

---

## 2026-09-17 - Defer AIFF playback and block new AIFF uploads

### What we were trying to achieve

Stop accepting a format with a reproduced playback failure while preserving the upload-completion fix and keeping beta-critical work first.

### Feature / change being made

Temporary client/server AIFF upload restriction and lower-priority playback backlog.

### Files changed

- `lib/audioUploadPolicy.mjs`
- `app/api/versions/create/route.ts`
- `app/upload/page.tsx`
- `app/songs/[id]/upload/page.tsx`
- `app/songs/[id]/versions/[versionId]/page.tsx`
- `tests/critical-contracts.test.mjs`
- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The user's latest staging AIFF version `48a7d162-bd75-4f8e-b7fc-b8c6239605d5` finalized four seconds after allocation, with matching 623,130-byte Storage metadata. The finalizer returned 200 on Preview `dpl_BRgru3UvRRzAECzYhqacVACNbTBr`; subsequent version/page requests returned 200. This verifies the prior finalizer fix for this upload, not successful playback.
- The user reported silence and the generic waveform retry message after pressing Play. AIFF browser compatibility is a working diagnosis, not proof that every other supported format works. Earlier M4A waveform retries are still unexplained.
- New AIFF/AIF metadata is rejected before allocation; all three pickers share the supported extension list. Drag/drop rejection presents specific WAV/MP3 export guidance. Previously allocated/stored AIFF inspection remains available, avoiding deletion or reinterpretation of historical versions.
- No migration, Storage setting, dependency, authentication or billing change. Production and existing test objects remain untouched. AIFF playback support is recorded as P3, after beta-critical work.
- Local checks: 47 tests passed, TypeScript passed, focused ESLint had no errors and six existing warnings. Supported MP3/WAV upload and playback plus AIFF rejection still need Preview verification before merge approval. Rollback is the app revert or preceding deployment; no data rollback is needed.

---

## 2026-09-18 - Diagnose shared playback retry loop after MP3 upload

### What we were trying to achieve

Identify why a supported MP3 fails to play after the upload completion fix, without treating this as an AIFF-only limitation.

### Feature / change being made

Diagnostic evidence and beta-blocking playback backlog. No application change or rollout in this slice.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Staging version `8082846d-c43f-4d8f-9e61-0cab43f02466` finalized at 09:41:49 UTC with 8,300,586 bytes and matching Storage `audio/mpeg` metadata. Preview finalizer and version/page requests returned 200. These checks prove upload completion, not playback.
- The user's console shows repeated twelve-second timeouts with load IDs 26, 29 and 32. The source arms a waveform deadline during initialization despite loading only on Play, resets its automatic-retry allowance on every nonce change, and doesn't resume lazy loading after reinitialization. These are definite lifecycle defects, though client network/decode behaviour may have additional causes.
- Logged a P1 beta blocker above the tablet presentation items and retained deferred AIFF support separately. The focused proposed fix is actual-load deadlines, a bounded retry allowance, and resumption only after user-requested loading. Background playback and coordination need regression checks.
- Application implementation requires agreement on this focused playback scope. PR #50 remains draft at `aea04a0f`; production and all stored files are unchanged. No application tests were run for this documentation-only diagnostic update; read-only staging/runtime checks and source inspection supplied the evidence.

---

## 2026-09-18 - Confirm MP3 playback after connectivity recovered

### What we were trying to achieve

Correct the provisional playback assessment using the user's successful retest of the same file and deployment.

### Feature / change being made

Preview MP3 playback evidence and reclassification of timeout/retry resilience work.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The user confirmed MP3 playback on the same `aea04a0f` Preview and version `8082846d-c43f-4d8f-9e61-0cab43f02466` after refreshing with improved connectivity. Initial download speed was reportedly about 15 KB/s. No file or application code changed between failure and success.
- This supersedes the earlier provisional P1 blanket playback blocker. MP3 playback has passed by user observation; connectivity is a plausible explanation for the initial timeout, not a controlled diagnosis of every preceding failure.
- Retained the definite deadline/retry source findings as P2 resilience work below the P1 iPad items. No player code was changed, and no implementation approval was inferred. AIFF playback support remains deferred as P3 with new-upload restriction in Preview.
- Documentation-only update, local and uncommitted. Diff checks passed. Production is unchanged; WAV playback and AIFF rejection still need explicit Preview confirmation before rollout approval.

---

## 2026-09-18 - Confirm WAV upload and playback in PR #50 Preview

### What we were trying to achieve

Complete the supported-format upload/playback checks without expanding the player implementation scope.

### Feature / change being made

User-verified WAV success recorded alongside the successful MP3 retest.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The user confirmed a WAV successfully uploaded and played on the current PR #50 Preview. This is user-observed evidence; no WAV version URL was supplied, and no independent database or browser playback check was performed in this slice.
- MP3 and WAV upload/playback checks are now passed. New AIFF rejection still needs explicit Preview confirmation before rollout approval. Idle/slow-network player resilience remains a separate P2 follow-up, and AIFF playback support remains P3.
- Documentation-only update, local and uncommitted. Diff checks passed. No application, service or production change; existing files and the separate iPad notes are preserved.

---

## 2026-09-18 - Confirm AIFF rejection and approve PR #50 rollout

### What we were trying to achieve

Close the remaining Preview check and record explicit production rollout authority.

### Feature / change being made

PR #50 Preview verification and rollout approval, without adding player or tablet changes.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The user confirmed seeing the AIFF rejection message and explicitly requested PR #50 rollout. MP3 and WAV upload/playback previously passed by user observation.
- Production rollout is approved: commit and push the focused verification notes, wait for all checks, mark ready, squash-merge into `clone-clean`, then verify both Production deployments and the live site. Stop on deployment failure, incorrect production origin, new application errors or a failed upload/playback smoke test.
- No migration or service configuration change is required. Existing audio and pending test data are preserved. Slow-network player resilience and AIFF playback support remain separate deferred work; iPad backlog additions are excluded from this PR.
- Rollback is a revert of the PR #50 squash commit or restoration of the preceding primary Production deployment `dpl_3sL1SuU2q7LvzENQ4Li9JWmaBSzQ` at `6f655f238089678078db1307225782f580e78479`. The already-applied PR #48 migration stays in place.
- Documentation-only verification update. Production is unchanged until the approved merge; live verification remains required.

---

## 2026-09-18 - Deploy approved PR #50 to primary Production

### What we were trying to achieve

Roll out the verified upload completion fix and temporary AIFF restriction without changing unrelated services or player behaviour.

### Feature / change being made

Approved PR #50 merge, deployment verification and explicit tracking of the remaining authenticated live smoke test.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Verification notes were committed as `4df535f9f1d01c18bbd0db3db3cdde7d6f39d75e` and pushed. All fresh checks passed: both Vercel Preview builds, Preview comments and browser accessibility CI (13 passed, 5 expected skips). Local reruns passed 47 contract tests, TypeScript and focused ESLint (zero errors, six existing warnings).
- PR #50 was marked ready and squash-merged into `clone-clean` at 10:40:27 UTC as `6a09241ee4bcf8d0569d65f4645ad16e3e633248`. Its parent is the previous Production baseline `6f655f238089678078db1307225782f580e78479`.
- Primary Production deployment `dpl_CGr85ktfsnHnR5syLVQnngEVDobL`, `https://song-review-app-v2-1a3wv5g21-corisleachmans-projects.vercel.app`, reached Ready with the merge SHA and aliases including `www.song-room.live` and `song-review-app-v2.vercel.app`. The deployment-specific hostname has Vercel SSO protection; public aliases were verified without changing protection.
- Legacy project build `dpl_DKLwerEnw6hN5uF7WTEo3hayiSDy` also reached Ready with the merge SHA, but Vercel classifies it Preview (`target: null`). Read-only inspection shows that project's existing Production builds originate from `main`. This is a legacy project configuration distinction, not a change to the Song Room production branch. No promotion or configuration change was made; do not describe both builds as Production.
- On both public primary aliases, homepage and login returned 200; signed-out dashboard returned 307 to `/login?redirectTo=%2Fdashboard`. Standard responses have enforced CSP, no report-only header, `frame-ancestors 'none'` and `X-Frame-Options: DENY`. The actual `/embed/playlist/*` route returned its unavailable-playlist gate with 200, `frame-ancestors *` and no X-Frame-Options. CSP contains Production Supabase `hxtsuhmqrufcdplidtov.supabase.co`, not staging. An earlier nonexistent `/embed/<song-id>` diagnostic returned expected 404; it wasn't a valid embed route.
- Signed-out POSTs to upload creation and finalization returned 401. No test audio or database rows were created or deleted during these live checks.
- After at least sixty seconds of observation following Ready, deployment-scoped Production logs from merge time through 10:43:30 UTC contained no error/fatal entries, 5xx responses or CSP-report matches. Status counts confirmed recorded requests. This is an early, bounded observation window, not proof of every authenticated journey or future traffic.
- Deployed to Production; not yet production complete. Browser policy blocked agent access to the authenticated test journey. The remaining user check is a supported MP3 or WAV upload/playback plus AIFF rejection on `https://www.song-room.live`. Stop and report the URL, file type/size, exact error, console excerpt and screenshot if it fails. Don't submit a live Stripe payment.
- No migration, dependency, environment, billing, authentication or Storage-policy change. Rollback is reverting `6a09241ee4bcf8d0569d65f4645ad16e3e633248` or restoring preceding primary deployment `dpl_3sL1SuU2q7LvzENQ4Li9JWmaBSzQ`; retain the already-applied PR #48 migration. Existing files, pending test data and separate iPad notes are preserved.
- These post-deployment documentation notes remain local and uncommitted; the pre-merge verification notes are included in the merged PR. No additional branch push or direct write to `clone-clean` was made.

---

## 2026-09-18 - Record live AIFF rejection and intermittent MP3 first-play failure

### What we were trying to achieve

Close the live rollout checks using the user's actual result without treating playback recovery as an unqualified pass.

### Feature / change being made

Production smoke-test evidence and P1 first-play reliability backlog; no player implementation or further rollout.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The user confirmed the expected AIFF rejection message in Production and successful MP3 upload. The first Play press did nothing. After leaving and returning to the page, another Play press loaded the same MP3. Upload/rejection passed by user observation; first-play reliability didn't pass, so the full journey isn't production complete.
- Promoted PLAYBACK-001 from P2 resilience to P1 beta journey reliability, before the iPad presentation items. This doesn't assert a blanket MP3 format failure or prove a PR #50 regression; earlier player lifecycle findings remain relevant and weren't changed by PR #50.
- Source inspection found that the enabled Play button silently returns before WaveSurfer exists. Initialization debounces for 80 milliseconds and asynchronously imports WaveSurfer; the twelve-second timeout starts before lazy loading. Automatic retries reset their allowance and don't resume requested loading. These are observable code paths, not confirmed causes of this particular first-click failure.
- Deployment-scoped Production logs in the thirty-minute window ending approximately 10:50:42 UTC showed no error/fatal entries, 5xx responses or CSP-report matches. Server logs don't capture browser-only playback failures. Existing client version-init logging is present; no new instrumentation was added.
- Browser policy still prevents agent verification of the authenticated test journey. No exact tested live version URL, browser/device or first-click timing was supplied. Don't infer those from ambient UI context or claim independent reproduction. Collect that context and relevant version-init console lines before selecting a focused fix.
- These documentation changes are local and uncommitted. No app code, service configuration, production data, commit, push, merge or deployment changed. Existing iPad notes and pending test files are preserved.

---

## 2026-09-18 - Identify affected live version and record successful immediate MP3 retest

### What we were trying to achieve

Refine the intermittent playback assessment with the exact affected page and the user's fresh first-press test.

### Feature / change being made

Production evidence update only; no player fix or further deployment.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The user supplied the affected live page: `https://www.song-room.live/songs/48da7337-f2fc-4df4-93e3-d4633aceae30/versions/c8b3db65-6c2a-4102-ac6e-16784bb6719b`. Browser/device: desktop Chrome. Play was pressed once the button was visible; exact elapsed initialization time wasn't measured.
- A subsequent MP3 version played on the first press immediately after upload, after approximately three to four seconds of loading. That version's URL wasn't supplied. This is user-observed success, not independent agent browser verification.
- Upload and AIFF rejection checks are passed, as is this fresh first-press playback smoke test. Retain the earlier intermittent failure as P1 first-play reliability; don't describe playback as consistently broken, assume background loading was the cause, or mark the full journey production complete.
- Initialization timing remains a plausible explanation from prior source inspection, but browser console/network evidence is still missing. No regression attributable to PR #50 is established, and no rollback or player implementation was inferred from the retest.
- Documentation-only update, local and uncommitted. No app code, data or production service changed. Existing iPad notes are preserved; diff checks passed.

---

## 2026-09-18 - Reproduce first-play initialization and retry lifecycle defects locally

### What we were trying to achieve

Test whether an early Play press is discarded and whether lazy waveform initialization produces idle timeout/retry failures, without touching Production or uploading more files.

### Feature / change being made

Controlled offline diagnosis of PLAYBACK-001. No application implementation or rollout.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`
- Temporary diagnostic artifact: `/tmp/song-room-first-play.YMUnpQ/diagnose.cjs` (outside the repository).

### Notes

- The harness extracts the actual initialization callback, hero Play handler, disabled expression, waveform lifecycle effect and retry callback from the current TSX using TypeScript's AST. Type annotations are transpiled away. Only the WaveSurfer module import boundary is replaced with a controlled promise; media events, state setters, refs and timers are mocked. It doesn't access a browser, network, production data or audio files.
- Four diagnostic scenarios passed. First, presses before the initialization debounce and during delayed import are accepted by the enabled button but cause no audio load, playback or pending request; completion of initialization doesn't resume them. Another press after initialization loads and plays. Second, a first press after initialization loads once, waits for ready and plays normally without navigation.
- Third, an idle page triggers the twelve-second timeout despite zero audio loads. Three successive automatic retries each reset their allowance on lifecycle reinitialization. Fourth, a timeout after a requested load replaces the player but doesn't resume loading or playback. These reproduce current defects; they aren't regression acceptance tests for a future fix.
- This confirms initialization and retry lifecycle defects under controlled conditions, not which defect occurred in the user's desktop Chrome session. It doesn't verify real WaveSurfer download/decoding, browser gesture restrictions, React scheduling, background playback or single-player coordination.
- Command: `node /tmp/song-room-first-play.YMUnpQ/diagnose.cjs`. Baseline `npm test` also passed 47/47; documentation diff checks passed. No application TypeScript or production configuration changed.
- Recommended next slice: preserve first-Play intent through initialization, start deadlines only during actual loads, bound retries across reinitialization and resume requested loading when retrying. Implement only after agreement on this focused scope, with a separate Preview and background-playback regression gate before any production rollout.
- Documentation changes remain local and uncommitted. Existing iPad notes, pending test data and the deployed PR #50 upload fix are unchanged. The temporary diagnostic artifact is outside git and should be converted into repository regression tests alongside an approved fix.

---

## 2026-09-18 - Promote email/password signup and defer Microsoft login

### What we were trying to achieve

Reflect the user's near-term signup priorities without bundling password authentication with a second OAuth provider or changing current Production authentication.

### Feature / change being made

Backlog reprioritisation and planning requirements for complete signup and recovery journeys.

### Files changed

- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Email/password signup is now near-term P1 product work after the current playback and tablet fixes, rather than deferred until post-beta feedback. This placement is a scheduling assumption consistent with the user's request to continue the existing priority list.
- The planning gate covers username versus display-name behaviour, neutral and tier-aware signup, referrals, invitations, verification/resend, protected-page return paths, forgot/reset/change password, expired links, existing Google identities, safe account linking and session recovery. Attribution, invite priority and owner-only billing must survive these journeys.
- Microsoft login is a separate deferred growth-stage item to revisit when the app gains traction and income. It isn't a prerequisite for password signup.
- No auth route, provider setting, schema, email service or Production configuration changed. Google-only describes current deployed behaviour, not the future product restriction. Auth implementation and external rollout will need separate review and approval after the journey plan.
- Documentation changes are local and uncommitted. Existing iPad notes and earlier upload/playback rollout evidence are preserved.

---

## 2026-09-18 - Preserve first-Play intent and bound player retries

### What we were trying to achieve

Continue the priority list by addressing the controlled initialization and retry defects behind PLAYBACK-001, without treating the intermittent Production MP3 report as a file-format failure.

### Feature / change being made

A focused authenticated version-player lifecycle fix and regression tests. Repository work is complete locally; real-browser verification and rollout aren't complete.

### Files changed

- `app/songs/[id]/versions/[versionId]/page.tsx`
- `tests/player-lifecycle.test.mjs`
- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Implementation and status

- Local branch: `codex/player-first-play-readiness`, based on Production `clone-clean` commit `6a09241ee4bcf8d0569d65f4645ad16e3e633248`. Nothing from this candidate is committed, pushed, in a PR or deployed. Production remains on PR #50.
- The Play button previously discarded a press before WaveSurfer existed. Initialization also started a twelve-second failure deadline while audio was still deliberately unloaded, and retries reset their own allowance without resuming the requested load.
- Preserve Play intent through delayed initialization and retry. Start the deadline only when an audio load starts; allow one automatic retry per version/audio session, reset that allowance on explicit manual retry, and keep exhausted failures stable and recoverable. Button and desktop Space share the handler.
- Cancel stale initialization/polling callbacks and ignore old player events after navigation or retry. Keep the existing native fallback, but prevent duplicate fallback from its two error channels and stop asynchronous fallback from attaching to a newer session. Recheck reactive drawing when media becomes ready.
- Canonical reads, upload finalization, authentication, billing, storage, dependencies and environment configuration are unchanged. The existing background and single-player architecture isn't redesigned. The specific user-observed Chrome failure still isn't independently reproduced in a real browser.

### Local verification

- `npm test`: 69 passed, including 22 new tests exercising actual page callbacks with mocked media, timers and delayed WaveSurfer import. Cases include early Play, idle initialization, automatic/manual retries, stable exhaustion, stale events, fallback, rejected playback, navigation, Strict Mode, missing containers and keyboard handling.
- `npx tsc --noEmit --incremental false`: passed.
- Focused ESLint on the page and new test: zero errors; five existing page warnings remain.
- Optimized Next.js build: passed with existing lint warnings. The first run compiled but couldn't collect page data without a Supabase URL. The successful rerun used command-scoped, non-production placeholders for the Supabase URL and keys, not environment-file edits or real service credentials.
- Build-generated cookie-consent additions in two previously clean blog files were removed from the candidate. Existing uncommitted documentation and upload-test fixtures are preserved.
- No real browser gesture, media download, background/lock-screen playback or Preview journey was verified. An earlier browser-access policy block remains in force; don't bypass it with another browser mechanism. Offline callback tests aren't a substitute for authenticated browser checks.

### Required Preview gate and ownership

1. Agent, GitHub after explicit commit/push authority: commit the focused candidate, push `codex/player-first-play-readiness` and open a draft PR into `clone-clean`, never `main`. Expect passing checks and a Ready primary-project Preview matching the candidate SHA and staging Supabase origin. No new migration or external configuration is required.
2. User, authenticated Preview: open MP3 and WAV versions, leave them idle beyond twelve seconds and expect no loading error or repeated initialization; audio should remain unloaded until requested.
3. User, authenticated Preview: press Play immediately after upload and during delayed first initialization/direct version entry. Expect one visible loading state followed by playback without another press. Test desktop Space too, and confirm typing in a comment doesn't trigger playback.
4. User, authenticated Preview with throttled/offline networking: interrupt a requested load. Expect at most one automatic retry, then a stable readable failure rather than flashing errors. Restore connectivity and press the manual retry or Play control; expect playback recovery.
5. User, authenticated Preview: navigate between versions during initialization, loading and playback. Expect no old-version autoplay or overlapping audio. Check seeking, comments, recoverable drafts, visualizer and existing player coordination, plus pause/resume and background/lock-screen controls on supported desktop/mobile browsers.
6. User, authenticated Preview: retain MP3/WAV upload/playback success and the AIFF rejection message. Never submit a live Stripe payment. If any step fails, stop rollout and return the URL, browser/device, exact step, visible error, console/network excerpt and screenshot where useful.
7. Agent, GitHub/Vercel only after the Preview gate passes and rollout is explicitly authorised: merge into `clone-clean`, wait for primary Production, verify live routes and runtime logs, and obtain the same first-Play smoke test on the live app. Until then, don't claim Production complete.

### Rollback and next step

- No migration, dependency or service-setting rollback is involved. If this candidate is later merged, revert its future squash commit or restore the current PR #50 primary deployment `dpl_CGr85ktfsnHnR5syLVQnngEVDobL`. Record the actual merge/deployment IDs during rollout rather than inventing them now.
- Recommended next step: obtain authority to commit/push the focused candidate and prepare its Preview PR before starting the tablet fixes. Email/password journey planning follows those fixes; Microsoft login stays deferred.

---

## 2026-09-18 - Prepare approved first-Play Preview PR

### What we were trying to achieve

Publish the focused player candidate for Preview verification after the user approved committing, pushing and opening a draft PR.

### Feature / change being made

Repository publication only. Approval doesn't include merging or deploying this candidate to Production.

### Files changed

- `app/songs/[id]/versions/[versionId]/page.tsx`
- `tests/player-lifecycle.test.mjs`
- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Rechecked the candidate on `codex/player-first-play-readiness`, based on the unchanged `origin/clone-clean` commit `6a09241e`. No existing PR for this branch was found.
- Fresh local checks passed: 69 tests, TypeScript and focused ESLint with zero errors and five existing page warnings. The preceding optimized build passed with build-only placeholders as documented above.
- Commit only the five named files. Preserve unrelated `.DS_Store` files and `.codex-upload-test/` outside git. Earlier upload rollout evidence, iPad notes and the approved password-signup priority remain in the documentation.
- Open a draft PR with base `clone-clean`; wait for GitHub checks and the primary `song-review-app-v2` Preview to be Ready before requesting authenticated journey testing. No migration, credentials, service configuration or Production change is required for Preview preparation.
- Published implementation commit `fae8ee0d20f6ebe335571b5febce330f9a5cb2ec` and opened [draft PR #52](https://github.com/corisleachman/song-review-app/pull/52), verified OPEN/draft with base `clone-clean` and the intended head branch. Both Vercel checks and the browser-accessibility workflow were pending at publication. The initial primary Preview is `dpl_GNXqSKKMcwxKh8vJt4wwGcajzAZu`; it was BUILDING when inspected. Check the final PR head after this publication-note commit rather than treating that initial deployment as final evidence.
- Primary branch Preview alias: `https://song-review-app-v2-git-codex-pla-1e4eb4-corisleachmans-projects.vercel.app`. Use it only once the primary deployment is Ready and matches the final PR head. The existing staging test version is `/songs/08e6a6e2-a6b7-441a-b32d-fcec9d89dcb7/versions/8082846d-c43f-4d8f-9e61-0cab43f02466`; don't carry Production song IDs into staging or create more Production uploads for this gate.
- The named implementation files and preserved review/backlog notes are now committed; unrelated upload fixtures and `.DS_Store` files remain untracked. Earlier local-only status statements above describe their checkpoints and are superseded by this publication entry.
- Real-browser verification remains pending under the checklist above. Any failing check stops progression; don't merge or promote a staging-backed Preview to Production. The user still needs to test the authenticated journeys and separately approve rollout after they pass.

---

## 2026-09-19 - Approve PR #52 after authenticated Preview checks

### What we were trying to achieve

Close the manual Preview gate for the first-Play reliability fix and proceed through the approved Production rollout without changing the scope.

### Feature / change being made

PR #52 verification evidence and rollout approval. No new player behaviour, service configuration or data change.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The user reported that all requested checks passed and instructed the agent to continue. Treat that as authenticated Preview evidence for the checklist recorded above and authority to mark PR #52 ready, squash-merge it into `clone-clean` and verify the resulting Production deployment.
- The verified Preview candidate before this note was primary deployment `dpl_CpEoFwCV1bCAPhqrKL6MEnXTvJjD`, Ready against head `489cb1541dc38cc107ca1cf63bcaca14eab1bb92`. All four PR checks passed; the browser/accessibility workflow reported 13 passed and five expected skips.
- This evidence is user-reported for the authenticated song/version journeys. The agent didn't independently operate the protected browser session. Don't broaden it into proof about untested browsers, devices or network conditions.
- After committing this note, wait for every check on the new head. Stop if any fails. Then mark the PR ready and squash-merge only into `clone-clean`, never `main`.
- Git-triggered Production is expected for both Vercel projects. Classify deployments by target and project: verify the primary `song-review-app-v2` Production artifact and the live domain; don't promote a staging-backed Preview. Confirm the legacy project's resulting target rather than assuming it is Production.
- Production verification: homepage and login return 200; signed-out dashboard retains `/login?redirectTo=%2Fdashboard`; standard responses have enforced CSP, no report-only policy, `frame-ancestors 'none'` and `X-Frame-Options: DENY`; embed retains `frame-ancestors *` without X-Frame-Options; CSP contains Production Supabase and excludes staging. Scan deployment-scoped runtime errors and CSP reports. Browser-only first-Play success still requires a live authenticated smoke test before calling the journey Production complete.
- No migration, dependency, environment variable, authentication, billing or storage change is involved. Rollback is a revert of the future PR #52 squash commit or restoration of current primary Production deployment `dpl_CGr85ktfsnHnR5syLVQnngEVDobL`.

---

## 2026-09-19 - Close PR #52 and capture the slow sign-in return journey

### What we were trying to achieve

Record the completed first-Play rollout and preserve a separate user-observed authentication experience for later measurement, without starting an auth or loading-state change.

### Feature / change being made

Documentation-only Production closeout and backlog capture.

### Files changed

- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- The user confirmed the authenticated live first-Play check passed after PR #52 deployed. PR #52 squash-merged into `clone-clean` as `9c483ee136238e8f80cc77c8e13b53050d5ada9a`; primary Production `dpl_2SyH8hq57prmZeAdfYt4V7oM7Gf3` was Ready on the exact merge SHA. Homepage/Login, signed-out redirect, route-specific CSP/framing and deployment-scoped runtime checks passed. The legacy deployment `dpl_DG3qbAsATdyfiAYXa2gubbGmgNwc` was Ready with target `null`, not Production. Rollback remains a revert of `9c483ee1` or restoration of `dpl_CGr85ktfsnHnR5syLVQnngEVDobL`.
- The new backlog item records a separate Production journey: Google account selection returns visibly to Login for an estimated three to five seconds, then the destination song presents the outlined Song Room loader for about three more seconds. The combined post-selection experience feels like six to eight seconds and creates uncertainty because two different waiting states appear in sequence.
- Treat the durations as user-observed estimates. No browser trace, server timing or environment comparison was collected, so OAuth callback, session, bootstrap, redirect, route data and animation phases remain candidates rather than diagnosed causes.
- Before implementation, instrument and compare the complete journey. Assess both actual latency and continuity: one truthful transition with destination context may improve confidence, while callback/bootstrap/route work should be removed or overlapped only when measurements identify it.
- Keep this work compatible with protected redirects, tier selection, referrals, workspace invitations and existing Google identities. Carry the resulting post-auth pattern into the planned email/password journeys.
- No application code, authentication provider, Supabase setting, schema, environment variable, email service, billing, storage, deployment or Production data changed for that capture. Its local documentation was carried forward intact onto `codex/ipad-homepage-readiness` when the next priority slice began.

---

## 2026-09-19 - Add a composed 11-inch iPad homepage treatment

### What we were trying to achieve

Fix the real-device homepage typography and layout failures recorded from an 11-inch iPad Air, without changing the established phone or desktop presentation.

### Feature / change being made

A focused tall-tablet breakpoint, readable display typography and regression coverage. Repository work is complete locally; Preview, real-device checks and rollout aren't complete.

### Files changed

- `public/marketing.html`
- `tests/critical-contracts.test.mjs`
- `tests/browser/public-accessibility.spec.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Root cause and implementation

- The shared `max-width: 900px` rules flattened the hero and major content sections into one-column phone-like stacks. The considered phone composition and clearer display typography started only at 600px, leaving common iPad portrait widths with Thunder Black at a `0.74` line-height, hidden Sign in navigation and excessive vertical dead space.
- Add a bounded `601px` to `900px` tall-viewport mode. The hero now pairs a lead image with one supporting image and its descriptive panel. Sign in and Start for free remain visible with 44-pixel targets.
- Restore paired tablet compositions for the problem/chat, product, feature, proof and showcase sections. Bound horizontal padding, text measures, feature spacing and screenshot sizing without changing page copy or the phone and desktop breakpoints.
- Use Thunder Bold, normal kerning, a `0.84` line-height and bounded fluid sizes for the main tablet headings. Reduced-motion users now see the completed outlined hero headline instead of its invisible animation start state.

### Local verification and status

- `npm test`: 70 passed, including the new tablet CSS contract.
- Public Playwright suite: 14 passed with six expected project skips. The 820×1180 tablet case confirms two-column hero/problem/product/feature/showcase layouts, visible account routes, a 44-pixel Sign in target, 16-pixel body copy, readable heading metrics, the reduced-motion hero fallback, no horizontal overflow and no blocking accessibility violations.
- Inspected local 820×1180 Chromium captures for the hero, problem/chat, first feature, showcase, proof and pricing sections. The display words remain distinct and the paired content relationships are restored.
- Optimized Next.js build passed with command-scoped non-production Supabase placeholders and existing lint warnings. Build-generated cookie-consent additions in two otherwise untouched blog files were removed after verification.
- Published initial implementation commit `29325d35` on `codex/ipad-homepage-readiness`, based on Production `clone-clean` commit `9c483ee1`, and opened [draft PR #53](https://github.com/corisleachman/song-review-app/pull/53) with base `clone-clean`. All four checks passed on documentation head `ce84e942`; primary Preview `dpl_EPZHhbsaPYJwpL3NjYJn97ouGpvw` reached Ready for that exact SHA. Chrome's 11-inch iPad emulation looked clear, but a subsequent desktop Safari screenshot failed the heading-readability gate. The PR therefore remains draft and unmerged. Nothing from this slice is deployed to Production. The earlier PR #52 closeout and slow sign-in backlog note remain preserved.
- The original user screenshots are evidence of the Production defect, not evidence that this local fix works in iPad Safari or Chrome. The remaining gate is the complete real-device checklist recorded in `PRODUCT_BACKLOG.md`, including portrait, landscape, rotation, browser chrome changes, touch use, font completion and 200% zoom.
- No migration, dependency, authentication, billing, storage, environment-variable or service-setting change is involved. A future rollback is a revert of this slice's eventual merge commit or restoration of the preceding Vercel Production deployment, which must be recorded during rollout.

### Recommended next step

Publish the desktop typography refinement, wait for every check and the replacement primary Preview, then repeat desktop Safari before the real-device iPad gate. Do not merge on Chrome emulation alone.

---

## 2026-09-19 - Refine PR #53 display typography after desktop Safari finding

### What we were trying to achieve

Make the marketing display headings readable in desktop Safari as well as the tall-tablet composition, without replacing the brand typeface or changing unrelated page content.

### Feature / change being made

A shared wide-screen heading treatment and regression coverage within draft PR #53. The PR remains unmerged while the revised Preview is tested.

### Files changed

- `public/marketing.html`
- `tests/critical-contracts.test.mjs`
- `tests/browser/public-accessibility.spec.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Root cause and implementation

- The first PR #53 Preview looked clear in Chrome's 11-inch iPad emulation and all automated checks passed. A desktop Safari screenshot then showed the problem heading as dense blocks. This is a failed manual Preview gate, so the PR stays draft.
- Safari is rendering the specified font rather than falling back. The wide breakpoint still used Thunder Black at a `0.74` line-height and allowed lead headings to grow to 140 pixels, while phone and tall-tablet rules used the clearer Thunder Bold treatment at `0.84`.
- Apply Thunder Bold, normal kerning and a `0.84` line-height to the main marketing headings at the shared level. Bound lead headings at 120 pixels and supporting headings at 80 pixels. Keep Thunder Black for short accents such as feature numbers and prices.
- Add a source contract for every shared heading and a 1440×900 browser check covering computed family, size, line-height and horizontal overflow.

### Verification status

- `npm test`: 71 passed, including the new shared desktop typography contract.
- Focused ESLint passed for both changed test files. The public Chromium suite passed 15 tests with seven expected project skips, including the new 1440×900 heading check and the 820×1180 tablet case.
- Local Playwright WebKit renders at 1440×900 and 820×1180 returned 200, loaded Thunder Bold at a `0.84` line-height, had no horizontal overflow, browser page errors or framework overlay, and were visually inspected at the Problem section.
- The optimized Next.js build passed with command-scoped non-production Supabase placeholders and existing lint warnings. Its generated cookie-consent additions in two otherwise untouched blog files were removed after verification.
- A replacement Preview is still required after this refinement.
- Desktop Safari at normal zoom and 200% zoom is now the first manual gate. A real 11-inch iPad Safari and Chrome check remains required because Chrome device emulation isn't real-device evidence.
- No migration, dependency, authentication, billing, storage, environment-variable or service-setting change is involved. Nothing from PR #53 is deployed to Production.

---

## 2026-09-19 - Approve PR #53 after the desktop Safari retest

### What we were trying to achieve

Close the available manual Preview gate for the homepage typography refinement and proceed with the approved PR #53 rollout without overstating unavailable device coverage.

### Feature / change being made

Documentation-only Preview evidence and rollout approval. No further homepage behaviour or styling change.

### Files changed

- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification evidence and rollout boundary

- The user confirmed the revised homepage looks great in desktop Safari on primary Preview `dpl_GM3rwftoCetk3CsaXDnJfcWh63ty`, built from refinement commit `960fc041a6a191defd9585bebad5de759809d716`.
- All four GitHub and Vercel checks passed on that head. Earlier local verification covered 71 contract tests, 15 Chromium browser passes with seven expected project skips, focused ESLint, an optimized build and clean desktop/tablet WebKit renders.
- Chrome's 11-inch iPad emulation looked clear. A physical 11-inch iPad wasn't available for the revised candidate, so Safari/Chrome orientation, rotation, browser chrome and 200% zoom on that device remain follow-up coverage, not completed evidence.
- The user's instruction to continue authorises marking PR #53 ready, squash-merging it into `clone-clean`, waiting for the resulting deployments and checking the live homepage. Stop rollout if the documentation-only head fails or the Production deployment is unhealthy.
- No migration, dependency, authentication, billing, storage, environment-variable or service-setting change is involved. Rollback is a revert of the future PR #53 squash commit or restoration of the preceding primary Production deployment.

---

## 2026-09-14 - Record 11-inch iPad homepage failures

### What we were trying to achieve

Capture real-device tablet problems before beta planning resumes so the homepage presentation isn't treated as finished based only on phone and desktop checks.

### Feature / change being made

High-priority backlog coverage for the 11-inch iPad homepage layout and display typography.

### Files changed

- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Notes

- Three screenshots from the live homepage on an 11-inch iPad Air show two distinct P1 presentation failures: dense display headings and an unfinished tablet composition.
- The code supports the reported breakpoint gap. Major sections collapse to one column at 900px, while the clearer phone typography, reworked hero, and returning-user Login action activate only at 600px and below.
- The tablet backlog now calls for a content-driven composition rather than an enlarged phone stack. It also requires the returning-user route to stay visible.
- Acceptance testing must include a real 11-inch iPad Air in both orientations, Safari and Chrome, rotation, font completion, touch use, and 200% zoom.
- No application code, deployment, or production data was changed in this documentation-only update.

---

## 2026-09-19 - Plan email/password signup and recovery

### What we were trying to achieve

Turn the promoted email/password backlog item into an implementation-ready set of user journeys without changing the deployed Google-only authentication boundary.

### Feature / change being made

Documentation-only product, security, rollout, and acceptance planning for email/password signup, login, verification, recovery, referrals, invitations, tier choices, and existing Google accounts.

### Files changed

- `EMAIL_PASSWORD_SIGNUP_AND_RECOVERY_JOURNEY.md`
- `TIER_SIGNUP_AND_UPGRADE_JOURNEY.md`
- `PRODUCT_BACKLOG.md`
- `WORKSPACE_MODEL.md`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Findings and decisions

- Email is the sign-in identifier. The requested username is treated as a display name, not a unique handle or a second authentication identifier.
- Google remains available. Microsoft stays deferred and is not a dependency.
- Both methods must resolve to the same Supabase user UUID, profile, memberships, referral history, workspace state, and billing boundary.
- The current login, callback, and invite paths are Google-specific. The existing reset-password page is incomplete, and middleware still accepts legacy auth cookies before checking Supabase. The shared beta-password endpoint is unrelated to user accounts and must not be reused.
- Use one sealed, expiring, allowlisted auth intent across Google, email confirmation, recovery, referrals, invites, protected routes, and tier selection. A secure same-browser cookie remains useful, but the sealed email continuation is required for cross-device confirmation.
- A valid invite stays first in destination priority and should create membership before an unnecessary personal workspace. Protected destinations come next, then paid plan confirmation, then dashboard.
- Existing Google users add a password only while authenticated through Settings. Supabase documents this with `updateUser({ password })`. Supabase automatic linking for the same verified email must retain one UUID in staging tests; there will be no client-side account merge.
- Production needs custom SMTP, reviewed redirect URLs, SSR/PKCE token exchange, uniform anti-enumeration responses, rate-limit review, password policy, recent-login reauthentication, security notifications, and CAPTCHA before Email is exposed.
- Supabase's current documentation warns that signup against an existing OAuth email returns an obfuscated response without sending a verification email. The neutral check-email screen therefore includes non-account-specific help for people who already use Google.
- Rollback hides Email first while preserving Google and recovery for any password accounts already created. Disabling the provider or deleting identities isn't a safe rollback.

### Status and verification boundary

- This branch starts from Production `clone-clean` merge `5dc27863` after PR #53. The backlog now records primary Production deployment `dpl_DAJqpPQhNMphgGYKTbE1mvb2Bp6M` as Ready. Physical 11-inch iPad testing remains useful follow-up coverage.
- Current Supabase password, identity-linking, SSR, email-template, rate-limit, CAPTCHA, password-security, and sign-out documentation was checked before writing the plan.
- No application code, database schema, Supabase setting, SMTP service, DNS record, Vercel variable, dependency, authentication provider, billing rule, storage behavior, deployment, or Production data changed.
- Implementation should begin with a read-only capture of hosted staging and Production Auth settings, followed by the shared auth boundary while the public UI remains Google-only.

---

## 2026-09-19 - Start the hosted authentication configuration audit

### What we were trying to achieve

Capture the existing staging and Production authentication boundary before writing email/password code or changing any hosted service.

### Feature / change being made

Read-only configuration inventory and a completed baseline for Slice 0.

### Files changed

- `AUTH_CONFIGURATION_AUDIT.md`
- `EMAIL_PASSWORD_SIGNUP_AND_RECOVERY_JOURNEY.md`
- `PRODUCT_BACKLOG.md`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Findings

- Primary Vercel project `song-review-app-v2` uses Node 24.x. It has separate Production and Preview entries for Supabase URL, public key, and service-role key. `RESEND_API_KEY` is present across environments, but that does not prove Supabase Auth SMTP is configured.
- Production Supabase publicly reports signup enabled, Google enabled, Email enabled, and email auto-confirm disabled. Confirmation is therefore required. The Song Room UI remains Google-only.
- A read-only aggregate Auth inventory found five confirmed Production users, all with Google as their only provider. No email address or other user-level detail was printed.
- Because the public Auth service has signup and Email enabled, direct password signup may already be possible outside the hidden Song Room UI. The audit did not create a user or send an email to prove that inference. After the dashboard settings are captured, decide whether to disable Production Email temporarily until the controlled rollout.
- The primary project has no Email feature flag, auth-intent sealing secret, or CAPTCHA variables. `NEXT_PUBLIC_APP_URL` is listed only for Production.
- Secondary Vercel project `song-review-app` has its core Supabase variables scoped across Production, Preview, and Development. Values were not read, so auth testing there must remain inert until its environment is classified.
- Repository configuration intentionally omits hosted Supabase Auth settings and warns against `supabase config push` before they are captured.
- After the user signed in to the correct Supabase account, both Song Room projects were inspected in read-only mode. Their provider, password, session, rate-limit, email, protection, URL, and audit-log settings were recorded without using any Save action.
- Both projects have Google and Email enabled, signup enabled, and confirmation required. Secure email change is on. Secure password change, current-password enforcement, leaked-password protection, CAPTCHA, and security notification emails are off. No stronger minimum or composition rule is set beyond the dashboard's documented six-character platform minimum.
- Both projects use Supabase's built-in trial email service and default confirmation/reset templates. Custom SMTP is off. Session time-box and inactivity timeout are unlimited, access tokens last one hour, compromised refresh-token detection is on, and signup/sign-in is limited to 30 requests per five minutes per IP.
- Production Auth uses `https://song-room.live` as its Site URL while both root and `www` are redirect-allowlisted. Staging's Site URL points at an old Preview deployment; its team wildcard still covers Preview redirects. Canonical URL selection and allowlist clean-up need a separately approved change before auth email rollout.
- Database-backed Auth audit logging is off in both projects, although the Auth log explorer remains available. Retention isn't shown in the dashboard setting.
- The completed audit recommends temporarily disabling the hidden Production Email provider while there are no password identities. That configuration change was not made and requires explicit approval plus a Google sign-in regression check.
- Vercel and Supabase secrets were not printed or written to disk. No hosted or application setting changed.

### Status and next gate

- Slice 0 is complete enough to start the local shared-auth-boundary work with Email defaulting off. No Email form or auth email should be enabled in any environment yet.
- The next state-changing decision is whether to disable Production Email temporarily. After that, Slice 1 can proceed without changing hosted Auth or the public Google-only interface.

---

## 2026-09-19 - Temporarily disable Production Email authentication

### What we were trying to achieve

Close the hidden direct email/password signup surface while the public Song Room interface remains Google-only and the complete password journey is still being built.

### Feature / change being made

Production Supabase Auth configuration only. Disable the Email provider while keeping Google enabled. Staging remains unchanged for controlled development.

### Files changed

- `AUTH_CONFIGURATION_AUDIT.md`
- `EMAIL_PASSWORD_SIGNUP_AND_RECOVERY_JOURNEY.md`
- `PRODUCT_BACKLOG.md`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Change and verification

- The user explicitly approved the Production-only setting change after the completed read-only baseline showed five confirmed Google-only users and no password identities.
- In Supabase project `hxtsuhmqrufcdplidtov`, the Email provider was switched off. Google was left enabled. No other provider, signup, template, SMTP, URL, session, password, rate-limit, database, user, or application setting changed.
- A clean dashboard reload showed Email `Disabled` and Google `Enabled`.
- A fresh non-cached public Auth settings request returned `email: false` and `google: true`.
- The live homepage and `/login` returned `200`. The Login page still showed the Google-only copy and `Continue with Google` control, and the Google continuation completed at the authenticated dashboard.
- No email was sent, no user was created, and no application deployment was required.

### Rollback

Re-enable the Email provider in Production Supabase Auth > Sign In / Providers > Email. Do this only if an unexpected Google regression is traced to the safeguard or as part of the approved controlled email/password rollout.

---

## 2026-09-19 - Build the shared email/password auth boundary

### What we were trying to achieve

Create the security and continuation foundation for future email/password signup without exposing Email controls, sending mail, or changing hosted authentication.

### Feature / change being made

Slice 1 of the approved email/password journey: verified session protection, one destination allowlist, sealed cross-device intent, default-off Email flag, and server confirmation and continuation routes.

### Files changed

- `middleware.ts`
- `app/login/page.tsx`
- `app/auth/callback/route.ts`
- `app/auth/confirm/route.ts`
- `app/auth/continue/route.ts`
- `app/api/auth/bootstrap/route.ts`
- `lib/authDestination.ts`
- `lib/authFeatureFlags.ts`
- `lib/authIntent.ts`
- `lib/authIntentCore.ts`
- `lib/signupIntent.ts`
- `next.config.js`
- `playwright.config.mjs`
- `tests/auth-boundary.test.mjs`
- `tests/critical-contracts.test.mjs`
- `AUTH_CONFIGURATION_AUDIT.md`
- `EMAIL_PASSWORD_SIGNUP_AND_RECOVERY_JOURNEY.md`
- `PRODUCT_BACKLOG.md`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Change and verification

- Production middleware now requires verified signed Supabase claims. Legacy auth and identity cookies work only when the Playwright server explicitly enables its non-Production fixture switch.
- One strict destination parser now covers middleware, Google callback, Login, auth bootstrap, and auth continuation. It retains known dashboard, settings, playlist, song, version, invite, and paid-plan journeys while rejecting external, malformed, unknown, or expanded targets.
- Auth intent uses AES-256-GCM with a versioned payload, a one-hour limit, authenticated purpose and destination, optional referral code, and an optional SHA-256 normalized-email binding. The server secret is required and must contain at least 32 characters.
- `EMAIL_PASSWORD_AUTH_ENABLED` is server-only and false unless explicitly set to `true`. The confirmation route stays unavailable while the flag is missing.
- `/auth/confirm` accepts only the planned email token types, uses the Supabase SSR cookie client, avoids raw provider errors in URLs, and hands a valid session to `/auth/continue`.
- Confirmation and continuation responses use `Cache-Control: no-store` and `Referrer-Policy: no-referrer` so one-time token and sealed-intent URLs are not retained or forwarded.
- `/auth/continue` validates the session and email binding. Invite and recovery journeys skip normal direct-account bootstrap so a new invitee cannot receive an unnecessary personal workspace before joining the invited one.
- Google-only Login copy and controls are unchanged. The existing Google callback persistence behavior remains in place for Preview regression testing.
- No environment variable, Vercel setting, Supabase setting, SMTP configuration, template, database, user, or Production deployment changed.
- `npm test` passed 77 tests. TypeScript and focused ESLint passed. The optimized Next.js build passed with inert build-time Supabase placeholders and only the repository's existing warnings. Playwright passed all 15 applicable desktop/mobile checks with seven expected project-specific skips, including the Google-only Login contract, tier entry, plan confirmation, CSP, and the 11-inch iPad composition check.

### Rollback

Revert this local Slice 1 change. The Production Email provider remains independently disabled, so reverting application code cannot expose password signup.

---

## 2026-09-19 - Verify the PR #54 Preview auth boundary

### What we were trying to achieve

Verify the deployed Slice 1 boundary without enabling Email, configuring an intent secret, creating a user, or changing hosted authentication.

### Feature / change being made

Preview evidence for draft PR #54. No application behaviour changed in this follow-up.

### Files changed

- `CODEBASE_REVIEW.md`
- `PRODUCT_BACKLOG.md`
- `EMAIL_PASSWORD_SIGNUP_AND_RECOVERY_JOURNEY.md`
- `UPDATE_LOG.md`

### Change and verification

- All four PR checks passed, including both Vercel projects and the browser-accessibility workflow. GitHub reports the draft PR as cleanly mergeable into `clone-clean`.
- Primary `song-review-app-v2` Preview deployment `dpl_FRi2S1GDVmFvbAATCoVEPKA6aYZL` reached Ready. Its branch alias is `https://song-review-app-v2-git-codex-ema-23142d-corisleachmans-projects.vercel.app`.
- The homepage and Login returned `200`. Signed-out `/dashboard` returned `307` to `/login?redirectTo=%2Fdashboard`.
- Supplying the retired `song_review_auth` and `song_review_identity` cookies did not bypass authentication; `/dashboard` still returned the same signed-out redirect.
- With Email still default-off, a fake confirmation request returned `303` to `auth=email_unavailable`. A fake continuation intent returned `303` to `auth=invalid_intent`.
- Confirmation and continuation responses contained `Cache-Control: no-store, max-age=0` and `Referrer-Policy: no-referrer`.
- Preview CSP was enforced against staging Supabase `ivifkrtupqizyqqsxdty.supabase.co`, retained `frame-ancestors 'none'`, and included `X-Frame-Options: DENY`. No report-only header was present.
- The deployed Login bundle contained `Continue with Google` and the Google-only beta message, with no Email continuation or forgotten-password control.
- The primary Vercel environment inventory contains neither `EMAIL_PASSWORD_AUTH_ENABLED` nor `AUTH_INTENT_SECRET`. No hosted variable or service setting changed.
- Deployment-scoped logs showed only the expected `200`, `303`, and `307` verification requests. The one-hour scan returned no 5xx or error-level event.
- The first Preview check stopped at the Vercel access boundary rather than using or transmitting the user's credentials. Final documentation-head Preview `dpl_D2b43o3ME9ydGU3jdgv1xLQf21w2` then reached Ready with all four checks passing.
- The user completed the protected Preview journey and confirmed that Google login, the return destination, and session persistence after reload all passed. This closes the full Slice 1 Preview gate.
- PR #54 stays draft pending code review and explicit rollout approval. Production is unchanged.

### Rollback

No rollout occurred. Revert the PR branch commit if the candidate needs to be abandoned; the independently disabled Production Email provider remains the outer safeguard.

---

## 2026-09-20 - Build default-off email signup and login forms

### What we were trying to achieve

Start Slice 2 without exposing an unfinished authentication method or changing any hosted service. The staging candidate needed coherent login, signup, verification, and resend states that reuse the shared boundary shipped in PR #54.

### Feature / change being made

Slice 2A of the email/password journey: server-gated account-entry forms, bounded server routes, check-email and resend UX, and a staging rollout contract.

### Files changed

- `app/login/page.tsx`
- `app/login/page.module.css`
- `app/auth/check-email/page.tsx`
- `app/auth/check-email/page.module.css`
- `app/api/auth/email/config/route.ts`
- `app/api/auth/email/login/route.ts`
- `app/api/auth/email/signup/route.ts`
- `app/api/auth/email/resend/route.ts`
- `lib/authFeatureFlags.ts`
- `lib/emailPasswordAuthCore.ts`
- `lib/emailPasswordAuthServer.ts`
- `middleware.ts`
- `next.config.js`
- `tests/auth-boundary.test.mjs`
- `tests/critical-contracts.test.mjs`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `EMAIL_PASSWORD_SIGNUP_AND_RECOVERY_JOURNEY.md`
- `TIER_SIGNUP_AND_UPGRADE_JOURNEY.md`
- `PRODUCT_BACKLOG.md`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Change and verification

- Email controls remain hidden unless the server-only Email flag is true and the auth-intent secret has at least 32 characters. The normal Production configuration therefore stays Google-only.
- Login and tier-aware signup now use distinct states. Signup collects a display name rather than creating a username or handle, applies a 12-character password minimum, uses correct autocomplete values, and keeps Google available.
- Server routes enforce same-origin JSON requests, a 16 KB request limit, normalized email validation, bounded names and passwords, strict destination normalization, and neutral public provider responses.
- Password login returns through the existing sealed continuation. Signup binds the sealed intent to the normalized email, carries the existing referral code, and refuses to return an unexpected session when hosted email confirmation is misconfigured.
- The check-email state survives a same-tab reload without putting the email address in the URL. It offers a 60-second resend cooldown, changed-email escape, and a neutral Google-account hint. Its server layout redirects to Login while Email auth is disabled.
- Confirmation, continuation, and check-email responses now use no-store and no-referrer headers. Middleware treats check-email as public.
- The API can pass a CAPTCHA token to Supabase, but no provider widget or CSP allowance was added because the provider choice is still open.
- Local TypeScript and focused ESLint passed. The test suite passed 80 tests. A local Playwright render check passed at 1440×900 and 390×844 with no page errors, error overlay, or horizontal overflow. The check-email route returned `200` and rendered correctly on the phone viewport. The default-off public Chromium suite then passed 15 applicable checks with seven expected project skips.
- No form was submitted to Supabase. No email was sent and no account was created. No Vercel variable, Supabase Auth setting, SMTP setting, database, billing setting, or Production deployment changed.
- Slice 2A was committed as `c4b08016`, pushed on `codex/email-password-staging-forms`, and opened as draft PR #55 against `clone-clean`. GitHub reports it as cleanly mergeable, and all four checks passed: `public-surfaces`, both Vercel projects, and Vercel Preview Comments.
- Primary `song-review-app-v2` Preview deployment `dpl_4QFuynYcjNPN86xdmVwf9pKMpMpi` reached Ready at `https://song-review-app-v2-ne1hum2v0-corisleachmans-projects.vercel.app`.
- The Preview homepage and Login returned `200`; signed-out `/dashboard` returned `307` to `/login?redirectTo=%2Fdashboard`. `/api/auth/email/config` returned `{\"enabled\":false}`, a disabled email-login request returned `404`, and a synthetic confirmation request returned `303` to `/login?auth=email_unavailable`.
- A live Chrome check confirmed that Login rendered only the Google account option. Opening `/auth/check-email` returned to `/login?auth=email_unavailable`; no Email or password control was exposed.
- Standard responses retained enforced CSP against staging Supabase `ivifkrtupqizyqqsxdty.supabase.co`, `frame-ancestors 'none'`, and `X-Frame-Options: DENY`, with no report-only header. `/embed/*` retained `frame-ancestors *` and omitted `X-Frame-Options`.
- Deployment-scoped scans returned no error-level event or 5xx response. The only warnings were CSP reports for Vercel's injected Preview Toolbar script at `https://vercel.live`, not Song Room application code.
- PR #55 remains draft. The enabled staging journey has not started: no Email form was submitted, no message was sent, no account was created, and no hosted or Production setting changed.

### Rollback

Discard or revert this Slice 2A branch. The default-off flag and independently disabled Production Email provider remain the outer safeguards.

---

## 2026-09-20 - Add Cloudflare Turnstile to the staged Email journey

### What we were trying to achieve

Close the bot-protection gap before Email is enabled in Preview, without creating hosted keys, exposing a secret, submitting an auth form, or changing Production.

### Feature / change being made

Slice 2B of the email/password journey: explicit-render Cloudflare Turnstile for login, signup, and verification resend, with mandatory server token forwarding and conditional CSP support.

### Files changed

- `components/TurnstileWidget.tsx`
- `components/TurnstileWidget.module.css`
- `app/login/page.tsx`
- `app/auth/check-email/page.tsx`
- `app/auth/check-email/page.module.css`
- `app/api/auth/email/login/route.ts`
- `app/api/auth/email/signup/route.ts`
- `app/api/auth/email/resend/route.ts`
- `lib/authFeatureFlags.ts`
- `lib/emailPasswordAuthCore.ts`
- `next.config.js`
- `tests/auth-boundary.test.mjs`
- `tests/critical-contracts.test.mjs`
- `README.md`
- `AUTH_CONFIGURATION_AUDIT.md`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `EMAIL_PASSWORD_SIGNUP_AND_RECOVERY_JOURNEY.md`
- `TIER_SIGNUP_AND_UPGRADE_JOURNEY.md`
- `PRODUCT_BACKLOG.md`
- `CODEBASE_REVIEW.md`
- `UPDATE_LOG.md`

### Change and verification

- Email readiness now requires `NEXT_PUBLIC_TURNSTILE_SITE_KEY` as well as the existing server flag and auth-intent secret. A missing site key therefore keeps the public interface Google-only.
- The reusable widget loads Cloudflare's explicit-render script, reports load/challenge failures with Song Room copy, clears expired or timed-out tokens, removes its instance on unmount, and exposes a reset used after every request.
- Login, tier signup, and verification resend require a non-empty token of at most 4,096 characters. The routes forward it to the matching Supabase Auth call; the Cloudflare secret stays in Supabase Auth and never enters the application.
- CSP adds `https://challenges.cloudflare.com` to `script-src` and `frame-src` only when the public site key exists. `/embed/*` keeps `frame-src 'none'` and receives no Turnstile allowance.
- Current Supabase and Cloudflare documentation was checked before implementation. No CAPTCHA-related breaking change applies. Supabase documents passing `captchaToken` to Auth, while Cloudflare requires server verification, five-minute single-use tokens, explicit lifecycle handling for SPAs, and its exact script/frame CSP origin.
- Local TypeScript and focused ESLint passed. The suite passed 82 tests, including required-token and conditional-CSP coverage. The optimized Next.js build passed with its existing warnings after inert build-only Supabase placeholders were supplied.
- Cloudflare's official always-pass test site key loaded locally. Login, Free signup, and check-email each produced a token at 1440×900 and 390×844, with no page error or horizontal overflow. No auth form was submitted.
- No dependency, migration, database, Vercel variable, Cloudflare widget, Supabase Auth setting, email, user, billing setting, or Production deployment changed.

### Rollback

Remove the public Turnstile site key or keep `EMAIL_PASSWORD_AUTH_ENABLED=false` to hide Email immediately. Before password users exist, the staging Supabase CAPTCHA setting can also be returned to its captured off state. Revert the Slice 2B commit if the provider integration itself must be removed.

---

## 2026-09-20 - Configure staging Turnstile hosted protection

### What we were trying to achieve

Connect the approved Turnstile integration to the staging authentication service without exposing Email, storing the secret in application configuration, or changing Production.

### Feature / change being made

Hosted staging configuration for Slice 2B of the email/password journey.

### Files changed

- `tests/critical-contracts.test.mjs`
- `AUTH_CONFIGURATION_AUDIT.md`
- `CODEBASE_REVIEW.md`
- `EMAIL_PASSWORD_SIGNUP_AND_RECOVERY_JOURNEY.md`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `TIER_SIGNUP_AND_UPGRADE_JOURNEY.md`
- `UPDATE_LOG.md`

### Change and verification

- Created one Cloudflare Turnstile widget named `Song Room staging email auth` in the user's Cloudflare account.
- Allowed only the stable `codex/email-password-staging-forms` Vercel branch hostname. Production and localhost are excluded.
- Kept Cloudflare's Managed mode and left pre-clearance off.
- Stored the generated secret only in staging Supabase project `ivifkrtupqizyqqsxdty`, selected Turnstile, and enabled CAPTCHA protection. Supabase confirmed the settings update.
- Did not record either key in repository files or documentation, and did not repeat the secret in user-facing messages.
- Added the public site key only to the `codex/email-password-staging-forms` Vercel Preview branch.
- The first fresh `song-review-app-v2` build exposed a test isolation bug: the baseline CSP contract inherited the hosted public site key and expected the unconfigured policy. The test now explicitly clears and restores that variable, while the adjacent configured-policy contract continues to verify the Cloudflare sources. No application header behavior changed.
- The replacement primary Preview `dpl_6aBS3Z21Radpg4MULqau2h1tGdjU` reached Ready at `https://song-review-app-v2-6i4x6pj3z-corisleachmans-projects.vercel.app`; all four PR checks passed.
- Homepage and Login returned `200`; signed-out Dashboard returned `307` to `/login?redirectTo=%2Fdashboard`. Email config returned `{"enabled":false}`, a synthetic Email login returned `404`, and opening check-email returned to `/login?auth=email_unavailable`.
- The rendered Login remained Google-only with no Email fields or Turnstile asset. Standard CSP included the Cloudflare challenge origin and staging Supabase while retaining `frame-ancestors 'none'` and `X-Frame-Options: DENY`; `/embed/*` excluded Cloudflare, retained `frame-src 'none'` and `frame-ancestors *`, and omitted `X-Frame-Options`.
- Deployment logs contained no error, fatal, or 5xx event. All four CSP reports came from Vercel's injected Preview Toolbar script at `https://vercel.live`; browser console errors came from a Chrome extension. No genuine Song Room resource was blocked.
- PR #55 remains draft. No Email form was exposed, no auth email was sent, and no account was created.
- The Email readiness check still fails closed because `AUTH_INTENT_SECRET` and `EMAIL_PASSWORD_AUTH_ENABLED` remain absent, so the Preview UI remains Google-only.
- No email, user, database, billing, Production Supabase, or Production Vercel setting changed.

### Rollback

Disable CAPTCHA in staging Supabase and delete the staging-only Cloudflare widget if this hosted integration must be abandoned before password users exist. Production needs no rollback.

---

## 2026-09-25 - Check staging Auth sender readiness

### What we were trying to achieve

Identify the next safe staging email-delivery step before enabling the password journey.

### Feature / change being made

Documentation-only sender and DNS preflight for PR #55.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Change and verification

- Confirmed Resend lists `song-room.live` as verified, sending enabled, and its DKIM and SPF records as verified. Resend offers tracking setup rather than showing it enabled.
- Confirmed public DNS returns two conflicting DMARC TXT records at `_dmarc.song-room.live` through multiple resolvers. The user confirmed 123 Reg is the registrar and signed in; its authoritative DNS zone contains those exact two records. This must be corrected before Auth delivery testing. Resend recommends `p=none` until all legitimate senders pass DMARC, then tightening the policy.
- Identified a dedicated Resend sending-access key as the narrow credential to use for staging Supabase SMTP. No key was created, read, copied, or transmitted.
- The user restored the staging Supabase session. Project `ivifkrtupqizyqqsxdty` confirms custom SMTP is off. Its setup form was inspected, then cancelled without saving. No DNS, email, user, Vercel, Supabase, or Production setting changed.

### Rollback

Documentation-only. Revert this entry and its companion notes if the observations are superseded; no service rollback is needed.

---

## 2026-09-25 - Configure staging Auth SMTP and repair duplicate DMARC

### What we were trying to achieve

Give staging Supabase Auth a verified sender for the password journey while keeping the app's Email entry and Production off.

### Feature / change being made

Hosted sender configuration for draft PR #55, plus an exact 123 Reg DNS correction.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Change and verification

- In the authoritative 123 Reg zone, removed only the `_dmarc` TXT record containing `p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;`. Retained `v=DMARC1; p=none;`. 123 Reg reported successful deletion and showed one remaining DMARC record. Both authoritative nameservers and a public resolver subsequently returned only the retained policy.
- Created a Resend key named `Song Room staging Supabase Auth SMTP` with Sending access restricted to `song-room.live`. The key value was entered directly into staging Supabase Auth project `ivifkrtupqizyqqsxdty` and was not placed in the repository, Vercel, or this log.
- Enabled custom SMTP in staging with sender `noreply@song-room.live`, name `Song Room`, host `smtp.resend.com`, port `465`, username `resend`, and a 60-second minimum interval per user. Supabase showed `Successfully updated settings`; the enabled switch, host, port, and stored-password indicator persisted after reload. Resend showed the new key's sending-only, domain-restricted scope.
- No Auth message was sent, so inbox delivery, DKIM/SPF/DMARC header results, and bounce handling remain unverified. No template, user, application feature flag, Vercel variable, Production service, or app code changed.

### Rollback

If staging SMTP must be disabled, turn off custom SMTP in staging Supabase, then revoke this dedicated Resend key after confirming no staging password users rely on mail recovery. Do not re-add a second DMARC TXT record: if a stricter policy is later warranted, replace the single `p=none` record after validating all senders.

---

## 2026-09-25 - Capture staging Auth templates and redirect baseline

### What we were trying to achieve

Preserve staging's current email-template and redirect settings before changing the signup confirmation journey in PR #55.

### Feature / change being made

Read-only hosted Auth review and local recovery documentation for the Email/password rollout.

### Files changed

- `STAGING_AUTH_TEMPLATE_BASELINE.md`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Change and verification

- Captured the dashboard-visible subjects and Source bodies for all six staging Auth templates. Also captured all seven security notification templates and verified their switches were off. Some dashboard subject inputs expose an empty raw value while displaying a default subject, so the baseline records the displayed value and does not claim to be a raw Management API export.
- Recorded the current staging Site URL and eight redirect allowlist entries without changing them. The Site URL is an older Preview. The wildcard appears to cover the current PR Preview, but that remains unproven until a live Auth email is tested.
- Compared the stock Confirm signup link `{{ .ConfirmationURL }}` with PR #55's `/auth/confirm?intent=...` route, which needs `token_hash` and `type`. The hosted template must be changed before enabling Email in Preview.
- The latest observed PR #55 Preview was `dpl_6cfGzJb6c8oZh5kftFdDCdejNyFP` at commit `8fa4557d`. No template, Site URL, redirect, user, flag, Production setting, or application code was changed.

### Rollback

Documentation-only. No hosted rollback is needed. Keep the captured baseline when making any later staging template or URL change so exact prior values remain available.

---

## 2026-09-25 - Apply approved staging signup template and Site URL

### What we were trying to achieve

Make staging Auth's signup email compatible with PR #55's confirmation route and give Auth a stable default staging destination.

### Feature / change being made

Two approved hosted settings in staging Supabase project `ivifkrtupqizyqqsxdty`. Email entry remains default-off in the app.

### Files changed

- `STAGING_AUTH_TEMPLATE_BASELINE.md`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Change and verification

- Kept the existing Confirm signup subject and visible copy. Replaced only its link target, from `{{ .ConfirmationURL }}` to `{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=signup`. Supabase reported `Successfully updated email template`; the exact Source body persisted after reload.
- Changed staging Site URL from the older Preview recorded in `STAGING_AUTH_TEMPLATE_BASELINE.md` to `https://song-review-app-v2-git-codex-ema-c75749-corisleachmans-projects.vercel.app`. Vercel lists that alias on ready PR #55 deployment `dpl_6cfGzJb6c8oZh5kftFdDCdejNyFP`. Supabase reported `Successfully updated site URL`; the new value persisted after reload.
- Confirmed the eight redirect allowlist entries remained unchanged. A protected fetch of the PR branch alias `/api/auth/email/config` returned `200` with `{"enabled":false}` after the hosted changes. No Auth email, user, application flag, Vercel variable, or Production setting was changed. Live delivery, confirmation, and Google callback behavior remain to be tested.

### Rollback

In staging Supabase, restore the prior Confirm signup source and Site URL from `STAGING_AUTH_TEMPLATE_BASELINE.md`. No database migration or application rollback is involved. Keep Email hidden while reverting; Production requires no rollback.

---

## 2026-09-25 - Review staging Auth password policy and rate limits

### What we were trying to achieve

Identify the remaining hosted password and abuse-protection gates before testing PR #55's Email journey.

### Feature / change being made

Read-only staging Auth review and rollout/backlog documentation. No hosted setting or app code was changed.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Change and verification

- Staging Supabase Auth shows a 6-character minimum with no composition rule; leaked-password protection, secure password change, and require-current-password are off. Signup confirmation remains on. PR #55's new input requires 12 to 128 characters, while the dormant reset page still checks and advertises 8 characters.
- Rate Limits shows 30 Auth emails per hour project-wide, 30 signup/sign-in and 30 OTP/magic-link verification requests per five minutes per IP, and 150 refreshes per five minutes per IP. IP forwarding is off. Staging SMTP retains its 60-second per-user interval. Save controls remained disabled; no hosted change was made.
- The new server routes use the Supabase public anon key and have no independent per-client-IP throttle. Effective hosted rate limiting through Vercel remains unverified; do not change rate limits or enable secret-key IP forwarding based on an assumption.
- The next proposed hosted action is an approved staging-only increase to a 12-character minimum and, if available, leaked-password protection. Leave the other password-change switches off until recovery, change-password, and reauthentication are complete. Production Email stays disabled and PR #55 stays draft.

### Rollback

Documentation-only. No hosted or application rollback is required for this review.

---

## 2026-09-25 - Align staging Auth password policy

### What we were trying to achieve

Make staging's hosted password rules match PR #55's 12-character signup requirement before any Email account is created.

### Feature / change being made

Two user-approved staging Supabase Auth settings: a 12-character minimum and leaked-password protection.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Change and verification

- In staging project `ivifkrtupqizyqqsxdty`, raised the Email provider's minimum password length from 6 to 12 and enabled `Prevent use of leaked passwords`. Supabase reported `Successfully updated settings`.
- Reloaded the dashboard and reopened Email. The minimum remained 12, leaked-password protection remained on, and Save was disabled. Email, Google, signup confirmation, secure email change, the composition rule, OTP settings, secure password change, and require-current-password retained their prior states.
- No Auth email or account was created. No rate limit, user, Vercel variable, application flag, Production setting, or app code changed. PR #55 remains draft and Email remains hidden in its Preview.

### Rollback

Before staging password identities exist, the two settings can be restored in staging Auth > Sign In / Providers > Email to the captured baseline of minimum 6 and leaked-password protection off. Once identities exist, assess their recovery path first; do not casually weaken the policy. Production requires no rollback.

---

## 2026-09-25 - Review PR #55 controlled Preview test gates

### What we were trying to achieve

Determine the safe order for testing the staged Email journey without exposing it in Production or creating an account prematurely.

### Feature / change being made

Read-only PR, deployment, environment-scope, and code review; local rollout documentation only.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Change and verification

- PR #55 remains open and draft against `clone-clean` at `8fa4557d`, mergeable, with four successful checks. Vercel deployment `dpl_6cfGzJb6c8oZh5kftFdDCdejNyFP` remains Ready with the stable branch alias.
- Vercel's variable-name listing shows only the public Turnstile key scoped to `codex/email-password-staging-forms` Preview. Neither `AUTH_INTENT_SECRET` nor `EMAIL_PASSWORD_AUTH_ENABLED` is present in Preview; none of the three is present in Production. Values were not read or exported.
- An unauthenticated protected-Preview fetch of `/api/auth/email/config` returned a Vercel SSO `302`, not an application response. The earlier authorized default-off check remains the last application-level evidence. The next live test needs an authorized Preview session.
- Inspected the signup, login, confirmation, continuation, and feature-gate code. The gate needs the exact flag, a server-only intent secret of at least 32 characters, and the public Turnstile key. Targeted auth-boundary and contract tests passed: 56/56. No application code, hosted setting, user, flag, secret, or deployment was changed.
- Documented a two-deployment activation: add a fresh branch-only intent secret and verify default-off again, then add the branch-only flag and verify the enabled UI before a separately approved test signup. The dormant reset page remains out of scope for the narrow test and a blocker for public Email rollout.

### Rollback

Documentation-only for this review. If a later Preview Email test fails, remove or disable the branch-scoped flag and redeploy; keep staging Auth and mail services available for any password identities already created. Production remains unchanged.

---

## 2026-09-25 - Verify PR #55 default-off Preview and Google return

### What we were trying to achieve

Confirm the current protected Preview still exposes only Google and preserves the intended destination before adding any Email configuration.

### Feature / change being made

Read-only live Preview verification and documentation of the remaining staging gate.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Change and verification

- After the user signed in to Vercel, an authorized `vercel curl` request to primary deployment `dpl_6cfGzJb6c8oZh5kftFdDCdejNyFP` returned `{"enabled":false}` from `/api/auth/email/config`. An earlier unauthenticated request had returned Vercel SSO `302`; that was not an application error.
- The protected Preview Login rendered one Google option and no Email fields. A signed-out Dashboard request redirected to `/login?redirectTo=%2Fdashboard`. Clicking Google returned to `/dashboard` in the existing Coris workspace, which loaded four songs. No new test identity was deliberately created.
- The deployment's recent Preview runtime logs contained no error, fatal, or 5xx entries around the check. No hosted setting, application flag, secret, account, deployment, or app code was changed.
- While reading Vercel environment-variable names, the dashboard flagged Production `SUPABASE_SERVICE_ROLE_KEY` and shared `RESEND_API_KEY` as Config variables needing attention. Values were not revealed. Their classification and rotation implications are a separate security-hardening follow-up, not an Email-test gate change.
- The next gate remains a read-only confirmation that Auth-mail click tracking is off and that a designated test mailbox can use the protected Preview. Only then should a branch-only intent secret and later the Email flag be requested for approval.
- A Resend dashboard check could not proceed because the authorized browser was signed out of Resend. No mail was sent and no Resend setting was changed; click tracking remains unverified.

### Rollback

Documentation-only. The live checks made no configuration or application change. Production remains unchanged.

---

## 2026-09-25 - Verify Resend tracking and staging Auth delivery visibility

### What we were trying to achieve

Close the read-only sender preflight before an approved staging Email journey test.

### Feature / change being made

Inspect the verified `song-room.live` Resend domain and the dedicated staging Supabase Auth sending-key view without sending mail or changing settings.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Change and verification

- Resend showed `song-room.live` Verified in `eu-west-1`. Its Configuration page offered tracking setup, leading to a **New tracking subdomain** form rather than an existing tracking configuration. The checked click-tracking option on that unsaved form is only its creation default. Resend documents both click and open tracking as off by default. No option was saved.
- The Emails > Sending list can filter to `Song Room staging Supabase Auth SMTP` and exposes Bounced, Delivery delayed, Failed, Delivered, and Suppressed statuses. With that key and the default Last 15 days window, it showed **No results found**. No staging Auth email has been verified, so mailbox receipt, authentication headers, and confirmation-link integrity remain open.
- No email, user, DNS record, Resend setting, Supabase setting, Vercel variable, application code, PR, or Production service changed.

### Rollback

Documentation-only. No hosted or application state was changed.

---

## 2026-09-26 - Add branch-only Preview auth-intent secret and recheck default-off gate

### What we were trying to achieve

Prepare PR #55's controlled staging Email test without exposing signup or changing Production.

### Feature / change being made

Add the server-only auth-intent secret only to the named Vercel Preview branch, rebuild the existing commit, and verify Email remains off.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Change and verification

- Confirmed local branch `codex/email-password-staging-forms`, PR #55 base `clone-clean`, head `8fa4557d`, draft status, four successful checks, and primary Vercel project `song-review-app-v2`. The branch's Preview variables initially listed only the public Turnstile key.
- Generated a new 64-character random `AUTH_INTENT_SECRET` and sent it directly through Vercel CLI stdin as a sensitive variable for Preview branch `codex/email-password-staging-forms` only. The value was not printed, saved locally, or committed. A read-only listing confirmed its encrypted value and exact branch scope. `EMAIL_PASSWORD_AUTH_ENABLED` remains absent; Production lists none of the three Email rollout variables.
- Redeployed prior Preview `dpl_6cfGzJb6c8oZh5kftFdDCdejNyFP` as Preview `dpl_BknpVEitWoPL53PcMs91YyWaNZxQ` without using local dirty files. The new deployment is Ready, and its stable branch alias resolves to it.
- An authorized config request on the new deployment returned `{"enabled":false}`. The branch-alias Login displayed only Continue with Google. A cookie-free Dashboard request returned `307` to `/login?redirectTo=%2Fdashboard`; an existing browser session loaded the Coris workspace with four songs. OAuth itself was not repeated. New-deployment runtime searches found no error, fatal, or 5xx events.
- Vercel CLI linkage created a local `.vercel` directory; its automatic tracked `.gitignore` addition was removed, and `.vercel/` is ignored through local Git exclude. No app code, account, Auth email, Supabase setting, feature flag, PR commit, or Production service changed.

### Rollback

Remove only the branch-scoped `AUTH_INTENT_SECRET` from Vercel Preview and redeploy the same branch. Email is already off because the branch-scoped feature flag is absent. Do not alter Production.

---

## 2026-09-26 - Enable branch-only Email UI on protected PR #55 Preview

### What we were trying to achieve

Expose the new Email login UI only on the staging Preview and verify it before any account or mail test.

### Feature / change being made

Set the exact-true Email feature flag on PR #55's Preview branch and rebuild the existing deployment.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Change and verification

- Confirmed PR #55 was still draft against `clone-clean` at `8fa4557d`, with the prior Preview Ready. Vercel listed `AUTH_INTENT_SECRET` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` on `codex/email-password-staging-forms` Preview before the change.
- With the user's approval, added `EMAIL_PASSWORD_AUTH_ENABLED=true` only to that branch in primary Vercel project `song-review-app-v2`. Its read-only variable listing now shows all three rollout variables under that exact Preview branch; Production lists none. No secret value was opened.
- Redeployed the same PR commit as Preview `dpl_5XtatCMZYYbdtoPFo7MSRfe4EeBB`, Ready at `https://song-review-app-v2-k05bqeqmh-corisleachmans-projects.vercel.app`; the stable branch alias points to it. An unauthorized request to the branch alias still returned `302`, showing Vercel protection remains in place.
- The authorized `/api/auth/email/config` request returned `200` and `{"enabled":true}`. In the authorized browser, Login showed Email and Password, Cloudflare security check with Success, Log in, and Continue with Google. No credentials were entered or form submitted. The Create account link redirected this already signed-in session to its existing Dashboard; a cookie-free `/signup/free` returned `200`, so signed-out signup rendering remains unverified.
- A cookie-free Dashboard request returned `307` to `/login?redirectTo=%2Fdashboard`; deployment-scoped error and 5xx log searches found no entries. Google OAuth was not repeated. No Auth email, user, Supabase setting, application code, PR commit, or Production service changed.

### Rollback

Remove or set `EMAIL_PASSWORD_AUTH_ENABLED=false` only on the PR's Vercel Preview branch and redeploy. Keep the staging intent secret, SMTP, Turnstile, and Email provider configured if a later test creates password identities. Production needs no rollback.

---

## 2026-09-26 - Put Google and Email choices before the staged signup form

### What we were trying to achieve

Make the enabled Email Preview's phone entry screen usable without pushing Google below a long signup form or showing Cloudflare's automatic success state before Email is chosen.

### Feature / change being made

The account-entry UI now starts with one Google button for both new and returning users, followed by an Email choice that reveals the existing signup or login form.

### Files changed

- `app/login/page.tsx`
- `app/login/page.module.css`
- `tests/browser/public-accessibility.spec.mjs`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Change and verification

- The Email form and Turnstile are not mounted until Email is selected. A short slide-in transition reveals the form, with reduced-motion support. The security widget has a visible **Security check** label so its own success state is not confused with account creation.
- The enabled Preview's two initial choices are **Log in or sign up with Google** and **Log in and sign up with email**. The supplied phone mockup guides their lower-page position over the photo, left-aligned copy, outlined Google style, and red Email style. Mobile allows the expanded form to scroll; the Google-only, default-off path keeps its prior button copy.
- The Google OAuth handler and plan-aware destination were not changed. Switching between Email signup and login keeps the Email form open through an explicit query parameter.
- TypeScript, focused ESLint, 82 contract tests, and the public-page browser suite passed. The browser suite had 16 applicable passes and 8 expected skips; the new phone test checked both choices in view, the initially absent fields and security widget, reveal, scrolling to submit, and collapse.
- Focused commit `c489353e` is pushed to draft PR #55. Primary protected Preview `dpl_2b9hadtZ8PADRmb7xtqfZuZC4mEJ` is Ready. Hosted phone-width inspection confirmed both choices before the form, no initial Turnstile, then the form and hosted security check after choosing Email. Closing Email removed them. Both Vercel checks and a manually dispatched browser-accessibility workflow passed. Deployment error and 5xx searches were clean. One CSP report came from Vercel's Preview Toolbar, not application code. No form was submitted or account created; a real-phone check remains. Hosted Auth settings and Production are unchanged.
- PR #55 has a documentation-only merge conflict in `UPDATE_LOG.md` against the advancing `clone-clean` branch. Resolve it separately, preserving these uncommitted notes, before considering merge.
- The user confirmed the new two-choice signup entry screen on a real phone. A read-only staging Auth preflight found no existing user for the designated test mailbox. No account was submitted, no Auth email was sent, and no hosted configuration changed during this follow-up.

### Rollback

Revert the focused entry-screen commit or set the branch-only Email flag false and redeploy while investigating. Preserve the other local documentation edits. Production needs no change.

---

## 2026-09-26 - Keep dashboard playback alive through long locked sessions

### What we were trying to achieve

Stop the dashboard mini-player from dying during long locked-phone sessions on iPhone (Chrome on iOS, car over Bluetooth, running). Two field reports after the 2026-08-28 auto-advance fix: (1) after five or six tracks playback stopped while the lock screen still showed "playing" with a moving clock, and only resumed once Chrome was opened; (2) other times, after unlocking, no track would play (including tapping other tracks) until a full page reload.

### Feature / change being made

Bug fix to the dashboard audio engine and the API session check. The 2026-08-28 fix is intact and unchanged in intent; long background sessions it made possible exposed these separate faults.

### Files changed

- `lib/currentUser.ts`
- `app/dashboard/page.tsx`
- `UPDATE_LOG.md`

### Root cause

- **Session expiry (the "needs a reload" failure).** The Supabase browser client stops refreshing tokens while the page is hidden (confirmed in `@supabase/auth-js` 2.110.7, `_onVisibilityChanged`). The API-side session check in `lib/currentUser.ts` used a no-op `setAll`, so a refresh performed by an API route was thrown away. After the access token expired, API calls from the dashboard could fail with 401 until a full page load ran the middleware (the only code that persisted refreshed cookies). On unlock, `loadAll` also replaced the song list with fresh rows that carry no resolved audio URLs, so every tap had to call `/api/versions`, and a failed call made `playSong` quietly clear the track with no message.
- **Stalled changeovers (the "timer kept moving" failure).** The player had no `waiting`, `stalled` or `error` handling, so a load that stuck at a changeover (for example a cell handover while driving) never fired `ended` and nothing recovered it. `setMediaSession` forced `playbackState = 'playing'` and `setPositionState` let the OS extrapolate the clock, so a stall looked like playback. The hidden preload element added on 2026-08-28 is largely ignored on iOS, and storage responses are `Cache-Control: no-cache`, so changeovers were usually a cold network fetch.

### Change and verification

- `lib/currentUser.ts`: `setAll` now persists refreshed session cookies (Supabase's documented pattern); the expected throw from Server Components is caught.
- Song-list refreshes keep audio URLs already resolved for the same `latestVersionId` (`carryResolvedAudioUrls`), in both the cached and fresh paths of `loadAll`.
- `resolveLatestVersionAudioUrl` refreshes the session once and retries on a 401, and a user-initiated failure now shows a message (a sign-in message for 401) instead of failing silently.
- Next-track preload now downloads the upcoming track into an in-memory Blob and switches the same `<audio>` element to its `blob:` URL at the changeover, so no network is needed at the handover. One track ahead only, capped at 64MB; oversize, unknown-size or non-media responses stream as before. The hidden preload `<audio>` element was removed. A second-element swap was rejected for iOS because Safari only allows background play on gesture-unlocked elements and moving Now Playing between elements risks dropping the car/lock-screen session.
- Stall watchdog: on `waiting` / `stalled`, if the track makes no progress for 2.5s the lock screen is told it is not playing (the clock stops); after 10s the track reloads from the network at the position it stopped. After two failed recoveries it skips to the next track, or stops cleanly at the end of the queue. `error` triggers the same recovery.
- Lock-screen and car Play now recover a stuck or errored track instead of calling `play()` on a dead element. The mini-player play/pause decides from the element's real state, not React state.
- The `pause` fired just before `ended`, and transient pauses during a source swap, no longer flash "paused" to the car at each changeover.
- Verified locally: `npx tsc --noEmit` passes; `npm test` passes; ESLint reports no new warnings on the changed files (the 10 existing warnings are unchanged).
- Verified against production storage (read-only): all 40 most recent `song-files` objects are `audio/mpeg` between 2.9MB and 13.4MB, so every current track qualifies for preload. A live object returned `200`, `content-type: audio/mpeg`, an exact `content-length`, and `access-control-allow-origin: *`. Production CSP already allows `blob:` in `media-src` and the Supabase origin in `connect-src`.
- **Not yet verified on device.** Real-world confirmation on the iPhone (locked, cellular, car and run) is pending.

### Known limitations

- If iOS suspends the page entirely while audio is stalled, the watchdog cannot run until the page wakes; the lock-screen or car Play control then recovers the track.
- The head unit's track-list browse still shows only the current track (Web Media Session limitation, see 2026-08-28).

### Rollback

Revert this PR's commit. No migration, environment variable or hosted setting changed.

---

## 2026-09-27 - Verify the first staging Email signup and delivery

### What we were trying to achieve

Check the complete first Free signup path behind PR #55 without enabling Production Email or opening a payment flow.

### Feature / change being made

Recorded the controlled staging Auth, Resend, and account-bootstrap result. No app code or hosted configuration changed.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and open risk

- The user saw **Check your email** after submitting the designated test signup. Staging Auth recorded one user at 15:19:12 UTC and confirmation at 15:19:34 UTC. One profile, one Free workspace, and one owner membership followed, with no Stripe customer or subscription ID and no referral row.
- Resend marked one **Confirm Your Signup** message Sent and Delivered. Its link used the stable protected staging `/auth/confirm` route with the expected parameter names; no token value was recorded. Resend recognized the DMARC record. Its link-domain and no-reply recommendations remain before public Email rollout.
- The user confirmed that the first email-link click on desktop opened the empty Free workspace with the first-song prompt. A second click of the same link on mobile returned to generic Login; email/password login then opened the same empty dashboard. A fresh read-only staging query found exactly one Auth user, profile, owner membership, and workspace. The later sign-in was recorded at 15:28:46 UTC.
- Code inspection found that a rejected confirmation token redirects with `auth=confirmation_failed`, but Login does not show that reason. A one-time link reused across devices fits the observed sequence, though the exact provider error was not captured. The used-or-expired-link explanation and recovery path remain staging UX follow-ups. Primary Preview `dpl_2b9hadtZ8PADRmb7xtqfZuZC4mEJ` had no error or 5xx event in the checked earlier window. PR #55 stays draft with its documentation-only merge conflict, and Production remains Google-only.

---

## 2026-09-27 - Explain an invalid or reused Email confirmation link

### What we were trying to achieve

Make the second-click Login landing understandable without changing account verification or the default-off Production experience.

### Feature / change being made

Show a short, actionable message for the existing failed confirmation-link reasons when Email authentication is enabled.

### Files changed

- `app/login/page.tsx`
- `app/login/page.module.css`
- `tests/browser/public-accessibility.spec.mjs`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- The explanation and Email choice contrast fix were committed as `da94f1de`. A desktop visual check found the red warning faint over the photograph, so `5ac85eb7` added a dark backing and extended the browser regression to desktop as well as mobile. Both commits are pushed to draft PR #55. TypeScript, focused ESLint, all 82 repository tests, and the final public browser run passed (18 applicable passes, 8 expected skips). A prior four-worker run had one homepage navigation timeout that passed alone and in the two-worker rerun.
- Primary protected Preview `dpl_8HAb1BuCyZiFPJcRnzKhZgNQVMp6` is Ready, with both Vercel checks and Preview Comments passing. Authorized `/api/auth/email/config` returned `{"enabled":true}`. Protected-browser checks showed the warning on synthetic `confirmation_failed` and `invalid_confirmation` URLs, no warning on ordinary Login, both Google and Email choices, and readable desktop contrast. No real one-time token was reused. Browser console errors, deployment error logs, and 5xx searches were empty. The only CSP report was for Vercel's Preview Toolbar script.
- No Supabase setting, email template, token-verification behavior, account, or Production service changed. PR #55 remains draft and has a documentation-only `UPDATE_LOG.md` merge conflict. A physical-phone recheck, the forgot/reset-password journey, and a cross-device resend path remain open. These documentation edits are still local and uncommitted.

---

## 2026-09-28 - Add the Email password-recovery journey to draft PR #55

### What we were trying to achieve

Let an Email user request a reset link, verify it, and set a new password without exposing an account-existence signal or accepting an unverified recovery intent.

### Feature / change being made

Added a feature-gated Forgot password page and server request route, verified-token handling, a session-bound reset page and POST route, and consistent 12-to-128-character password validation.

### Files changed

- `app/login/page.tsx`, `app/login/page.module.css`
- `app/forgot-password/layout.tsx`, `app/forgot-password/page.tsx`
- `app/auth/confirm/route.ts`, `app/auth/continue/route.ts`
- `app/auth/reset-password/page.tsx`, `app/auth/reset-password/ResetPasswordForm.tsx`
- `app/auth/check-email/page.module.css`
- `app/api/auth/email/recover/route.ts`, `app/api/auth/email/reset/route.ts`
- `components/TurnstileWidget.tsx`, `lib/authIntentCore.ts`, `lib/emailPasswordAuthCore.ts`, `middleware.ts`
- `tests/auth-boundary.test.mjs`, `tests/critical-contracts.test.mjs`, `tests/browser/password-recovery.spec.mjs`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`, `PRODUCT_BACKLOG.md`, `UPDATE_LOG.md`

### Verification and rollout status

- Focused TypeScript and ESLint checks passed. All 85 repository tests and the optimized Next.js build passed, with the build's existing lint warnings. The default-off public browser suite passed 20 applicable checks with 10 expected skips; the enabled recovery form and neutral result passed separately with a mocked CAPTCHA and request endpoint at desktop and phone widths. Local route probes returned 403 for a cross-origin request, a CAPTCHA error for a same-origin request without a token, 401 for a reset without a verified cookie, and a 303 invalid-link redirect for a malformed recovery URL.
- A local browser surfaced an existing root-layout script-placement hydration warning on the recovery route. It was outside this focused slice. On the hosted stable staging alias, the recovery page rendered with a successful Turnstile check; Return to Login opened the expanded Email form with a Forgot password link. No application browser-console error was observed. Cloudflare emitted internal `%c%d ... NaN` console messages while its widget succeeded. The one-off deployment URL, unlike the configured stable alias, showed Turnstile error `110200` because its hostname is not authorized.
- Focused code commit `ffb7fb2d` is pushed to draft PR #55. Primary protected Preview `dpl_9bbBYhTZu2P1z1eysELMqyyGSbbQ` is Ready, its stable alias resolves to that deployment, and both Vercel deployment checks plus Preview Comments passed. Authorized requests returned `enabled:true`, the recovery page, the invalid-link explanation, and a 401-equivalent reset rejection without a verified cookie. Signed-out Dashboard kept its Login redirect. Deployment runtime logs had no application error or 5xx in the inspected window; one CSP report blocked Vercel's Preview Toolbar script, not Song Room code.
- The staging Reset password email template still uses its old link contract, so no real recovery mail or password change was attempted. No Supabase, Resend, or Production setting changed. PR #55 remains draft and has a pre-existing documentation-only merge conflict.

### Rollout and rollback

The code is pushed and the protected Preview checks have passed. The staging Reset password template change is recorded in the next entry; a controlled recovery test still needs separate approval. If Preview behavior regresses, keep Email hidden with the branch-only feature flag and revert `ffb7fb2d`. If a template test fails, restore its captured original source. Production remains Google-only.

---

## 2026-09-28 - Configure the staging Reset password email link

### What we were trying to achieve

Make staging recovery emails enter the verified `/auth/confirm` route introduced by PR #55, without changing the subject or visible email copy.

### Feature / change being made

Changed only the staging Supabase Auth Reset password template link target to `{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=recovery`.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- Confirmed project `ivifkrtupqizyqqsxdty` was the persistent code-review-staging project. Before editing, the Reset password subject and complete source matched `STAGING_AUTH_TEMPLATE_BASELINE.md`. The subject remained `Reset Your Password` and the heading, sentence, and link text were not changed.
- Saved the exact new source in Supabase. A full dashboard reload showed the new link and a disabled Save button. No other template, Auth setting, Vercel variable, account, or Production service changed. No recovery email was sent, so the rendered link and end-to-end reset remain unverified.

### Rollout and rollback

The staging template is now ready for one separately approved recovery test on the stable protected PR #55 Preview. Stop if the message lands on the wrong host, the link omits `token_hash` or `type=recovery`, verification fails, account identity changes, or the new password cannot be used. Restore only the prior Reset password link from `STAGING_AUTH_TEMPLATE_BASELINE.md` if the template contract must be rolled back. Keep the branch-only Email flag available while the staging password user needs access; Production is unchanged.

---

## 2026-09-28 - Verify one staging password-recovery email

### What we were trying to achieve

Confirm that the protected Preview can request a reset email and that staging Supabase renders a usable-looking recovery destination without consuming the one-time link or changing the account password.

### Feature / change being made

Controlled staging recovery-mail verification and documentation. No app code or hosted configuration changed.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- Submitted one request for the designated staging test address on the stable protected PR #55 Preview. Turnstile completed automatically; the form displayed its neutral result and resend cooldown. The deployment logged the `/api/auth/email/recover` request without a provider warning in the filtered check.
- Resend record `01a0e971-956c-7c01-ac53-6a52c8710aea` shows a **Reset Your Password** message from `noreply@song-room.live` to the test address, marked **Sent** and **Delivered** at 20:15 UK time. Delivery to the user's inbox has not been independently confirmed.
- The rendered email link uses the stable protected Preview hostname and `/auth/confirm` path, with `intent`, `token_hash`, and `type=recovery`. No token value was recorded and the link was not opened. The live confirmation redirect, password change, sign-out/re-entry, and other-session behavior remain unverified and must be completed by the user without sharing a password or raw link.
- PR #55 stays draft with its existing documentation-only merge conflict. Production remains Google-only. If the live link or reset fails, stop the rollout and inspect the visible error and relevant logs before resending or changing configuration.

---

## 2026-09-28 - Record the user-completed staging password reset

### What we were trying to achieve

Close the controlled password-recovery test after the user completed its credential steps, while keeping unverified session behavior and public rollout separate.

### Feature / change being made

Document the user's successful reset-link, password-change, and sign-out/re-entry report, plus a read-only staging Auth sign-in check.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- The user reported that all three requested live checks passed. The agent did not see or enter a password or click the one-time link.
- Staging Supabase Auth shows exactly one user for the designated test address and a new `last_sign_in_at` at 20:19:26 UTC, after Resend marked the reset email Delivered at 20:15 UK time. This supports re-entry but does not independently verify the reset screen, password update, or other-session revocation.
- PR #55 remains draft with its existing documentation-only `UPDATE_LOG.md` merge conflict. Production Email remains disabled. Broader referral, invite, existing-Google-account, paid-tier, cross-device resend, browser, and session checks remain open before public rollout.

---

## 2026-09-28 - Build a default-off signed-in password-management candidate

### What we were trying to achieve

Give an authenticated user a safe way to add or change a password without silently weakening the Google-only Production boundary or relying on the recovery link for routine account settings.

### Feature / change being made

Add an Account security Settings section, a conditional reauthentication-code request endpoint, a password update endpoint, bounded validation, and a separate default-off rollout flag.

### Files changed

- `lib/authFeatureFlags.ts`, `lib/authDestination.ts`, `lib/emailPasswordAuthCore.ts`
- `app/api/auth/email/config/route.ts`
- `app/api/auth/email/manage/request/route.ts`, `app/api/auth/email/manage/update/route.ts`
- `app/settings/layout.tsx`, `app/settings/security/page.tsx`, `app/settings/security/PasswordManagementForm.tsx`, `app/settings/settings.module.css`
- `tests/auth-boundary.test.mjs`, `tests/critical-contracts.test.mjs`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`, `PRODUCT_BACKLOG.md`, `UPDATE_LOG.md`

### Verification and open risk

- The new flag is absent in every hosted environment and evaluates false by default. The page and both mutation endpoints require it plus the existing Email readiness gate. Each POST also requires same origin and a validated Supabase user. Only Supabase's reauthentication code is sent with `updateUser`; no password or code is logged.
- The update asks Supabase to sign out other sessions and returns a warning state if that call fails. Supabase documents that existing access JWTs can remain valid until expiry after refresh-token revocation; two-browser staging behavior is not yet proven.
- Local TypeScript, focused ESLint, and all 87 repository tests passed. The optimized build passed with synthetic, non-production Supabase variables and the pre-existing lint warnings. Local default-off probes returned `enabled:false`, `passwordManagementEnabled:false`, and 404 for both new endpoints. After adding the route to the return-target allowlist, a local signed-out visit redirected to `/login?redirectTo=%2Fsettings%2Fsecurity`. No hosted setting, identity, mail, commit, PR, Preview, or Production deployment changed.
- Supabase's Auth implementation skips nonce validation for sessions created in the last 24 hours. The UI now asks for an emailed code only when `updateUser` reports `reauthentication_needed`; this corrects the initial unconditional-code candidate. Before an approved Preview test, review the staging reauthentication and Password changed notification templates, then enable staging Secure password change and the Password changed notification. Keep the new flag off until those hosted gates are verified, then test recent and older sessions, notification delivery, Google Add password, password-account Change password, unchanged account/workspace IDs, and other-session behavior. The separate PR #55 documentation conflict also remains open.

---

## 2026-09-28 - Push and verify the default-off Account security Preview

### What we were trying to achieve

Place the candidate in draft PR #55 while proving that it cannot be used before an intentional staging rollout.

### Feature / change being made

Committed the Account security code and staged verification notes, then checked the new protected Preview without changing a hosted feature flag or Auth setting.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- Commit `3616b40e` was pushed to draft PR #55. All 87 repository tests, TypeScript, and focused ESLint passed. Both Vercel project checks and Preview Comments passed. Primary Preview `dpl_9wyjQmNGRoPStyj7AGEdz3xAKSSF` is Ready from that commit at the stable branch alias.
- Authorized `/api/auth/email/config` returned `{"enabled":true,"passwordManagementEnabled":false}`. Both new POST routes returned 404. In an authenticated Chrome session, Settings contained no Account security link, and the direct `/settings/security` page showed 404. Browser console errors, deployment-scoped runtime errors, and 5xx logs were absent in the checked window.
- The feature is code-complete but not activated. No password or one-time code was entered, no email was sent, and no Supabase, Vercel variable, or Production configuration was changed. Before staging activation, review the reauthentication and Password changed templates, then obtain separate approval for hosted switches and the branch-only flag. PR #55 remains draft and has its pre-existing documentation-only `UPDATE_LOG.md` merge conflict.

---

## 2026-09-29 - Configure staging Account security safeguards

### What we were trying to achieve

Prepare staging Supabase for an enabled Account security test without opening the app route, changing Vercel, or touching Production.

### Feature / change being made

Updated the staging Reauthentication and Password changed email copy, enabled the Password changed notification, and enabled Secure password change after explicit approval.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- Confirmed the target was persistent staging project `ivifkrtupqizyqqsxdty`. The Reauthentication subject is now `{{ .Token }} is your Song Room verification code`; its source names the password-change purpose, presents the token, and explains the safe ignore case. The Password changed subject is now `Your Song Room password was changed`; its source identifies `{{ .Email }}` and gives password-recovery and `hello@song-room.live` actions for an unexpected change.
- Enabled only the Password changed notification and Secure password change. Require current password remains off. Leaked-password protection remains on, minimum length remains 12, composition requirements remain unset, and email OTP expiry and length remain 3,600 seconds and 8 digits.
- Fresh dashboard loads showed both approved template sources and both enabled switches, with disabled Save controls. No email was sent and no password, account, identity, database record, Vercel setting, deployment, or Production service changed.
- `SIGNED_IN_PASSWORD_MANAGEMENT_ENABLED` remains absent, so the Account security Settings link, page, and mutation routes remain closed. An enabled Preview test still needs separate approval for that branch-only Vercel flag and a redeployment. After activation, stop on a failed password change, unexpected host, missing notification, exposed secret, duplicate identity, changed user/profile/workspace IDs, or undocumented other-session behavior.

### Rollback

Keep or restore the branch-only Account security flag to absent first. Disable the staging Password changed notification and Secure password change, then restore both original template sources from `STAGING_AUTH_TEMPLATE_BASELINE.md`. Do not disable staging Email or alter Production.

---

## 2026-09-29 - Enable Account security on the protected staging Preview

### What we were trying to achieve

Open the already-reviewed Account security candidate for controlled staging tests without exposing it in Production or rebuilding from local uncommitted files.

### Feature / change being made

Added `SIGNED_IN_PASSWORD_MANAGEMENT_ENABLED=true` only to the `codex/email-password-staging-forms` Vercel Preview branch and redeployed the known `776682a0` artifact.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- Before the change, the exact branch-scoped variable was absent. After the approved change, Vercel listed it only for Preview branch `codex/email-password-staging-forms`; the Production count remained zero.
- Redeployed existing Preview `dpl_DxPTrNDHfzz66C8giqPSV3B8pJbW`, which was previously verified from commit `776682a0`, instead of deploying the dirty local checkout. Replacement deployment `dpl_GsmKKaH22T8Dcg4dpDzV9D8Umgf2` reached Ready and owns the stable branch alias.
- The deployment and stable alias both returned `{"enabled":true,"passwordManagementEnabled":true}`. Without an application session, the reauthentication request route returned 401 rather than its former 404, the update route rejected an empty body with the expected 12-to-128-character password rule, and `/settings/security` redirected to `/login?redirectTo=%2Fsettings%2Fsecurity`. These probes did not send mail or change a password.
- Deployment-scoped error and 5xx searches returned zero. Production has no Account security flag and its existing Google-only boundary was not redeployed or reconfigured.
- The enabled recent-session Change password path, older-session email-code path, Password changed notification, Google-account Add password flow, identity and workspace preservation, and two-browser session behavior remain unverified. Stop and remove the Preview flag if any route opens outside the protected branch, mail reaches the wrong host, a secret enters logs, an identity duplicates, a password change fails, or another session behaves outside the documented expectation.

### Rollback

Remove `SIGNED_IN_PASSWORD_MANAGEMENT_ENABLED` from Preview branch `codex/email-password-staging-forms` and redeploy the last known artifact. This closes the Settings link, page, and mutation routes without a migration. Keep the reviewed staging Supabase templates and safeguards unless a hosted-setting failure requires their separate rollback.

---

## 2026-09-30 - Pass the recent-session Account security test

### What we were trying to achieve

Prove that a freshly signed-in staging password user can change their password through Account security, receive the configured security notification, and re-enter the same account without duplicating identity or workspace data.

### Feature / change being made

Recorded the user-completed recent-session acceptance result and independently checked the staging records and deployment logs. No application, Supabase, or Vercel setting changed.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- The user reported that all requested recent-session steps passed: Account security opened after a fresh sign-in, the new password was accepted without an emailed reauthentication code, the Password changed notification arrived, and sign-out followed by password re-entry succeeded. The agent did not see or enter the password.
- A read-only query against staging project `ivifkrtupqizyqqsxdty` found exactly one Email Auth user and identity, one matching profile, one owner membership, and one Free workspace created by that user. Their original 27 September creation timestamps remain. No Stripe customer, Stripe subscription, billing subscription, or referral row exists.
- Auth recorded a user update at 09:37:12 UTC and a sign-in at 09:36:51 UTC on 30 September. These timestamps support the report but do not disclose or independently validate the password value.
- Deployment `dpl_GsmKKaH22T8Dcg4dpDzV9D8Umgf2` returned zero errors, warnings, and 5xx responses in the following 24-hour scan.
- This closes only the recent-session password-account gate. The older-session emailed-code path, existing-Google-account Add password flow, exact identity-link preservation, and two-browser session behavior remain open. Existing access JWTs may continue until expiry after other refresh tokens are revoked.

### Rollback

If a remaining Account security test hits a stop condition, remove `SIGNED_IN_PASSWORD_MANAGEMENT_ENABLED` from Preview branch `codex/email-password-staging-forms` and redeploy the known artifact. No database migration needs reversal. Production remains Google-only.

---

## 2026-10-09 - Pass the older-session Account security test

### What we were trying to achieve

Prove that a staging password user whose session is older than 24 hours cannot change their password until Supabase sends and accepts the reviewed reauthentication code.

### Feature / change being made

Recorded the user-completed older-session acceptance result and independently checked the staging account graph, retained Auth events, Preview state, and runtime health. No application, Supabase, or Vercel setting changed.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- The user reported that the aged session required the emailed verification code and accepted the password change after that code was entered. The agent did not see or enter the password or code.
- A read-only query against staging project `ivifkrtupqizyqqsxdty` still found exactly one Email Auth user and identity, one matching profile, one owner membership, and one Free workspace created by that user. The original 27 September creation timestamps remain. No Stripe customer, Stripe subscription, billing subscription, or referral row exists.
- `auth.users.updated_at` moved to 12:12:19 UTC on 5 October. In the surrounding two-hour window, retained Supabase Auth platform events were all informational: login activity, one token refresh, and one token revocation. The database audit table had no retained row for that window, so the code step is not independently proven by audit data.
- Deployment `dpl_GsmKKaH22T8Dcg4dpDzV9D8Umgf2` remains Ready at the stable branch alias and still returns `{"enabled":true,"passwordManagementEnabled":true}`. The matching Vercel window contained zero errors, warnings, and 5xx responses.
- A header-only search of the connected Gmail mailbox found no matching reauthentication or Password changed messages. The test inbox may be a different account or the messages may be unavailable there, so delivery remains user-reported.
- Both password-account session-age paths now pass. Existing-Google-account Add password with exact UUID preservation and deliberate two-browser session behavior remain open. Existing access JWTs may continue until expiry after other refresh tokens are revoked.

### Rollback

If a remaining Account security test hits a stop condition, remove `SIGNED_IN_PASSWORD_MANAGEMENT_ENABLED` from Preview branch `codex/email-password-staging-forms` and redeploy the known artifact. No database migration needs reversal. Production remains Google-only.

---

## 2026-10-09 - Pass the existing-Google-account Add password test

### What we were trying to achieve

Prove that an existing staging Google account can add password login through Account security, receive the security notification, and return by Email/password without creating a second user or changing its canonical account records.

### Feature / change being made

Recorded the user-completed Add password acceptance result and compared read-only staging Auth and account data before and after the change. No application code, hosted setting, Vercel variable, or Production service changed.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- Before the change, the designated staging account had one Google identity and no password. It had one matching profile and one owner membership in its existing Free workspace.
- The user reported that Add password succeeded, the Password changed notification arrived, and sign-out followed by Email/password re-entry returned to the same workspace. The agent did not see or enter the password.
- The post-change query matched the exact Auth user and workspace from the saved baseline through non-identifying fingerprints. The original Auth user now has a password, retains one Google identity, and is still the only Auth user for its email. The profile, membership, role, plan, creation timestamps, existing Stripe customer, absent Stripe subscription, referral code, and zero sent or received referral rows are unchanged.
- Supabase's current Identity Linking documentation confirms `updateUser({ password })` as the supported OAuth-account path. The password belongs to the existing Auth user and does not create a separate Email row in `auth.identities`.
- This closes the existing-Google-account Add password and canonical-ID preservation gate. Deliberate two-browser session behavior remains open. The separate staging advisory that `public.account_invites` lacks RLS still needs its own policy review and wasn't changed here.

### Rollback

If a remaining Account security test hits a stop condition, remove `SIGNED_IN_PASSWORD_MANAGEMENT_ENABLED` from Preview branch `codex/email-password-staging-forms` and redeploy the known artifact. No database migration needs reversal. Production remains Google-only.

---

## 2026-10-09 - Pass the two-browser Account security session test

### What we were trying to achieve

Prove that a successful Account security password change removes other refresh sessions without signing out the browser that made the change, while accurately accounting for the remaining lifetime of an already-issued access token.

### Feature / change being made

Recorded the user-completed two-browser acceptance result and compared staging `auth.sessions` plus the canonical account graph before and after the password change. No application code, hosted setting, Vercel variable, or Production service changed.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- Two isolated browsers signed in as the same staging user and loaded the same workspace. The read-only baseline contained exactly two live `aal1` sessions.
- The user changed the password in Browser B through Account security. The next query contained one live session: Browser A's saved session was absent and Browser B's saved session remained.
- The user reported that Browser A subsequently returned to Login while Browser B survived a hard refresh and remained in the same workspace. This matches Supabase's documented behavior: `scope: 'others'` removes the affected refresh sessions, but an issued access token can remain valid until it expires.
- The final query still found one password-bearing Auth user with one Google identity, one matching profile, and one owner membership in the same Free workspace. The existing Stripe customer remained, no Stripe subscription appeared, and referral counts were unchanged.
- This closes the Account security staging acceptance gate. Referrals, invitations, paid-tier entry, abuse behavior, the wider browser matrix, PR #55's conflict and stale description, and Production rollout remain open. The separate staging advisory that `public.account_invites` lacks RLS still needs its own policy review.

### Rollback

If the enabled Account security path regresses, remove `SIGNED_IN_PASSWORD_MANAGEMENT_ENABLED` from Preview branch `codex/email-password-staging-forms` and redeploy the known artifact. No database migration needs reversal. Production remains Google-only.

---

## 2026-10-09 - Block referral and invite testing on security and flow gaps

### What we were trying to achieve

Establish a safe read-only baseline for the referral and workspace-invitation acceptance matrix before creating a record, sending mail, or asking the user to follow another live link.

### Feature / change being made

Traced the current referral, invite, auth-intent, confirmation, continuation, bootstrap, membership, and email paths. Compared table security and uniqueness controls in staging and Production without reading invite contents. No application behavior, database row, hosted setting, email, or Production configuration changed.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- Supabase's security advisor reports `rls_disabled_in_public` for `public.account_invites` in both staging and Production. Direct schema checks confirmed RLS off, zero policies, and full table privileges for `anon` and `authenticated`. The Data API is used by the app, so invite rows and bearer invite tokens are inside an exposed table boundary.
- Every repository query against `account_invites` uses the server-only service-role client. The smallest safe database repair is a reviewed migration that enables RLS, revokes direct client table privileges, retains service-role access, and hardens the trigger helper's search path and execute grants. This needs explicit approval before it is applied to either hosted project.
- Staging currently has two accepted invite rows, two referral-code rows, and no referral rows. Unique invite tokens, one pending invite per workspace and normalized email, and one referral row per referred user are enforced. The audit found no duplicate pending target, active-code owner, or referred-user row. No raw address, token, code, or UUID was returned.
- The invite page and its contract test remain intentionally Google-only. The planned Email choice, locked invited address, and invite-specific Email signup continuation are absent, so the Email invitation matrix cannot begin without an auth-flow code change.
- Referral signup stores the cookie value in the sealed auth intent and resend preserves it, but `/auth/continue` does not give that value to bootstrap. Bootstrap reads only the original-browser cookie and starts attribution without awaiting the promise. Cross-device confirmation can therefore lose attribution, and serverless completion is not guaranteed even in the same browser.
- Live referral and invite testing is paused. The next order is security remediation first, then focused local code and contract changes, then a new protected Preview and controlled staging records. Production Email remains disabled and no payment should be submitted.

### Rollback

No rollback is needed for this read-only audit. The proposed security migration has not been created or applied. If approved, its rollback must not restore anonymous or authenticated direct access to invite rows; an application regression should be repaired in the server route instead of reopening the table.

---

## 2026-10-11 - Secure workspace invitations and complete the local Email invite boundary

### What we were trying to achieve

Close the exposed invite-table boundary before live testing, then make referral attribution and Email invitation entry safe across browsers without enabling Email in Production.

### Feature / change being made

Applied one reviewed invite-table hardening migration to staging first and then Production. Implemented the bounded referral-intent handoff and feature-gated Email invite login/signup locally. No application code was deployed.

### Files changed

- `supabase/migrations/20261011161736_harden_account_invites_access.sql`
- `lib/bootstrapAccount.ts`
- `app/auth/continue/route.ts`
- `app/invite/[token]/InviteActions.tsx`
- `app/invite/[token]/page.tsx`
- `app/login/page.tsx`
- `tests/critical-contracts.test.mjs`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- Staging and Production now have RLS enabled on `public.account_invites`, no direct table privileges for `anon` or `authenticated`, a fixed empty search path on the derived-field trigger, and no public/client execute permission on that helper. Service-role reads still return the existing row counts. The previous external `rls_disabled_in_public` advisor error and this function's mutable-search-path warning are gone in both projects. Both hosted migration ledgers match repository version `20261011161736`, and the linked Production migration list is aligned.
- Production contained six accepted invites, four pending invites, and one revoked invite at the aggregate baseline. No raw invite data was returned. The four pending bearer tokens existed before the boundary was closed and were not rotated or revoked under this approval.
- The local invite entry keeps Google available and reveals Email choices only when Email readiness passes. Email login/signup reloads the invite through the canonical server route, locks the invited address, preserves the invite destination, and leaves final normalized-email enforcement in the accept route.
- The local continuation route passes the sealed referral code into bootstrap. Bootstrap prefers that sealed value, falls back to the referral cookie, awaits the best-effort attribution write, and clears the cookie after the attempt.
- All 89 repository tests passed. `npx tsc --noEmit`, focused ESLint, and `git diff --check` passed. The React review found no new client/server, hook, accessibility, or rendering blocker in the changed components.
- Implementation status: hosted database hardening is complete in staging and Production. Application and migration files are local only, uncommitted, unpushed, and undeployed. Production Email remains disabled and Google remains available.

### Rollback

Do not disable RLS or restore client table privileges. If the application path regresses, fix the server route while retaining the closed database boundary. The local application work can be reverted before deployment. After deployment, the Email feature flag remains the first rollback control.

---

## 2026-10-11 - Revoke the pending Production invitations from the exposed period

### What we were trying to achieve

Invalidate every still-live Production invitation token that existed before the invite table was removed from the client-facing database boundary.

### Feature / change being made

After explicit approval, changed only the four Production `account_invites` rows whose status was still `pending` to `revoked` and recorded their revocation time. No email route was invoked.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- The read-only baseline immediately before the update contained exactly four pending, six accepted, one revoked, and eleven total Production invites.
- The single guarded update ran only because its statement-level pending count was exactly four. It reported four updated rows without returning an address, token, user ID, workspace ID, or invite ID.
- The after-state contains zero pending, six accepted, five revoked, and eleven total rows. Four revoked timestamps fall inside the update window. Accepted rows and the total row count are unchanged.
- The change ran directly against Production Postgres and did not call the application or Resend, so no invitation email was sent. Existing memberships were outside the update.
- Production Email remains disabled. The local referral and Email invite application changes remain uncommitted, unpushed, and undeployed.

### Rollback

The old bearer links should not be restored. Workspace owners can create fresh invitations after the secured application candidate reaches the intended environment.

---

## 2026-10-11 - Publish the secured referral and Email invite candidate to Preview

### What we were trying to achieve

Put the reviewed referral-intent and Email invitation fixes on the protected staging Preview without changing Production authentication or creating live test records.

### Feature / change being made

Committed and pushed the reviewed application, migration, test, and documentation set to `codex/email-password-staging-forms` as `358b90b5`. The Git-integrated Vercel Preview built that exact commit.

### Files changed

- `supabase/migrations/20261011161736_harden_account_invites_access.sql`
- `lib/bootstrapAccount.ts`
- `app/auth/continue/route.ts`
- `app/invite/[token]/InviteActions.tsx`
- `app/invite/[token]/page.tsx`
- `app/login/page.tsx`
- `tests/critical-contracts.test.mjs`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- Local verification passed all 89 repository tests, TypeScript, focused ESLint, and `git diff --check` before the commit. The Vercel build repeated all 89 tests and completed its Next.js build.
- Primary protected Preview `dpl_7jt3sH5JvKrQwUifG6p52XenUBUy` reached Ready from `358b90b5`. Both Vercel project checks and Preview Comments passed. PR #55 remains draft and conflicting against `clone-clean`.
- The three authentication variables remain encrypted and scoped only to Preview branch `codex/email-password-staging-forms`. None of their names appears in Production. The Preview config returns `{"enabled":true,"passwordManagementEnabled":true}`, and an unauthenticated `/settings/security` request redirects to Login with the destination preserved.
- The canonical invite API returned 404 with `state: "invalid"` for a syntactically valid unused UUID, confirming that the server-only lookup still works after RLS hardening. A prior deliberately malformed non-UUID probe returned a generic 500 because Postgres rejected the input before lookup; it exposed no record or secret and is a bounded validation follow-up.
- The deployment's only error log was created by that malformed diagnostic probe. No real invite, referral, password, identity, membership, email, or payment was created or changed during verification.
- Implementation status: the database hardening is applied in staging and Production, and the application candidate is committed, pushed, and deployed to protected Preview. It is not merged or deployed to Production. Production Email remains disabled and Google remains available.

### Rollback

Remove the branch-only Email flag and redeploy if live acceptance finds an authentication or invitation regression. Keep RLS and the revoked old invitation links in place. Revert `358b90b5` on the feature branch if the application candidate itself must be withdrawn.

---

## 2026-10-11 - Reject malformed workspace invitation tokens before lookup

### What we were trying to achieve

Make every malformed public invitation link fail as an ordinary invalid invite instead of allowing PostgreSQL's UUID cast to produce a server error.

### Feature / change being made

Added canonical UUID-shape validation inside the shared invite lookup before the server-only Supabase query. Both the public invite page and its API route now use the same fail-closed boundary.

### Files changed

- `lib/accountInvites.ts`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Verification and open risk

- The guard trims the token, accepts canonical hexadecimal UUIDs case-insensitively, and returns no invite before any database request when the shape is invalid.
- The existing invalid-invite state remains the response path, so no provider error, token, address, or database detail is exposed.
- Live protected-Preview verification must confirm that the earlier malformed diagnostic path now returns 404 and produces no runtime error before controlled staging referral or invitation records are created.

### Rollback

Revert this focused change if it rejects a real canonical invite token. Do not weaken the database RLS boundary or restore direct client access as a workaround.

---

## 2026-10-11 - Stop staging invite acceptance on the missing switch-account action

### What we were trying to achieve

Run the approved referral and workspace-invitation acceptance matrix on the protected staging Preview using only controlled test records and inboxes.

### Feature / change being made

Verified the deployed malformed-token repair, created the documented expired and revoked staging invite fixtures, and sent three real staging invitations through the application for the invite-first, existing-password, and existing-Google journeys. Acceptance stopped at the first live mismatch-path failure.

### Files changed

- `UPDATE_LOG.md`

### Verification and open risk

- Preview deployment `dpl_B5eP8Eyhxp6HKbQKcLxZbmZGKQsL` is Ready from commit `000ec1de`. Malformed and well-formed unused tokens return the safe invalid state without a runtime error.
- The expired and revoked fixtures render their correct read-only pages. An existing accepted invite renders the used-invite state without an acceptance control.
- The application created exactly three pending controlled invites, and the connected staging inbox received exactly three matching invitation emails. No invite token was copied into this log.
- A user signed in with the wrong email was blocked from accepting the fresh invite, but the page offered only explanatory text. It did not provide the documented switch-account action. This fails the workspace-invite acceptance criterion and leaves the user without a usable recovery path.
- The post-failure staging state remains three Auth users, three profiles, three workspaces, four memberships, zero referrals, zero checkout sessions, and zero billing subscriptions. All three new invitations remain pending. The deployment had no error, warning, or fatal runtime entries in the checked window.
- The new-user, existing-password, existing-Google, and referral completion journeys were not attempted after this failure. Production Email remains disabled and Production was not changed.

### Rollback

No application rollback is needed because the failed path already existed. If the staging fixtures must be withdrawn, revoke the three pending invitations through the owner controls. Keep the expired, revoked, and accepted history as non-secret staging evidence unless a separately approved cleanup is required.

---

## 2026-10-11 - Add the missing invite switch-account recovery action

### What we were trying to achieve

Let a user who opens a workspace invite under the wrong signed-in account recover without losing the invite destination.

### Feature / change being made

Added a focused `Sign out and continue` action to the mismatched invite state. It signs out the Supabase session, clears the legacy local auth and identity markers, keeps the invite page open, and then reveals the existing Google and Email choices for the invited address.

### Files changed

- `app/invite/[token]/InviteActions.tsx`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Verification and open risk

- Contract coverage now requires the sign-out call, legacy-marker cleanup, signed-out state transition, and visible recovery label.
- All 89 repository tests, TypeScript, focused ESLint, and `git diff --check` pass locally. Protected-Preview verification is still required. The invite matrix must remain paused until the deployed control signs out the mismatched session without changing the pending invite or losing its token.

### Rollback

Revert the focused component and contract change if sign-out fails or the invite destination is lost. The controlled staging invitations can remain pending for a corrected redeployment or be revoked through the owner controls.

---

## 2026-10-13 - Capture missing song-screen transport controls

### What we were trying to achieve

Record the user's comparison with the previous song screen without mixing an unrelated playback change into the active authentication candidate.

### Feature / change being made

Added a scoped P1 backlog item to restore Play from Start and Loop Song beside the main song-screen Play or Pause control. The entry records the observed regression, current code finding, required behaviour, preserved playback boundaries, and acceptance checks.

### Files changed

- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and open risk

- The supplied previous-version screenshot shows both controls to the right of the elapsed and total time.
- The current authenticated song/version control row renders only Play or Pause and time. It has no button or handler for either missing action, so the problem is not limited to CSS visibility.
- This update changes documentation only. No player code, authentication code, hosted setting, staging data, deployment, or Production behaviour changed.
- Implementation must cover both WaveSurfer and native-audio fallback playback without breaking first-Play recovery, single-player coordination, background playback, waveform seeking, comments, or version cleanup.

### Rollback

Remove the two documentation entries if the product decision changes. There is no application or hosted-state rollback for this capture-only update.

---

## 2026-10-13 - Stop invite acceptance after Auth log intent disclosure

### What we were trying to achieve

Verify the new invite-first account, then continue the controlled existing-password and existing-Google invitation journeys.

### Feature / change being made

Recorded the completed invite-first result and diagnosed why the two existing accounts did not receive signup-confirmation mail. Acceptance stopped when the staging Supabase Auth log was found to include the sealed auth intent inside its recorded redirect URL.

### Files changed

- `UPDATE_LOG.md`

### Verification and open risk

- The new invite-first alias received one confirmation email, confirmed successfully, and accepted its invitation. Staging now has four Auth users, four profiles, three workspaces, and five memberships. The new user has exactly one profile and one member membership, owns no workspace, and created no referral. This is the expected invite-before-workspace result.
- The existing password address and existing Google address each still have exactly one confirmed Auth user and one pending controlled invitation. Auth recorded both submissions as repeated signup attempts, and the connected inbox contained no new confirmation message for either address. This is Supabase's expected anti-enumeration behaviour for an existing confirmed user, although the application's neutral check-email screen is misleading in this invite context.
- The resend attempt for the existing password user did not produce mail. That account must use Log in with email, while the existing Google account must use Continue with Google.
- The staging Supabase Auth log recorded the full confirmation redirect under its `referer` field, including the sealed one-hour auth-intent value. No password, OTP hash, or invite token was observed, and the intent value has not been copied into this log. Supabase Auth derives this field from the supplied `redirect_to`, so the application's response-level Referrer Policy cannot prevent this server-side record.
- This matches the documented stop condition for a token appearing in logs. The invitation matrix is paused with one controlled invitation accepted and two still pending. Production Email remains disabled and Production was not changed.

### Rollback

No data rollback is required for the successful invite-first account. Do not revoke or accept the two remaining invitations while the matrix is paused. The existing sealed intent expires after at most one hour, but future confirmation requests will repeat the logging behaviour until the redirect-state design is changed.

---

## 2026-10-13 - Prepare the confirmation-state log-safety repair

### What we were trying to achieve

Define the smallest safe change that preserves cross-device Email confirmation while keeping sealed auth intent out of Supabase and application request URLs.

### Feature / change being made

Added a reviewed proposal for a server-only, short-lived Email auth flow record keyed by a non-secret random identifier. The plan also removes sealed intent from the password-login continuation URL and adds a neutral existing-account route from the check-email screen.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and open risk

- Supabase Auth's current request helper prioritizes `redirect_to` when deriving the value recorded as `referer`, which explains the live staging log without relying on the browser's Referer header.
- The proposed flow stores no raw email or provider credential, is accessible only through the server role, and still requires a successful Supabase OTP exchange plus an exact email-hash and purpose match before continuation.
- A random flow UUID may appear in ordinary request logs, but it carries no state and grants no authority by itself. The sealed intent remains encrypted at rest in the server-only row and moves into the existing HTTP-only cookie only after verification.
- The current templates can stay unchanged. The proposed redirect still has one query parameter before the template appends `token_hash` and `type`.
- This is documentation only. No migration was created or applied, no code was changed, and no deployment or hosted setting changed. The two remaining controlled invitations stay pending.

### Rollback

There is nothing to roll back from this planning step. If implementation is approved later, disable the Preview-only Email flag and redeploy first on failure; keep the additive protected table until no deployed code references it and all rows have expired.

---

## 2026-10-13 - Apply the staging Email confirmation log-safety repair

### What we were trying to achieve

Keep the sealed Email auth intent out of Supabase and application request URLs while preserving cross-device confirmation, recovery, referrals, paid-plan returns, and invitations.

### Feature / change being made

Added a short-lived server-only Email auth flow, changed confirmation redirects to carry only its random UUID, removed query-carried intent from password login and continuation, and added a neutral existing-account return that keeps the invitation destination.

### Files changed

- `supabase/migrations/20261013171251_create_email_auth_flows.sql`
- `lib/emailAuthFlows.ts`
- `lib/emailPasswordAuthServer.ts`
- `lib/pendingEmailAuthCore.ts`
- `app/api/auth/email/signup/route.ts`
- `app/api/auth/email/resend/route.ts`
- `app/api/auth/email/recover/route.ts`
- `app/api/auth/email/login/route.ts`
- `app/auth/confirm/route.ts`
- `app/auth/continue/route.ts`
- `app/auth/check-email/page.tsx`
- `app/auth/check-email/page.module.css`
- `app/login/page.tsx`
- `tests/auth-boundary.test.mjs`
- `tests/critical-contracts.test.mjs`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- Set `EMAIL_PASSWORD_AUTH_ENABLED=false` only for Preview branch `codex/email-password-staging-forms`, then rebuilt commit `8493a0df` as Ready deployment `dpl_6zvB8REtKWDa1euF1tGnu898YpjJ`. Its live config returns `{"enabled":false,"passwordManagementEnabled":false}`. Production was not changed.
- Applied the reviewed additive migration to staging project `ivifkrtupqizyqqsxdty` only. RLS is enabled with no client policy. Browser-facing roles have no table privilege, while `service_role` has only `SELECT`, `INSERT`, and `DELETE`. The expiry and integrity constraints and expiry index exist, and a service-role insert/delete check passed without leaving a row.
- Signup, resend, and recovery create a flow before calling Supabase. Confirmation validates the unexpired flow, intent, purpose, token type, and verified email binding before consuming it. Password login and continuation no longer expose sealed intent in their URLs.
- The check-email page still gives a neutral response. Its existing-account action removes signup mode without losing the invite path, while `Use a different email` also retains that path. External stored return paths fail closed to local fallbacks.
- All 91 repository tests pass. TypeScript, focused ESLint, and `git diff --check` pass. `npm ci` reported the lockfile's existing package audit findings; no dependency or lockfile change was made and no automated audit rewrite was attempted.
- Documentation commit `2a351139` and implementation commit `2b588af2` are pushed. Ready protected Preview `dpl_BTDqD23EZpVF6pGRzy69Pwmn191j` builds the implementation commit, owns the stable branch alias, and returns `{"enabled":true,"passwordManagementEnabled":true}` after the branch-only Email flag was restored.
- An invalid flow UUID fails closed to `auth=invalid_confirmation`. A fake legacy query-carried intent is ignored and reaches `auth=session_missing`, confirming the continuation route no longer reads it. Deployment-scoped error, fatal, 5xx, and sealed `v1.` searches returned no log entries around the checks.
- Live signup, recovery delivery, confirmation, flow consumption, and the post-email Supabase log check remain pending. The two controlled existing-account invitations stay untouched. Production Email remains disabled and no Production service changed.

### Rollback

Keep the branch-only Email flag false if the new Preview fails. The protected additive staging table can remain inert. Do not restore sealed intent to a query string. Dropping the table or changing Production requires separate review and approval.

---

## 2026-10-14 - Pass the log-safe signup and recovery staging gate

### What we were trying to achieve

Prove that the replacement confirmation flow works for real signup and recovery mail without putting sealed intent, token hashes, or the wrong host into provider or application logs.

### Feature / change being made

Recorded the user's successful controlled signup and password-recovery journeys, then verified their database and log effects before resuming the invitation matrix.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The user reported both live protected-Preview tests passed. Supabase logged one successful signup, one recovery request, two successful verification exchanges, and no failed Auth route in the inspected window.
- Both mail requests logged only `flow=UUID` on the expected stable protected host. Aggregate checks returned zero legacy `intent=` redirects, sealed `v1.` values, token hashes, and wrong-host redirects. Recent deployment-scoped Vercel searches returned no error, fatal, 5xx, or sealed-intent match.
- `public.email_auth_flows` is empty after the two completed journeys, confirming both records were consumed.
- Staging contains five Auth users, five profiles, four workspaces, six memberships, zero referrals, and two pending controlled invitations. There are no orphan profiles or memberships.
- The newest confirmed user has one Auth identity, one profile, one owned Free workspace, one owner membership, and no Stripe customer. This is the expected ordinary Free signup result with no duplicate record.
- Production was not queried for user data and was not changed. Production Email remains disabled.

### Rollback

No rollback is required. If a later matrix case exposes a regression, set the branch-only Email flag to false and redeploy. Leave the protected staging table in place while the application references it.

---

## 2026-10-18 - Pass the existing-password invitation journey

### What we were trying to achieve

Complete the controlled existing-password invitation journey after the log-safe signup and recovery gate passed.

### Feature / change being made

Recorded the user's successful switch-account, Email/password login, and final invitation acceptance, then checked that the staging records changed exactly once.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The existing confirmed user signed in successfully at `2026-10-17 22:57:54 UTC` and still has exactly one Auth user, identity, profile, owned workspace, and no Stripe customer.
- The first database check correctly found that login had passed before the final acceptance was submitted. The user reopened the same invitation, clicked `Accept invite`, and reported that the remaining checks passed.
- One member membership was created at `2026-10-17 23:07:45.704621 UTC`. The invitation was accepted by the intended user at `2026-10-17 23:07:45.762 UTC`.
- The target user now has exactly two memberships: the original owned workspace and the invited workspace. The invitation is accepted with one matching invited-workspace membership.
- Global staging counts are five Auth users, five profiles, four workspaces, seven memberships, and one pending invitation. No Auth user, profile, identity, workspace, or billing record was duplicated.
- The existing-password invitation gate passes. The final pending controlled invitation is the existing-Google case. Production was not changed and Production Email remains disabled.

### Rollback

No rollback is required. If this controlled membership must be removed later, treat that as separately approved staging-data cleanup rather than part of the acceptance test.

---

## 2026-10-18 - Pass the existing-Google invitation journey

### What we were trying to achieve

Complete the final controlled workspace invitation with an existing Google account while preserving its canonical identity and owned workspace.

### Feature / change being made

Recorded the user's successful Google sign-in and invitation acceptance, verified the resulting staging records, and prepared the bounded referral-signup baseline.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The target remains one Auth user, one Google identity, one profile, and one owned workspace. No duplicate Auth identity, profile, or workspace was created.
- One member membership was created at `2026-10-17 23:13:02.121756 UTC`, and the invitation was accepted by the intended user at `2026-10-17 23:13:02.21 UTC`.
- The target now has exactly two memberships: the original owned workspace and the invited workspace. Its existing Stripe customer remains on the original owned workspace.
- Global staging counts are five Auth users, five profiles, four workspaces, eight memberships, and zero pending invitations. The controlled invitation matrix passes.
- The documented fresh referral-test alias has no Auth user. Staging has zero referral rows, and the selected referrer has one active workspace-bound code. This is the clean baseline for the cross-browser referral signup.
- Production was not changed and Production Email remains disabled.

### Rollback

No application rollback is required. Any later cleanup of controlled staging memberships must be separately approved and must not be mixed into the acceptance matrix.

---

## 2026-10-18 - Pass cross-browser referral attribution

### What we were trying to achieve

Prove that a valid referral survives Email signup when the confirmation message is opened in another browser, without duplicate bootstrap records or billing activity.

### Feature / change being made

Recorded the user's successful cross-browser referral signup and verified the resulting Auth, account, referral, flow-consumption, and log state.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The designated alias has exactly one Auth user, one identity, one profile, one Free workspace, and one owner membership. It has no Stripe customer, subscription, or checkout session.
- Exactly one referral row was created for the intended new user and workspace and attributed to the intended referrer. It is `pending`, has no ineligible reason, and has not had a coupon applied.
- Auth creation preceded confirmation, which preceded profile, workspace, membership, and referral creation. This matches the required verification-before-bootstrap sequence.
- The temporary Email auth flow was consumed. Auth logs recorded one signup and one verification on the stable protected host, with one non-secret flow identifier and no legacy intent, sealed intent, token hash, or wrong Preview host.
- Recent Preview runtime searches returned no error, warning, fatal, `500`, or sealed-intent match.
- Global staging counts are six Auth users, six profiles, five workspaces, nine memberships, one pending referral, zero pending invitations, zero checkout sessions, and zero billing subscriptions.
- The Pro and Studio controlled aliases do not exist in Auth. The next paid-tier test starts with Pro annual and must stop before Stripe Checkout.
- Production was not changed and Production Email remains disabled.

### Rollback

No application rollback is required. Keep the controlled pending referral for the paid-tier discount inspection; any later staging-data cleanup requires separate approval.

---

## 2026-10-21 - Pass Pro annual Email intent

### What we were trying to achieve

Prove that Pro annual selection survives Email signup and cross-browser confirmation, then stops on Song Room's plan confirmation without opening Stripe automatically.

### Feature / change being made

Recorded the user's successful Pro annual journey and verified its account, billing, flow-consumption, referral, and log effects.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The user reported that confirmation opened the preselected Pro annual screen at £86 per year and did not open Stripe automatically.
- The designated Pro alias has exactly one Auth user, one identity, one profile, one Free workspace, and one owner membership. There is no Stripe customer or subscription.
- Staging still has zero checkout sessions and zero billing subscriptions. The temporary Email flow was consumed.
- Auth logs recorded one signup and one verification on the stable protected host, with one non-secret flow identifier and no legacy intent, sealed intent, token hash, or wrong Preview host. Recent Preview runtime searches returned no error, warning, fatal, `500`, or sealed-intent match.
- The Pro account also received one valid pending referral because the original referral-entry browser still held its 30-day referral cookie after the prior cross-browser confirmation. This does not invalidate the Pro intent result, but it means the test was not referral-neutral.
- Global staging counts are seven Auth users, seven profiles, six workspaces, ten memberships, two pending referrals, zero pending invitations, zero checkout sessions, and zero billing subscriptions.
- The next Studio monthly test must use a brand-new private browser session that has never opened the referral link.
- Production was not changed and Production Email remains disabled.

### Rollback

No application rollback is required. Do not delete the incidental controlled referral during the active matrix; any staging-data cleanup requires separate approval.

---

## 2026-10-21 - Pass Studio monthly Email intent

### What we were trying to achieve

Prove that Studio monthly selection reaches Song Room's plan confirmation without automatic Stripe entry, while safely recovering from a confirmation window closed before account bootstrap finished.

### Feature / change being made

Recorded the user's successful Studio monthly journey and verified its Auth, account, billing, referral, flow, and log effects.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The first confirmation click successfully verified the address and consumed its one-time link, but the browser closed before `/auth/continue` created the profile and workspace. Reopening the link in a fresh browser showed the intended expired-or-used explanation.
- A read-only staging check at that point found one confirmed Auth user and one identity, with no profile, workspace, or membership. The user then signed in through an allowlisted Studio monthly destination and reported that the journey reached Studio at £19 per month without opening Stripe automatically.
- The completed state has exactly one Auth user, one identity, one profile, one Free workspace, and one owner membership for the designated alias. It has no Stripe customer, subscription, checkout session, or referral row.
- The timestamps show the recovery login at 12:03:50 UTC, followed by profile, workspace, and membership creation over the next two seconds. Staging still has zero checkout sessions and zero billing subscriptions.
- The original successful confirmation flow was consumed. Two later retry flow rows for the already-confirmed address matched two additional signup requests and one resend request. They were server-only, short-lived, and expired closed by 12:09:56 UTC.
- Auth logs contained successful verification and password login activity on the stable protected host, with no legacy intent, sealed intent, or token hash. The retained Preview window had no error, warning, fatal, `500`, sealed-intent, or token-hash match.
- Global staging counts are eight Auth users, eight profiles, seven workspaces, eleven memberships, two pending referrals, zero checkout sessions, and zero billing subscriptions.
- This passes the Studio monthly Email entry case and closes the selected paid-tier gate alongside the earlier Pro annual pass. Production was not changed and Production Email remains disabled.

### Rollback

No application rollback is required. The retry flow rows are inert after expiry and will be removed by the next flow-creation cleanup; no manual database change is needed.

---

## 2026-10-21 - Fix WebKit homepage overflow and plan-button contrast

### What we were trying to achieve

Remove two real browser-matrix failures found after the paid-tier Email journeys passed: horizontal page overflow on a phone-sized WebKit viewport and an inactive plan button that narrowly missed WCAG AA contrast.

### Feature / change being made

Allowed the stacked feature grid to shrink below its content's intrinsic width on narrow screens, and raised the inactive plan button text opacity enough to provide a safe contrast margin without changing the button hierarchy.

### Files changed

- `public/marketing.html`
- `app/upgrade/upgrade.module.css`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Verification and rollout state

- Contract coverage now protects the narrow feature-grid sizing rule and the stronger inactive plan-button text color.
- All 91 repository tests and TypeScript passed.
- The Chromium browser suite passed all 20 applicable tests, with 10 intentional skips.
- In the WebKit browser suite, the Studio plan contrast check and 390px homepage overflow check now pass. The suite completed with 15 passes, 10 intentional skips, and five keyboard-focus failures caused by WebKit following Safari's macOS Full Keyboard Access preference rather than tabbing through otherwise native links and buttons.
- This change is scoped to the protected branch Preview. It does not alter Production configuration or Production data.

### Rollback

Revert these two selector changes. There is no migration, hosted configuration change, or data rollback.

---

## 2026-10-21 - Pass the available Safari and Firefox browser matrix

### What we were trying to achieve

Close the browser coverage left after the WebKit overflow and contrast repair without creating another account, sending Auth mail, changing system settings, or touching Production.

### Feature / change being made

Recorded native desktop Safari keyboard evidence and a local Firefox browser-suite pass for the protected Preview candidate.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- Desktop Safari's standard Option-Tab navigation reached the homepage signup link, signed-out Google login button, and cookie Reject action. Enter opened signup and dismissed the cookie panel, and the Google button had a visible focus outline. Plain Tab staying on page content matched the current macOS Full Keyboard Access setting; no setting was changed.
- Firefox passed all 20 applicable tests, with 10 intentional skips, in a serial rerun. Four initial parallel failures were cold Next.js compilation timeouts and passed after the local test harness was given a longer assertion window.
- The protected Preview stayed Ready at commit `696869740dea136ab43bedca0c7ef531cb05fbbd`, its branch config remained enabled for Email and Account security, and the deployment-scoped runtime error, warning, and fatal scan was empty.
- No account, email, payment, database row, hosted setting, or Production service changed. The two temporary Vercel share links used for signed-out Safari isolation expire automatically on 22 October 2026.
- These documentation notes are local and uncommitted. Effective staging abuse and rate-limit behavior remains the next separately approved live gate.

### Rollback

No application or data rollback is required. The temporary share links expire automatically; the local documentation can be omitted if it is not approved for the branch.

---

## 2026-10-21 - Refresh the staging Auth rate-limit preflight

### What we were trying to achieve

Turn the remaining abuse check into a bounded staging test with a known blast radius before sending repeated sign-in requests.

### Feature / change being made

Recorded the current hosted limits, confirmed the application's effective-IP uncertainty, and documented the exact live-test ceiling and stop conditions.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- A read-only staging Supabase review confirmed 30 Auth emails per hour, 30 signup/sign-in requests per five minutes per IP, 30 token verifications per five minutes per IP, 150 token refreshes per five minutes per IP, and a 60-second custom-SMTP interval per user.
- IP address forwarding remains off. Code inspection confirmed that the Email routes use the public anon key from Vercel and add no separate login-attempt throttle.
- The reviewed live test is capped at 31 sequential login submissions after a five-minute quiet window, using fresh Turnstile tokens, a controlled alias reconfirmed as absent, and a known-invalid password. It sends no email and stops rather than increasing the burst if the hosted limit is not observed.
- The live burst has not run. No hosted setting, account, email, database row, deployment, or Production service changed. These notes remain local and uncommitted.

### Rollback

No application or data rollback is required. The change is documentation-only and can be omitted if the bounded live test is not approved.

---

## 2026-10-21 - Stop the bounded staging rate-limit run safely

### What we were trying to achieve

Measure whether Supabase's hosted password-login burst protection is effective when requests pass through the protected Vercel Preview.

### Feature / change being made

Ran the approved staging-only invalid-login test with real Turnstile tokens, then stopped at the first unexpected transport result and recorded the evidence.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The controlled alias was confirmed absent before the run and still had zero staging Auth users afterward.
- Chrome did not load the Turnstile runtime and sent no request. Safari on the stable branch host completed Turnstile normally.
- One harness setup request returned application validation `400` and never reached Supabase. The first provider-intended invalid login then returned the uniform user-facing copy, Vercel `401`, and Supabase `invalid_credentials` on the password-grant `/token` endpoint.
- The next provider-intended submission showed the app's generic connection error. It produced no Vercel request and no Supabase password-grant event, so the run stopped before sending any later attempt. The hosted throttle boundary was not reached.
- No email endpoint, account creation, database write, hosted setting, deployment, or Production service was involved. The Preview log scan found no controlled alias, test password, CAPTCHA token, token hash, sealed intent, or Email-login `5xx`.
- The six-minute post-run quiet period ends after 21:58:10 UTC. Do not use this partial run as evidence that the configured burst limit is effective through Vercel.

### Rollback

No rollback is required. The test created no account or data and changed no hosted setting. A future retry needs a fresh approval after the Safari-to-Vercel transport failure and test harness are reviewed.

---

## 2026-10-21 - Capture homepage loading and single-song embed requests

### What we were trying to achieve

Record the user's new product amendments without interrupting or expanding the active authentication rollout, and avoid duplicating the playback-controls regression already in the backlog.

### Feature / change being made

Added scoped backlog entries for an immediate-feeling homepage first load and embeddable public songs. Confirmed that Play from Start and Loop Song are already recorded as a P1 song-review regression.

### Files changed

- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The current homepage code deliberately hides the six hero bento cells and reveals them with a 1.4-second stagger; the desktop tagline also waits four seconds. The backlog now distinguishes that presentation delay from unmeasured image-network performance.
- The current song sharing dialog exposes a public `/listen/{songId}` link but no embed code. The repository has a server-gated `/embed/playlist/{id}` player and playlist embed-code UI, which provides an existing pattern without proving the product entitlement for individual songs.
- The existing P1 Play from Start and Loop Song entry was retained without duplication.
- This is a local documentation change only. No app code, hosted setting, database, deployment, Preview, or Production service changed.

### Rollback

Remove the two new backlog entries and this update-log entry. There is no application or data rollback.

---

## 2026-10-21 - Locate the stopped rate-limit request in Safari

### What we were trying to achieve

Identify the first broken boundary in the stopped staging rate-limit run without sending another login request, changing hosted configuration, or touching Production.

### Feature / change being made

Inspected the preserved Safari page, current Vercel request records, and a narrow staging Supabase log window, then documented a safer retry procedure.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- Safari's preserved console reports `Failed to load resource: The network connection was lost.` for the failed Email-login POST. The page still held the generic connection message and the reset Turnstile widget later returned to `Success!`.
- Vercel shows the earlier application validation `400` and first provider-intended `401`, but no second Email-login request. Supabase shows one password-grant `/token` request at 21:52:10 UTC with `invalid_credentials` and status `400`, but no second password grant.
- The first broken boundary was therefore Safari or its network path before Vercel. There is no evidence of an application 5xx, Supabase throttle, or second consumed provider request. The underlying reason for Safari losing the connection remains unknown.
- The reviewed retry begins from zero after a fresh quiet window, uses ordinary form submission only, waits for a visibly successful fresh Turnstile token between requests, keeps Safari Web Inspector open, counts Vercel-observed requests, and stops at the first transport anomaly. It still requires fresh approval before any request is sent.
- No login request, account, email, database row, hosted setting, deployment, or Production service changed during this diagnosis.

### Rollback

No application or data rollback is required. These are local documentation notes only.

---

## 2026-10-21 - Complete the bounded rate-limit retry without crossing its cap

### What we were trying to achieve

Test whether staging Supabase's 30-per-five-minute password-login limit is observable through the protected Vercel Preview, while keeping the run bounded and secret-safe.

### Feature / change being made

Ran the approved Safari retry from zero after a fresh quiet window, reconciled each small batch against Vercel, and recorded the final provider evidence and timing limitation.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The controlled alias had zero staging Auth users before and after the run.
- Exactly 31 provider-intended submissions reached the Preview. Vercel recorded 31 `401` responses, and staging Auth recorded 31 password grants with status `400` and `invalid_credentials`. Safari kept the same neutral invalid-credentials copy and obtained a fresh successful Turnstile check before each submission.
- No request produced a browser transport error, application `5xx`, provider throttle, session, account, Auth email, hosted-setting change, deployment, or Production change. The checked Preview messages contained no controlled alias, password, CAPTCHA value, or Turnstile value.
- The run lasted 9 minutes 34 seconds because requests were paused for exact batch reconciliation. Its busiest rolling five-minute window contained 19 requests, not 31. The missing `429` is therefore inconclusive and does not close the rate-limit gate.
- The run stopped at the approved 31-request cap. A further attempt needs a separately reviewed faster harness and fresh approval.

### Rollback

No application or data rollback is required. The live test created no user or persistent application data; these repository changes are documentation-only.

---

## 2026-10-21 - Correct the password-login rate-limit model

### What we were trying to achieve

Decide whether a faster repeat of the 31-request staging test could close the remaining abuse-control gate.

### Feature / change being made

Traced the application request to its exact Supabase endpoint, checked the current provider documentation, measured the provider-visible source-address split, and replaced the proposed faster retry with a visitor-level firewall plan.

### Files changed

- `AUTH_CONFIGURATION_AUDIT.md`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- `signInWithPassword` reaches `/auth/v1/token` with the password grant. Supabase currently documents that endpoint under the 150-per-five-minute token bucket, with a 30-token burst capacity. The separate 30-per-five-minute signup and sign-in bucket was not the bucket exercised by the live run.
- The token bucket refills at about one request every two seconds. The reviewed sequential Turnstile harness cannot drain it, so running 31 browser submissions faster would still be the wrong proof.
- Staging Auth saw the 31 requests from two provider-visible source addresses, split 30 and one. With IP forwarding off, Supabase is limiting Vercel egress rather than the browser visitor.
- A read-only Vercel check found no active custom firewall configuration. No rule, draft, hosted setting, deployment, database row, email, or Production service changed.
- The proposed replacement is a Preview-only, visitor-IP Vercel Firewall rule for exactly `POST /api/auth/email/login`: 15 requests per fixed five-minute window, log-only first, followed by a separately approved Preview `429` test. Production remains unchanged.

### Rollback

No rollback is required for this documentation-only review. If a firewall rule is later approved, disable it or return it to log-only before changing application code or Supabase settings.

---

## 2026-10-21 - Stage the Preview Email-login firewall observation rule

### What we were trying to achieve

Prepare a visitor-IP rate-limit observation layer for the protected Preview without blocking requests or changing Production.

### Feature / change being made

Created and inspected one unpublished Vercel Firewall draft for the Email login API route.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- Staged rule `Preview email login rate observation` has ID `rule_preview_email_login_rate_observation_nrjuSZ`.
- Its conditions are exact and AND-combined: path `/api/auth/email/login`, method `POST`, environment `Preview`.
- It uses a fixed 300-second window, a threshold of 15 requests, and the IP Address key. Its excess action is Log, so it cannot block or return `429` in this stage.
- The detail page confirms the fields above. Vercel shows one pending change and requires Review Changes followed by Publish before the configuration becomes live. Publish was not selected.
- An active-config API lookup still found no published custom firewall configuration. No login request, deployment, environment variable, Supabase setting, database row, email, or Production service changed.

### Rollback

The rule is only a draft. Discarding the pending change removes it without changing live traffic. If it is later published, stage and publish either a disabled rule or the Log action to stop enforcement.

---

## 2026-10-23 - Publish the Preview Email-login firewall observation rule

### What we were trying to achieve

Start visitor-IP observation for the protected Preview login route without blocking requests or changing Production behavior.

### Feature / change being made

Verified the user-published Vercel Firewall rule and recorded its active rollout state.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- Vercel displayed `Firewall changes published` and no longer showed a pending publication dialog.
- The enabled Project rules list contains `Preview email login rate observation` with the Log action.
- Its published detail page retains the exact AND-combined conditions: path `/api/auth/email/login`, method `POST`, environment `Preview`.
- The fixed window remains 300 seconds with a 15-request threshold and IP Address key. Excess requests are logged only.
- No observation traffic was sent. No deployment, environment variable, Supabase setting, database row, email, or Production application configuration changed.

### Rollback

Stage a change that disables the rule, inspect it, then have the user publish that change. The current Log action does not block requests while rollback is prepared.

---

## 2026-10-23 - Stop the Preview firewall observation run after Safari lost the test window

### What we were trying to achieve

Confirm that the published Preview-only firewall rule logs the sixteenth controlled Email-login request without blocking it or changing Production.

### Feature / change being made

Ran the approved bounded observation test and recorded its safe but inconclusive result after the Safari harness lost the test window.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The controlled alias had zero staging Auth users before and after the run. The active firewall rule retained its reviewed Preview-only conditions, 15-request fixed window, visitor-IP key, and Log action.
- One local password-length validation response did not reach Supabase and was excluded from the count.
- Exactly seven provider-intended requests reached staging between 10:24:16 and 10:25:30 UTC. All returned `400` with `invalid_credentials`; the Preview showed the same neutral message, and Turnstile visibly returned to `Success!` before every next attempt.
- Safari then switched the automation handle to a Start Page and the test window disappeared from its Window menu. The run stopped immediately, with no eighth provider request.
- The firewall traffic view showed no match, as expected below the threshold. The result is inconclusive and does not close the firewall gate.
- No email, session, account, database row, hosted setting, deployment, or Production service changed. The inspected provider entries exposed neither the password nor the controlled alias.

### Rollback

No application or data rollback is required. A fresh full run needs a new approval after a five-minute quiet window; attempts must not be appended to this interrupted run.

---

## 2026-10-23 - Stop the second Preview firewall observation run below threshold

### What we were trying to achieve

Confirm that the Preview-only firewall rule logs request sixteen while leaving the Email-login route unblocked.

### Feature / change being made

Restarted the approved bounded observation test after a fresh quiet window, then stopped when Turnstile required explicit human verification and the fixed test window expired.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The controlled alias had zero staging Auth users before and after the run.
- Nine distinct password grants reached staging between 10:30:51 and 10:32:43 UTC. All returned `invalid_credentials`, and the Preview retained the neutral invalid-credentials copy.
- A fresh successful Turnstile check preceded every submitted request. After request nine, the widget changed to an explicit human-verification checkbox. No checkbox click or tenth request occurred.
- The user later saw the widget return to `Success!`, but the original five-minute firewall window had expired. Sending the remaining seven requests would not test the threshold, so the run stopped below the approved cap.
- The filtered firewall dashboard could not be re-read because browser access to the existing tab was unavailable. The run did not reach the threshold and cannot pass or fail the observation gate.
- No email, session, account, database row, hosted setting, deployment, or Production service changed.

### Rollback

No application or data rollback is required. A future run must start from zero after another quiet window and requires separate approval.

---

## 2026-10-23 - Pass the Preview firewall observation gate

### What we were trying to achieve

Confirm that the Preview-only firewall rule logs request sixteen inside its fixed five-minute window without blocking the Email-login route.

### Feature / change being made

Ran the separately approved bounded observation test from zero and recorded the matched excess request across the browser, staging Auth, and Vercel Firewall.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The controlled alias had zero staging Auth users before and after the run.
- Sixteen distinct password grants reached staging between 13:38:40 and 13:40:28 UTC. All returned status `400` with `invalid_credentials`.
- Safari retained the same neutral invalid-credentials message. Every submission followed a fresh automatic Turnstile `Success!`, and no explicit human-verification click was needed.
- The Vercel Firewall view filtered to `Preview email login rate observation` showed `Logged 1`. Its traffic breakdown showed one `/api/auth/email/login` request on the protected Preview host.
- Because the active action remains Log, request sixteen correctly reached staging. The observation threshold is verified; `429` enforcement is not.
- No email, session, account, database row, deployment, hosted setting, or Production service changed.

### Rollback

No rollback is required. The active rule remains Preview-only and log-only. Staging an enforcement action is a separate approval gate.

---

## 2026-10-23 - Record the Vercel 429 plan gate

### What we were trying to achieve

Change only the protected Preview Email-login firewall rule's excess action from Log to `429`, save it as a draft, and inspect it without publishing.

### Feature / change being made

Checked the existing rule, attempted the approved action-only edit, and recorded that Vercel requires a Pro upgrade before the `429` action can be selected.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The existing path, method, Preview environment, fixed window, threshold, visitor-IP key, and Log action were checked before the edit.
- Selecting `Too Many Requests (429)` opened Vercel's Upgrade to Pro panel for Advanced WAF protection, including custom rules and rate limiting.
- The upgrade was not continued. The rule was not saved, reviewed, or published.
- The active Project rules page still shows the enabled Preview rule with the Log action and no pending-change prompt.
- No billing, plan, application deployment, hosted setting, Supabase resource, database data, email, or Production service changed.

### Rollback

No rollback is required. Vercel did not create the requested draft, and the published Preview rule remains log-only.

---

## 2026-10-23 - Design the application-level Email login limiter

### What we were trying to achieve

Define the smallest reliable login-abuse control that can replace unavailable Vercel Hobby `429` enforcement without changing hosted systems or Production.

### Feature / change being made

Reviewed the current Email login route, server-only database access, migration security patterns, current Supabase platform guidance, and Vercel's visitor-IP header contract. Added a precise implementation, staging, verification, Production, and rollback plan to the Email rollout document.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The planned limiter is a shared atomic five-minute database counter, not an in-memory serverless map.
- It stores only an environment-specific HMAC of the Vercel visitor IP, never a raw IP or email address.
- The proposed table uses RLS with no client policy and explicit service-role-only grants. The proposed RPC is `SECURITY INVOKER`, uses an empty search path, and grants execute only to `service_role`.
- The atomic upsert stays in one short database call. Expired-row cleanup is bounded, expiry-indexed, uses `SKIP LOCKED`, and always runs before the current-client upsert to limit contention.
- The plan accounts for Supabase's announced 30 October 2026 change to default Data API grants by declaring every required grant explicitly.
- The application control is default-off and never bypasses when missing: an enabled Email login without ready limiter configuration returns `503` before Supabase Auth. The sixteenth request is the reviewed `429` boundary; Preview must prove that it does not reach Supabase Auth.
- No migration, source code, dependency, environment variable, database object, deployment, email, firewall action, billing plan, or Production service changed.

### Rollback

There is nothing to roll back from this documentation-only design. A later Preview implementation can be closed by removing its branch-only limiter flag and redeploying, while leaving the additive server-only database objects inert.

---

## 2026-10-23 - Implement the application-level Email login limiter locally

### What we were trying to achieve

Replace unavailable Vercel Hobby `429` enforcement with a shared visitor-level password-login control that can be verified on protected Preview before Production Email is enabled.

### Feature / change being made

Added a server-only fixed-window counter, a least-privilege Supabase migration, fail-closed login-route integration, and focused privacy and ordering tests. This is a local candidate only.

### Files changed

- `app/api/auth/email/login/route.ts`
- `lib/authFeatureFlags.ts`
- `lib/emailLoginRateLimit.ts`
- `lib/emailLoginRateLimitCore.ts`
- `supabase/migrations/20261023174605_email_login_rate_limits.sql`
- `tests/auth-boundary.test.mjs`
- `tests/critical-contracts.test.mjs`
- `AUTH_CONFIGURATION_AUDIT.md`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The migration was created through Supabase CLI 2.122.0 and has not been applied anywhere.
- The database contract uses RLS without client policies, explicit service-role-only grants, `SECURITY INVOKER`, an empty search path, atomic upsert, expiry indexing, bounded cleanup, and consistent cleanup-before-upsert lock order.
- The application reads Vercel's dedicated visitor-IP header, validates IPv4 or IPv6, stores only an environment-specific HMAC, and rejects invalid or missing limiter state before Supabase Auth.
- Attempts one through fifteen are allowed by the database contract. Attempt sixteen receives application `429` with `Retry-After`; limiter unavailability receives neutral `503`.
- All 93 repository tests, TypeScript, focused ESLint, `git diff --check`, and the optimized Next.js build pass. The build used synthetic non-production Supabase placeholders; no runtime secret or hosted value was read.
- SQL was reviewed and covered by repository contract checks, but not executed because this checkout has no local Postgres or Docker runtime. Two optional `npx` parser packages failed to load and were not added to the project.
- No commit, push, database migration, Vercel variable, deployment, email, firewall action, billing plan, or Production service changed.

### Rollback

There is no hosted rollback because the candidate is local. After a future Preview rollout, removing the branch-only limiter flag deliberately closes Email login; the prior verified deployment can be restored while the additive server-only objects remain inert.

---

## 2026-10-23 - Apply and verify the Email login limiter migration on staging

### What we were trying to achieve

Install the reviewed shared login counter on staging and prove its security and concurrency boundaries before any protected Preview deployment.

### Feature / change being made

Applied migration `20261023174605_email_login_rate_limits.sql` only to Supabase staging project `ivifkrtupqizyqqsxdty`, recorded version `20261023174605` in migration history, and ran catalog, privilege, RPC, window-reset, concurrency, and advisor checks.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The table, primary key, three check constraints, expiry index, RLS state, zero-policy state, function, migration record, `SECURITY INVOKER`, and empty search path all match the reviewed migration. The recorded SQL is the local migration without its final newline: 3,824 bytes and MD5 `90c19caf8431d162f969e84498de0279` in both places.
- `anon` and `authenticated` have no table privilege and cannot execute the RPC. `service_role` has only select, insert, update, and delete on the table plus RPC execute; it has no truncate privilege.
- A service-role RPC run returned counts 1 through 16, allowed fifteen attempts, and denied one. Invalid input raised SQLSTATE `22023`.
- A forced previous-window row reset to count 1 and remained allowed in the current five-minute window.
- Two independent staging sessions targeted the same synthetic hash while one held the row lock. The waiting request returned count 2 and the stored row also held count 2, proving the upsert serialized without a duplicate or lost increment.
- Synthetic verification rows were marked expired and contain no address, email, credential, CAPTCHA value, or live HMAC. The function's next bounded cleanup can remove them.
- The refreshed Security Advisor has zero errors. Five warnings concern pre-existing functions, while the limiter has one intentional RLS-with-no-policy information item. The refreshed Performance Advisor has zero errors and no limiter finding.
- A read-only Production check confirmed the limiter table, function, and migration-history record are all absent. No Vercel variable, Preview deployment, firewall rule, Production application, email, or billing setting changed. The repository work remains uncommitted and unpushed.

### Rollback

No application code currently calls the staging RPC, so the objects are inert. If database rollback becomes necessary before Preview activation, use a reviewed down migration that revokes and drops the function before dropping the table; do not make an ad hoc dashboard deletion during an incident.

---

## 2026-10-23 - Enable the Email login limiter on protected Preview

### What we were trying to achieve

Put the reviewed application-level login limiter in front of the staging password grant without exposing it to Production.

### Feature / change being made

Committed and pushed the limiter code and migration, added its generated secret and exact-true flag only to the `codex/email-password-staging-forms` Preview branch, then deployed and smoke-tested the exact commit.

### Files changed

- `app/api/auth/email/login/route.ts`
- `lib/authFeatureFlags.ts`
- `lib/emailLoginRateLimit.ts`
- `lib/emailLoginRateLimitCore.ts`
- `supabase/migrations/20261023174605_email_login_rate_limits.sql`
- `tests/auth-boundary.test.mjs`
- `tests/critical-contracts.test.mjs`
- `AUTH_CONFIGURATION_AUDIT.md`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- Commit `0da27eaf69051d1df28640269014f39986339acf` is pushed to `origin/codex/email-password-staging-forms`.
- `EMAIL_LOGIN_RATE_LIMIT_SECRET` and `EMAIL_LOGIN_RATE_LIMIT_ENABLED=true` are encrypted and scoped only to that Preview branch. Both names are absent from the Production environment-variable list.
- Vercel deployment `dpl_3i71r5L9AnitUFWvmnYntkr8rbbW` is Ready from the exact commit. Its build ran all 93 repository tests successfully.
- The protected config route returned `200` with `{"enabled":true,"passwordManagementEnabled":true}`. A same-origin malformed login request returned the expected validation `400`, proving the new route is live without consuming a limiter attempt or calling Supabase Auth.
- Checked Preview runtime error and fatal logs were empty. The build contains only the repository's existing Node engine, npm config, install-script, and module-type warnings.
- The bounded sixteen-request HTTP test has not run yet. It remains the proof that request sixteen returns application `429` and does not reach the Supabase password grant.
- Production database objects, variables, Email provider, and application were not changed.

### Rollback

Remove or set the branch-only `EMAIL_LOGIN_RATE_LIMIT_ENABLED` value to false and redeploy the previous verified Preview if the limiter fails. That intentionally closes Email login because the route fails closed. Leave the additive staging database objects in place during an incident.

---

## 2026-10-23 - Stop the first application-level limiter run after a harness mismatch

### What we were trying to achieve

Prove that the protected Preview sends the first fifteen password-login attempts to staging Auth and rejects attempt sixteen in the application before the provider.

### Feature / change being made

Ran the approved bounded test with the controlled absent alias and a fresh automatic Turnstile result before each submitted Email login. No application or hosted setting was changed.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- At `18:20:28 UTC`, the controlled alias had zero staging Auth users and the current limiter window had zero rows and zero attempts.
- Attempts one through three returned the neutral invalid-credentials result and visibly refreshed Turnstile to `Success!` before the next submission.
- The shared staging limiter row reached exactly three attempts. Auth logs show exactly three password grants with `invalid_credentials` and status `400`, at `18:20:58`, `18:21:14`, and `18:21:32 UTC`.
- While preparing attempt four, the native Safari harness used a prefix match that selected `Log in or sign up with Google` instead of the exact `Log in` button. Google's account chooser opened, so the run stopped and captured the URL and screenshot. No account was selected and no fourth Email login request was sent.
- The controlled alias still has zero Auth users. No email, password session, account, database identity, hosted setting, deployment, or Production service changed.
- A later retry must begin from zero after a fresh five-minute window and select only an accessibility row whose label is exactly `Log in`.

### Rollback

No rollback is required. The interrupted run created only an expiring staging limiter count and no user or session.

---

## 2026-10-24 - Pass the protected Preview Email login limiter gate

### What we were trying to achieve

Prove that the application permits fifteen password-login attempts per visitor in one five-minute window and blocks request sixteen before Supabase Auth.

### Feature / change being made

Completed the approved bounded protected-Preview run with a controlled absent alias, exact Email-button targeting, a test-only invalid password, and a fresh automatic Turnstile result before each submission.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- The corrected run began from zero in the aligned `18:25 UTC` window. The controlled alias had zero staging Auth users and the limiter had zero current-window rows.
- Two local password-field setup submissions were rejected by client validation and did not reach the limiter or provider. They were excluded from the bounded request count.
- Attempts one through fifteen each followed a fresh automatic Turnstile `Success!` and returned the neutral invalid-credentials message.
- Before the final request, the authoritative staging row held exactly fifteen attempts in the `18:25 UTC` window.
- Attempt sixteen displayed `Too many login attempts. Please wait a few minutes and try again.` The persisted row then held exactly sixteen attempts.
- Staging Auth logs contain exactly fifteen password grants for the Preview host between `18:27:47` and `18:28:40 UTC`, all status `400` with `invalid_credentials`. There is no sixteenth password grant.
- The controlled alias still has zero Auth users. No email, session, account, identity, hosted setting, deployment, or Production service changed.
- Reconciliation happened on 24 October, after Vercel Hobby's one-hour runtime-log retention window. The historical request-log query was unavailable, so the live `429` branch is supported by the visible response, counter/provider split, reviewed route contract, and focused tests rather than a retained Vercel request record.

### Rollback

No rollback is required because the limiter behaved as designed. If a later Preview regression appears, remove or disable the branch-only limiter flag and restore the previous verified deployment; Email login then fails closed while the additive staging table remains inert.

---

## 2026-10-24 - Run the post-window Preview login regression checks

### What we were trying to achieve

Confirm that ordinary Email entry recovered after the limiter window, recovery and Google remained available, the controlled absent alias stayed absent, and the login path did not expose sensitive inputs in current logs.

### Feature / change being made

Ran read-only route and availability checks plus one bounded provider-intended invalid login against protected Preview deployment `dpl_24PkbV6qUrAwrdtmYnoQZbM6NNdL`. No recovery request was submitted and Production was not touched.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- Before the request, the controlled alias had zero staging Auth users and the current limiter window had zero rows and zero attempts.
- The protected Email config returned `200` with both Email and password-management flags enabled. Login and Forgot password returned `200`.
- Safari showed Google, the Email form, Forgot password, and automatic Turnstile success. The recovery page rendered its form and security check, but Send reset link was not selected.
- One invalid Email login returned the neutral unrecognised-credentials message. The database then held one current-window attempt, and staging Auth logs showed one matching password grant with status `400` and `invalid_credentials`.
- The controlled alias still has zero Auth users. No account, session, email, hosted setting, variable, deployment, or Production resource changed.
- Current deployment runtime warnings, errors, and fatal entries were empty. Exact log searches found neither the controlled alias nor the test-only password in Vercel runtime output or Supabase event-message text. The inspected limiter RPC and password-grant events contained no limiter input field.
- The user then completed the successful Email/password login with an existing staging account. Staging Auth independently recorded one password grant with status `200` from the protected Preview at `16:46:02 UTC`, and the current limiter window held exactly one attempt.
- The controlled rate-limit alias still has zero Auth users. The checked deployment had no warning, error, or fatal runtime entries in the current window, and its exact alias search remained empty.
- The post-window Preview regression gate is complete. Browser AutoFill and saved credentials were not accessed or recorded by the agent.

### Rollback

No rollback is required. The only state change is one expiring staging limiter count from the deliberately invalid request. Production remains Google-only and unchanged.

---

## 2026-10-24 - Resolve PR #55 against the current Production base

### What we were trying to achieve

Make the completed Email/password candidate reviewable against the latest `clone-clean` branch without merging the pull request or changing Production.

### Feature / change being made

Merged Production commit `ac0fe655` into the feature branch. The only conflict was the append-only `UPDATE_LOG.md` history; both histories were retained, with the incoming 26 September playback entry placed in chronological order.

### Files changed

- `app/dashboard/page.tsx`
- `lib/currentUser.ts`
- `UPDATE_LOG.md`

### Verification and rollout state

- Merge commit `2f432bbc` contains the current Production playback/session changes alongside the staged Email/password work.
- All 93 repository tests passed. TypeScript passed. Full ESLint completed with zero errors and the existing 48 warnings.
- The optimized Next.js build passed with synthetic non-Production Supabase placeholders. No hosted credential was read. An initial build without placeholders compiled successfully and stopped only when page-data collection found the expected missing local Supabase URL.
- `git diff --check` passed, no conflict markers remain, and the build-generated blog injection was removed from the working tree.
- `tsconfig.tsbuildinfo`, the existing `.DS_Store` files, `.codex-upload-test/`, and `STAGING_AUTH_TEMPLATE_BASELINE.md` remain outside the commit.
- The pull request remains draft. Nothing was merged into `clone-clean`, deployed to Production, or changed in any hosted Production service.

### Rollback

If this branch sync proves unsuitable, revert merge commit `2f432bbc` on the feature branch. Do not change the already-shipped `clone-clean` commit or Production deployment.

---

## 2026-10-24 - Close the pre-Production security review findings

### What we were trying to achieve

Remove the runtime dependency advisories, keep Email entry closed unless its application-level login limiter is fully configured, and prevent workspace access being granted separately from invitation acceptance.

### Feature / change being made

Local-only security and transaction hardening for the staged Email/password and invitation journeys.

### Files changed

- `package.json`
- `package-lock.json`
- `lib/authFeatureFlags.ts`
- `lib/accountInvites.ts`
- `app/api/invites/[token]/accept/route.ts`
- `supabase/migrations/20261024165859_accept_workspace_invite_atomically.sql`
- `tests/critical-contracts.test.mjs`
- `UPDATE_LOG.md`

### Implementation and rollout state

- Pinned Next.js to `15.5.28`, Sharp to `0.35.5`, and the matching Next.js ESLint configuration to `15.5.28`.
- Email/password readiness now requires the login-limiter flag and a limiter secret of at least 32 bytes, so the public entry controls stay closed when the login route would fail closed.
- Added a service-role-only `SECURITY INVOKER` function that locks one invitation, checks its state and invited email, upserts membership through the named membership primary-key constraint, and marks the invitation accepted in one database transaction. Naming the constraint avoids a PL/pgSQL ambiguity with the returned `account_id` column found by the staging branch test.
- Replaced the route's separate membership and invitation writes with the bounded RPC result.
- Refreshed patched transitive packages in the lockfile so both production-only and full dependency audits are clean.
- The migration is applied to staging only and recorded in the hosted ledger as `20261024165859 accept_workspace_invite_atomically`. Production remains unchanged. The hosted function, bounded result branches, concurrent calls, cleanup, and advisors now pass, so the protected Preview application deployment can follow.

### Verification

- All 94 repository tests passed.
- TypeScript passed, focused ESLint passed, and full ESLint completed with zero errors and the existing 48 warnings.
- The optimized Next.js `15.5.28` build passed with synthetic non-Production Supabase placeholders.
- The full `npm audit` and production-only audit both reported zero vulnerabilities.
- `git diff --check` passed.
- The first hosted branch test exposed an ambiguous `account_id` reference in the membership upsert. The fixture transaction rolled back. The migration now names `account_members_pkey`, and the corrected staging function passed every bounded result: not found, mismatched email, revoked, expired, accepted, already accepted, and already used.
- Staging confirms owner `postgres`, `SECURITY INVOKER`, empty `search_path`, the invitation row lock, the idempotent membership constraint, and the conditional pending-state update. `PUBLIC`, `anon`, and `authenticated` cannot execute it; `service_role` can.
- Two simultaneous staging calls against one synthetic invitation settled as `accepted` and `already_accepted`, produced exactly one membership, and left the invitation accepted by the intended user. The synthetic invitation and membership were removed, and zero remaining fixture rows were verified.
- Supabase security and performance advisors reported their existing project notices. The new function has no mutable-search-path or exposed-execution finding.
- Application commit `556d009c` was pushed to `codex/email-password-staging-forms` and deployed to protected Preview deployment `dpl_3GYpZ8DjLkFEuZnPk5Qa6R4b7osY`. The stable branch URL returned `200` for `/login`, while `/api/auth/email/config` returned `{"enabled":true,"passwordManagementEnabled":true}`.
- Both Vercel project checks, Preview Comments, and the public-surface check passed. The checked Preview runtime error and fatal logs were empty. Production was not changed.

### Rollout and rollback

- The additive invitation migration is applied and verified in staging. The matching application code is committed, pushed, and verified on the protected Preview.
- If Preview verification fails after deployment, restore the previous verified deployment. The unused additive function can remain or be removed in a separately reviewed down migration.
- Do not enable Production Email or deploy this change to Production without a separate approval and completed Preview verification.

---

## 2026-10-25 - Pass the atomic invitation acceptance smoke test

### What we were trying to achieve

Confirm that the protected Preview completes one real invitation acceptance through the new atomic database function without duplicating account data or leaving test records behind.

### Feature / change being made

Ran one controlled staging invitation acceptance for an existing Google user, verified the application redirect and database transition, removed the exact fixture, and prepared the next Production rollout gate from read-only evidence.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- One staging invitation was created without sending email for `corisleachman@googlemail.com`. The user was not already a member of the controlled workspace.
- The protected Preview showed the signed-in invitation state. Selecting `Accept invite` redirected to the authenticated Dashboard.
- Staging marked the invitation accepted by the expected user and created exactly one `member` membership. No Auth user, profile, workspace, or identity was duplicated.
- A count-guarded cleanup removed only that invitation and membership. Staging returned to eight Auth users, eight profiles, seven workspaces, eleven memberships, zero pending invitations, and the target user's original two memberships.
- The checked Preview error and fatal logs were empty. No email was sent, and no hosted configuration or deployment changed.
- Production was inspected read-only. It has five Google-only Auth users, zero pending invitations, none of the three new server-only objects, and none of the new Email rollout variables. PR #55 remains draft with passing checks.

### Rollout and rollback

- The protected Preview invitation gate now passes. Production remains Google-only and unchanged.
- The next separately approved step is to apply the reviewed `create_email_auth_flows`, `email_login_rate_limits`, and `accept_workspace_invite_atomically` migrations to Production in that order while leaving Email disabled, PR #55 unmerged, and application code undeployed.
- The migrations are additive and can remain inert if rollout stops. Once real Production password users exist, disabling the Supabase Email provider is not a safe rollback because it would lock them out.

---

## 2026-10-25 - Complete the Production Email schema gate

### What we were trying to achieve

Install the three already-reviewed server-only migrations in Production without exposing Email, changing application configuration, or deploying code.

### Feature / change being made

Applied the Email confirmation-state table, application login limiter, and atomic invitation acceptance function in their repository order, then verified their security and runtime contracts with bounded fixtures.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- Production records the exact migration versions `20261013171251`, `20261023174605`, and `20261024165859`. The linked CLI dry run is now clean.
- An initial hosted branch-merge request returned success but made no schema or ledger change. The immediate check caught that no-op, and the three reviewed repository files were then applied through the linked CLI in their displayed order with Vault updates skipped.
- Both tables have RLS enabled, zero policies, no client read privilege, and only their intended `service_role` grants. Both functions are `SECURITY INVOKER`, owned by `postgres`, fixed to an empty search path, and executable only by `service_role`.
- The Email flow create/read/delete round trip passed. Limiter validation, attempts one through sixteen, expiry reset, and two-call concurrency all passed.
- The invitation function returned all seven reviewed result branches. Two simultaneous calls produced `accepted` and `already_accepted`, with one membership and the correct accepted user.
- Every controlled row was removed. Production ends with five Auth users, zero pending invitations, zero Email flow rows, zero limiter rows, and no controlled invitation or membership.
- Refreshed security and performance advisors show only intentional information notices for the new server-only objects. No new function warning was reported.
- Production Email, Vercel variables, application code, PR state, and deployment were not changed.

### Rollout and rollback

- These additive objects are inert until matching application code and Production-only configuration are deployed. They may remain in place if rollout pauses.
- Do not enable Production Email yet. The next gate is a read-only hosted-configuration audit followed by a separate approval for Production-specific configuration while both public Email flags remain off.

---

## 2026-10-25 - Audit Production Email hosted configuration

### What we were trying to achieve

Compare the current Production Supabase, Vercel, Resend, URL, and Turnstile boundaries with the staging configuration that passed before asking to change any hosted setting.

### Feature / change being made

Recorded the exact hidden Production configuration package and rollout order. No hosted configuration or application behaviour changed.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- A fresh Production Supabase Auth read confirmed Email disabled, Google enabled, default SMTP and templates, a six-character password minimum, leaked-password protection off, Secure password change off, Password changed notification off, and CAPTCHA off.
- The tested staging values were read for comparison: Resend SMTP, the four custom templates, a 12-character minimum, leaked-password protection, Secure password change, Password changed notification, and Turnstile are enabled there.
- Vercel metadata confirms that all six rollout variables exist only on the protected Preview branch and are absent from Production. No variable value was read.
- Vercel redirects the apex public domain to `www`, while Supabase's Site URL and Production `NEXT_PUBLIC_APP_URL` still use the apex. The proposed canonical value is `https://www.song-room.live`, retaining both hosts in the redirect allowlist.
- Resend reports `song-room.live` as a verified sending domain. The proposal uses a separate Production Auth sending credential rather than moving the staging credential.
- The Cloudflare dashboard was then inspected read-only through the expected `corisleachman@googlemail.com` account. Its only widget is `Song Room staging email auth`, restricted to the stable protected Preview hostname. Managed mode is selected and pre-clearance is off. No field or key changed, and the secret stayed concealed.
- A separate Production widget restricted to `song-room.live` and `www.song-room.live` remains the approved design boundary. The staging widget and secret must not be reused or widened.
- Current Supabase documentation still supports Turnstile for signup, sign-in, and password reset, custom SMTP for Production delivery, one-hour or shorter OTP expiry, and the tested CAPTCHA token flow. The 25 October changelog review found no Auth or SMTP breaking change that alters this package.
- PR #55 remains open, draft, cleanly mergeable, and green. Including this completed audit, four documentation commits remain local and unpushed. Production application code and deployment are unchanged.

### Rollout and rollback

- The next approved write should configure the hidden Production SMTP, templates, password safeguards, Turnstile, canonical URL, and server-only secrets while keeping the Email provider and both public Email flags off.
- Deploy the reviewed application only after that hidden package passes. Recheck Google and the closed Email boundary before seeking a separate activation approval.
- Before a real password user exists, remove the Email flag and restore the last verified deployment if needed. After a real password user exists, do not disable the Supabase Email provider because it would lock the user out.

---

## 2026-10-25 - Apply the hidden Production Email configuration package

### What we were trying to achieve

Configure the approved Production Auth dependencies while keeping Email disabled and the existing Google application live.

### Feature / change being made

Production SMTP, templates, password safeguards, canonical URL, separate Turnstile widget, and unused rollout variables. The CAPTCHA secret-entry handoff remains pending.

### Files changed

- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- Production Supabase has the canonical `https://www.song-room.live` Site URL, exact tested staging subjects and bodies, a 12-character password minimum, leaked-password protection, Secure password change, and Password changed notifications. Composition rules and current-password enforcement remain off. Confirmations, OTP length and expiry, and the redirect allowlist were retained.
- A dedicated Resend `sending_access` credential restricted to `song-room.live` is stored only in Production Supabase. Authenticated TLS and SMTP returned `235`; no email was sent. The initial newly generated key was superseded and revoked during verification. One final dedicated key remains.
- Production custom SMTP sender, host, port, user, 60-second frequency limit, and 30-message hourly limit match the approved values. Supabase conceals the credential on read-back; the successful save, credential presence, and independent SMTP authentication are the verification evidence.
- Fresh independent 48-byte auth-intent and limiter secrets are Production-only Vercel Secret variables. The limiter flag is exact true and Config. `NEXT_PUBLIC_APP_URL` is canonical www and Production-only. No secret was printed or saved in a file.
- Cloudflare's apex hostname rule would include all subdomains, so the user explicitly chose `www.song-room.live` only. The new Production widget was created in Managed mode with pre-clearance off. Its public site key is Production-only Vercel Config. The secret is excluded from output, source files, and Vercel.
- Production's CAPTCHA form is prepared but not saved. The user has been asked to enter the new secret and save because the current browser-control rules require a handoff for entering a new authentication credential. Final CAPTCHA and key-pair verification are pending.
- The live Supabase settings endpoint confirms Email false and Google true. Both public application Email flags remain absent. Production still has five Google identities, no password users, no pending invitations, and no Email-flow or limiter rows. The Login route returns `200`; no Google browser round trip was run in this step.
- The Security Advisor has no errors and retains its five pre-existing function warnings. Staging SMTP, templates, password settings, and provider/CAPTCHA boundaries were not changed.
- Vercel CLI 65.2.0 `env run` unexpectedly launched Vercel instead of Node and created an accidental separate `resend-audit` deployment from a credential-free temporary script. The entire newly created project and deployment were immediately deleted and both reads now return `404`. The local script is recoverable. Do not use that command again until its subprocess behaviour is understood.
- Song Room remains on Production deployment `dpl_CwLtEzDWi1ShB67yZeFp5T9H14tp` from `ac0fe655` on `clone-clean`. No Song Room application code was deployed, and PR #55 was not merged or changed.

### Rollout and rollback

- Keep the existing saved configuration while the final CAPTCHA handoff waits. Verify the saved CAPTCHA provider/secret and the closed Email boundary before completing this package.
- Vercel variable changes apply only on a later approved deployment. The next rollout gate is the separately approved documentation push, PR refresh, and hidden application deployment followed by Google regression.
- No rollback is currently needed. Preserve Google and the additive server-only migrations. Once a real Production password user exists, do not disable the Supabase Email provider.

---

## 2026-10-25 - Verify the completed hidden Production configuration

### What we were trying to achieve

Close the approved configuration gate after the user entered and saved the Production Turnstile secret.

### Feature / change being made

Read-only hosted verification and status updates in `EMAIL_PASSWORD_STAGING_ROLLOUT.md`, `PRODUCT_BACKLOG.md`, and `UPDATE_LOG.md`. No further hosted write occurred.

### Verification and rollout state

- Production reports CAPTCHA enabled, provider Turnstile, and a stored secret. The Vercel public site key matches the new Production widget. No secret value was printed or written to source files.
- The final comparison reports zero mismatches across the approved SMTP, password safeguards, canonical URL, CAPTCHA settings, or the four tested staging template subjects and bodies.
- Both private Vercel rollout values are Secret variables scoped only to Production. The limiter Config flag is exact true; the canonical URL and Turnstile public key are also Production-only. Both public Email flags remain absent.
- The live Supabase settings endpoint returned `200`, Email false, and Google true. Staging still reports its existing provider, CAPTCHA, and protected Preview Site URL boundaries.
- Song Room's latest Production deployment is still `dpl_CwLtEzDWi1ShB67yZeFp5T9H14tp`, Ready from `ac0fe655` on `clone-clean`. No application deployment or PR transition occurred.
- Configuration verification is complete. A live Production CAPTCHA challenge, actual Auth email delivery, and Google browser round trip were not run; they belong to the later deployment and activation gates.

### Rollout and rollback

Prepare the documentation push and PR description, then obtain approval for the hidden application deployment and Google regression. Public Email activation remains separate. No rollback is needed; preserve Google and the additive migrations, and do not disable the Email provider after real password users exist.

---

## 2026-10-25 - Prepare the final PR description and rollout handoff

### What we were trying to achieve

Bring PR #55's proposed description up to date before requesting a documentation push and any later hidden Production application deployment.

### Feature / change being made

Local documentation preparation only. No application, hosted setting, PR state, or deployment changed.

### Files changed

- `PR_55_DESCRIPTION.md`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout state

- Refreshed repository checks passed: 94 tests, TypeScript, full ESLint with zero errors and 48 existing warnings, zero production dependency vulnerabilities, and branch whitespace checks. The earlier optimized build passed at the same application code; it was not repeated as a live integration test.
- Fresh GitHub metadata shows PR #55 open, draft, and mergeable. Both Vercel commit statuses pass on remote head `2c07d3f1`. Six later local documentation commits remain unpushed, and the new description is not yet published.
- The description now includes atomic invitation acceptance, completed staging/Production schema prerequisites, and the verified hidden Production configuration package. It separates repository checks from previously recorded hosted journeys and their browser coverage limits.
- Corrected the proposed security wording: confirmation URLs contain the required token hash, while sealed continuation and referral state remain server-side. Corrected the rollback wording: the shared Email flag disables login/recovery as well as signup; there is no independent signup-only switch.
- Existing local hygiene files were left untouched and unstaged. No production mail, credential submission, database fixture, or browser test was performed in this review.

### Rollout and rollback

The next approval is to commit and push this documentation, refresh the PR description, and verify the resulting protected Preview while retaining draft status. Do not merge, deploy Production, or activate its Email. A subsequent hidden application rollout requires separate authority and Google regression before public activation. Preserve the additive migrations and working authentication paths during any later rollback.

---

## 2026-10-25 - Publish the approved documentation and PR refresh

### What we were trying to achieve

Publish the completed readiness record and correct PR #55's description without changing application code or advancing the Production rollout.

### Feature / change being made

Approved documentation-only publication to `codex/email-password-staging-forms`, followed by exact-head protected Preview verification. PR #55 must remain draft. No merge or Production change is authorized.

### Files changed

- `PR_55_DESCRIPTION.md`
- `EMAIL_PASSWORD_STAGING_ROLLOUT.md`
- `UPDATE_LOG.md`

### Verification and rollout boundaries

The prepared documentation and pending local commits were inspected before staging. They contain no application edit. Only the named documentation files are included; existing hygiene files remain excluded. The resulting GitHub checks, Preview commit and configuration, guarded routes, runtime logs, and unchanged Production deployment must be verified after the push. Actual results belong to the subsequent final handoff and PR update, not this pre-publication approval record.

---

## 2026-10-25 - Restore song-screen restart and loop controls locally

### What we were trying to achieve

Restore the Play from Start and Loop Song controls from the user's previous-version screenshot, without creating another player or changing the canonical song/version reads.

### Feature / change being made

Local playback controls on `codex/song-player-transport-controls`, based on Production merge `b9d665f5`. No commit, push, hosted configuration, schema change or deployment has been performed for this slice. Earlier uncommitted authentication completion notes and local hygiene files are preserved.

### Files changed

- `app/songs/[id]/versions/[versionId]/page.tsx`
- `app/songs/[id]/versions/[versionId]/version.module.css`
- `tests/player-lifecycle.test.mjs`
- `tests/browser/song-player.spec.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Root cause and implementation

The current song screen had neither the adjacent buttons nor their handlers. Play from Start now seeks the active media to zero and plays, including the existing lazy first-Play path. Loop Song sets the active audio element's native loop property, stays selected across waveform retry and native fallback, and resets for a new version/audio session. It never creates a separate repeat player. Existing cleanup and background-audio architecture are unchanged.

The controls follow the current warm dark design rather than recreating the older screenshot's theme. They have 44-pixel targets, accessible names, visible keyboard focus and a pressed Loop state. Phone layout uses a full-width controls row below title/artwork to keep both buttons next to the timer. Browser testing exposed the existing global desktop Space shortcut consuming focused-button input; it now leaves native buttons alone.

### Verification

- All 100 repository tests pass, including six new lifecycle cases and focused-button keyboard coverage. The extracted-callback harness covers cold start, paused/playing restart, loop toggling, retry/fallback transfer, version reset and rejected/stale playback.
- Ten local browser cases pass: WaveSurfer and forced native fallback in desktop/phone Chromium, desktop/phone WebKit and 320-pixel Chromium. Tests use intercepted API fixtures and generated silent WAV audio, block external requests, and do not access hosted accounts or media. Actual browser media repeat wraps, disabling Loop permits a natural end, restart seeks and resumes, keyboard activation works, version navigation stops old playback and resets Loop, and exactly one tested media element is active. No page exceptions or unexpected API fixture requests were recorded. Desktop, phone and narrow screenshots were inspected; controls stay together without page overflow.
- TypeScript passes with incremental writes disabled. Its first run overlapped Next's generated-types refresh and reported missing generated files; the settled rerun passed. Focused ESLint has zero errors and five existing page warnings. The browser harness was corrected to wait for WebKit's asynchronous seek completion rather than immediately reading a stale playhead value.
- The optimized Next.js 15.5.28 build passes with explicit non-production Supabase placeholders and existing lint warnings. `git diff --check` passes. No Preview/live playback or real-device lock-screen test is claimed, and a silent test clip does not establish audible gaplessness.

### Rollout, rollback, and next gate

No migration, new dependency, environment variable or hosted setting is required. Commit/push and protected Preview deployment need the user's approval. After that deployment, verify restart and repeat with a real song on desktop and a physical phone, then confirm waveform/comment seeking, version navigation and background/lock-screen playback. Expected: one audible player, accurate timer, Loop state reset on version change, and normal pause/resume. Stop on failure and capture the URL, exact step, visible error, relevant console excerpt and screenshot before retrying. Production stays unchanged until a separate release approval. A rollback must revert only this player slice or restore an Email-capable deployment, preserving the completed authentication rollout and working password login/recovery.

### Approved Preview publication

The user approved committing/pushing the player controls and deploying protected Preview only. Preflight confirmed primary project `song-review-app-v2`, team `team_z9MLYFXhcAfyoZfq63V6NDri`, GitHub repository `corisleachman/song-review-app`, Production branch `clone-clean`, and its unchanged deployed commit `b9d665f5`. The feature branch uses the project's default Preview configuration, not the Email rollout branch's separately scoped flags. No variable or protection change is authorized or required for this slice. Only the player code/tests and this slice's documentation hunks will be staged; earlier authentication completion notes and hygiene files remain local. Hosted verification and the actual deployment identifier will be recorded after the push.


## 2026-10-26 - Homepage login visibility

### What we were trying to achieve

Make the account entrance easy to find for returning visitors on desktop and phones, including while the cookie banner is visible.

### Feature / change being made

- Move Log in out of the section navigation into an outlined button beside Start for free.
- Keep the phone header visible while scrolling, with the existing hero composition offset beneath it.
- Add a footer Log in link. Existing authentication and signup destinations are preserved.

### Files changed

- `public/marketing.html`
- `tests/critical-contracts.test.mjs` (update the existing phone composition expectation for the visible header)
- `UPDATE_LOG.md`

### Rollout

Local implementation only. No deployment, service configuration, or database change.

### Verification

- All 53 existing critical contract tests pass; adjusted the old hidden-navigation expectations for the new account-button structure.
- Browser checked at 320x568, 390x844, 844x390, 768x1024 and 1440x900 with the cookie banner present. Login remains visible and unobstructed, with no horizontal overflow.
- Confirmed the fixed header remains available after scrolling and keyboard focus moves between Log in and Start for free with a visible outline.
- Static local preview verifies the layout and existing link destinations; full authentication and production deployment were not exercised.


## 2026-10-26 - Remaining homepage navigation, media and layout review fixes

### What we were trying to achieve

Make homepage exploration work reliably for first-time visitors and remove fragile media dependencies while preserving the existing signup/authentication paths.

### Feature / change being made

- Repair footer Features/Pricing anchors, Privacy/Terms destinations and Contact using the address already published in the legal pages. Point the header logo at the hero.
- Bundle 39 previously GitHub-hosted assets and six DM Sans font files under `public/marketing-assets/`. Include source hashes and DM Sans licence. Existing app/login and legal-page asset usage is outside this change.
- Move the existing waveform screenshot directly below the hero and retain its shared lightbox behaviour.
- Let phone introduction contents determine the lead row height to prevent text clipping.
- Increase visibility of existing billing total notes without changing prices or intervals.
- Add a 40-check user test plan and asset integrity tests.

### Files changed

- `public/marketing.html`
- `public/marketing-assets/*`
- `tests/critical-contracts.test.mjs` (update phone row expectation)
- `tests/marketing-assets.test.mjs`
- `HOMEPAGE_REVIEW_TEST_PLAN.md`
- `UPDATE_LOG.md`

### Verification and status

- `npm test`: 102 passed. Targeted ESLint for the new test file passed. Diff whitespace checks passed.
- Browser checked through local Next.js at five viewport sizes. Copy fit, login stayed visible and there was no horizontal overflow.
- Privacy/Terms destinations, early screenshot viewer, and monthly/annual price/link changes verified locally.
- Local login was reached but cannot render successfully without the absent Supabase URL/public key. The development overlay also reports the pre-existing cookie script placement in `app/layout.tsx`. Authentication and service configuration were not modified.
- Pending: marketing wording needs the required but unavailable write-like-coris skill. The advertised Free three-version limit was not found in inspected upload/read code or the upload-integrity migration; do not invent deletion behaviour. Google-only disclosure must follow existing email-auth configuration.
- Local only, not committed/pushed/deployed. No migrations or external configuration changes made. This is not completion of all requested homepage recommendations.
- Rollout: finish pending copy, verify on configured preview, then obtain production deployment authority. Rollback uses the prior deployment or a focused revert; no data migration is involved.


## 2026-10-26 - Homepage copy completed with write-like-coris

### What we were trying to achieve

Finish the homepage wording after the required writing skill became available, keeping signup expectations and plan descriptions grounded in the app.

### Feature / change being made

- Installed `.agents/skills/write-like-coris/SKILL.md` and both supplied references from the user-provided ZIP, then read all three files before editing.
- Clarified Free's 500 MB allowance and five collaborators in addition to the owner in the pricing introduction, final invitation and social/search descriptions.
- Removed the unsupported three-version retention claim and plan-exclusive format/share/branding promises. Paid plan differences follow the existing app upgrade definitions; no entitlements or backend logic changed.
- Added signup notes alongside the hero and final call to action, using the existing public email-auth configuration with a neutral fallback if loading fails.
- Allowed extra vertical space on short phone viewports so the added signup note and buttons remain clear of the introduction.
- Updated the user test plan to 43 checks and removed the resolved missing-skill blocker.

### Files changed

- `.agents/skills/write-like-coris/SKILL.md`
- `.agents/skills/write-like-coris/references/voice-profile.md`
- `.agents/skills/write-like-coris/references/editing-checks.md`
- `public/marketing.html`
- `tests/marketing-signup-disclosure.test.mjs`
- `tests/critical-contracts.test.mjs`
- `HOMEPAGE_REVIEW_TEST_PLAN.md`
- `UPDATE_LOG.md`

### Verification and rollout

- `npm test`: 105 passed, including enabled/disabled email auth, failed/invalid configuration fallback and inline JavaScript parsing. Targeted ESLint for the new test file passed.
- Browser verified both disclosure notes against the real local configuration; Google-only text appeared. Five viewport checks confirmed readable copy, visible login and no horizontal page overflow.
- Repository work is code complete locally. No commit, push, preview or production deployment has been made.
- Full authentication remains unverified because the local Supabase URL/public key are absent. Complete the configured-preview checks before production rollout. No migrations or service configuration changes are required by this homepage change.
- Rollback: previous deployment or a focused revert of the homepage changes; no data migration.


## 2026-10-26 - Focused homepage Preview preparation

- User approved a focused branch, push, draft PR and Preview deployment. Production is not authorised.
- Isolated homepage files on `codex/homepage-first-visit-login`, based on `clone-clean` at `940cfd72`, the verified current production revision. Existing shipped player changes stay in the base and are not part of this PR diff.
- Copied only this task's update-log sections. Unrelated authentication notes, backlog edits, local upload files and personal writing-skill references remain outside the release.
- Changed files: homepage HTML, bundled marketing assets, homepage tests, this log and the homepage user test plan.
- Verification: all 105 tests pass in the isolated worktree. Preview build and configured authentication checks follow after push. No migration or external configuration change is needed.

- Preview follow-up: updated the existing tablet browser test to use the new Log in name and account-button selector; its previous Sign in/nav-link expectation described the old navigation. Font licence whitespace was normalised without changing its wording.


## 2026-10-26 - Homepage first-load fade delay

### What we were trying to achieve

Address the backlog item "Marketing homepage: staged hero fades make first load feel slow" without changing the page composition, account routes or image bundle.

### Root cause and baseline

- The old JavaScript revealed six cells at 300 ms plus 1,400 ms per cell, with a further 1,400 ms opacity transition. The last cell therefore finished around 8.7 seconds after the script ran.
- The tagline had a 4-second JavaScript wait and a separate 4-second CSS delay, followed by a 0.6-second transition. The CTA also had stacked JavaScript/CSS entrance waits.
- Six existing hero JPEGs were fetched twice from Production in this environment. Individual requests took 207–436 ms. This is a network spot check, not browser image-decode or cold-cache/throttled performance evidence. Browser Resource Timing was unavailable through the read-only browser API, so no FCP/LCP/CLS numbers are claimed.

### Feature / change being made

- Make all bento containers, the tagline and hero account controls visible by default, without entrance opacity delays.
- Assign the existing six unique starting images synchronously, with no new preload gate or additional image assets.
- Keep later image crossfades, beginning after five seconds; reduced-motion users get the full initial composition without background rotation.
- Preserve the decorative outlined-letter animation, responsive layout, crop rules and account destinations.

### Files changed

- `public/marketing.html`
- `tests/marketing-first-paint.test.mjs`
- `tests/browser/public-accessibility.spec.mjs`
- `PRODUCT_BACKLOG.md`
- `UPDATE_LOG.md`

### Verification and rollout

- All 108 unit/contract tests pass, including immediate initial image/cell setup, replacement-image gating for later crossfades, and reduced-motion behaviour.
- Added a browser regression that aborts hero image requests and checks text/CTA visibility immediately, rather than waiting until the old entrance sequence eventually completes. Hosted CI for that case is pending a push.
- Local browser checks and static CSS inspection compare the new zero-delay visibility against the old scheduled waits. Asset files, source count and formats are unchanged.
- Code complete locally on `codex/homepage-first-paint`; not committed, pushed or deployed. No environment, schema, authentication or service change.
- Cold-cache/throttled-network, real-device and hosted Preview checks remain pending. Rollback is a focused revert of the homepage presentation change.

- Final local browser verification: 320x568, 390x844, 820x1180 and 1440x900 all show visible cells and CTA at opacity 1 with zero tagline delay and no horizontal overflow. Reload check passed. Targeted ESLint and diff whitespace checks passed. Screenshots saved for desktop and phone.


## 2026-10-26 - Standing release authority and first-paint Preview

- User approved pushing/deploying the homepage first-paint fix to Preview and requested an AGENTS.md change removing repeated push/deployment approval requests.
- Updated `AGENTS.md` in the active project and release worktree: routine commits, pushes, PRs, tested merges and deployments for requested work now have standing authorisation. Explicit Preview-only limits and destructive/security/billing boundaries remain in force.
- This slice remains Preview only. Standing authority is not being used to override the current task's environment limit.
- Release files: `AGENTS.md`, `public/marketing.html`, `tests/marketing-first-paint.test.mjs`, `tests/browser/public-accessibility.spec.mjs`, `PRODUCT_BACKLOG.md`, `UPDATE_LOG.md`. Unrelated local changes and writing references remain excluded.


## 2026-10-31 - Homepage page speed: LCP, CLS and page weight

### What we were trying to achieve

Fix the PageSpeed Insights results for song-room.live: mobile LCP 7.2 s (score 75) and desktop CLS 0.122 (score 91). The target is LCP under 2.5 s, CLS under 0.1 and total page weight under 1.5 MB.

### Root cause

- The six opening bento images were picked at random by the script at the end of `<body>`. The browser could not find the LCP image (`#bci-d` on phones, `#bci-a` on desktop) until all ~105 KB of HTML had been parsed and that script had run, which caused the ~1.5 s render delay. A preload was impossible because the image changed on every visit.
- The hero headline SVG was injected by JavaScript after first paint. That grew `.hero-content` and moved it, which was the 0.12 desktop CLS.
- The page loaded about 4.3 MB on desktop and 5.7 MB on a throttled phone: full-size 1024x1280 JPEGs, TTF fonts, render-blocking `dm-sans.css` and `cookie-consent.css`, and a 1.1 MB autoplaying video with `preload="auto"`.

### Feature / change being made

- The opening bento images are now fixed `<img>` elements in the HTML, with WebP `srcset`/`sizes`, `width`/`height` and `fetchpriority="high"` on the LCP cells. A media-scoped `<link rel="preload">` covers each layout: `tsr17` on phones, `tsr7` on wider screens. Phones get a 1px placeholder for the hidden cell a. The 10 s entrance zoom is removed. Rotation still starts after 5 s, still picks images at random and still crossfades with opacity only.
- The hero headline SVG is now in the HTML.
- DM Sans `@font-face` is inlined as woff2 (normal 400/500/600 and italic 400) with font-display swap. The above-the-fold weights are preloaded, and Thunder Reg is preloaded for 601px and up. A metric-matched "DM Sans Fallback" (Arial with size-adjust and ascent/descent overrides) stops text jumping when the font arrives.
- `cookie-consent.css` loads as `media="print"` and is switched to `all` by a small inline script. The CSP has `script-src-attr 'none'`, which blocks an `onload=""` attribute.
- All marketing JPEGs are converted to WebP (480/768/1024 variants for `tsr*`). Every `<img>` has `width`/`height`. Below-the-fold CSS backgrounds (features, proof, final CTA, product mock) load only when near the viewport (`.lazy-bg`).
- `be-kind.mp4` is re-encoded from 1.1 MB to 250 KB (960x540) and uses `preload="none"`. It plays only while on screen, through IntersectionObserver.
- `dm-sans.css` (blog) now serves woff2 with a TTF fallback.

### Files changed

- `public/marketing.html`
- `public/marketing-assets/*.webp` (new), `public/marketing-assets/dm-sans-*.woff2` (new)
- `public/marketing-assets/be-kind.mp4` (re-encoded), `public/marketing-assets/manifest.json` (video hash and bytes)
- `public/marketing-assets/dm-sans.css`
- `tests/marketing-first-paint.test.mjs`
- `UPDATE_LOG.md`

### Notes

- Local Playwright measurement, cold cache. Phone: Slow 4G with 4x CPU. Desktop: 10 Mbps.
  - Phone LCP went from 12.3 s to 1.26 s, and phone bytes from 5.7 MB to 445 KB.
  - Desktop CLS went from 0.118 to 0.002, and desktop bytes from 4.3 MB to 492 KB.
- `npm test` passes 109/109. `tsc --noEmit` passes. The Vercel Preview build is READY (PR #63).
- Not done:
  - The duplicate desktop/mobile bento copy is kept. The page has 482 DOM nodes, which is under Lighthouse's warning level, and merging the two would mean choosing one version of the copy.
  - The outlined-letter stroke-draw animations are kept. They show up as "non-composited animations" but do not affect LCP.
- The first view is now the same six images on every visit, and rotation randomises after 5 s.
- The original JPEG/TTF files stay in the repo because `manifest.json` records them, but the homepage no longer requests them.
- A PageSpeed Insights re-test is still pending. It needs Production, because Preview sits behind Vercel Authentication.


## 2026-11-01 - Consolidated launch checklist and security baseline

- Created `LAUNCH_CHECKLIST.md` as the current stage/status and backlog index, with dated checkpoints, evidence, ownership and verification gates. Five foundation stages are Done; L5 security closeout is In progress, followed by L6 launch QA, L7 discoverability and L8 wider-launch decision.
- Reconciled stale Google-only, billing-deferred and RLS-not-started claims against later records. Updated `PRODUCT_BACKLOG.md`, `public-mvp-roadmap.md`, `ROADMAP.md` and `EMAIL_PASSWORD_STAGING_ROLLOUT.md` with current-status precedence. Preserved historical evidence.
- Added `LAUNCH_SECURITY_REVIEW.md`: read-only Production metadata confirms all 24 public ordinary tables have RLS. Security Advisor returned zero ERROR, five mutable-search-path WARN and eight server-table INFO findings. Function/policy sampling and canonical API identity review performed; a full route/direct-Data-API isolation pass remains open. No security setting, schema, grants, account data or service configuration changed.
- Added `LAUNCH_API_ACCESS_MATRIX.md` with all 68 route files, exported methods and pending negative-access verification. Production dependency audit reports four low and zero moderate/high/critical advisories.
- Updated `AGENTS.md` to require the checklist link in completion updates and intake of every new backlog item. No public unauthenticated planning/security route added.
- Current release source: `8f02fb7a` (PR #63 merged 31 October). All 109 repository tests passed on that source. Documentation links and changes checked separately. No measured performance result was independently repeated in this task.
- Rollout: repository documentation only. No migration, app change or service rollout required; revert the focused documentation commit to roll back. Next: complete S2 API method/access matrix and staging isolation test plan.


## 2026-11-01 - Capture MVP performance and owner-admin requirements; continue S2

- Changed `PRODUCT_BACKLOG.md` and `LAUNCH_CHECKLIST.md`: added B17 dashboard initial loading, B18 blank dashboard on return, B19 song navigation speed and B20 new-version notification verification. Extended existing B06 creator-admin work with signup directory/alerts and promotional Pro grants, preserving redemption codes as later scope. Recorded reported behaviour, observed code, intended outcomes, acceptance, dependencies and unresolved decisions. No feature marked complete or implemented.
- Performance is the leading L6 workstream after the current security slice. No fixed timing target chosen before baseline measurement. Code shows a five-minute scoped dashboard cache and focus/visibility refresh, but the reported blank state is not dynamically reproduced or diagnosed.
- Confirmed existing plans are workspace-scoped. Grant duration, paid-subscription interaction, target-workspace policy and owner signup-alert identity/channel/milestone remain decisions. Feedback reward eligibility isn't a Pro grant.
- Continued S2 in `LAUNCH_API_ACCESS_MATRIX.md` and `LAUNCH_SECURITY_REVIEW.md`: sampled dashboard/song/version reads, admin feedback GET/PATCH, signed internal notifications and local plan switching; added staging negative-access order. These are code observations, not executed staging tests.
- Documentation-only change; no account, schema, service configuration, notification send, grant or billing mutation. No migrations required. Rollback is the focused documentation revert. Relevant checks and publication recorded with the resulting PR. Next: complete S2 staging fixture/destination verification and the route-by-method access checks.


## 2026-11-01 - Record beta-grant and notification decisions

- Updated `PRODUCT_BACKLOG.md` B06 and B20 and their `LAUNCH_CHECKLIST.md` rows/checkpoint. Beta testers start Free and contact Coris; Coris manually grants six months of Pro. Existing paid subscriptions are excluded. New-account alerts go to corisleachman@googlemail.com for all signup tiers. Version-upload alerts go to every workspace member; the latest all-members wording includes the uploader and supersedes the earlier exclusion criterion.
- Kept workspace targeting explicit and expiry/over-limit/paid-upgrade reconciliation as implementation details requiring design and tests. No automatic grant, payment, notification send or service configuration change. Features remain open and untested.
- Documentation-only verification: unique item/checklist rows, local links and whitespace checked. No application code changed, so no runtime behaviour or timing result is claimed. Existing L5 security stage remains in progress. No migration required; rollback is this focused documentation revert.


## 2026-11-01 - S2 executable access checks and fail-closed legacy verifier

- Changed `app/api/auth/verify-password/route.ts`: require non-empty string input and configured password before equality comparison, preventing false success when both values are absent. No Supabase session/provider/secret change. Reproduced a failing runtime regression before the patch.
- Added `tests/api-access-boundaries.test.mjs`: 12 tests execute real compiled handlers with mocked I/O, including owner/member/outsider reads, signed-out denial, dashboard scoping, admin gate with positive control, mixed task reorder, unsigned internal notification and legacy verifier configuration cases. Full suite 121 passed; focused ESLint and TypeScript passed.
- Updated `LAUNCH_API_ACCESS_MATRIX.md`, `LAUNCH_SECURITY_REVIEW.md`, `PRODUCT_BACKLOG.md`, `LAUNCH_CHECKLIST.md`: classified 68 API files, recorded actual staging SQL-role evidence, opened B21 and B22 without marking S2 complete.
- Read-only staging owner probe failed with 42P17 membership-policy recursion; anon saw one public song, zero private songs and three finalized versions. Production metadata has the same self-referential membership SELECT predicate; no authenticated Production probe. No account data, RLS, function, grant, Storage, email or billing mutation occurred.
- B21 repair needs scoped dependency/permission design and staging verification before any hosted policy change. No migration accompanies this app patch. B22 rollback is the focused application revert/previous deployment, restoring the known false-success response. Next: review B21 repair, then complete staged owner/member/outsider API and Data API cases.


## 2026-11-01 - B22 production verification and S2 handoff

- PR #66 exact tested head `a9d598c9` merged as `6e770973`. All four PR checks passed; browser CI 26 passed and 10 skipped. Primary Production `dpl_iwxMHCuc3D5dxh7q6fGmkPHSauc3` READY; live alias exact revision verified.
- Eight public/signed-out HTTP probes pass, including empty verifier 401/success false/no session cookie. Email remains enabled and Account security off. Bounded deployment error/fatal scan has no matching logs. No valid credentials, real signup, notification or payment submitted.
- Updated `LAUNCH_CHECKLIST.md`, `PRODUCT_BACKLOG.md`, `LAUNCH_SECURITY_REVIEW.md` and `LAUNCH_API_ACCESS_MATRIX.md`: B22 Production complete; B21 membership RLS recursion remains unresolved and S2 In progress. No migration or hosted configuration change.
- Previous Production rollback target: `dpl_DSGYU6ifueQ6QhDPhCNGWC6X6euM` / `d8621df2`, or focused application revert, both restoring the false-success verifier response. Next: prepare and verify a narrowly scoped staging policy repair for B21.


## 2026-11-01 - B21/S3 review-ready repair and expanded access verification

- Added `supabase/migrations/20261101112636_fix_membership_rls_recursion.sql` and `20261101113332_pin_function_search_paths.sql` via Supabase CLI; added matching rollback scripts. Candidate replaces six self-referential membership predicates with two private auth.uid-bound privileged boolean helpers; keeps prior member visibility and owner/admin write rules. Pins five public function paths without changing bodies/grants/owner/invoker mode.
- Added `supabase/tests/membership_rls_probe.sql`, `membership_rls_preflight.sql`, `scripts/compose-membership-rls-probe.mjs` and `B21_SECURITY_REPAIR_REVIEW.md`. The composer emits SQL only for the named staging target; the probe wraps candidate DDL and temporary fixtures in BEGIN/ROLLBACK. Trigger/fixture prerequisites and a 34-check assertion prevent silent partial verification.
- Real staging tests: initial SELECT-only candidate passed reads but failed insert, prompting full predicate repair. Final 27 access checks passed, repeat application passed, combined 34 checks passed, and reverse rollback restored exact baseline policies/settings. Post-test read-back confirms no schema/fixture workspaces left. Production was read-only for policy/function fingerprint parity. No permanent migration, grant, account, service, email or billing change.
- Expanded `tests/api-access-boundaries.test.mjs` by 30 signed-out handler-method cases. Fixed harness-only NextRequest/ES-module resolution gaps; no app behaviour changed. 151 tests pass, including 42 handler cases; focused lint and TypeScript pass.
- Updated `LAUNCH_CHECKLIST.md`, `PRODUCT_BACKLOG.md`, `LAUNCH_SECURITY_REVIEW.md`, `LAUNCH_API_ACCESS_MATRIX.md`: B21 and S3 review-ready but not installed or complete. S2 remains In progress.
- Next review gate: approve permanent staging installation of the two database migrations, then installed-definition/advisor/hosted app checks. Production requires its later gate. Rollback order and stop conditions are recorded in the review package; no app release can roll back database policy changes.


## 2026-11-01 - Approved B21/S3 staging installation verified

- Applied reviewed migrations to staging `ivifkrtupqizyqqsxdty` only. Hosted ledger assigned `20261101153149_fix_membership_rls_recursion` and `20261101153157_pin_function_search_paths`; renamed the matching migration/rollback files and current references from candidate IDs 20261101112636/20261101113332. Approved SQL bytes are unchanged. Production wasn't migrated.
- Updated `scripts/compose-membership-rls-probe.mjs` with `--installed` to test existing definitions without candidate DDL. Installed read-back and 34 checks pass; six additional rollback-only invitation RPC checks pass. No fixture workspaces remain. Counts stay eight users/profiles, seven workspaces and eleven memberships.
- Staging Advisor: zero errors/warnings, eight existing server-table INFO notices. Private schema Data API rejection verified by HTTP 406/PGRST106. No exposed-schema setting was changed.
- Existing Google session passed Vercel protection and staging login. Preview `dpl_943DCJDAdkNqLkwgq3FxLMJTJFz9` at `c4652810` points to staging. Workspace switching, four-song library, ordinary song/version read, direct upload-title lookup and collaborator list pass in browser. No file, comment, real invite email or payment submitted. Fresh invitation-mail/browser journey wasn't replayed; backend acceptance/idempotency was tested transactionally.
- Updated `B21_SECURITY_REPAIR_REVIEW.md`, `LAUNCH_CHECKLIST.md`, `PRODUCT_BACKLOG.md`, `LAUNCH_SECURITY_REVIEW.md`, `LAUNCH_API_ACCESS_MATRIX.md`. Production's read-only baseline preflight remains unchanged. B21/S3 staging gate passed, broader security work stays In progress; separate Production review is next.
- Rollback scripts remain reverse-order path reset then membership restore. They restore known recursion/warnings, so prefer fix-forward. No rollback occurred. No app deployment can undo the database migration.


## 2026-11-01 - Approved B21/S3 Production rollout verified

- Applied the two unchanged reviewed migrations after explicit Production approval. All five baseline drift checks passed; Production ledger versions are 20261101160651 and 20261101160657, mapped to the staging/repository filenames in B21_SECURITY_REPAIR_REVIEW.md. Do not blindly CLI-push divergent ledger timestamps.
- Sixteen read-only role checks and six installed metadata checks pass; installed fingerprints match staging. Private schema is excluded from Data API. Security Advisor: zero errors/warnings, eight existing INFO notices. Counts unchanged at seven users/profiles/workspaces and ten memberships.
- Eight public HTTP probes and scoped existing-session dashboard, song/version, upload-title and collaborator checks pass. Production has one available workspace; multi-workspace switching was covered on staging. No email, upload, account, billing or customer membership mutation. Bounded live error/fatal scan empty.
- PR #67 exact reviewed head 5e6f171a merged as a66c24fa after four green checks. Updated LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, B21_SECURITY_REPAIR_REVIEW.md, LAUNCH_SECURITY_REVIEW.md and LAUNCH_API_ACCESS_MATRIX.md. B21 complete; broader L5/S2-S3 remains open. Reverse-order SQL rollback restores the known defect/warnings; app rollback alone does not undo the database repair.


## 2026-11-01 - Storage privacy finding and view inventory

- Added STORAGE_ACCESS_REVIEW.md and supabase/tests/storage_access_inventory.sql. Read-only staging/Production inventory found zero public views, two public media buckets and zero Storage object policies. Anonymous HEAD against an existing private staging audio object returned 200; no body downloaded and no private URL published. No private Production object requested.
- Traced version/public song/public playlist URL issuance, artwork projections and visibility mutation. Permanent public URLs bypass subsequent application checks. Recorded B23 with confirmed versus inferred behaviour, acceptance, performance/playback dependencies and a revocation-contract decision. No repair or hosted change is claimed.
- Updated LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md and LAUNCH_API_ACCESS_MATRIX.md. L5/S2-S3 remain open. Metadata SQL executed on both environments; documentation diff checked. No app code change or additional test suite required for this audit-only update.


## 2026-11-01 - Short-expiry decision and local audio candidate

- User accepted short expiry and prioritised smooth playback. Added lib/mediaDelivery.ts and app/api/media/audio/[versionId]/route.ts. Stable player URLs reauthorise requests before an uncached redirect to a 600-second Storage URL; no timer changes active sources or audio bytes proxy through Functions.
- Updated app/api/versions/[versionId]/route.ts, app/api/public/song/[songId]/route.ts and app/api/public/playlist/[id]/route.ts to return scoped app URLs. Public playlist same-workspace sharing and member version history retained; pending/public-history/cross-song paths denied before signing.
- Expanded tests/api-access-boundaries.test.mjs by 30 actual-handler cases. All 181 tests, TypeScript, focused lint and production build pass. Build used non-secret placeholders; generated blog injection changes restored/excluded.
- Read-only inventory: 21/21 staging and 48/48 Production version paths are song-scoped. Audio metadata no-cache in both environments; images max-age=3600. CDN may serve signed responses beyond token expiry, so actual expiry/cache and phone playback remain unverified. No bucket, object, user, billing or hosted environment change.
- Updated STORAGE_ACCESS_REVIEW.md, PRODUCT_BACKLOG.md, LAUNCH_CHECKLIST.md and LAUNCH_API_ACCESS_MATRIX.md with decision, scoped status, exact hosted/manual gate and limits. Vercel metadata read returned 403; CLI fallback supplied empty Supabase values. No usable staging configuration substituted or permissions widened; temporary pull file removed. B23/L5 remain open.

- Publication: audio candidate pushed as eb262bee to draft PR #68. Current launch records published separately without merging application code. No Production media release or bucket cutover.


## 2026-11-01 - Staging media verification unblocked and waveform regression repaired

- Verified actual deployment instead of requiring environment-secret access: initial eb262bee Preview client bundle contains staging reference only; expected staging song/version and signed staging redirect confirm server path. Env-list connector 403 remains unexplained, but no permission/configuration change was needed. Empty CLI values weren't proof of absent deployment config.
- Changed app/listen/[songId]/page.tsx and lib/usePlaylistPlayer.ts media fetch credentials from omit to same-origin. Public waveform on the new protected same-origin route previously fell back with an error; corrected 6823574d Preview dpl_4GgsV7x4LsiPmZyY9rcMD19KsiWb plays normally. Four PR checks green; 181 tests/TypeScript pass, focused player lint zero errors/eleven existing warnings.
- Scoped browser checks: existing Google login, workspace switch, private owner playback/keyboard seek/restart, wrong-active-workspace media denial, public waveform play, two-track playlist auto-advance and explicit track selection. Valid signed HEAD/one-byte Range pass; a long-expired token returns 400 for HEAD/Range while a fresh same-object token returns 200. No exact 600-second cache cutoff or native-fallback/phone expiry pass is claimed.
- Updated STORAGE_ACCESS_REVIEW.md, PRODUCT_BACKLOG.md, LAUNCH_CHECKLIST.md and LAUNCH_API_ACCESS_MATRIX.md. Staging counts remain 8 users/profiles, 7 workspaces, 11 memberships. No new user, email, upload, share mutation, billing or Storage setting/object change. Preview error/fatal scans empty. Audio candidate stays draft; artwork, native/mobile expiry, performance and bucket/revocation gates remain open.


## 2026-11-01 - Artwork capability delivery and bounded native resume candidate

- Added lib/artworkAccess.ts and app/api/media/artwork/route.ts. Authorised projections mint path/resource-bound HMAC capabilities with a distinct signing context using the existing internal/server signing-key pattern. No new key variable or service grant. Valid capabilities serve raster bytes through the app without a membership/database lookup per image; Storage credentials never reach the browser. Private browser caching ends at capability expiry, with no shared CDN cache directive. Existing one-hour Storage cache metadata cannot prolong access through this endpoint.
- Expired authentic artwork capabilities require fresh canonical workspace/public-share/playlist/membership checks before redirecting to a new capability. Wrong key, tampering, unsafe paths, wrong public context, removed playlist entries and revoked shares are denied; expired tokens do not authorise bytes. Raster MIME/5MB limits, nosniff and sandbox CSP prevent serving active documents from the app origin. Capability lifetime is 9-10 minutes because minting reuses a minute cache key; loaded/downloaded bytes cannot be retracted.
- Updated authorised artwork projections in dashboard/summary, song, public song/playlist, playlist detail, image-upload responses, workspace settings, canonical identity and workspace switcher data. Database image references remain unchanged. Public song/playlist metadata uses delivered artwork; playlist fallback metadata now enforces the playlist workspace before issuing access.
- Added lib/resumeNativeAudio.ts and integrated native fallback/resume/lock-screen play paths in app/listen/[songId]/page.tsx and app/songs/[id]/versions/[versionId]/page.tsx. Healthy audio is untouched. Recoverable media-source resume failure gets one same-origin authorised URL reload, restoring playhead and retaining loop/volume/rate. Autoplay rejection, intentional abort and stale-song work do not trigger reload loops. Native CORS is set before source assignment; successful public fallback clears its stale warning.
- Added artwork-access and native-audio-renewal tests; expanded actual-handler tests and the lifecycle harness to load the real new helper. Added a real-media browser fixture for simulated native-source failure/recovery (CI pending). All 234 Node tests, TypeScript and production build pass locally with non-secret build placeholders. Focused lint has zero errors and existing warnings. Restored/excluded generated blog injection changes.
- Read-only inventories: all four active staging song artworks and all 24 active Production song/workspace artworks match required resource prefixes. Staging images: six JPEGs, largest 113374 bytes; Production: 38 JPEGs and one PNG, largest 237476 bytes. No object, bucket, key, hosted variable, account, membership, email, billing or schema change. New capability boundary, artwork latency/cache/renewal and native recovery still require exact Preview/browser verification before rollout; B23 and L5 remain open.

- Follow-up before hosted artwork verification: capabilities also bind the Supabase project origin as an audience. A shared internal signing key across environments cannot make a staging capability valid on Production. Added an explicit cross-project replay test; protocol is still unreleased.

- Hosted artwork at fd950b55 returns 200 for a valid stage-bound token and 404 for tampering. Cold 57519-byte image request took about 1.54s in a single Preview transport probe; repeat/baseline measurement is separate from dashboard performance. New browser recovery test exposed playhead reset; recovery now waits for actual seek completion before replay. The fixture uses a longer clip and asserts the pre-recovery position to distinguish reset from ordinary loop wrap. Canonical auth code is imported only for expired private artwork renewal, keeping valid image delivery free of that module initialisation. No bucket change.

- Correction from the stronger CI precondition: the fixture playhead was zero before recovery ran, so the earlier failure did not establish a recovery reset bug. The fixture paused before metadata/seekability was ready and served 200 to Range requests. It now waits for decoded/seekable media and implements real 206/Content-Range semantics matching the hosted transport probe. The independent seek-completion guard remains covered by its Node event-order test. Hosted fixture rerun pending.

- Workspace-upload compatibility review: the old image/* acceptance and filename-derived extension could accept an active/unsupported file and then return a null delivered image. Workspace upload and picker now accept JPEG/PNG/WebP/GIF explicitly, normalise the object extension from MIME and reject unsupported formats before Storage writes. Existing inventoried assets are JPEG/PNG. Added owner-denial and successful canonical-reference/delivered-URL runtime tests; no actual upload performed.

- User confirmed 50 MB as the intended audio limit, with app and bucket aligned. Updated lib/audioUploadPolicy.mjs, new-song/per-song/version upload copy, allocation and finalisation errors; left total workspace quotas, MIME rules, spend cap and playback of existing files unchanged. Added inclusive 50 MB boundary tests and an actual-handler finalized-legacy-file preservation test. Historical 200 MB migration remains historical; hosted bucket limit must be set through Storage settings. Staging global remains 50 MB; Production limit/flags not edited.

- Staging Storage API changes through the authenticated dashboard: song-images public=false saved and verified; its previously primed direct public URL returns 400 for HEAD and GET while delivered artwork returns 200. Audio save initially failed because its pre-existing 200 MB bucket ceiling exceeded global 50 MB. After the user selected 50 MB, song-files was saved with public=false and file_size_limit=52428800; MIME list/global limit/spend cap unchanged. Production was inspected read-only: global50 MB and spend cap remain unchanged; Production buckets not edited. Both staging buckets are now private. No file was uploaded, deleted or moved.

- Native-resume guard also renews an already errored network/source before trusting play(), since a buffered play promise can resolve despite a failed source. Added that explicit event-state regression case.

## 1 November 2026: current private-media and 50 MB launch records

Changed LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, STORAGE_ACCESS_REVIEW.md, LAUNCH_API_ACCESS_MATRIX.md, LAUNCH_SECURITY_REVIEW.md and UPDATE_LOG.md. Reconciled PR #68 e19c8582, private staging buckets, confirmed 50 MB decision/B24 and remaining manual/Production gates. Four PR checks green, 244 Node tests; browser CI 28 passed/10 skipped. Latest scoped HTTP checks: config/public song/image 200, signed-out dashboard/private audio 401, invalid image 404. Production media unchanged. No stage marked Done; phone, real upload, comparable performance and controlled share revocation remain open.

## 2 November 2026: B25 Chrome-on-iPhone first-play report and candidate

Changed launch checklist, product backlog and Storage review to record user-reported staging acceptance except the reproducible first-tap permission defect. Candidate e5dd6435 in PR #68 starts media inside the tap and reuses it while waveform/module loading completes. Changed app/songs/[id]/versions/[versionId]/page.tsx and lifecycle/browser tests. 245 Node tests and TypeScript pass; focused lint zero errors; eight local browser transport cases pass. Gesture-policy regression fails on original source. Hosted checks and physical phone retest pending; Production unchanged.

- Hosted closeout: exact e5dd6435 primary Preview https://song-review-app-v2-d1qnlsvnw-corisleachmans-projects.vercel.app is Ready. Both Vercel builds pass; browser CI 41412981282 passes 30 cases/10 skipped. Scoped HTTP login/config/public song/artwork 200, signed-out dashboard/private audio 401 and invalid artwork 404. First-play physical Chrome/iPhone retest remains the next gate. Canonical records updated; no Production app/bucket change.

## 2 November 2026: B25 first-play staging acceptance

Updated LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md and STORAGE_ACCESS_REVIEW.md after the user confirmed the corrected e5dd6435 Preview works in Chrome on iPhone. The preceding failed retest used the older Preview. Specific first-play acceptance is recorded; Production rollout and remaining B23 agent gates are still open. Documentation only; no app, bucket, account or billing changes.

## 2 November 2026: live media acceptance and measured delivery optimisation

Changed LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, STORAGE_ACCESS_REVIEW.md and UPDATE_LOG.md. Recorded exact/oversize upload, finalization/storage accounting, owner/separate-member playback, cross-workspace denial, live public-song/playlist revocation and timed signature expiry. No new account/membership/billing change. Approved synthetic cleanup remains pending on Chrome extension panel closure. Production unchanged.

App changes are in commits 5464b27f and 89bdf552: app/api/media/audio/[versionId]/route.ts adds existing Server-Timing and joins/parallelises reads; tests/api-access-boundaries.test.mjs models joins and covers foreign-workspace playlist denial/query count. 246 Node tests, TypeScript/focused lint and hosted builds pass; browser CI 41422213111 passes 30/10 skipped. Paired five-sample handler median improves 29.9%, HTTP 15.3%; no dashboard performance claim. Canonical records keep L5 open.

## 2 November 2026: final media candidate checks

Updated launch checklist and Storage review. Merge commit 62ba8881 reconciles documentation only; app code remains 89bdf552. Primary Preview is Ready, browser CI 41423050784 passes 30/10 skipped, and exact-head signed-out/revoked/intended-public smoke checks pass against staging. Secondary-project deployment check pending at recording. PR #68 mergeable; still draft pending approved cleanup blocked by Chrome extension panel. Production unchanged.

## 2 November 2026: approved staging fixture cleanup and release preparation

Updated LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, STORAGE_ACCESS_REVIEW.md and UPDATE_LOG.md. Browser access resumed after the user closed the extension panel. Only the two approved synthetic fixtures were removed: song via app (including version/audio cleanup), empty playlist via guarded staging SQL. Targeted inventory is zero for both fixtures; released 50 MB and reconciled workspace accounting. Four checks green at 62ba8881. Production remains unchanged at this preparation checkpoint; next is compatible app deployment followed by private media buckets/50 MB and live checks under standing release authority. No database migration or new variables required.

## 2 November 2026: Production authorised media and 50 MB rollout

Changed deployment/configuration and current launch records (LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, STORAGE_ACCESS_REVIEW.md, LAUNCH_API_ACCESS_MATRIX.md, LAUNCH_SECURITY_REVIEW.md, UPDATE_LOG.md). PR #68 merged as ff15719f; primary Production deployment dpl_5DUjouXJFu6ueiEuXwBgSkMHx6xW Ready at www.song-room.live. Verified compatible serving against Production before making song-images and song-files private; audio bucket now 52428800 bytes, global 50 MB/spend cap preserved. No migration, new variables, dependency or Production file mutation. Scoped live public/owner-private playback/artwork/seek, Range and anonymous denials pass. Old public artwork/audio URLs return 400 in tested region. 25 songs/23 delivered images loaded; private first Play advances; bounded error scan zero. Physical phone and actual boundary upload acceptance remain staging evidence. B23/B24/B25 released in recorded scope; broader L5 remains open. Rollback/coverage/cache limits are in Storage review.

## 2 November 2026: B26 malformed comment input repair candidate

Changed app/api/threads/create/route.ts, app/api/threads/reply/route.ts, app/api/public/song/[songId]/comments/route.ts, tests/api-access-boundaries.test.mjs and launch/backlog/security records. Reject unreadable/non-object payloads and unexpected field types; thread timestamps must be finite, nonnegative and round into the verified Postgres integer range. Auth checks, canonical access, valid rounding, replies, honeypot and existing public-comment throttle remain covered. Twenty regression cases fail on old source; 281 total tests, TypeScript and focused lint pass after repair. No actual comments/emails/invites, schema/variables or provider configuration changed. Hosted verification pending. S4 durable-limit follow-up remains open separately.

## 2 November 2026: B26 Production verification and S4 proposed guardrails

Updated launch checklist, backlog, security review and API matrix. PR #69 merged as 1ff2727a; primary deployment dpl_9TMhrEvBcWFypnDY7td9ARFSbt9G Ready/live. 281 Node tests/TypeScript/focused lint and four PR checks pass; browser CI 30/10 skipped. Nine Preview and nine Production no-write probes pass. No real comments/invites/notifications sent and no migration/env/provider/quota change. B26 complete in scope. S4 durable rates are proposed to the user and inactive pending input; dashboard/bootstrap/sign-in reads stay outside that proposal. Rollback can retain private media settings with prior compatible 083c1fad deployment.


## 2026-11-02: Approved durable comment and invitation API limits

Goal: preserve the agreed usage limits across server instances and block concurrent invitation resends before provider calls. Added rolling, hashed, service-role-only database counters and atomic workspace/recipient reservations. New mutationRateLimit helper gates private thread create/reply, public comment POST and workspace invitation POST; invalid invite JSON now returns 400. Reads and playback are unchanged.

Changed files: lib/mutationRateLimit.ts; app/api/threads/create/route.ts; app/api/threads/reply/route.ts; app/api/public/song/[songId]/comments/route.ts; app/api/workspace/invites/route.ts; tests/api-access-boundaries.test.mjs; tests/mutation-rate-limit.test.mjs; supabase/migrations/20261102143515_durable_mutation_rate_limits.sql; companion rollback and supabase/tests/mutation_rate_limits_probe.sql; LAUNCH_CHECKLIST.md; PRODUCT_BACKLOG.md; LAUNCH_SECURITY_REVIEW.md; UPDATE_LOG.md.

Local checks: 307 Node tests, TypeScript and focused lint pass. Staging SQL budgets/permissions/expiry and ten concurrent requests pass, with synthetic limiter metadata removed. No real invitation/notification send. Code local, staging database installed; Preview/Production app rollout pending. Existing direct member INSERT policies, feedback concurrency and bootstrap setup remain explicit S4 gaps. Rollback app before optional limiter removal; keep private media settings. See LAUNCH_CHECKLIST.md.


## 2026-11-02: Shared API-limit Production release checkpoint

PR #70 merged as 1352dd8c; primary Production dpl_3gZwUK8rRnpYGodCdi9LQuo3nVQZ Ready/live. Installed and verified additive limiter migration in both environments before app rollout. 307 Node tests, TypeScript/focused lint, all four PR checks and browser 30 passed/10 skipped. Hosted staging five synthetic comments accepted/sixth 429; GET remains available; fixtures removed. Eight Production no-write checks pass; bounded error/fatal scans empty. No real invitation/notification sends, Production comment writes, env/provider or billing changes. Direct-database private INSERT, feedback concurrency and bootstrap setup remain S4 review items.

Updated LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, LAUNCH_API_ACCESS_MATRIX.md and UPDATE_LOG.md with verified release evidence, migration ledger equivalents and rollback. Restore previous compatible 7d5a0494 app before optional limiter removal. No action required from the user.


## 2026-11-02: Close direct private comment INSERT bypass candidate

Goal: make the approved comment API limits effective against direct client writes. Candidate revokes only client INSERT on comments/comment_threads, preserving service-role writes, existing RLS and all non-INSERT privileges. Added guarded migration, exact observed-grant rollback, rollback-only role/creation/read probe and SQL composer. No application/UI/env change.

Changed: supabase/migrations/20261102145804_restrict_private_comment_inserts.sql; matching supabase/rollback file; supabase/tests/comment_write_boundary_probe.sql; scripts/compose-comment-write-boundary-probe.mjs; LAUNCH_CHECKLIST.md; PRODUCT_BACKLOG.md; LAUNCH_SECURITY_REVIEW.md; UPDATE_LOG.md.

Verified: fifteen baseline/candidate checks pass in both environments, fifteen rollback-mode checks pass on staging, 307 Node tests and focused lint pass. Synthetic content/memberships roll back; no emails/audio/provider side effects. Installation/release pending. Existing S4 extended; no duplicate backlog item. Database rollback, not app rollback, restores these grants.


## 2026-11-02: Direct private-comment write boundary Production verification

PR #71 merged as 0565f64b. Permission migration installed on staging and Production; client table/column INSERT denied and existing service-role writes preserved. Fifteen installed checks pass in each database; baseline/candidate/rollback modes also pass in both. Existing RLS and non-INSERT grants unchanged; no fixture workspaces/songs remain. Both Security Advisors have zero errors/warnings. 307 Node tests, focused lint and all four PR checks pass; browser 30 passed/10 skipped. Preview private signed-out checks and eight live no-write checks pass. No real emails/notifications/audio created; no app/env/billing/Storage change required.

Updated LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, LAUNCH_API_ACCESS_MATRIX.md and UPDATE_LOG.md with release/rollback evidence and migration ledger equivalents. S4 remains open for feedback/bootstrap and wider review. Database rollback restores grants; app rollback alone doesn't. No action required from the user.

Merged-source primary Production deployment dpl_3ouZssw5wcb3ruUE6ZuQ49TNQ9uQ is Ready/aliased to www.song-room.live at 0565f64b. Post-build signed-out private checks pass and bounded error/fatal scans are empty.


## 2026-11-02: Atomic feedback rate-limit candidate

Goal: preserve the existing five/hour feedback policy under simultaneous requests and prevent saving after quota-check failure. Hosted old-route staging test saved ten of ten simultaneous submissions; all synthetic rows removed. Database trigger now locks/counts/saves in one transaction using existing feedback history, with no new counter table or secret. API uses trusted visitor IP and maps throttles to 429/Retry-After without raw error leakage.

Changed: app/api/feedback/route.ts; tests/api-access-boundaries.test.mjs; supabase/migrations/20261102162535_atomic_feedback_rate_limit.sql; matching rollback; supabase/tests/feedback_rate_limit_probe.sql; scripts/compose-feedback-rate-limit-probe.mjs; LAUNCH_CHECKLIST.md; PRODUCT_BACKLOG.md; LAUNCH_SECURITY_REVIEW.md; UPDATE_LOG.md.

Verified 326 Node tests, TypeScript, focused lint and eight SQL cases in staging baseline/candidate/rollback/installed and Production candidate. Staging migration installed; new hosted race/Production pending. No real feedback retained or email/provider calls. Rollback restores old app before optionally removing trigger, otherwise quota would disappear. Existing S4 extended; no duplicate backlog.


## 2026-11-02: Atomic feedback limit Production release

PR #72 merged as f9581734; primary Production dpl_EhdHroGorkNpavmv2Wo83cR8EPtD Ready/live. Trigger installed/verified before app in both environments. Old-route hosted staging race saved ten of ten; fixed route saves five and returns five 429 with Retry-After. Database confirmed counts; all synthetic feedback removed, zero fixtures both environments. Existing history remains quota ledger; failed reads/constraints save nothing. Eight installed SQL cases per environment, 326 Node tests, TypeScript/lint, all four PR checks, browser 30 passed/10 skipped and eight live no-write probes pass. Both Advisors zero errors/warnings; bounded release logs empty. No real feedback retained, email/provider/env/billing/Storage change.

Updated LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, LAUNCH_API_ACCESS_MATRIX.md and UPDATE_LOG.md with release evidence, ledger mapping and rollback order. Restore old route before optionally dropping trigger; normally keep it. Next S4 review: concurrent new-account setup. No action required from the user.


## 2026-11-02: B27 initial workspace creation candidate and staging verification

Goal: prevent duplicate default workspaces from stale first-request membership snapshots and prevent orphan accounts when owner insertion fails. Baseline real bootstrap under controlled I/O creates six from six requests and leaves an orphan on failure. PR #73/4be9c48c replaces only the no-membership creation block with an atomic service-only RPC; other read/profile/workspace selection and referral rules preserved.

Changed app/candidate files: lib/bootstrapAccount.ts; tests/bootstrap-account.test.mjs; supabase/migrations/20261102165139_atomic_initial_workspace.sql; companion rollback; supabase/tests/initial_workspace_probe.sql; scripts/compose-initial-workspace-probe.mjs. Updated LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, LAUNCH_API_ACCESS_MATRIX.md and UPDATE_LOG.md for B27 status/evidence.

340 Node tests, TypeScript/focused lint pass. Staging RPC installed/source-verified, 14 SQL checks pass; same candidate tests roll back on Production. Fifteen staging rollback checks pass. Passwordless fixture identities/workspaces exist only within rolled-back transactions; zero remain; no Auth API/email/provider call. Staging Advisor zero errors/warnings. Preview/CI building and fresh browser signup acceptance pending; code complete, not Production complete. Production RPC absent and app unchanged. Restore old app before optional RPC removal. Next: finish Preview checks and fresh staging signup/confirmation/first dashboard, then release candidate after acceptance.


## 2026-11-02: B27 Preview ready; fresh-account acceptance pending

Primary Preview Ready at 4be9c48c; all four PR checks, 340 Node tests, TypeScript/lint and browser 30 passed/10 skipped pass. Existing Google user reaches selected member workspace/five songs. Signed-out bootstrap 401, staging ref verified, bounded error/fatal logs empty. Google-only fresh signup in a private window remains user acceptance; no email flags/provider changes. Updated LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md and UPDATE_LOG.md with exact test link/result instructions. Production app/RPC unchanged; code PR #73 stays unmerged pending acceptance. No fixture identities/workspaces remain.


## 2026-11-02: B27 user acceptance and Production migration

User reports both staging signup/reload tests passed; new staging account has one workspace and one correct owner membership. Production RPC installed/source-verified; all 14 installed SQL checks pass, fixture users/workspaces zero and Advisor zero errors/warnings. PR #73 merged as ce346868. App rollout building; live checks pending. Updated LAUNCH_CHECKLIST.md and UPDATE_LOG.md with acceptance evidence. No private test email recorded. App rollback must precede optional RPC removal.


## 2026-11-02: B27 Production complete after user acceptance

User reports both staged signup/reload tests passed. Verified Free plan, one workspace, one membership and correct owner link. Production RPC installed/source-verified before app; 14 installed SQL checks pass, no fixture users/workspaces, Advisor zero errors/warnings. PR #73 merged as ce346868, primary Production dpl_F19sdasWwV17Qt6den32dWjPh1s5 Ready/live. 340 Node tests, TypeScript/lint, four PR checks and browser 30 passed/10 skipped. Live no-write bootstrap/dashboard 401, login 200 and same-origin bootstrap redirect checks pass; bounded error/fatal scans empty. Actual new signup accepted on staging, not replayed on Production.

Updated LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, LAUNCH_API_ACCESS_MATRIX.md and UPDATE_LOG.md with release, acceptance, migration equivalents and rollback. Restore compatible 6269735c app before optional RPC removal. Existing user data isn't cleaned up/deduplicated. B27 complete; wider L5/S4 remain open. No action required from the user.


## 2026-11-02: B28 public Data API permission boundary

Goal: prevent raw anonymous song/version reads from bypassing the existing latest-finalized public projection. Confirmed with synthetic rollback-only fixtures in both environments.

Changed files: permission migration and matching rollback `20261102220823_restrict_anonymous_raw_song_reads.sql`, `supabase/tests/public_data_boundary_probe.sql`, `scripts/compose-public-data-boundary-probe.mjs`, `tests/api-access-boundaries.test.mjs` and current launch/security/backlog records. No application UI or public sharing semantics changed.

Verification: 342 Node tests, focused lint, both-environment baseline/candidate/rollback SQL checks. Installation/live verification pending; not Production complete.

B28 staging checkpoint, 2 November: migration installed as ledger 20261102222009 (source 20261102220823). All 14 installed SQL cases pass, zero fixtures remain. Actual anonymous REST reads now return 401/42501 for both tables; existing comments denial is unchanged. Public API payloads match baseline, public pages/embeds return 200, audio redirect 307/Range 206 and artwork 200. Advisor has zero errors/warnings. Production remains unchanged pending CI/release.


B28 Production database release, 2 November: PR #74/6288e354 merged, 342 Node tests/focused lint/four PR checks and browser 30 passed/10 skipped. Reviewed migration source 20261102220823 installed as staging 20261102222009 and Production 20261102222433. Installed 14-case probes pass in both environments, alongside baseline16/candidate14/rollback16. Anonymous raw REST denied; public song/playlist/comments payloads match baseline; pages/embeds/audio Range/artwork pass; authenticated history preserved; zero retained fixture workspaces. Advisors zero errors/warnings; bounded Production error/fatal scan empty. Primary merged-source deployment dpl_Dh7UyB4o7sokRPmdcK22mfH8B1aB is Ready/live; no app logic/env/provider change. Companion SQL rollback restores only old anon SELECT and reopens exposure. Broader L5 remains open.


## 2026-11-02: B29 safe settings/billing errors and access verification

Changed files: profile/settings, settings/summary and billing activate/checkout/portal route handlers; api-access-boundaries runtime test harness/tests; launch backlog/matrix/review records. Goal: keep unexpected internal exception text out of browser responses while preserving existing access and billing behaviour. Existing generic fallback strings replace exception echo only. No schema/provider/env changes.

Eight runtime regression cases fail before the change. 377 Node tests and TypeScript pass; focused lint zero errors with one existing checkout unused-import warning. Access tests cover signed-out methods, non-owner billing denial, canonical scope, masked own referrals, owner-only settings invites, foreign/unpaid activation and valid owner customer selection using fake provider I/O. Hosted/Preview/release verification pending.


B29 release, 2 November: PR #75/25b96370 primary dpl_7LpTJNzBYxxj6VgfDb9tYMeesAsy Ready/live. 377 Node tests/TypeScript/focused lint (one existing warning), four PR checks and browser 30 passed/10 skipped. Twelve hosted signed-out checks pass on exact-head Preview and released Production; provider/success tests use fake I/O. No live plan/payment/settings mutations. Error/fatal release scan empty. No external action remains; app rollback can restore previous 6288e354 deployment, retaining B28 database boundary. Broader L5 remains open.


## 2026-11-02: S7 production dependency audit gate

Changed `.github/workflows/browser-accessibility.yml` to run `npm audit --omit=dev --audit-level=moderate` after the existing clean install. Goal: surface dependency regressions on pull requests and stop the existing quality job for moderate/high/critical production advisories or an unavailable audit. No schedule, dependency upgrade, provider/env change or additional service. Existing Vercel prebuild already runs Node tests.

The exact audit command exits zero locally with four reported low issues and zero moderate/high/critical. These are the existing Resend/render/html-to-text/deepmerge chain; no forced breaking upgrade attempted. Hosted CI execution pending. Monitoring/retention and broader L5 remain open.


S7 audit-gate release, 2 November: PR #76/9ee73d83 merged, exact audit command passes in GitHub CI 41539277781 (four low, zero moderate/high/critical); browser30/skip10 and all four PR checks pass. Primary dpl_8SrzygQCYuX6o1wcWo33hC6xSHjJ Ready/live; login/bootstrap/public-song probes pass. Only workflow/records changed; no package upgrade or scheduled work. Updated API matrix and current checklist with 63/63 hosted signed-out methods in both environments, preserving the remaining authenticated-role gap and browser restoration/B30 approval requests.


## 2026-11-03: Approved credential classification and scoped staged roles

Changed external configuration: type-only Config-to-Secret conversion of the three approved primary-project entries, preserving values/scopes; no code, schema, provider, credential rotation or permission expansion. Changed files: current checklist, product backlog, security review, API access matrix and this log. Goal: prevent future readback of existing credentials and resume recorded L5 role checks.

Each metadata read-back passes; Production dpl_FAvY4Fbm9Mdt28jZ6EZc9VXXLvBw/d3e505cd and Preview dpl_9ZSL6A7stxJtpEKKv7G1kjEi5AKp/d2238ac8 Ready. Both environments pass public projections/pages/media and twelve signed-out method checks; bounded logs empty. No real email or positive legacy password replay. Scoped owner/member/unrelated-song Chrome checks pass on existing compatible staging; isolated fixture cleanup verified, original owner membership intact. Final browser restoration blocked by extension suspension/policy, awaiting active normal staging tab. Retain Secret classification during compatible app rollback; L5 remains open.


## 2026-11-03: B31 safe server diagnostics and CSP redaction

Changed files: lib/safeErrorDetails.ts; 59 existing server route/helper logger call sites; app/api/csp-report/route.ts; tests/server-log-safety.test.mjs, bootstrap-account.test.mjs and critical-contracts.test.mjs; current launch/security/backlog records. Goal: keep exception attachments and URL capability data out of new application diagnostics while retaining fixed context, known operational codes and HTTP status.

Changes are logging-only plus CSP diagnostic normalization. No app success/error response, auth, billing, storage, schema, environment or provider logic altered. Three before-change tests fail; fixed 387 Node tests/TypeScript pass, lint zero errors/five pre-existing warnings. Helper does not invoke getters/custom serialization and fails safely. CI/Preview/release pending; historical logs untouched and S5/S7 review still open.


3 November release checkpoint: B31/PR #77/6ba2c817 primary dpl_C1VQK62tyWRy8ZDiZhTjCf7uyZrx Ready/live. 387 Node tests, TypeScript/lint zero errors/five pre-existing warnings, four PR checks and browser30/skip10 pass. Exact-head Preview and Production public/media projections and twelve signed-out checks pass. Benign CSP204 controls found in actual unfiltered request logs with origins only; warning-only filters missed level-warn records. Production27 retrieved records/zero error-fatal; no real secrets/emails or historical log changes. B30 Secret scopes reread intact; original owner/empty staging dashboard visibly restored and fixtures absent. User accepts Hobby one-hour logs and release-time checks for beta, no paid/recurring setup; revisit at L8. S6 and beta S7 exit conditions met, remaining S2-S5 stay open. Rollback prior ffef2c7b app, retaining B28/B30 boundaries.


## 2026-11-03: B32 core account write-boundary candidate

Changed files: migration/rollback 20261103090300_restrict_client_account_writes.sql; supabase/tests/account_write_boundary_probe.sql; scripts/compose-account-write-boundary-probe.mjs; tests/api-access-boundaries.test.mjs; current checklist/backlog/security review. Goal: stop raw client plan/Stripe/account-lifecycle changes outside canonical server controls. No field, policy, user plan or provider/env change.

Both-environment rollback-only role proofs reproduce the original issue. Baseline16/candidate19/rollback16 cases pass in each; service provisioning/settings/billing/default Free and other privileges are preserved. 390 Node tests and focused lint pass. Permanent migration, actual isolated staging owner save and release pending. App revert alone won't restore grants; companion down SQL reopens old client mutation permissions.


B32 staging checkpoint, 3 November: migration source20261103090300 installed as20261103091520;19 installed role checks pass, other grants/policies/read access preserved. Client REST zero-ID read200/empty and PATCH401/42501. Source f619e508 PR #78/four green checks, browser30/skip10, local390 tests/lint pass. One isolated Free owner fixture retained for actual name Save acceptance; no songs or Stripe fields. User has exact checklist steps; extension-suspended URL blocked browser action, no bypass/session extraction. Production permission migration and fixture cleanup pending acceptance. Existing real users/plans unchanged.


B32 Production release, 3 November: user owner-name save accepted; stored fixture name/Free/null Stripe verified, fixture/member cleanup complete. Source20261103090300 installed as staging20261103091520/Production20261103094603;19 installed role cases in both DBs pass, with prior baseline16/candidate19/rollback16. Raw client account PATCH401/42501, zero-ID read200/empty. App signed-out/public/media and post-build login/bootstrap/song checks pass; Advisor zero errors/warnings, nine existing INFO. PR #78/b77a7b66 merged126825bf, primary dpl_BfL9iReAvUBWFemGQaXa9aFvT23W Ready/live;390 Node tests/lint/four exact-head checks pass. No account/plan/provider changes or outstanding user actions. SQL rollback restores old client account mutations and reopens the gap; app rollback alone doesn't undo it. Remaining S2-S5 review stays open.


## 2026-11-03: B33 safe client failure messages

Replace raw unexpected exceptions with existing fixed fallback text in 32 catch paths across 26 API route files. Invite-provider failures and missing mail configuration now retain the invite and offer the same manual-copy warning without provider/configuration internals; rejection diagnostics use the existing safe projection. No success/status/access/data-flow change.

Changed files: app/api actions, dashboard, invites, songs, tasks, threads, versions, workspace and workspaces route files; tests/api-access-boundaries.test.mjs; LAUNCH_CHECKLIST.md; PRODUCT_BACKLOG.md; LAUNCH_SECURITY_REVIEW.md; UPDATE_LOG.md.

Verified locally: 425 tests pass including original synthetic leak regressions, provider rejection with retained invite, non-Error thrown values and preserved public-invite response state. TypeScript passes; focused lint zero errors/four existing warnings. CI and hosted rollout pending. No migration/configuration, real send or billing operation. Cleared only this worktree's ignored generated Next cache after host disk pressure interrupted a shell command; no source or user data removed.


B33 Production complete, 3 November: PR #79/d6ad7f1c merged98f4132f, primary dpl_F65yxwCvh5dPtLMFE6rc8Q7Lf8LG Ready/live www alias. 425 Node tests/TypeScript and focused lint zero errors/four existing warnings; four CI checks/browser30/skip10 pass. Preview and Production63 signed-out methods each pass; public JSON unchanged, pages/artwork/audio redirect and range checks pass. Bounded Production scan50 records/zero error-fatal. No real email, migration/configuration/dependency or billing change. Fake-provider leak regressions tested locally, not injected into hosted providers. App rollback to prior ed5329c2 retains existing account permissions and Secret types. Remaining validation/function/membership review stays open; no user action.


## 2026-11-03: B34 membership boundary review candidate

Goal: close L5/S2/S3 direct membership mutations that bypass owner-only server controls. Confirmed owner/admin role insertion and owner deletion in rolled-back synthetic fixtures in both environments.

Changed files: LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, UPDATE_LOG.md, tests/api-access-boundaries.test.mjs, scripts/compose-membership-write-boundary-probe.mjs, supabase/tests/membership_write_boundary_probe.sql, supabase/migrations/20261103154727_restrict_client_membership_writes.sql and matching supabase/rollback SQL.

Candidate removes only client membership mutation grants; preserves canonical server writes, reads, policies and data. SQL baseline21/candidate23/rollback21 pass in both environments; seven actual-handler cases cover owner-only removal and scope guards. No persistent database change; security-boundary approval and installed/hosted acceptance remain.

Local verification: all 433 Node tests pass, focused ESLint passes and git diff whitespace checks pass. No application TypeScript logic changed; no build or new hosted browser journey claimed.


### B34 approved installation checkpoint, 3 November 2026

User approved B34. Migration source20261103154727 installed on staging ledger20261103161024, Production20261103161305. Installed23, bootstrap14 and canonical-invite4 checks pass in each environment. Added supabase/tests/membership_server_journey_probe.sql for actual invite acceptance/replay/mismatch and server removal regression checks. All synthetic transaction rows roll back. Existing signed-in staging settings/member reads pass; disposable fixture member removed through owner UI, owner retained; original workspace restored and guarded fixture cleanup confirmed. Zero fixture accounts/invites remain. No provider email, payment, Storage or real membership mutation. Seven Production login/signed-out HTTP checks pass. PR #80/cbe475aa had four green checks, 433 local tests and focused lint pass. App source unchanged; no deploy needed to enforce grants. Repository closeout pending.

Production owner writes and new provider-delivered invitation journeys weren't exercised. Companion rollback restores observed client grants, reopening the gap; application rollback cannot restore grants. Broader S2/S3 and L5 remain In progress.


## 2026-11-03: B35 accepted-invite replay repair candidate

Goal: preserve an owner's member removal when a former member reuses an accepted invitation. Found the RPC's accepted-recipient retry branch explicitly reinserts missing memberships. Candidate removes this insertion and returns existing already_used for missing members, retaining current-member retry and fresh owner-issued re-invites.

Changed files: LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, UPDATE_LOG.md, tests/api-access-boundaries.test.mjs, scripts/compose-invite-replay-boundary-probe.mjs, supabase/tests/invite_replay_boundary_probe.sql, supabase/migrations/20261103162107_prevent_accepted_invite_membership_restore.sql and matching supabase/rollback SQL.

Verification: baseline11/candidate11/rollback11 pass in both databases, always rolled back; zero fixtures and original body hash verified. All437 Node tests and focused lint pass. No application handler or permanent database change. Security-boundary approval required before staging installation and installed/hosted acceptance; rollback restores original function and reopens gap.


### B35 approved Production installation, 3 November 2026

User approved B35. Reviewed0828e58b/PR #81 passed four checks. Source migration20261103162107 installed as staging20261103170224 and Production20261103170410; both function hashes460ec500c96eded2a8d09f69bf3e77e5 match. Installed11 replay, membership23 and bootstrap14 cases pass in each environment. Existing437 local tests/focused lint pass; no application source change.

Actual staging accept/remove/stale-accept flow passed: first invitation accepted, one disposable member created; guarded SQL removed only that synthetic membership; second pending browser copy's POST returned existing already-accepted error and did not restore membership. Only owner remained. Refresh restored original COris owner dashboard. Guarded cleanup deleted the one fixture invite, owner link and account; zero matching accounts remain. No provider emails, payments, Storage, new Auth users or real membership changes. Five Production login/signed-out HTTP checks pass. Both security advisors zero ERROR/WARN with nine existing INFO notices. Production signed-in positive journey wasn't repeated.

B35 Production complete in this scope. No app deployment needed for database enforcement. Rollback matching SQL restores original function and reopens the gap; app rollback alone can't undo function changes. Broader L5/S2/S3 remain open.


## 2026-11-03: B36 song/version write boundary candidate

Goal: keep song/version mutations behind existing canonical upload, owner and accounting controls. Confirmed direct client writes bypass these controls in rolled-back fixtures in both environments. Prepared a narrow song/version client-I/U/D revoke with matching rollback, preserving member reads, RLS, server and unrelated grants/data. No hosted permission or application implementation change.

Changed files: LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, LAUNCH_API_ACCESS_MATRIX.md, UPDATE_LOG.md, tests/api-access-boundaries.test.mjs, scripts/compose-song-version-write-boundary-probe.mjs, supabase/tests/song_version_write_boundary_probe.sql, supabase/migrations/20261103171426_restrict_client_song_version_writes.sql and matching supabase/rollback SQL.

Verification: baseline40/candidate40/rollback40 pass both DBs; real RPC workspace/accounting checks included. Fourteen new actual-handler boundary/whitelist cases; all 451 Node tests and focused lint pass. Zero fixtures and unchanged original grants/policies verified. No Storage/email/payment/Auth/real content mutations. Permanent installation requires security-boundary approval and staging canonical upload/edit/delete acceptance; rollback reopens the bypass.


### B36 approved Production installation, 3 November 2026

User approved B36. Source migration20261103171426 installed as staging20261103191138 and Production20261103191415. Installed40 pass each environment; reads, policies and server writes preserved; client mutation denied. Security advisors zero ERROR/WARN, nine existing INFO. Reviewed6d94da6c/PR #82 passed four checks; existing451 local tests/focused lint pass.

Actual staging owner app acceptance passed: generated 2-second WAV creates disposable song, finalizes88244 bytes, with version size=Storage object size=account counter. Song rename and version-label edit read back correctly. Playback reached2 seconds/error null and ended paused. Owner app deletion removed song/version/Storage object and restored counter0; original empty workspace visible. No real content, membership, Auth user, email or payment mutation. Eleven safe Production login/signed-out/public checks pass, including song/listen/artwork200 and one-byte audio Range206. An initial missing-title probe correctly returned400; corrected valid-shaped unauthenticated request returned401. No fresh Production positive write or physical-device acceptance claimed.

B36 Production complete in this scope; no app implementation/deployment needed for grant enforcement. Matching SQL rollback restores observed grants and reopens bypass; application rollback alone can't restore permissions. Broader L5/S2/S3 remain open.


## 2026-11-03: B37 collaboration context/author boundary candidate

Goal: keep related collaboration mutations behind canonical parent/workspace/identity checks. Confirmed direct-write bypasses for actions, song tasks, playlist entries and private comment/thread attribution in rolled-back synthetic probes. Prepared one five-table grant restriction with exact rollback preserving previous private comment INSERT denial. No app implementation or persistent database change.

Changed files: LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, LAUNCH_API_ACCESS_MATRIX.md, UPDATE_LOG.md, tests/api-access-boundaries.test.mjs, scripts/compose-collaboration-write-boundary-probe.mjs, supabase/tests/collaboration_write_boundary_probe.sql, supabase/migrations/20261103194256_restrict_client_collaboration_writes.sql and matching supabase/rollback SQL.

Verification: baseline81/candidate81/rollback81 each DB, actual server CRUD and scoped reads included; sixteen new real-handler boundary cases, all 467 Node tests/focused lint pass. Six existing relationship mismatch counts zero; zero fixtures and original grants/policy hashes verified. No real content/provider email/Auth/payment/Storage change. Approval and installed/staged canonical acceptance remain.


### B37 approved Production installation, 3 November 2026

User approved B37. Source20261103194256 installed staging20261103211609/Production20261103212159. Installed81 pass both DBs, preserving reads, server CRUD, RLS and B26 client comment INSERT denial. Security advisors zero ERROR/WARN, nine existing INFO. Candidatecb879571/PR #83 had four green checks; existing467 local tests/focused lint pass; no app implementation change.

Actual staging owner flow passes: comment/reply, source-linked action create/resolve, task create/complete, playlist create/name and two-song add/reorder/remove. Stored creator/source/resolved version/status/order read back correctly. Workspace had only the actor; deployed env snapshot has no forced notification-recipient override. No provider delivery tested. Vercel connector environment read403 recovered via authorized read-only CLI; no config/security changes. Fixtures used no audio objects; missing-audio state was expected.

Guarded cleanup removed fixture playlist and two songs plus dependent version/thread/comments/action/task. All fixture counts zero, original storage0; original empty COris owner dashboard restored visibly. No real content/membership/Auth/payment/credential mutation. Production16 safe signed-out/public checks pass. No Production positive write or email journey claimed. B37 Production complete in scope; SQL rollback restores original grants and reopens context/attribution gaps while preserving earlier comment INSERT restrictions. App rollback cannot undo SQL. L5/S2/S3 remain In progress.


## 2026-11-03: remaining identity/profile review and B38 legacy billing candidate

Goal: reconcile remaining account/profile/billing access and prevent client forgery of server-owned legacy billing records without changing actual plan/Stripe flows. Found legacy owner/admin writes on two empty, runtime-unused tables; candidate revokes only their client I/U/D with exact rollback. Profile/preferences, legacy theme workspace RLS and current Auth identity verification checks pass; no app implementation change.

Changed files: LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, LAUNCH_API_ACCESS_MATRIX.md, UPDATE_LOG.md, tests/current-user-boundary.test.mjs, scripts/compose-remaining-account-access-probe.mjs, supabase/tests/remaining_account_access_probe.sql, supabase/migrations/20261103221242_restrict_client_legacy_billing_writes.sql and matching supabase/rollback SQL.

Verification: baseline84/candidate84/rollback84 pass both DBs; four new real-helper identity cases; all471 Node tests and focused lint pass. Read-only full inventory25 RLS tables/no public views/no client-callable public definers; zero synthetic fixture rows and unchanged original grants/policies verified. No real account, Stripe, Auth API, email, Storage or payment changes. Approval required for permanent grant installation; S2/S3 stay In progress.


## 2026-11-04: approved B38 installed in staging and Production

Changed files: LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, LAUNCH_API_ACCESS_MATRIX.md, UPDATE_LOG.md. Recorded approved legacy billing-table permission rollout and live verification. Installed84 pass each environment; staging Workspace/Free plan reads preserved; Production signed-out billing denial checks pass. No app implementation or payment changes. Zero fixtures remain; advisor warnings/errors zero. Matching SQL rollback restores grants and reopens legacy-record forgery; application rollback alone does not undo permissions. PR84 source/evidence merge follows CI.


## 2026-11-04: close application function-body review

Changed files: supabase/tests/function_security_inventory.sql, LAUNCH_SECURITY_REVIEW.md, LAUNCH_CHECKLIST.md, UPDATE_LOG.md. Goal: replace the remaining function-body placeholder with bounded, reproducible evidence. Reviewed19 live application functions including private membership helpers and server-only privileged mutation RPCs; definitions and role grants match both DBs. Read-only drift query passes19 checks each, without invoking any function or writing data. No app/schema/config changes and no new defect confirmed. S3 policy/table coverage reconciliation and S2/S4/S5 stay open. Source/document revert is sufficient rollback.


## 2026-11-04: B39 playlist-header workspace boundary candidate

Changed files: LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, LAUNCH_API_ACCESS_MATRIX.md, UPDATE_LOG.md, scripts/compose-playlist-write-boundary-probe.mjs, supabase/tests/playlist_write_boundary_probe.sql, supabase/migrations/20261104100000_restrict_client_playlist_writes.sql and matching rollback SQL. Goal: preserve playlist/song same-workspace linkage by routing header writes through canonical server handlers. Confirmed raw client header transfer can expose a foreign song link/metadata path; no current real mismatches. Candidate only revokes playlist client I/U/D. Baseline26/candidate25/rollback26 pass each DB,471 local tests/focused lint/whitespace pass, zero fixtures and restored original grants/policies verified. No permanent change; approval required for installation. Rollback restores observed grants and reopens bypass; SQL enforcement won't require app deployment.


## 2026-11-04: approved B39 Production rollout and S3 database review exit

Changed files: LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, LAUNCH_API_ACCESS_MATRIX.md, UPDATE_LOG.md, supabase/tests/table_security_inventory.sql. Goal: enforce canonical playlist ownership/linkage and close database review with complete table coverage. User approved exact B39 migration; installed25 pass staging/Production. Actual staged playlist create/rename/share/draft/add/reorder/remove and stored fields pass, all fixtures removed. No delete UI; service SQL DELETE covered. Five Production no-write HTTP checks pass. Security advisors zero ERROR/WARN, nine intentional INFO. Read-only table29 pass each environment;19 application function review and existing behavioural probes complete S3 scope. S2/S4/S5 stay open. SQL rollback restores grants/reopens bypass; no app deployment needed for enforcement. Added official-source model/effort recommendations and automatic independent-continuation preference. No application implementation change.


## 2026-11-04: B40 collaboration validation and remaining abuse inventory

Changed files: lib/collaborationInput.ts; app/api/actions/create/route.ts; app/api/actions/[actionId]/route.ts; app/api/tasks/create/route.ts; app/api/tasks/[taskId]/route.ts; app/api/tasks/reorder/route.ts; tests/api-access-boundaries.test.mjs; LAUNCH_CHECKLIST.md; PRODUCT_BACKLOG.md; LAUNCH_SECURITY_REVIEW.md; UPDATE_LOG.md. Goal: return400 for malformed collaboration input, reject invalid typed fields/timestamps and report reorder database failure accurately.35 failures reproduced before fix;44 new/all515 tests pass; TypeScript/focused lint/whitespace clean. Application-only, hosted acceptance pending; rollback prior4e8a2750 code retaining B39 SQL. Also recorded read-only live provider CAPTCHA/rate settings and bounded S4 coverage/remaining limits. No provider settings or live data changed for this review.


## 2026-11-04: restore email/password staging access for B40 acceptance

Changed files: LAUNCH_CHECKLIST.md, EMAIL_PASSWORD_STAGING_ROLLOUT.md, PRODUCT_BACKLOG.md, UPDATE_LOG.md. Goal: reuse existing plus-address staging accounts on tested B40 code. Rebuilt the established email-staging Preview with inherited environment and source7284fae5; Ready dpl_H9gAkTGS5G6PiNoD9rftSuK156XS serves the existing CAPTCHA-allowed hostname. Verified source/alias/target, email readiness, staging project, empty login400 and visible fields. Automated Turnstile300030 prevents full login acceptance; user test required. No app code, environment variable, secret, provider setting, branch history or Production change; no credential submission/mail. Rollback alias to dpl_EtDYXsoE9t3YUpxUmpBvD1VHtowT, retaining email configuration. Whitespace check passes; runtime515 tests/four CI checks already pass on deployed source. No repeat app tests for documentation-only changes.


## 2026-11-04: prepare isolated email-member acceptance and verify hosted outsider reads

Changed files: LAUNCH_API_ACCESS_MATRIX.md, PRODUCT_BACKLOG.md, LAUNCH_CHECKLIST.md, UPDATE_LOG.md. Goal: test real password-account cross-workspace boundaries without touching existing workspaces. User login passed; canonical actor and original workspace baseline verified. Four actual outsider song/version/task/thread projections deny access with no fixture title. Guarded temporary Member link added only to disposable B40 account, no invitation/mail. Chrome extension panel blocks next browser action, so member view and drag order require user acceptance. B40 is still Preview/unmerged; fixture retained for that test. No app source, provider settings, Auth identity, real workspace, plan or billing modification. Documentation-only whitespace verification; no repeat runtime tests.


## 2026-11-04: B40 user acceptance, hosted read revocation and fixture cleanup

Changed files: LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_API_ACCESS_MATRIX.md, LAUNCH_SECURITY_REVIEW.md, UPDATE_LOG.md. User member-view/reorder acceptance passes; DB verifies B0/A1. Four member reads succeed, then four same-session reads deny after removing only fixture membership, supplementing four prior outsider denials. Original workspace/Owner role restored; all account/member/song/version/thread/comment/action/task fixture counts0 and original plan/storage/Stripe/membership baseline preserved. No real content, Auth identity, email/payment/Storage operation. App source unchanged since tested7284fae5; final documentation CI precedes routine PR87 release. Rollback prior4e8a2750 retaining B39 grants. Remaining S2/S4/S5 stay open.


## 2026-11-04: B40 Production verified; B41 metadata validation candidate

Changed files: nine song/version/playlist/profile/invite route files, tests/api-access-boundaries.test.mjs, LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, UPDATE_LOG.md. B40/PR87 merge613a1426 primary dpl_BCGgcjLmtjcATiUaFuKpE17wpkRJ verified Ready/www; seven safe live checks and preserved email readiness, zero fixtures. B41 goal: reject malformed/oversize metadata and invalid reorder lists before writes, stop reporting reorder success on DB failure.44 pre-fix failures in two batches;66 new/all581 tests, TypeScript and lint0errors/one pre-existing warning, whitespace pass. Shared16KiB reader reused; valid defaults/null clears and permissions unchanged. No migration/provider/config/auth change. Preview acceptance pending; rollback app to613a1426 retaining DB grants. Partial serial reorder writes remain a recorded limit.


## 2026-11-04: B41 Preview handoff, accepted S4 beta scope and B15 verification

Changed files: LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, UPDATE_LOG.md. B41 exact3ff0656c Preview Ready on original email/CAPTCHA hostname; staging project, ten signed-out malformed methods401, invalid invite404 and readiness verified. Browser URL policy prevented current-frame reload; isolated two-song Owner fixture prepared for user playlist acceptance, no real content/provider/Storage/plan change. B41 remains unmerged/Preview only. User accepted recorded S4 limits for current beta; mark that scope Done and revisit at L8, no new quotas/settings. Independent B15 read-only check finds apex canonical URLs against www redirects/sitemap and blog trailing-slash redirect; existing L7 alignment remains pending, no SEO change made. Documentation-only whitespace check; no repeated runtime suite.


## 2026-11-04: B41 Production verified and B15 canonical URL alignment

Changed files: public/marketing.html, public/blog/index.html, four article HTML files, scripts/generate-seo-article.mjs, app/sitemap.ts, LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md, LAUNCH_SECURITY_REVIEW.md, UPDATE_LOG.md. B41 user acceptance/DB B0-A1 verified, all fixture counts0 and original workspace preserved; PR88 merge1d8fe5a7 primary dpl_3ENwd7uEfZYkDqxHt3QcudGteQXy Ready/www, ten signed-out mutation methods401/public/auth reads pass. B15 goal: match public canonical/OG/structured URLs and generator default to www; normalize blog sitemap/canonical path to /blog. Six heads/eight JSON-LD blocks/nine sitemap URLs checked, exact content preservation, syntax/lint/whitespace pass. No content/date/provider/API-generation/domain/env/auth/billing changes; hosted metadata verification pending. Rollback prior1d8fe5a7 app, no migration. Added explicit proposed S2/S5 beta evidence limits; approval pending and stage rows remain open.

## 2026-11-04: L5 beta exit accepted and B15 Preview verified

Changed LAUNCH_CHECKLIST.md, LAUNCH_SECURITY_REVIEW.md and LAUNCH_API_ACCESS_MATRIX.md to record explicit user acceptance of S2/S5 limits and L5 beta exit. Pending hosted permutations remain unperformed; consolidated device/payment/notification/performance checks carry to L6. Six B15 Preview pages200 with aligned canonical/OG/Article metadata and nine sitemap URLs verified; four CI checks pass. Production release pending. Routine reconciliation suits Luna Low; performance diagnosis is assigned Sol Medium in the model plan.

## 2026-11-04: B15 live verification and L6 empty-workspace baseline

Changed LAUNCH_CHECKLIST.md, PRODUCT_BACKLOG.md and UPDATE_LOG.md to close B15 in verified Production scope and start B17-B19 measurement. Exact primary deployment0eb8b70c/www verified; six canonical pages, nine sitemap URLs and two redirects pass. Three empty staging dashboard runs1663.5-1944.9ms; representative song/artwork test awaits user fixtures. No performance source change or claimed improvement. Rollback B15 application to1d8fe5a7 if needed.

## 2026-11-04: populated dashboard and song baseline

Changed DASHBOARD_PERFORMANCE_REVIEW.md and LAUNCH_CHECKLIST.md to record B17-B19 measurement conditions, three two-song dashboard timings1.69-2.20s and first version core initialization2.73s. Identify auth/bootstrap and loading-state leads without claiming a verified cause or improvement. No application code changed. Actual tab-return check requested from user; prepared songs retained. Documentation whitespace checked; no code tests needed.

## 2026-11-04: B18 keep loaded song cards during refresh

Changed app/dashboard/page.tsx, DASHBOARD_PERFORMANCE_REVIEW.md and LAUNCH_CHECKLIST.md. Actual staging tab return reproduced two loaded songs being hidden by the loading branch during canonical refresh. Gate the placeholder on an empty song list so existing cards/artwork stay mounted. Initial empty loading and existing refresh data flow remain. No fetch/auth/cache TTL/schema change. All581 existing Node tests and TypeScript pass, dashboard lint0errors/10 existing warnings, whitespace passes. Staging comparison pending; not Production complete.

## 2026-11-04: B18 scoped Production completion and B19 joined lookup

Changed app/api/versions/[versionId]/route.ts and tests/api-access-boundaries.test.mjs, plus LAUNCH_CHECKLIST.md/DASHBOARD_PERFORMANCE_REVIEW.md/UPDATE_LOG.md. Remove one sequential version-parent database round trip through existing FK relation; preserve workspace/object authorization and exclude joined-only data from response. Shared GET/PATCH read helper only; no write/business-rule/schema change. Four new cases, two pre-fix failures/all585 tests pass; TypeScript/focused lint/whitespace pass. FK checked both DBs and staging read-only equivalent plan0.210ms; HTTP after-change timing pending.

B18 PR91/f189c38b Production complete in refresh-display scope after user staging pass and exact www deployment/source checks. Full B18 lifecycle matrix remains open. Rollback B19 tof189c38b; B18 to61537fc1. No external configuration/migration.

## 2026-11-04: B19 hosted comparison and audio handoff

Changed DASHBOARD_PERFORMANCE_REVIEW.md/LAUNCH_CHECKLIST.md and corrected tests/api-access-boundaries.test.mjs fixture to preserve the existing nullable version account_id field. Four focused cases pass; app source unchanged since all585/TypeScript/lint pass. Exact staging source/alias, version payload200 and joined-only field exclusion verified. Three core samples1.94-2.93s overlap2.00-3.69s before; no universal speed claim. Browser security blocked follow-up after Play entered Loading; user playback/pause confirmation requested. No workaround or Production B19 release.

## 2026-11-04: B19 audio acceptance and Production completion

Changed LAUNCH_CHECKLIST.md, DASHBOARD_PERFORMANCE_REVIEW.md, PRODUCT_BACKLOG.md and UPDATE_LOG.md to record explicit audio pass, paused0:08/4:19 observation, PR92/b0542d48 primary Production release and six safe live checks. Final four CI checks pass; scoped join fix Production complete, broader B19 criteria open. Rollbackf189c38b, no migration/configuration. B17 staging artwork44,817/42,928 bytes; representative Production workspace requested before diagnosing original delay. No new app changes.

## 2026-11-04: B17 representative baseline and region proposal

Changed B17_FUNCTION_REGION_REVIEW.md, DASHBOARD_PERFORMANCE_REVIEW.md and LAUNCH_CHECKLIST.md. Measured normal25-song Production workspace read-only: three content-visible samples3.72-4.45s; server identity/member reads dominate, assembly under6ms. Verified primary Vercel iad1 vs Production DB eu-west-1. Prepared exact primary-only Dublin setting payload, staged rollout gates and iad1 rollback; no configuration/schema change applied. Project configuration approval pending under AGENTS.md. Vercel Functions skill/current official region docs used.

## 2026-11-04: approved primary region experiment and independent B20 audit

Changed B17_FUNCTION_REGION_REVIEW.md, LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md to record staged-rollout approval and exact Vercel setting/readback. Duplicate legacy/current field request rejected400 with no change; current-field-only update succeeds, both aliases dub1 and other resources unchanged. Existing Production still b0542d48/iad1; protected Preview dpl_6S8gUybaC7fP7CuptP4RHii4UHsV buildingdub1. Rollback modern region field toiad1 and prior deployment. No secret/env/schema/plan changes.

B20 read-only source and trigger audit finds no upload email path/0 noninternal version triggers both DBs; comment mail and dashboard activity are separate. External provider/delivery remains unverified. No messages sent or notifications activated.

## 2026-11-04: Dublin Preview ready, browser acceptance pending

Changed B17_FUNCTION_REGION_REVIEW.md and LAUNCH_CHECKLIST.md with Ready protected Preview/source/alias/dub1 verification and four safe server probes plus unchanged staging email config. Runtime headers confirm dub1. Browser extension UI blocks positive measurement, so specific user song/artwork/play-pause test requested. Project default is dub1 but existing Production remains b0542d48/iad1; PR93 merge/redeployment held. No claimed speed gain or Production-region completion.

## 2026-11-04: staged Dublin pass and Production crossover

Changed B17_FUNCTION_REGION_REVIEW.md, DASHBOARD_PERFORMANCE_REVIEW.md, LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md. User staging pass; three0.309-0.363s dashboard samples. Approved primary dub1 Production release at exact b0542d48; auth/public checks and one-byte public media206 pass. Initial Production samples2.19-5.56s prompted safeguard restore toiad1; control3.20-6.73s reproduces approximately2s provider profile/member origin stalls. Returned to tested dub1 deployment dpl_8gBeW82QBbWxGmeruVr8dJNA6UwL/defaults, source/www/dub1 and unchanged resource fields verified. B17 remains open; no consistent-latency or field-wide speed claim.

Signed-in25-song dashboard and normal song page visually verified without edits or Production playback. No schema/permission/env/plan change. Previous iad1 dpl_9QJjHQh86P4Rrfi5nXE9gfW3S2vJ remains rollback. User perception/device acceptance and provider-origin diagnosis remain follow-ups.

## 2026-11-04: Production perception accepted and physical-device test prepared

Changed DASHBOARD_PERFORMANCE_REVIEW.md, B17_FUNCTION_REGION_REVIEW.md, LAUNCH_CHECKLIST.md and new LAUNCH_DEVICE_ACCEPTANCE.md. User reports Production feels much faster and more responsive. Keep provider-origin tails open and distinguish qualitative feedback from a device/playback pass. Verified PR93 docs-only7d1e2ae0 live/dub1; application unchanged. Inspected existing native resume/Media Session paths and prepared a concrete four-step physical-device check; no hardware outcome claimed. No app/schema/configuration changes; documentation whitespace checked.

## 2026-11-04: record first mobile playback result and B42

Changed PRODUCT_BACKLOG.md, LAUNCH_DEVICE_ACCEPTANCE.md and LAUNCH_CHECKLIST.md. User confirms iPhone17 Pro Max/Chrome: audio/seek/background/pause/return worked, but first locked Pause changes only lock-screen metadata to an outside track. No unintended audio starts. Log B42 as L6 device follow-up with unconfirmed cause, not a silently added blocker. Inspected first-gesture/native/WaveSurfer session handling and W3C routing; identified timing leads without a speculative app patch. Same-phone Safari comparison next. No code/schema/configuration change; documentation whitespace checked.

## 2026-11-04: B42 Safari comparison and independent player control

Changed PRODUCT_BACKLOG.md, LAUNCH_DEVICE_ACCEPTANCE.md and LAUNCH_CHECKLIST.md. Record same metadata-only pause handoff in Safari on iPhone17 Pro Max, followed by media-card dismissal; no audio or blank app page. Distinguish cross-browser reproduction from proof of a platform cause. Inspected official Google plain-audio Media Session example and prepared an independent same-phone control test. No app patch or claimed fix; documentation whitespace checked.

## 2026-11-04: B42 reproduced in independent native-audio control

Changed PRODUCT_BACKLOG.md, LAUNCH_DEVICE_ACCEPTANCE.md and LAUNCH_CHECKLIST.md. Official Google demo reproduces initial unrelated title/artwork handoff after Pause without audio; its card persists after wake whereas Song Room Safari cleared it. Preserve that difference. Classify as monitored platform/UI behaviour with no demonstrated app-specific playback defect; no speculative app patch. Chrome/iPhone requested audio flow remains reported functional with metadata limitation; broader L6/device contexts remain open. Documentation whitespace checked.

## 2026-11-05: B42 follow-up correction and scoped L6 link pass

Changed LAUNCH_DEVICE_ACCEPTANCE.md, PRODUCT_BACKLOG.md and LAUNCH_CHECKLIST.md. Preserve the user's correction: independent Google player artwork also disappears after a later wake, after about one second. No app-specific playback defect established or application code changed. Record read-only Production link checks:14 public destinations resolve, no missing static fragment targets, four protected routes redirect to login, signup intent survives redirects and robots references canonical sitemap. Dynamic/private/external links remain outside this pass. Documentation diff checked; no runtime tests required.

## 2026-11-05: L6 isolated payment handoff prepared

Changed LAUNCH_CHECKLIST.md. Verified the named staging workspace starts Free with no Stripe customer/subscription, then opened an unsubmitted Pro monthly Checkout. Stripe visibly shows Sandbox and £9/month, with a cs_test session and return link to the staging alias. No payment or plan change submitted; test customer/session creation is expected. Successful payment, webhook delivery/reconciliation and cancellation remain unverified. User handoff required for the interactive test; no live payment/card details requested.

## 2026-11-05: Sandbox payment activation verified; webhook gap recorded

Changed LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md. User payment passed; staging database and dashboard confirm Pro, linked subscription and two preserved songs. Sandbox portal confirms paid £9 monthly invoice. Prepared cancellation review, not submitted: access remains until5 December2026 if cancelled. Preview variable-name inventory lacks STRIPE_WEBHOOK_SECRET and webhook ledger is empty; B43 keeps background reconciliation unverified rather than treating checkout-return activation as webhook proof. No app/configuration change or live transaction. Documentation diff checked.

## 2026-11-05: Sandbox cancellation user pass and delivery prerequisites

Changed LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md. User cancellation passed; independently reopened Sandbox portal confirms cancellation scheduled5 December2026. Read-only staging database/dashboard recheck confirms Pro linkage and two songs retained. End-of-period access is expected; automatic downgrade remains unverified. Read-only project metadata shows protected Preview and an unsigned endpoint probe returns401. Keep B43 open for isolated signing-secret and protection-compatible delivery configuration; no app or service settings changed. Documentation diff checked.

Staging desktop keyboard follow-up also changed LAUNCH_DEVICE_ACCEPTANCE.md: verified feedback-dialog initial focus, backward/forward focus wrap, Escape close and launcher focus restoration. No submission or data mutation. Wider accessibility/device acceptance remains open.

## L6 sharing baseline and device availability

Updated LAUNCH_CHECKLIST.md to record 457 passing local contract tests, read-only Production playlist and embed probes, and the outstanding physical iPad check. Hosted revocation remains open.

## L6 hosted playlist revocation

Updated LAUNCH_CHECKLIST.md with staging publication and revocation results for an empty playlist. Verified the public API, listener and embed after switching to Draft.

## 2026-11-06 audio revocation verification

Updated LAUNCH_CHECKLIST.md with hosted staging evidence for fresh audio denial and continued access through a previously issued storage URL. The synthetic fixture remains private.

## 2026-11-06 hosted form validation

Updated LAUNCH_CHECKLIST.md with staging rejection results for feedback, public comments and signup. Verified the signup origin guard separately from field validation.

## 2026-11-06 launch evidence reconciliation

Updated LAUNCH_CHECKLIST.md with prior hosted auth and membership evidence, current local browser results, and the article metadata mismatch found during L7 review.

## Production Google acceptance and B11 metadata

Updated LAUNCH_CHECKLIST.md with the user-confirmed fresh Google sign-in. Corrected the canonical, Open Graph and Article URLs in public/blog/a-practical-remote-songwriting-workflow.html on the unpublished PR #12 branch. Verified the three replacements and checked the diff.

## B11 article publication preparation

Updated the remote songwriting article and app/sitemap.ts. Replaced the publishing note with links to the versioning and feedback guides and added the article to the sitemap. Both target files exist.

## 2026-11-08 L7 publication and homepage evidence

Updated LAUNCH_CHECKLIST.md with the Production article release verification, six homepage performance samples, and the scoped marketing image audit.

## 2026-11-08 homepage lock-screen captions

Updated public/marketing.html. Two screenshots of lock-screen playback had captions about notifications. The captions now describe playback and the alt text identifies what each screenshot shows.

## B13 homepage FAQ

Updated public/marketing.html with a short FAQ covering Free, accepted audio uploads and playlist sharing. The answers follow the existing plan, upload and embed rules.

## 2026-11-08 homepage Production verification and launch evidence

Updated LAUNCH_CHECKLIST.md with the live FAQ and lock-screen image checks, L7 closeout and the open limits for the wider-launch decision.

## 2026-11-08 B20 controlled delivery evidence

Updated LAUNCH_CHECKLIST.md. The approved staging upload finalized v2, Resend accepted one allowlisted message, and the inbox received the link to the correct version. Restored the staging alias and removed the two temporary variables and test deployment. Also recorded B44's protected unsigned probe and the proposed isolated B43 verification route.

## 2026-11-08 isolated Stripe webhook acceptance

Updated LAUNCH_CHECKLIST.md with the genuine Stripe Test mode update, expiry, downgrade and duplicate replay results on B44 Preview. Removed the temporary deployment configuration and confirmed fixture cleanup. Persistent webhook delivery remains open.

## B44 Stripe subscription lifecycle guard

Updated app/api/stripe/webhook/route.ts, tests/api-access-boundaries.test.mjs, PRODUCT_BACKLOG.md and LAUNCH_CHECKLIST.md. A signed stale event could change the plan linked to a replacement subscription. Update and deletion events now check the linked subscription ID as part of the write. Local signed fixtures cover old and current subscriptions.

Staging ledger probe verified initial claim, duplicate suppression, retry after failure and final processed state. The probe rolled back and left zero fixture rows. Protected Preview rejects unsigned requests with HTTP 400. Actual Sandbox forwarding and expiry are still open.

## 2026-11-08 B44 Production verification

Updated LAUNCH_CHECKLIST.md with the approved rollout of the linked-subscription guard, live deployment verification, unsigned and invalid signature smoke checks, and the application rollback route.

## B20 default-off version upload notification candidate

Updated app/api/versions/[versionId]/finalize/route.ts, lib/versionUploadNotifications.ts, tests/api-access-boundaries.test.mjs and LAUNCH_CHECKLIST.md. Schedule a separate workspace-member email after the first successful finalization of a new version. Added fake-provider checks for repeat finalization, recipient scope, Preview allowlisting and the canonical version link. Documented the isolated rollout and the delivery retry limit.

## 2026-11-08 B20 dormant release and provider timing follow-up

Updated LAUNCH_CHECKLIST.md with the live B20 deployment, disabled sending gate and Production smoke results. Updated B17_FUNCTION_REGION_REVIEW.md with the bounded Production provider timing aggregate.

## 2026-11-09 B20 Production activation

Updated LAUNCH_CHECKLIST.md with the approved email switch, verified Production deployment and rollback route. First real upload delivery remains pending.


## 2026-11-09 B45 version page session check recovery

Updated app/songs/[id]/versions/[versionId]/page.tsx, tests/browser/song-player.spec.mjs, PRODUCT_BACKLOG.md and LAUNCH_CHECKLIST.md. A version can finalize successfully while the next page times out checking identity. The version page now offers Retry for bootstrap failures and keeps the return-link login redirect for an explicit 401. The checklist records the first Production B20 submission and pending inbox verification.

## 2026-11-09 B45 Production verification

Updated LAUNCH_CHECKLIST.md with the live deployment, checks and rollback. The user can verify the original saved version and its notification without uploading another file.

## 2026-11-09 B20 Production inbox confirmation

Updated LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md. The uploader confirmed the Production email arrived and opened the correct saved version. The B45 link check passed, with playback still open.

## 2026-11-09 B43 Sandbox endpoint inventory

Updated LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md. Stripe and Vercel metadata show the connected TrackFlow Sandbox endpoint targets the Production alias. Staging delivery remains open.

## 2026-11-09 B45 Production playback confirmation

Updated LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md. The uploader confirmed the saved version played in Production, closing the B45 acceptance check.

## 2026-11-09 B43 staging webhook proposal

Updated PRODUCT_BACKLOG.md and LAUNCH_CHECKLIST.md with a proposed staging-only Stripe webhook deployment, verified protection boundary, acceptance checks and rollback. Deployment configuration approval is open.

## 2026-11-09 B43 local endpoint verification

Draft PR #123 adds staging-webhook/app/api/stripe/webhook/route.ts, scripts/package-staging-webhook.mjs and access-boundary tests. The standalone build and signed local update, expiry and replay passed against a mock database. Updated LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md with the approved scope, local evidence and hosted rollout prerequisites.

## 2026-11-09 B43 Stripe Test mode verification

Updated LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md with the verified Test mode account, scheduled cancellation and destination inventory. Recorded draft PR #123 browser CI and the HTTPS destination prerequisite.


## 2026-11-09 B46 public accessibility

Updated app/trust/page.tsx, public/blog/styles.css and tests/browser/public-accessibility.spec.mjs. Trust headings now fit narrow screens with fallback fonts. Blog labels use a lighter muted color so small text clears the contrast threshold. Recorded the live baseline in LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md.

## 2026-11-09 B46 Production verification

Updated LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md with the live deployment and the 15 passing public browser checks for the Trust page and blog.


## 2026-11-09 B47 workspace switcher accessibility

Updated components/WorkspaceSwitcher.tsx, components/WorkspaceSwitcher.module.css, the version page and browser fixtures. The switcher scrolls long lists, restores focus after Escape and uses brighter labels and visible focus rings. Recorded the reproduced failures and local verification in LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md.

## 2026-11-09 B47 Production verification

Updated LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md with the verified rollout, signed-out smoke checks and rollback.

## 2026-11-09 B10 dependency and workflow review

Updated LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md with the eight PR dispositions, default-branch workflow evidence and production dependency audit.

## 2026-11-09 B10 workflow update candidate

Draft PR #132 changes three action pins in .github/workflows/generate-seo-article.yml on the default branch. YAML and diff checks passed. The current schedule and script inputs are preserved.

## 2026-11-09 Branded new-version email (email standard v2)

Rebuilt the new-version email in lib/versionUploadNotifications.ts with the shared TSR shell in lib/emailTemplates.ts. It names the song, version, label, uploader, status, previous version, notes and workspace, and has one red "Listen to Version N" button and a plain-text twin. Added a 30-day song-only email artwork capability (lib/emailArtworkAccess.ts, app/api/media/email-artwork/route.ts, public/marketing-assets/email-artwork-fallback.png). Expired, replaced or removed artwork gets the brand fallback tile. Recipients now exclude the uploader, passed from the authenticated finalize route because created_by_user_id is not recorded, and respect owner-only notification mode like comment emails (lib/versionUploadRecipients.ts). Tests: tests/version-upload-email.test.mjs and the updated version email boundary test. Wireframe: wireframes/email-system-v2.html on main.

## 2026-11-09 B10 browser test tooling

Updated package.json and package-lock.json to pin Playwright 1.64.1 and axe-core 4.14.0. The focused update separates browser and accessibility testing from the Supabase upgrade in PR #59. Updated LAUNCH_CHECKLIST.md with the split.

## 2026-11-09 B10 browser tooling release verification

Updated LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md with the browser suite, Production smoke checks and rollback for PR #134.

## 2026-11-09 New-version email keeps its dark look in Gmail on iPhone

Updated lib/emailTemplates.ts so Gmail's iPhone dark mode no longer flips the email to white. Fills are painted as background images, borders are 1px painted cells, and light text sits in Gmail-only blend layers that undo the inversion. Songs without artwork use the Song Room tile image instead of initials, because Gmail would recolour dark initials. Other clients render as before. Tests: tests/version-upload-email.test.mjs.

## 2026-11-09 Comment, reply and invite emails restyled (email standard v2)

Moved the new comment, reply and workspace invite emails onto the shared Song Room email shell in lib/emailTemplates.ts (buildThreadEmail, buildInviteEmail), with the same Gmail dark-mode protection as the new-version email. Comment and reply emails show the song card with artwork, version and playhead time, and replies quote the comment that opened the thread. The invite email says Song Room instead of the old "Song Review" name and has no notification-settings link. Shared the 30-day email artwork link builder in lib/emailArtworkUrl.ts. Wired in lib/threadNotifications.ts and app/api/workspace/invites/route.ts. Tests: tests/thread-invite-email.test.mjs.

## 2026-11-09 Branded Supabase Auth email templates (email standard v2)

Added buildAuthTemplate to lib/emailTemplates.ts and generated supabase/auth-email-templates/ (confirm_signup, reset_password, reauthentication, password_changed, plus subjects.tsv) with scripts/build-auth-email-templates.mjs. They keep the tested link contracts from EMAIL_PASSWORD_STAGING_ROLLOUT.md: token-hash signup and recovery links, the {{ .Token }} code and subject, and the Password changed warning with hello@song-room.live. The email shell's button is now optional for the code email. Hosted Supabase templates are not changed by this commit; they are pasted in the dashboard, into staging and Production together so they stay identical. Tests: tests/thread-invite-email.test.mjs checks the link contracts and that the committed files match the builder.

## 2026-11-09 B10 Supabase candidate verification

Updated LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md with PR #141, the local cookie refresh probe and protected Preview results. The runtime update is in draft pending a real staging sign-in.

## B10 Supabase dependency update and staging acceptance

Updated package.json and package-lock.json to pin Supabase SSR 0.12.7 and Supabase JS 2.118.0. The user confirmed staging sign-in and dashboard reload. Restored the previous staging deployment and recorded the result in LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md.

## 2026-11-09 B10 Supabase Production verification

Updated LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md with the live Supabase update, Production smoke checks and rollback.

## 2026-11-09 B10 scheduled workflow action update

PR #132 merged the three action updates in .github/workflows/generate-seo-article.yml on main. Verified the active workflow pins and recorded the pending scheduled run in LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md.


## 2026-11-10 B48 new song notifications

Updated app/api/versions/[versionId]/finalize/route.ts, lib/versionUploadNotifications.ts and lib/emailTemplates.ts. A newly finalized first version now sends the branded new-song email to current workspace members. Updated the upload boundary and email tests, LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md.

## 2026-11-10 B48 Production verification

Updated LAUNCH_CHECKLIST.md with the live new-song notification rollout, Production smoke checks and rollback.

## 2026-11-10 B10 Node support alignment

Updated package.json and package-lock.json to declare the tested Node 22 and 24 release lines and align Node types to the lower supported line. All 616 tests and typechecking passed on Node 22.18.0 and 24.14.0. Updated LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md.

## 2026-11-10 B10 Node support rollout verification

Updated LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md with the hosted checks, live Node 24 deployment and rollback for PR #148.

- 11 November 2026 — Updated the song-version player and player lifecycle tests to keep playable audio attached through waveform failures and recover browser-denied playback on a fresh tap. Recorded B49 in LAUNCH_CHECKLIST.md and PRODUCT_BACKLOG.md.

- 12 November 2026 — Recorded B49 Production playback acceptance in LAUNCH_CHECKLIST.md. The user reported a pass on iPhone Pro Max in Chrome and Safari. The original reporter’s device was unavailable. B17 dashboard latency remains open.

- 12 November 2026 — Updated dashboard identity resolution and account bootstrap to skip the dashboard profile write when the stored identity already matches. Updated LAUNCH_CHECKLIST.md with the B17 verification status.

- 12 November 2026 — Added B17 Production rollout and signed-in timing evidence to LAUNCH_CHECKLIST.md. The dashboard profile optimization is live. Intermittent delays remain measurable.

- 12 November 2026 — Added Supabase origin timing correlation for the slow B17 Production dashboard trace to LAUNCH_CHECKLIST.md.

- Added the B17 PostgreSQL execution statistics and their attribution limits to LAUNCH_CHECKLIST.md.

- Recorded the B17 provider contention check and its limits in LAUNCH_CHECKLIST.md.

- Added the B17 provider investigation handoff and observability limits to LAUNCH_CHECKLIST.md.

- 12 November 2026. Recorded Production playback acceptance on iPhone Pro Max in Chrome and Safari. The original reporter’s device was unavailable.

- Added the Supabase staging webhook adapter, packaging script and local smoke fixture for B43. Recorded the verification and rollout status in LAUNCH_CHECKLIST.md.

- 13 November 2026. Recorded the B43 hosted staging expiry and replay checks in LAUNCH_CHECKLIST.md.

- 13 November 2026. Reconciled the L6 acceptance and wider-launch tables in LAUNCH_CHECKLIST.md with hosted B43 billing evidence.

- 14 November 2026. Recorded hosted staging song upload, playback and comment verification in LAUNCH_CHECKLIST.md.

- 14 November 2026. Updated the version page and VersionCommentsPanel to restore focus to the comment opener on Cancel or Escape. Added desktop coverage in song-player.spec.mjs.

- 14 November 2026. Recorded Preview keyboard verification and confirmed the Production deployment for the comment focus fix in LAUNCH_CHECKLIST.md.

- Verified both timestamped comment focus paths in Production Chrome and updated LAUNCH_CHECKLIST.md.

- 14 November 2026. Updated LAUNCH_CHECKLIST.md with the repeat Production homepage measurements.

- 14 November 2026. Updated app/login/page.module.css and LAUNCH_CHECKLIST.md to address sign-in control contrast during the desktop entrance and on email button hover.

- 14 November 2026. Updated tests/browser/public-accessibility.spec.mjs to exercise both login configurations and recorded hosted verification in LAUNCH_CHECKLIST.md.

- Recorded the live sitemap link and fragment crawl in LAUNCH_CHECKLIST.md.

- Updated LAUNCH_CHECKLIST.md with the remaining L6 performance and device/access decisions for wider promotion.

- Recorded the 14 November B17 origin and PostgREST evidence in LAUNCH_CHECKLIST.md.

- Recorded the live signup and private route checks in LAUNCH_CHECKLIST.md.

- Recorded hosted player accessibility semantics in LAUNCH_CHECKLIST.md.

- Reconciled B35 and B40 hosted scope in LAUNCH_API_ACCESS_MATRIX.md and LAUNCH_CHECKLIST.md.

- Recorded staged billing visibility and remaining launch decisions in LAUNCH_CHECKLIST.md and LAUNCH_API_ACCESS_MATRIX.md.

- Recorded the L6 owner draft playlist check and local access suite result in LAUNCH_CHECKLIST.md.

- Recorded the hosted signed-out draft playlist checks in LAUNCH_CHECKLIST.md.

- Recorded the staging draft member access and revocation check in LAUNCH_CHECKLIST.md and LAUNCH_API_ACCESS_MATRIX.md.

- 14 November 2026: Updated `LAUNCH_CHECKLIST.md` with Supabase follow-up ticket SU-552619 for B17 dashboard latency. Provider diagnosis is pending.

- 15 November 2026: Recorded the live Production deployment and verified Ready rollback candidate in `LAUNCH_CHECKLIST.md` for L8.

- 15 November 2026: Reused the song version Share button in mobile navigation. Updated the version page and its stylesheet, `PRODUCT_BACKLOG.md`, and `LAUNCH_CHECKLIST.md` for B50.

- 15 November 2026: Recorded the user’s Production mobile share pass for B50 in `LAUNCH_CHECKLIST.md` and `PRODUCT_BACKLOG.md`.

- 15 November 2026: Added Vercel Speed Insights to the app (PR #179). Goal: collect real-user page-load timings for the dashboard and song pages before any B17/B19 speed fix. Change: measurement only, no app behaviour change. Files: `package.json`, `package-lock.json` (`@vercel/speed-insights` 2.0.0, exact pin), `app/layout.tsx` (`<SpeedInsights />`). Notes: Speed Insights enabled in the Vercel dashboard for song-review-app-v2. Production deployment dpl_CmALgPTgSpgVow7Qz1y9QKD1HgiY (91fe3bd) is Ready and its rendered layout includes the component. Duplicate Vercel Agent PR #180 was closed unmerged. The static marketing page is not covered.

- 15 November 2026: Made the dashboard and song page faster after the first load (PR #182, B18/B19/L6). Dashboard: on return it now shows the same user's cached songs for their last workspace immediately while the full refresh runs; the cache is keyed by user and workspace, cleared on sign-out and before a workspace switch, and its paint window is 30 minutes. Song page: new `GET /api/songs/:songId/versions/:versionId` checks the session once and loads the song, version and version list in parallel; comments, actions and tasks start at the same time. Files: `lib/dashboardScopeCache.ts`, `lib/versionPageReads.ts`, `app/dashboard/page.tsx`, `components/WorkspaceSwitcher.tsx`, `app/songs/[id]/versions/[versionId]/page.tsx`, the song and version API routes, and tests. Verified: 621 unit/access tests, browser suite in CI, and the user's Preview pass ("way better"). Merged as 49e7cd4 to Production.

- 15 November 2026: Fixed the dashboard stalling after a long-idle or suspended tab (PR #183, regression from PR #182). Cause: cached cards were painted with signed artwork links older than their 10-minute expiry, and each expired link triggered a full server session check, so about 26 checks ran at once and stalled the session check and song page. Change: `liveArtworkUrl()` in `lib/dashboardScopeCache.ts` drops expired links from the cached paint (dashboard songs and workspace image); placeholders show until the fresh response arrives. Files: `lib/dashboardScopeCache.ts`, `app/dashboard/page.tsx`, `tests/artwork-access.test.mjs`. Verified: 622 tests, CI, and the user's Preview pass after a suspended tab.

- 17 November 2026: Kept song version pages loading when Supabase Storage is slow (PR #184, B17/B19). Cause: the page checks the audio file exists by listing Storage; at 19:20 UTC Storage returned a 544 gateway timeout after 5.4s, which failed the whole combined version-page request ("This version did not finish loading / core timed out"). Change: `storageObjectExists()` in `lib/versionPageReads.ts` now stops after 3 seconds or on any storage error and treats the file as present; the audio route still checks the file at playback, and a confirmed missing file is still shown as missing. Files: `lib/versionPageReads.ts`, `tests/api-access-boundaries.test.mjs`. Verified: 627 tests, CI, and the user's Preview pass.

- 17 November 2026: Loaded the song version page with one session check instead of about seven (PR #185, B17/B19). Goal: lift the song page's Speed Insights score (55, against 79 for the dashboard). Cause: each visit fired about 7 requests (session, song/version, comments, actions, tasks, members, visualizer preference), and each one checked the session again with four database calls, roughly 50 calls per visit; Supabase logs showed simple queries slowing to 1–10s under those bursts. Change: `GET /api/songs/:songId/versions/:versionId` now also returns the identity plus comments, actions, tasks, members and the visualizer preference after one session check. Extras get 1.5s after the core reads, and anything missing is fetched from its own route, so an extra never fails the page. The threads, actions and tasks reads moved to `lib/versionPageExtras.ts` so the individual routes keep their access checks. Files: `lib/versionPageExtras.ts`, the combined, threads, actions-by-song and tasks routes, `app/songs/[id]/versions/[versionId]/page.tsx`, `tests/api-access-boundaries.test.mjs`, `tests/browser/song-player.spec.mjs`. Verified: 632 tests, browser suite and CI, and the user's Preview pass ("all seem to load pretty quickly").

- 17 November 2026 — Added lib/publicCors.mjs and tests/public-cors.test.mjs, and updated app/api/public/playlist/[id]/route.ts and app/api/media/audio/[versionId]/route.ts. A website listed in the new PUBLIC_EMBED_ORIGINS environment variable can now read a public playlist and play its audio from the browser, so the Polite Rebels site can use a Song Room playlist as its player. With the variable unset, responses are unchanged.

- 30 November 2026: Launch QA batch (PR #189, B17/B52/L6). Coris checked the Preview and confirmed all of it works.
  - What we were trying to achieve: cut the per-request database work behind the slow signed-in pages (B17), close the CI audit failure, fix accessibility on signed-in pages, and settle who can share songs publicly.
  - Changes:
    - B17: every signed-in request upserted the user's own `profiles` row, even when nothing changed. Production `pg_stat_statements` showed it as the busiest app write (5,537 calls, mean 26ms, max 7.9s), and parallel requests queued on that row's lock. `resolveCanonicalIdentity` now reads the profile first and only writes when the Google email, name or avatar changed. Sign-in still upserts.
    - Next.js 15.5.28 → 15.5.29 for three moderate advisories (GHSA-7qx7-33qx-rqx2, GHSA-f3mh-rxg3-f5g2, GHSA-pc58-hwjq-p385). These had started failing the `npm audit --omit=dev` CI gate.
    - B52: first axe WCAG 2.1 AA scan of the signed-in dashboard, song, settings, appearance, upload and playlists pages at desktop and phone widths. Fixed 19 low-contrast muted text styles (alpha raised to 0.58), 3 unlabelled colour inputs, and the workspace switcher and upload drop buttons, whose accessible names left out their visible text. New browser tests keep every page at zero violations.
    - Permissions (owner decision): turning a song's public link or public comments on or off, and deleting public listener comments, are now owner-only. Members get a 403 before any write, and the Share dialog disables those controls for them. Playlists stay open to members. Recorded in `PERMISSIONS_MODEL.md`.
    - `LAUNCH_CHECKLIST.md` reconciled to 30 November (15–17 Nov releases, API role audit, B52).
  - Files changed: `lib/canonicalIdentity.ts`, `tests/bootstrap-account.test.mjs`, `package.json`, `package-lock.json`, `tests/critical-contracts.test.mjs`, `app/dashboard/dashboard.module.css`, `app/playlists/playlists.module.css`, `app/settings/settings.module.css`, `app/settings/appearance/page.tsx`, `app/songs/[id]/versions/[versionId]/version.module.css`, `app/songs/[id]/versions/[versionId]/page.tsx`, `app/upload/page.tsx`, `app/upload/upload.module.css`, `components/WorkspaceSwitcher.tsx`, `components/WorkspaceSwitcher.module.css`, `app/api/songs/[songId]/visibility/route.ts`, `app/api/songs/[songId]/public-comments/[commentId]/route.ts`, `tests/api-access-boundaries.test.mjs`, `tests/browser/axe-helper.mjs`, `tests/browser/signed-in-accessibility.spec.mjs`, `tests/browser/song-player.spec.mjs`, `tests/browser/workspace-switcher.spec.mjs`, `PERMISSIONS_MODEL.md`, `LAUNCH_CHECKLIST.md`, `public-mvp-roadmap.md`.
  - Notes: 647 unit tests, `tsc`, `next build` and 56 browser tests pass. User Preview pass 30 Nov. After release, compare the profile upsert call count in `pg_stat_statements` and the song page Speed Insights score (55 on 17 Nov) to confirm the B17 effect. The Supabase tickets SU-550614/SU-552619 remain open. The hosted signed-in role matrix is still unperformed.

- 15 November 2026: Added the read-only B06 signup directory in `app/admin/signups/page.tsx` and exposed verified email status in `lib/currentUser.ts`.

- Added server-side signup search and preserved the query across directory pages in `app/admin/signups/page.tsx` for B06.

- Updated `tests/current-user-boundary.test.mjs` to verify email confirmation comes from the Auth user record for B06.

- 15 November 2026: Formatted B06 signups as one table row per account in `app/admin/signups/page.tsx` and `signups.module.css`.

- 30 November 2026: B06 owner signup alerts and six-month promotional Pro grants (PR #190, includes the #178 directory).
  - What changed:
    - New-account alert: the app owner gets one email per new Song Room account, sent only from Production and only by the request that created the profile (Resend idempotency key `owner-signup/<userId>`). It can be turned off with `OWNER_SIGNUP_ALERTS_ENABLED=false`.
    - `/admin/signups` shows a brand-red "Grant 6 months Pro" button beside each Free workspace that has no paid subscription. After confirmation, the database moves the workspace to Pro and records the grant in one transaction. The recipient gets a thank-you email once (key `promo-grant/<grantId>`), with a resend option if it fails.
    - A daily pg_cron job (`expire-promotional-grants`, 03:17 UTC) returns expired grants to Free unless the workspace now pays. The Stripe webhook restores promotional Pro when a paid subscription ends early, including on Stripe retries.
    - Database: migration `20261130160000_promotional_pro_grants.sql` (`promotional_grants` table and `grant_promotional_pro`, `expire_promotional_grants`, `restore_promotional_plan`, all service-role only). Applied to staging (functional test rolled back) and Production on 30 Nov.
  - Files changed: `lib/appOwner.ts`, `lib/ownerSignupAlert.ts`, `lib/promotionalGrants.ts`, `lib/bootstrapAccount.ts`, `app/admin/signups/page.tsx`, `app/admin/signups/GrantProButton.tsx`, `app/admin/signups/signups.module.css`, `app/api/admin/grants/route.ts`, `app/api/stripe/webhook/route.ts`, `supabase/migrations/20261130160000_promotional_pro_grants.sql`, `tests/owner-signup-alert.test.mjs`, `tests/promotional-grants.test.mjs`, `tests/bootstrap-account.test.mjs`, `tests/api-access-boundaries.test.mjs`, `tests/signup-directory-access.test.mjs`, `LAUNCH_CHECKLIST.md`, `public-mvp-roadmap.md`.
  - Notes: 676 unit tests, `tsc` and lint pass. User Preview check 30 Nov. The new-account alert is confirmed on the next real Production signup.

- 30 November 2026: Published the SEO guide "How Producers Can Manage Feedback and Revisions" (from #140) and kept blog SEO consistent (PR #191).
  - What changed:
    - New guide at `/blog/how-producers-can-manage-feedback-and-revisions.html`, listed first on the guides page.
    - The blog index canonical is `/blog` again, matching the sitemap and the B15 fix. The SEO generator now writes it that way, so future articles keep it.
    - `app/sitemap.ts` now lists every published guide from `seo/topics.json`, using its publish date as `lastModified`. New guides reach the sitemap without a manual edit.
  - Files changed: `public/blog/how-producers-can-manage-feedback-and-revisions.html`, `public/blog/index.html`, `seo/topics.json`, `scripts/generate-seo-article.mjs`, `app/sitemap.ts`, `tests/sitemap-blog.test.mjs`.
  - Notes: 678 unit tests and `tsc` pass. User Preview check 30 Nov.

- 30 November 2026: Made the Pro grant and new-signup alert emails readable (PR #192).
  - What changed:
    - Both emails now put each paragraph in the email shell's own table rows (`paragraphHtml`, now exported from `lib/emailTemplates.ts`), so the text uses the shell's light body colour instead of dark default text on the dark background.
    - The Pro grant email always loads its logo and links from `https://www.song-room.live`. Before, an email sent from a Preview deployment pointed at the login-protected Preview URL, so the logo was broken.
  - Files changed: `lib/emailTemplates.ts`, `lib/promotionalGrants.ts`, `lib/ownerSignupAlert.ts`, `tests/promotional-grants.test.mjs`, `tests/owner-signup-alert.test.mjs`.
  - Notes: 680 unit tests and `tsc` pass. User approved the rendered previews 30 Nov.

- 30 November 2026: Dependency updates (PR #181, Dependabot minor-and-patch group).
  - What changed: `@supabase/supabase-js` 2.118.0 → 2.119.0, `@vercel/speed-insights` → 2.1.0, `@eslint/eslintrc` → 3.3.7, `@playwright/test` → 1.65.1.
  - Files changed: `package.json`, `package-lock.json`.
  - Notes: CI green. User checked Google sign-in, dashboard and song loading, playback, commenting and sign-out on the Preview on 30 Nov. After merging with clone-clean, 684 unit tests and `tsc` pass.

- 30 November 2026: B16 typography fix: load the app's brand fonts and show Settings load failures (PR #193).
  - What changed:
    - DM Sans never loaded in the app. The Google Fonts `@import` in `styles/globals.css` came after other rules in the built stylesheet, so browsers ignored it and pages fell back to system fonts. DM Sans (300–700 plus italics) and Thunder are now self-hosted from `/public/marketing-assets/`. The missing 700 weight was added from `@fontsource/dm-sans` under the OFL. Thunder no longer loads from `raw.githubusercontent.com` on `main`.
    - Privacy, Terms and Trust dropped their own GitHub-hosted Thunder faces and ignored DM Sans imports. Settings, Upgrade and Identify headings asked for `'Outfit'`, which is never loaded, and now use DM Sans.
    - When `/api/settings/summary` fails, Settings now shows "Settings didn't load" with a Try again button instead of the member view.
    - B16 empty-state triage covered the dashboard, Playlists, Collaborators, Referrals and Settings at desktop and phone widths. No copy changes were needed.
  - Files changed: `styles/globals.css`, `public/marketing-assets/dm-sans-normal-700.woff2`, `app/privacy/page.tsx`, `app/terms/page.tsx`, `app/trust/page.tsx`, `app/settings/layout.tsx`, `app/settings/settings.module.css`, `app/upgrade/upgrade.module.css`, `app/identify/identify.module.css`, `tests/self-hosted-fonts.test.mjs`.
  - Notes: 684 unit tests, `tsc` and 34 browser accessibility tests pass. User checked the Preview on 30 Nov. Still open: login background images load from `raw.githubusercontent.com` on `main`.

- 30 November 2026: Serve the login background photos from the app and restore their crossfade (PR #194). GitHub Actions pins moved to v7 (PRs #33, #34).
  - What changed:
    - The sign-in page's six rotating background photos now come from `public/login-backgrounds/`. They used to load from `raw.githubusercontent.com` on the private tool's `main` branch.
    - The crossfade between photos had been broken since 13 August (`648019f`). Each new slide was mounted on top already at full opacity, so it replaced the old one instantly. The new slide now sits underneath and the previous one fades out over 2 seconds.
    - `actions/checkout` and `actions/setup-node` are now on v7 in both workflows.
  - Files changed: `app/login/page.tsx`, `public/login-backgrounds/person1.jpeg` to `person6.jpeg`, `tests/self-hosted-fonts.test.mjs`, `.github/workflows/browser-accessibility.yml`, `.github/workflows/generate-seo-article.yml`.
  - Notes: The new test, `tsc` and CI pass. Browser timing confirmed the old photo fades from 1 to 0 over about 2 seconds across consecutive changes. User checked the Preview on 30 Nov.

- 30 November 2026: B02: open a song without the double logo splash (PR #195).
  - What changed:
    - The user sent a screen recording of a Google sign-in on Production. Google's account screen took about 3 s and the dashboard about 2 s, which is fine.
    - The repeated loading was in opening a song. A black full-screen SONG/ROOM draw animation played twice back to back for about 4 s. The first came from `app/loading.tsx` during the route change. The second came from the version page's own loading state while `/api/songs/[id]/versions/[versionId]` loaded.
    - Both now render `VersionPageSkeleton`, a placeholder version of the song page's own layout, from a new route-level `loading.tsx` and the page's loading state.
    - The dashboard hands the clicked song's title and artwork to the skeleton through sessionStorage (`lib/songPreview.ts`). The handoff is used for the same song id only, expires after 5 minutes and accepts only `/api/media/artwork?` URLs, so the title and artwork show at once.
    - The underlying payload time is unchanged and is tracked under B17.
  - Files changed: `app/songs/[id]/versions/[versionId]/VersionPageSkeleton.tsx`, `app/songs/[id]/versions/[versionId]/versionSkeleton.module.css`, `app/songs/[id]/versions/[versionId]/loading.tsx`, `app/songs/[id]/versions/[versionId]/page.tsx`, `app/songs/[id]/versions/[versionId]/version.module.css`, `app/dashboard/page.tsx`, `lib/songPreview.ts`, `tests/version-page-loading.test.mjs`.
  - Notes: 687 unit tests, `tsc` and the song-player browser tests on desktop and mobile pass. User checked the Preview on 30 Nov ("Opening a song feels much faster").

- 30 November 2026: Show the band (workspace) name as the artist (PR #196).
  - What changed:
    - The song page used to hard-code "Polite Rebels", the owner's band, under the song title, so every user saw it. The lock-screen player did the same from the song page and the dashboard, with "Rebel HQ" as the album.
    - All of these now use the workspace name, which is the band name (set in Settings → Workspace). The lock-screen album is "Song Room".
    - New workspaces start with an automatic "<name>'s Workspace" name. That name is not shown as an artist (`lib/artistName.ts`) until the owner renames the workspace.
    - The workspace name field's placeholder is now "e.g. My band" instead of "Rebel HQ".
  - Files changed: `lib/artistName.ts`, `app/songs/[id]/versions/[versionId]/page.tsx`, `app/dashboard/page.tsx`, `app/settings/workspace/page.tsx`, `tests/no-hardcoded-artist.test.mjs`.
  - Notes: 690 unit tests, `tsc`, CI and the song-player and signed-in accessibility browser tests pass. The user renamed the test workspace on the Preview and confirmed the band name shows under the song title on 30 Nov. Production's workspace is already named "Polite Rebels".

- 30 November 2026: Link crawl, role audit and L8 go/no-go pack (docs only).
  - What changed:
    - Signed-in link crawl: all 98 link targets in the app code point at a real route, and 17 signed-in pages plus every link on them loaded (200) with a test owner account on a local server. Links that depend on real hosted data were not crawled.
    - Role audit in code: all 73 API route files checked. Every private route requires sign-in, owner-only and admin routes match PERMISSIONS_MODEL.md, and the access tests pass (436). The live staging matrix with throwaway accounts is still to run, because this session cannot reach staging.
    - Five routes added since 1 November were missing from the access inventory and are now listed: `/api/admin/grants`, `/api/media/artwork`, `/api/media/audio/[versionId]`, `/api/media/email-artwork` and `/api/songs/[songId]/versions/[versionId]`.
    - The L8 go/no-go pack (risks, rollback plan, support readiness and acceptances) is at https://claude.ai/artifact/XmwqNt2xHeAeiJiR92FWEx.
  - Files changed: `LAUNCH_API_ACCESS_MATRIX.md`, `LAUNCH_CHECKLIST.md`, `UPDATE_LOG.md`
  - Notes: No app code or database changed.

- 30 November 2026: Live staging role matrix (docs only).
  - What we were trying to achieve: prove with real signed-in accounts that members are blocked from owner-only routes, including the public sharing and public comment moderation that became owner-only today, while playlists stay open to members.
  - What changed:
    - Created a throwaway owner and member on staging with the service role (pre-confirmed, signed in by magic-link token, so no CAPTCHA). The member joined the owner's workspace.
    - Ran the app from clone-clean dc866e9 locally against the staging database, because the deployed Preview is behind Vercel sign-in.
    - 27/27 checks pass. Members get 403 on billing checkout/activate/portal, plan change, invites (list, send, revoke), member removal, song delete, public link and public comment toggles and public comment deletion, and the database is unchanged after each. Members can rename songs and create, edit, share and delete playlists. The owner can do all of the owner-only actions, a removed member is denied, and signed-out requests get 401.
    - Deleted the test users, workspaces, songs, comments and playlists, and checked nothing was left.
  - Files changed: `LAUNCH_API_ACCESS_MATRIX.md`, `LAUNCH_CHECKLIST.md`, `UPDATE_LOG.md`
  - Notes: No app code or database schema changed. Owner billing success paths were not called. The deployed Preview itself was not hit.


- 2 December 2026: Delete song versions from Choose version (B53, PR #201).
  - What we were trying to achieve: let a band remove a mistaken or superseded upload, so the version history only holds the versions they want.
  - What changed:
    - The Choose version dialog has a pencil button for the workspace owner (when a song has 2 or more versions). It switches to edit mode and shows ✕ on each version.
    - ✕ turns that row into an "Are you sure?" confirm that names the version and says how many comment threads go with it. Owner chose this over a hold-to-delete ring.
    - New owner-only `DELETE /api/versions/[versionId]` calls a new `delete_version_and_release_storage` database function. It refuses the song's last version, credits the audio bytes back to the workspace, deletes the version (its comment threads go with it) and returns the newest remaining version. The route then removes the audio file from Storage.
    - Deleting the open version, or opening an old link to a deleted one, moves to the newest version with a "Version deleted" note.
    - Version numbers are never reused mid-list; the next upload takes the highest number plus one, so deleting v7 and uploading again gives a new v7. The legacy upload fallback now does the same instead of count + 1.
    - Logged B54 (band delete permissions) as a think-it-through-later idea. Only owners can delete songs and versions for now.
  - Files changed: `supabase/migrations/20261202090000_delete_version_and_release_storage.sql`, `app/api/versions/[versionId]/route.ts`, `app/api/versions/create/route.ts`, `app/api/songs/[songId]/route.ts`, `lib/storageCleanup.ts`, `lib/versionPageReads.ts`, `app/songs/[id]/versions/[versionId]/page.tsx`, `app/songs/[id]/versions/[versionId]/version.module.css`, `tests/api-access-boundaries.test.mjs`, `tests/critical-contracts.test.mjs`, `PERMISSIONS_MODEL.md`, `PRODUCT_BACKLOG.md`, `LAUNCH_CHECKLIST.md`, `public-mvp-roadmap.md`, `UPDATE_LOG.md`
  - Notes: 699 unit tests and `tsc` pass. Database function installed on staging by the owner on 2 Dec (service-role only, checked). The owner deleted a version on the Preview and confirmed "That worked" on 2 Dec. Owner installed the Production database function on 2 Dec; checked service-role only.

- 2 December 2026: Support reply time in the homepage FAQ (PR #206).
  - What changed:
    - Added the FAQ question "How do I get help, and how quickly will you reply?". It points to the in-app bug icon and hello@song-room.live, and says we aim to reply within two working days, as agreed in the L8 go/no-go pack.
    - hello@song-room.live does not receive mail yet (Resend receiving is off and no forwarding is set up). Forwarding is a follow-up for the owner.
  - Files changed: `public/marketing.html`
  - Notes: Marketing page tests (9) and CI pass. User checked the Preview on 2 Dec ("Looks good").

- 2 December 2026: Database health check and hourly server-error alert emails (PR #209).
  - What changed:
    - New public `/api/health` route for uptime monitoring. It does one head-only read of `accounts` and returns only `{"status":"ok","database":"ok"}` (200) or `error` (503), never data or error details.
    - In Production, any server `console.error` and any uncaught request error (through `instrumentation.ts`) emails the owner. It sends at most one email per clock hour, using the hour as the Resend idempotency key so separate instances can't send duplicates. The email holds only a cleaned fixed log label, the time and a link to the Vercel error logs.
    - Switches: `SERVER_ERROR_ALERTS_ENABLED=false` or `EMAIL_NOTIFICATIONS_ENABLED=false` turn the alerts off. They never run on Preview or Development.
    - Part of the L8 monitoring conditions; UptimeRobot (set up by the owner on 2 Dec) checks the homepage, `/api/auth/email/config` and `/api/health`.
  - Files changed: `app/api/health/route.ts`, `lib/serverErrorAlert.ts`, `instrumentation.ts`, `tests/server-error-alert.test.mjs`, `LAUNCH_API_ACCESS_MATRIX.md`, `UPDATE_LOG.md`
  - Notes: 12 new tests and the full suite (711) pass; a failed provider submission is retried by a later error after 5 minutes, `tsc` passes, CI green. Preview `/api/health` returned ok against the staging database.

- 5 December 2026: Download the current version's audio from the song page (PR #211).
  - What we were trying to achieve: let band members save the audio file of the version they are listening to, without going into Storage.
  - What changed:
    - A ↓ button sits left of Change Version (same style, `aria-label` "Download the audio file for this version"). It shows whenever the version has a file, including songs with only one version.
    - Change Version and the download button now use 6px 9px padding so the three buttons line up with the artwork width on desktop. On mobile the download button stays compact.
    - `/api/media/audio/[versionId]?download=1` signs the Storage URL with a download filename of "<Song title> - <version label or vN>.<ext>". It only works for signed-in workspace members; the public song and playlist contexts refuse it.
  - Files changed: `app/api/media/audio/[versionId]/route.ts`, `app/songs/[id]/versions/[versionId]/page.tsx`, `app/songs/[id]/versions/[versionId]/version.module.css`, `UPDATE_LOG.md`
  - Notes: `tsc` and the media access tests (461) pass, Codex review found nothing. The owner checked the Preview and asked to merge on 5 Dec.

- 8 December 2026: Comment thread messages show oldest first (PR #213).
  - What we were trying to achieve: keep a conversation in a comment thread readable, so a reply always sits below the comment it answers.
  - What changed:
    - The threads read embedded each thread's comments without an order, so Postgres could return them in any order (often storage order, which changes after a row is updated). A reply from the owner showed above the band member's earlier comment.
    - The query now orders embedded comments by `created_at`, and the server sorts each thread's comments by `created_at` again before returning them. This covers the version page payload and `/api/versions/[versionId]/threads`.
  - Files changed: `lib/versionPageExtras.ts`, `UPDATE_LOG.md`
  - Notes: `tsc` passes and the Preview deployed. The owner asked to merge on 8 Dec.

- 11 December 2026: Song handoff ("Where it's at") and workspace Snapshot page (B55, PR #215).
  - What we were trying to achieve: make it obvious who each song is with and what happens next, and keep it quick enough to update that bands actually keep it current. The idea came from Al and was generalised so it works for any workspace and any number of members.
  - What changed:
    - Each song page has a compact "Where it's at" box under the title. "With" is a dropdown of the workspace's current members plus "Nobody yet". "Next" is a one-line next step of up to 200 characters. The dropdown saves when you pick, and the text saves on Enter or when you click away. The box shows who last updated it and when, and links to the Snapshot.
    - New `/snapshot` page lists every song in the active workspace with both fields, editable inline. It has filter chips ("All", "With me", one per member, "Nobody yet", with counts), search, and sort (recently updated, A to Z, newest). Rows keep their place while you edit, and an edited row stays visible under a filter. Linked from the sidebar and account menu.
    - The app has no workspace names in URLs, so the page is `/snapshot` for whichever workspace is active rather than `/<band>/snapshot`.
    - Permissions: any workspace member (owner or member) can read and update. Writes go through `PATCH /api/songs/[songId]/handoff` (service role), which checks that the song is in the caller's active workspace and that the chosen person is a current member. Reads ride on the version page payload (one optional extra), with `GET /api/songs/[songId]/handoff` as the fallback. If someone leaves the workspace, songs with them show "Former member".
    - Saves run one at a time and only the newest response is applied, so quick changes can't be overwritten by a slower earlier save.
    - New migration adds four nullable columns to `songs` (`handoff_user_id`, `handoff_next_step`, `handoff_updated_by`, `handoff_updated_at`) and a 200-character check.
  - Files changed: `supabase/migrations/20261211150000_song_handoff.sql`, `lib/songHandoff.ts`, `app/api/songs/[songId]/handoff/route.ts`, `app/api/workspace/snapshot/route.ts`, `app/api/songs/[songId]/versions/[versionId]/route.ts`, `components/SongHandoff.tsx`, `components/SongHandoff.module.css`, `app/snapshot/layout.tsx`, `app/snapshot/page.tsx`, `app/snapshot/snapshot.module.css`, `app/songs/[id]/versions/[versionId]/page.tsx`, `app/songs/[id]/versions/[versionId]/version.module.css`, `components/AppSidebar.tsx`, `components/AccountMenu.tsx`, `app/robots.ts`, `tests/browser/song-player.spec.mjs`, `UPDATE_LOG.md`, `public-mvp-roadmap.md`, `LAUNCH_CHECKLIST.md`, `PRODUCT_BACKLOG.md`
  - Notes: `tsc` and the 711 unit tests pass; the browser suite passes, including the version page WCAG scan with the box showing; CI green; Codex review findings (concurrent saves, filtered rows) fixed. Owner ran the migration on staging and Production and confirmed the Preview on 11 Dec ("Looks good"). Merged and deployed to Production 11 Dec.

- 11 December 2026: "Where it's at" moves to the top of the comments column, with a three-line Next box (B55 follow-up, PR #217).
  - What we were trying to achieve: stop the box pushing the player and waveform down the song page, and let the whole next step show without cutting off. Owner feedback after B55 went live.
  - What changed:
    - Wide screens: the box now heads the comments column, above "Review notes / Comments", with With and Next stacked to fit.
    - 1099px and narrower (comments open as a pull-out panel): the box sits under the waveform and the Comments / Add comment buttons, so the player stays right under the title.
    - On the song page, Next is a three-line text box. Enter still saves and Escape restores the saved text. The Snapshot list keeps a one-line field.
  - Files changed: `components/SongHandoff.tsx`, `components/SongHandoff.module.css`, `app/songs/[id]/versions/[versionId]/page.tsx`, `app/songs/[id]/versions/[versionId]/version.module.css`, `app/songs/[id]/versions/[versionId]/VersionCommentsPanel.tsx`, `UPDATE_LOG.md`, `public-mvp-roadmap.md`
  - Notes: `tsc`, 711 unit tests and the version page browser tests (including the WCAG scan) pass; CI green; Codex found nothing. Owner checked the Preview and asked to roll it out on 11 Dec. No data changes.

- 11 December 2026: Drag-and-drop priority order on the Snapshot page (B55 follow-up, PR #219).
  - What we were trying to achieve: let a band turn the Snapshot into its own shared priority list by dragging songs into order. Owner request after the Snapshot went live.
  - What changed:
    - New "Priority" sort, now the default. Each row shows its position and a drag handle. Rows can be dragged with a mouse or a finger (the page scrolls near the top or bottom edge), or moved with the arrow keys, Home and End on a focused handle.
    - The order is shared per workspace, so every member sees the same list, and any member can change it. It saves on drop.
    - Dragging only works under Priority with "All" selected and no search. Otherwise the handles hide and a hint says why. Songs nobody has placed yet (such as new uploads) sit below the placed ones, newest first.
    - Saves run one at a time. If one fails, the list goes back to the last order the server confirmed and shows an error.
    - New `PUT /api/workspace/snapshot/order` (any member, up to 2,000 songs) calls the `set_song_priority_order` database function (service role only), which writes the whole order in one statement and only touches songs in the caller's workspace.
    - New migration adds `songs.priority_rank`, an index on `(account_id, priority_rank)` and that function.
  - Files changed: `supabase/migrations/20261211170000_song_priority_order.sql`, `lib/songHandoff.ts`, `app/api/workspace/snapshot/order/route.ts`, `app/snapshot/page.tsx`, `app/snapshot/snapshot.module.css`, `UPDATE_LOG.md`, `public-mvp-roadmap.md`, `PRODUCT_BACKLOG.md`, `LAUNCH_CHECKLIST.md`
  - Notes: `tsc`, eslint and the 711 unit tests pass; mouse, keyboard and touch drags checked locally against staging; CI green; Codex finding (rollback after a mixed success and failure) fixed. Owner ran the migration on staging and Production, checked the Preview ("It worked well") and it was merged and deployed 11 Dec.

- 12 December 2026: Snapshot link in the song page's mobile profile menu (B55 follow-up, PR #221).
  - What we were trying to achieve: reach the Snapshot from the profile image on a phone, wherever you are. Owner request.
  - What changed:
    - On phones, the profile image in the song page's bottom bar used to go straight to Settings. It now opens the same account menu as the rest of the app (Dashboard, Playlists, Snapshot, Settings, Sign out), opening upwards from the bar. The app header's profile menu already had Snapshot.
    - Links in that menu go through the song page's own navigation, so an unsaved comment is still confirmed and playback stops.
    - `AccountMenu` gained optional `placement="above"`, `avatarClassName` and `onNavigate` props.
  - Files changed: `components/AccountMenu.tsx`, `components/AccountMenu.module.css`, `app/songs/[id]/versions/[versionId]/page.tsx`, `tests/browser/song-player.spec.mjs`, `UPDATE_LOG.md`, `public-mvp-roadmap.md`
  - Notes: `tsc`, 711 unit tests and the song page browser tests (new mobile menu test, both WCAG scans) pass; CI green; Codex found nothing. Owner checked the Preview and asked to roll it out on 12 Dec. No data changes.

- 12 December 2026: Mobile profile menu becomes a full-width bottom sheet, with a bigger avatar (PR #224).
  - What we were trying to achieve: make the phone profile menu easier to hit and easier to read. Owner feedback: the avatar was tiny, the tap target small, and the menu "pokey" and flat. Three styles were mocked up first ([wireframe](https://corisleachman.github.io/song-review-app/wireframes/mobile-profile-menu.html), PR #223) and the owner picked the bottom sheet.
  - What changed:
    - On screens 768px and narrower, the account menu opens as a full-width bottom sheet over a dimmed backdrop. It slides up and the rows rise in one after another. Swipe down, tap outside or press Escape to close. The page behind doesn't scroll while it's open, and reduced-motion settings are respected.
    - The sheet shows the avatar, name and "Workspace · Role" at the top. Rows are 60px tall with an icon each, the current page gets a red marker and "You're here", and Sign out sits on its own at the bottom.
    - Top nav avatar on mobile goes from 32px to 52px, with a 64px tap area and a red ring while the menu is open.
    - The song page's bottom-bar avatar opens the same sheet. It stays 44px so it lines up with the other bar buttons.
    - Desktop dropdown unchanged. `AccountMenu` gained an optional `subtitle` prop.
  - Files changed: `components/AccountMenu.tsx`, `components/AccountMenu.module.css`, `components/WorkspaceSwitcher.tsx`, `app/songs/[id]/versions/[versionId]/page.tsx`, `tests/critical-contracts.test.mjs`, `tests/browser/song-player.spec.mjs`, `UPDATE_LOG.md`
  - Notes: `tsc`, eslint and the 711 unit tests pass; the mobile menu → Snapshot, workspace switcher focus and WCAG browser tests pass on desktop and mobile; CI green. Owner checked the Preview and asked to set it live on 12 Dec. No data changes.

- 16 December 2026: Sync pack, a private download page per song for music supervisors (B56 phase 1, PR #227).
  - What we were trying to achieve: give a supervisor one private page with everything they need to clear a song (the mix, the WAVs and the clearance details), and show the owner who opened it and what they downloaded. Before this it meant a Dropbox folder sent by hand with no idea who looked. Owner idea; scope and [wireframe](https://corisleachman.github.io/song-review-app/wireframes/sync-pack.html) (PR #226) agreed first.
  - What changed:
    - New owner-only setup page at `/songs/[id]/sync`, reached from a "Sync pack" row at the bottom of the song's Share dialog. It has an on/off switch for the whole pack, named links (one per supervisor, each with copy and on/off), activity counts and a recent-activity list, the two WAV link slots, track details (artist, BPM, key, length, vocals, explicit, one-stop, writers with PRO, IPI and splits, lyrics, a note) and a sticky Save bar. The form locks while saving.
    - New public page at `/sync/[token]` (noindex, no referrer, no analytics) with artwork, a player for the latest version, downloads (the mix from Song Room; WAVs via the pasted link), the note, lyrics, clearance details with a "Copy details" button, the writers table and a contact button. A switched-off link or pack shows "Link not available".
    - WAV slots take an https share link from Dropbox, Google Drive, WeTransfer, Box, OneDrive, SharePoint, iCloud or DISCO. Every download goes through Song Room first so the request is counted, then redirects (a count is a download request, not a confirmed transfer). Views and plays count once per link per 10 minutes; downloads count once per link and file per 10 minutes, so the mix and the instrumental from one link are two downloads. No IP addresses are stored.
    - New workspace "Sync contact" (Settings → Workspace, owner only): name and email shown on every pack, defaulting to the owner's account email.
    - Owner decisions (16 Dec): uploads will be Pro only (phase 2); named links from day one; no email gate before download.
    - New migration `20261216180000_sync_packs.sql`: `sync_packs`, `sync_pack_links`, `sync_pack_events` and `workspace_sync_settings`, RLS on with no client grants (service role only). Rollback in `supabase/rollback/`.
    - The cookie banner and Google Analytics never load on `/sync/*`, so a link's token can't reach analytics.
  - Files changed: `supabase/migrations/20261216180000_sync_packs.sql`, `supabase/rollback/20261216180000_sync_packs.sql`, `lib/syncPackCore.mjs`, `lib/syncPack.ts`, `lib/syncPackOwner.ts`, `lib/collaborationInput.ts`, `app/api/songs/[songId]/sync-pack/route.ts`, `app/api/songs/[songId]/sync-pack/links/route.ts`, `app/api/songs/[songId]/sync-pack/links/[linkId]/route.ts`, `app/api/public/sync/[token]/route.ts`, `app/api/public/sync/[token]/audio/route.ts`, `app/api/public/sync/[token]/artwork/route.ts`, `app/api/public/sync/[token]/download/[slot]/route.ts`, `app/api/workspace/sync-contact/route.ts`, `app/songs/[id]/sync/layout.tsx`, `app/songs/[id]/sync/page.tsx`, `app/songs/[id]/sync/syncPack.module.css`, `app/sync/[token]/layout.tsx`, `app/sync/[token]/page.tsx`, `app/sync/[token]/sync.module.css`, `app/songs/[id]/versions/[versionId]/page.tsx`, `app/songs/[id]/versions/[versionId]/version.module.css`, `app/settings/workspace/page.tsx`, `middleware.ts`, `public/cookie-consent.js`, `tests/sync-pack.test.mjs`, `package-lock.json`, `PRODUCT_BACKLOG.md`, `LAUNCH_CHECKLIST.md`, `UPDATE_LOG.md`, `public-mvp-roadmap.md`
  - Notes: `tsc`, eslint and 719 unit tests pass (8 new); CI green. `semver` bumped to 7.8.6 in the lockfile to clear a new audit advisory (GHSA-rfgr-cjwv-66j6) that was failing the CI audit step. Codex findings fixed (analytics, request size, per-link counts, split subtotal, editing during save); atomic event dedupe deferred to the phase 2 migration. Owner ran the migration on staging and Production, checked the Preview as workspace owner and asked to merge on 16 Dec. Merged and deployed to Production 16 Dec (`dpl_44hj1i1X8hto5emN6EQkQ6yLUasT`); post-deploy smoke check: `/api/public/sync/[token]` answers 404 "Not available" with no-store, noindex and no-referrer headers for an unknown token, so the route is live and reads the Production tables. Owner-to-supervisor flow on Production not yet tried.
