# Open ICAP

A Colorado ICAP application for school administrators, built from current state-source research. This is a new application; the earlier `icap-demo` checkout is preserved.

The repository includes a district landing page, administrator login, isolated fictional-data demo, staff-managed portfolios, source-mapped evidence decisions, annual reviews, domain supports, WBL records, local graduation demonstrations, reports, student-facing planning summaries, transfer indexes, full-record review packets, privacy requests, retention holds, deletion controls. Hosted subscription integration is provided by the separate private service.

## Run and verify

Requires Node.js 24 or newer. Run `npm ci` first to install the pinned browser PDF and HEIC decoders. The server uses no third-party runtime framework.

```sh
npm test
npm run check
npm run dev
```

Open `http://127.0.0.1:8787`. `/demo` opens Front Range Demo School District as a demo administrator with exactly 100 fictional students in memory. Prominent Try It buttons on the homepage and login page enter this workspace without application credentials. The top-right school logo sits beside a “…” account menu showing the signed-in identity and role, Account settings and Sign out. Demo account settings include full district administrator controls; live staff see their own permissions and district policy, while school administrators see school-level access controls. `/login` accepts the generated `.dev-access-key` for the local administrator. Local real-mode test records persist in `.local-dev.sqlite`. Both files are ignored by Git. The dev server binds loopback only and adapts Secure cookies for local HTTP; that adaptation is never included in the production Worker.

`npm run build` embeds the whitelisted public assets and authored modules into `dist/server/index.js`. No secrets, local database or source-test harness are bundled. The generated server is a Cloudflare Worker ESM with a default `fetch` handler. Production uses a real private D1 binding.

## Cloudflare deployment

1. Create a database in your Cloudflare account, choosing jurisdiction at creation. For a US-restricted D1 database, use `npx wrangler d1 create open-icap-production --jurisdiction=us`. A location hint alone is not a jurisdiction guarantee.
2. Replace the database ID in `wrangler.jsonc`. Configure the intended custom-domain Worker route; public `workers.dev` and preview URLs are disabled. Keep the canonical `APP_ORIGIN` consistent with that domain.
3. Apply the migration with `npx wrangler d1 migrations apply open-icap-production --remote`. Inspect the schema first. Migrations are schema-only; seeds are separate.
4. Provision the district, school and administrator membership below, or opt into initial setup. Set runtime configuration and secrets through Cloudflare; never put secrets in the manifest or repository.
5. Run the checks and deploy the build. Configure account roles, backups, restore procedures, request/log minimization and the district's operating policies before using real student records.

The `.openai/hosting.json` manifest separately supports this application's private Sites review deployment. It uses a logical `DB` binding and the same Worker and migration. The Sites project ID is not your Cloudflare D1 database ID. Self-hosting does not depend on Sites.

## Temporary operator access before Microsoft

There is no hard-coded backdoor password. Generate a cryptographically random 32-byte hex token and store it as a secret named `BOOTSTRAP_TOKEN`. Set `ENABLE_BOOTSTRAP=true` and `BOOTSTRAP_MEMBERSHIP_ID` to a provisioned membership. The login page's collapsed Administrator access option exchanges that key for a 30-minute, Secure/HttpOnly/SameSite cookie. Only a hash is stored in D1. Requests still require active membership and server-side district/school scope. Rotation of the configured token invalidates existing sessions immediately. Login attempts are rate limited in D1.

For a first installation only, set `ALLOW_INITIAL_SETUP=true`, `INITIAL_DISTRICT_NAME`, `INITIAL_SCHOOL_NAME`, `INITIAL_ADMIN_NAME` and `INITIAL_EDITION` (`self_hosted` or `hosted`). A valid operator key can create `initial-district`, `initial-school` and the configured operator membership. It does not create tables. Existing disabled memberships cannot be reactivated by this path. Disable initial setup after provisioning. Disable operator mode when school identity is available. Bootstrap access is for the installation operator, not a shared credential for multiple school staff; use named IdP accounts before multi-administrator real-data operation.

For the private review deployment only, the generated operator key is in the ignored `.hosted-access-key` file. This file is not in the repository or build archive. Do not publish or distribute it with the source.

## School identity / Microsoft integration boundary

The Worker can validate Cloudflare Access application JWTs. Connect the district's Microsoft IdP through Access later, require MFA and protect both the custom domain and every origin route. Configure `ACCESS_TEAM_DOMAIN` (hostname only, such as `district.cloudflareaccess.com`) and `ACCESS_AUD` (application audience). The Worker verifies RS256 signature against the configured team's certificates, issuer, audience, application-token type and expiry. It never trusts an email header or client-supplied role.

Create each membership with the exact verified `iss + "|" + sub` as its subject. Do not paste JWTs into third-party tools. Administrator memberships are provisioned by the operator. District and school administrators can invite staff and manage their access in Account control panel → Staff accounts & permissions. Every membership has one district; school administrators and staff additionally have one school scope. Staff invitations do not grant administrator privileges. Staff owners may still be recorded without accounts. There is no public signup.

Example provisioning SQL, with installation-specific values substituted and reviewed:

```sql
INSERT INTO tenants(id,name,edition) VALUES('district-id','District name','self_hosted');
INSERT INTO schools(id,tenant_id,name) VALUES('school-id','district-id','School name');
INSERT INTO memberships(id,tenant_id,subject,name,role,school_id)
VALUES('administrator-id','district-id','https://TEAM.cloudflareaccess.com|VERIFIED_SUBJECT','Administrator name','school_admin','school-id');
```

To revoke access, set the named membership's `active` field to `0`. Every request checks it. Separate deployments/databases per district are supported and recommended for higher isolation; database tenant predicates remain enforced.

## District software license

The licensor is **Advocate Intelligent Marketing LLC, doing business as Advocate**. The owner confirmed the company's ownership and authority to license the application. See [LICENSE](LICENSE) for the adopted District Use License 1.0, dated November 20, 2026. This is source-available software, with free registered public school district self-hosting. Public downloads and fictional-data evaluation do not require registration. Providing a hosted service to others requires separate permission.

For production, set `DISTRICT_LICENSE_MODE=required` (the Wrangler default). An authorized District representative registers with Advocate, accepts the exact license version, and obtains a signed JSON receipt. Sign in as a district administrator and use **Account → Register or import receipt**, or `/license-setup`, to import it. Apply `drizzle/0006_district_license.sql` with all existing migrations first. Signature checks happen locally against public verification keys; no student information or installation activity is sent to Advocate.

Set `DISTRICT_LICENSE_REGISTRATION_ID` to the registration ID on the district's receipt and `DISTRICT_LICENSE_JURISDICTION` to its jurisdiction when provisioning production. These server-owned values disambiguate districts with the same name. Set `LICENSE_REGISTRATION_URL` to Advocate's registration address. Without a receipt, production mode leaves identity, account/license setup, scoped record retrieval, privacy requests, holds, and approved deletion available; ordinary portfolio use and new evidence uploads are blocked. Licensing does not replace membership or district/school authorization.

Local development and the retained private review use `DISTRICT_LICENSE_MODE=evaluation` with fictional data. Do not use evaluation mode for actual District Operations. Receipts have no routine online checks or renewal fee. Preserve prior public verification keys when rotating keys. See [district deployment operations](docs/district-deployment.md).

## Hosted service integration boundary

The separate private `open-icap-cloud` repository owns the marketing site, registration service, license records, receipt signing, operator dashboard, and Stripe integration. Its `src/workspace.mjs` injects private hosting handlers after this application authenticates and scopes requests. The standalone district application contains no Stripe API implementation or signing secrets.

This first refactor preserves historical migration files, generic entitlement/seat-capacity checks, and the shared account presentation for compatibility. Legacy billing columns remain in the migration history; they do not require Stripe configuration for district self-hosting. Later schema and presentation separation must preserve existing data and retrieval protections. The private service consumes a hashed, generated snapshot of this public application rather than maintaining an edited fork.

## Privacy and student documents

The workspace starts with student personal information hidden. Students use stable session aliases; student names, visible record identifiers, written plans, evidence locations, support notes and request details require the eye button to reveal. Staff names, staff directory details and the signed-in account identity remain visible. Its hover/focus tooltip explains the action. The same control appears in portfolios and dialogs, and visibility resets on reload. Editing, previews and exports require an explicit reveal; hiding an open form detaches it from the document while preserving its unsaved draft in memory. Workspace search remains available while student details are hidden. The results eye button reveals or hides details only within search results. Hiding workspace details clears queries and results. This is a screen privacy feature; authenticated API access and stored records retain the existing server authorization rules.

- The normal student-facing planning summary uses an allowlist: goals, yearly benchmark, recorded student perspective, next steps, annual review and school-reviewed graduation demonstrations. It excludes evidence rationale, tier rationale and staff support notes.
- A transfer export is an evidence location/custodian index. Download uploaded originals from the portfolio and obtain externally held records from their custodians for secure transfer; an index alone is not a complete portfolio.
- A full-record JSON packet is a distinct staff review export, including prior versions, uploaded-evidence metadata, process notes, disclosure records and holds. Uploaded document bytes are downloaded separately from the portfolio. Review third-party information and redactions before providing it in response to a legal access request. Referenced evidence held elsewhere must be obtained from its custodian. Do not substitute a short student summary for the complete inspection right.
- Exports require a verified-recipient attestation, purpose and recorded legal basis. They create a disclosure record and audit event. That attestation assists the school workflow; it cannot determine the legal sufficiency of consent or an exception.
- Open privacy requests and explicit retention holds prevent permanent deletion in a transactional check. Deletion removes active portfolio versions and associated request/disclosure data and records a minimal tombstone. Retained audit/tombstone data require their own district-approved schedule. Tombstones block ID reuse. Restores must reapply deletion tombstones before serving traffic. Operator-managed backup expiry and downstream exported copies are outside an active-D1 deletion.
- No student records are stored in localStorage, IndexedDB, analytics SDKs, advertising systems, public object storage or model-training pipelines. The browser receives scoped data in memory; users must secure their devices and downloaded exports. Evidence uploads are stored privately in D1; files and assignment instructions never go to external AI.

Read `public/research.html` for the state-rule crosswalk, federal/Colorado privacy sources, CDE recommendations and competitor review. Legal compliance depends on the school's decisions, signed contracts, identity administration, deployment and operations; code tests do not certify it.

## Operational boundaries

The current year defaults from the America/Denver date with a July rollover. Each portfolio carries its own academic year. The 2027–28 financial-aid practice component applies to grade 12 portfolios from 2027–28 onward. Current API updates cannot silently change a portfolio's year. The History tab supports reviewed next-year rollover, retained version browsing and controlled historical summary exports. Goals and support plans carry forward for staff review; annual/WBL records reset and evidence requires a new decision. Imported SIS records and bulk roster import remain outside this release; students can be added individually. This release is scoped to 9–12 ICAP portfolios, not an entire SIS.

Roster pages are fetched in batches of 200 and the UI renders 100 at a time. Interactive scope is capped at 10,000 records with an explicit error beyond that boundary; larger deployments need server-aggregated dashboards and scoped onboarding. Reports have a 10,000-record cap. Queue displays are capped at 150 evidence actions, explicitly labeled in the UI. D1 migrations, restore testing, provider contract and public privacy/contact notices, data-retention schedules, incident procedures, independent security review are production release gates. Microsoft/Access configuration and a named-user membership process are required before routine multi-user operation with real education records.

The app does not transmit state reports, issue diplomas, determine WBL funding eligibility, certify IEP compliance or automatically declare a student college-ready. District-local deadlines, acceptable evidence and graduation options require school review. Assigned-staff reminder emails are optional and require the email configuration below.

## Source release

The code is structured for a source-available release. The owner adopted the Open ICAP District Use License, version 1.0, on November 20, 2026. Anyone may download and evaluate the code with fictional data; public school districts may register for free production self-hosting. Competing hosting requires separate written permission. The licensor is Advocate Intelligent Marketing LLC, doing business as Advocate. Third-party licenses remain in effect. The repository and review deployment remain private. Do not publish local databases, operator keys, environment files or real school records. A managed hosting service also requires finalized business terms and notices.

## Demo roster design

The 100 demo students have synthetic names, including accented and compound names, informed by the regional diversity described in [CDE's Adams 12 district profile](https://www.cde.state.co.us/schoolview/explore/profile/0020) and [Adams County's demographic summary](https://chooseadams.org/data-demographics/). This is a fictional regional example, not an actual district roster or a demographic replica. Names do not assign race, ethnicity, home language or immigration status. Academic scenarios, support tiers and evidence states vary independently of any identity label; no such labels are recorded. The district and all schools are fictional. Demo entry neither creates a production login session nor writes student data to D1. Refreshing restores the original 100 records.

## Administrator guidance

The dashboard introduces ICAP in plain language and links to an in-app ICAP guide. The guide explains the planning workflow, state versus CDE versus local expectations, documentation statuses, the difference between ICAP review and graduation readiness, support tiers and a glossary. Each requirement has authored explanations of its purpose, applicability, checks, suggested records and a staff follow-up action in `public/guidance.mjs`. The same guidance appears at the review decision, so staff do not need to interpret a rule citation before using the form. Examples are explicitly advisory; they do not add statewide assignments or automatically waive a component. Future-year and conditional items remain distinguished in the requirements view.

Each of the guide’s four workflow steps has a keyboard-accessible, collapsed-by-default details section with practical steps and an optional example. `public/guide-details.mjs` also provides five expandable supplementary-resource topics with ten Colorado government `.gov` links, agency names, descriptions and a November 20, 2026 review date. The source ledger is in `public/research.html`. Existing CDE authority links remain separate from the supplementary collection. Resource links use new tabs and no-referrer protection; no student information is included in their URLs.

## Guided entry

Planning and review forms offer inline hints and expandable prompts/examples. Goals, yearly benchmarks, next steps, annual conversations and component rationales include an optional draft builder. Staff supply all facts; a preview combines only those answers. Insertion is explicit, replacement is labeled, and Undo restores the previous text until the user edits it. Draft prompts have no form names, so unfinished answers cannot enter saved records. Enter in a builder does not submit the form. Insertion does not save or alter evidence status. Student perspective remains a direct staff record of the student's actual words or a labeled paraphrase; it has conversation prompts without a draft generator.

Authored prompts in `public/entry-guidance.mjs` are adapted from the CDE ICAP rules (career goals/benchmarks, distributed portfolio records and work-based learning), current CDE ICAP model, Meaningful Career Conversations and the prior Scope and Sequence possible-objectives resource. Links appear beside the relevant guidance and the source mapping is documented in `public/research.html`. Sources were checked November 18, 2026. The wording and examples are application-authored, not CDE-approved answers or new state requirements. Older resources inform optional activities only; the current rules and existing effective-date checks control applicability.

School and staff suggestions reuse only names already available in the administrator's authorized workspace; they do not search student narrative. Free entry remains available. No district evidence systems are invented. All guided-entry composition happens in browser memory with no model, inference endpoint, analytics, browser persistence or external data transmission. Source links open only when the user follows them and use no-referrer protection.

## Account control panel and AI policy

Account control panel combines district licensing and AI policy, with generic hosting status when an injected hosting integration is present. District administrators manage the controls; school administrators see their account and the district policy, without district billing details. Billing and policy controls remain accessible after subscription expiry. The private service’s marketing page explains all three modes.

Apply `drizzle/0001_account_settings.sql` as well as the initial migration. Existing and new districts default to **No AI**. Settings are scoped by authenticated membership, versioned to reject stale updates, and audited transactionally. They persist across sessions. The demo keeps policy changes in memory and clearly labels AI examples as illustrative; it never calls a model.

- **Full AI power**: requires explicit district authorization, `FULL_AI_API_KEY` (secret) and `FULL_AI_MODEL` (a model supporting the OpenAI Chat Completions API). Only app-defined topics, authored guidance and aggregate counts are sent to `https://api.openai.com/v1/chat/completions`; no individual student data, arbitrary prompts, form text, identifiers, tenant IDs or user headers are forwarded. The connection also exposes server network metadata. Requests set `store: false`; this is not a guarantee of zero provider retention. Configure provider terms and assess output before activation.
- **Safe AI**: deploy the included private service in `safe-ai/`, add a `SAFE_AI` service binding and declare `SAFE_AI_ISOLATION=no-egress-v1` after verifying isolation. The approximately 105 MB Apache 2.0 SmolLM2-135M model runs in a Cloudflare Container with `enableInternet: false` and no outbound intercepts, tools or external-model fallback. See `safe-ai/README.md` for build, deployment, license, runtime-memory and verification details. This separate service is not provisioned by the private Sites review deployment.
- **No AI**: blocks all inference on the server and removes model assistance from forms. It loads no model and preserves ordinary planning, deterministic coverage calculations, authored guidance, browser-only template composition, staff decisions and exports.

The current AI feature is optional planning-question suggestions beside guided fields. Planning-question suggestions send only static context to either provider. Search follows the separate boundary below. Output is plain text, separately displayed and never inserted or saved automatically. Failed models do not interrupt forms. Requests require an active subscription (or self-hosting), an enabled policy, a current policy version and configured service. Per-member limits cap requests at 10 per minute. Requests recheck policy before inference and before returning results; changes discard stale results. Browser tabs reconcile settings on focus and every 30 seconds while visible. A mode change cannot recall a request already sent.

Validation here covers mode enforcement, authorization, consent, tenant isolation, concurrency, payload restrictions, rate limits, provider failure and UI fallback. Actual provider inference and the Cloudflare Container deployment require configured credentials/infrastructure and deployment testing; they are not represented as working models by the fictional-data demo.


## Workspace search

The centered navigation search answers questions about authorized students, support tiers, annual reviews, evidence coverage, work-based learning, graduation demonstrations, ICAP guidance, privacy and account features. A shield badge beside it shows Full AI, Safe AI or No AI, explains its privacy boundary on hover/focus and opens account settings. School accounts inherit district policy. A dashed badge indicates missing provider configuration. No AI still supports local record/guidance retrieval without inference. Demo results use fictional data and authored guidance; no model runs.

`POST /api/ai/search` accepts only a question (up to 1,000 characters) and policy version. Authentication, subscription, district/school scope, consent, provider availability, shared per-member AI rate limits and policy checks before/after inference are enforced by the server. Client-supplied records/context are rejected. Queries and answers are not persisted or added to audit records. Results render as plain text, with local portfolio and guidance links. Staff review AI explanations; no records or decisions change.

Full AI scans queries within ICAP for roster identities, email, phone, addresses and other identifiers. Because detecting all PII in arbitrary text cannot be guaranteed, the original or redacted query is never forwarded. The server reconstructs an allowlisted topic, retrieves authored guidance and optionally includes aggregate numeric counts. Individual records, names, staff/school details, identifiers, free-text fields, user-supplied links and prompt instructions cannot enter the external prompt. Identified queries omit aggregate context as well. For “Tell me about Jane Doe”, ICAP shows Jane's authorized portfolio facts locally and asks the external model for general portfolio-review guidance without Jane's identity or record.

Safe AI receives the question and bounded, authorized matching facts through the private service binding, with no external fallback. Deploy the updated `safe-ai/` service (including its `/search` route and 4096-token container context) with the main app. A pre-existing service supporting only `/questions` cannot perform search until updated. Actual inference still requires configured infrastructure/credentials; tests mock providers rather than claiming a live provider check.

## Assigned staff email reminders

The account control panel includes **Send assigned staff a reminder** alongside AI policy. Only `district_admin` can save reminders or manage recipient emails; `school_admin` can view the reminder policy. The API enforces these permissions independently of the UI and omits the email directory from school accounts. Reminder changes are district scoped, versioned and audited, and do not change AI mode.

Routine reminders default to Off. Administrators can choose every week, every 2 weeks or every 4 weeks, plus a weekday, local hour and time zone (America/Denver by default). The longer intervals follow fixed alternating calendar weeks. Each recipient receives one combined digest for all their mapped students/schools. Missing/pending evidence goes to the student's plan owner; Planned/Active support assignments go to the assignment owner; scheduled tier reviews go to the plan owner. Completed/Paused assignments are excluded. Staff names are matched exactly within each selected school to the administrator-maintained email directory. Teachers recorded as owners do not need app accounts to receive email; adding a directory entry does not grant access.

Critical-date alerts independently support **1 week** and/or **1 day** before support assignment due dates and scheduled tier reviews, even when routine reminders are Off. Critical items are combined into one separate email per recipient per local day. To disable every reminder, choose Off and clear both critical-date checkboxes. Emails contain counts, due dates and the workspace sign-in link; student names, IDs, narratives, assignment titles and school details are omitted. No email is sent when there is no matching assigned work.

To enable delivery after deployment:

1. Apply `drizzle/0002_reminders.sql` with the other D1 migrations. The local dev server applies this schema automatically.
2. Configure a verified sender domain in Resend. Store `RESEND_API_KEY` as a Worker secret, set `REMINDER_FROM` to a plain sender email on that domain, and set `APP_ORIGIN` to the canonical HTTPS origin (no trailing slash). See [Resend's send-email API](https://resend.com/docs/api-reference/emails/send-email).
3. Deploy the Worker with the hourly Cron Trigger in `wrangler.jsonc`. The scheduled handler uses each district's local calendar and sends at or after the selected hour. The ordinary local dev server does not execute cron events.
4. As a district administrator, reveal personal information to edit the staff email directory, add school-scoped assigned-owner mappings, and save the desired policy. The panel reports when delivery configuration is missing. Saving settings does not itself send email.

Delivery uses persistent claims and a saved message snapshot, with [Resend idempotency keys](https://resend.com/docs/dashboard/emails/idempotency-keys), to avoid duplicate emails on overlapping executions or retries. Failures are retried on subsequent hourly runs while the local send day still matches, within a maximum 23-hour retry window. Delivery metadata expires after 90 days. No overdue catch-up mail is sent after a missed send day; critical alerts require a matching due-date offset. The demo keeps settings only in memory and never sends email. Tests use a mock email provider; live delivery requires the deployed provider credentials and cron.


## Evidence document uploads and district isolation

Apply `drizzle/0003_evidence_documents.sql` before deploying this feature. `npm ci`, `npm test`, `npm run check`, `npm run build` and `node scripts/check-build.mjs` verify the source and packaged Worker. The local development server applies the migration automatically; this work does not migrate or deploy a remote database.

Use **Add evidence** in a student portfolio or on a requirement row. Upload PDF, JPEG, PNG, HEIC/HEIF, WebP, GIF, AVIF, BMP or TIFF originals, up to 10 MB each and 10 files per selection. The **+** in search opens the file picker, with a tooltip explaining the flow; you can also drag files onto search. Reveal details within search, choose both a student and requirement record, then review the files, student, school and portfolio year and select **Approve & upload**. Nothing is saved before approval, and the entire flow stays in search. You can type “Assign to Harper Wilson, annual review requirement” to suggest the destination, including in No AI mode. Matching uses the authenticated workspace's roster and authored requirement names/aliases inside ICAP. Files, filenames and assignment instructions are never sent to an inference provider. Missing or ambiguous destinations require an explicit selection. Changing the instruction, destination or files invalidates the review; partially completed uploads retain only the unsaved files for a fresh review and approval.

The D1 metadata records district, student, optional requirement, portfolio year, original filename, detected media type, byte size, SHA-256, optional description, uploader and UTC upload date. Original bytes live in 512 KiB BLOB chunks, under [D1's per-row limit](https://developers.cloudflare.com/d1/platform/limits/). Upload metadata, chunks, review changes and audit events commit in one transaction. Adding requirement evidence increments the requirement revision, preserves portfolio history and requires a fresh staff review; it never certifies that a milestone was achieved. Previous-year documents remain visible with their original year.

District isolation is enforced on the server. Both metadata and chunks use district-scoped keys; composite foreign keys prevent cross-district student/document relationships. Every listing, upload, preview and download first resolves the student against the authenticated district and school scope. Browser-supplied district values cannot grant access. Districts can reuse the same student IDs without exposing each other's evidence. Tests exercise that case, known document IDs, school restrictions, authentication, CSRF, malformed files, expired subscriptions and held deletion. This is logical isolation in a shared D1 binding; a separate deployment/database per district remains supported for physical separation.

Preview and download use authenticated no-store endpoints, with no public object URLs or external viewer. PDFs render to a browser canvas with Mozilla PDF.js; scripts, forms, links and other active PDF content are not executed. HEIC/HEIF previews decode locally with heic-to; originals remain unchanged. Native browser image support handles the other formats; TIFF or unsupported image variants may require downloading the original. Corrupt or encrypted files may not preview. Browser object URLs are revoked on close. Files are absent from browser persistent storage and the packaged build. Existing documents remain retrievable after billing expires. Student deletion cascades through evidence metadata and chunks only when the existing request/hold checks permit deletion. The full-record JSON includes the evidence index, not binary attachments; review and obtain originals separately for disclosure.

The pinned browser decoders are served from this deployment. Third-party license and source information is at `/third-party.html`. Student-data privacy and district isolation are standing project instructions in `AGENTS.md`.

### District logo

District administrators can upload, replace or remove a district logo in **Account control panel → School district logo**. PNG, JPEG and WebP images up to 512 KB are supported. Logos fit the sidebar without cropping; the district name remains available as accessible backup text if a logo is absent or fails to load. Try It mode starts with an original fictional Front Range Demo School District logo; demo uploads and removal last only for the current session. Production logos persist in the district-scoped database and require authenticated membership to retrieve. Apply `drizzle/0004_district_branding.sql` along with the existing migrations before running the updated server.

### Staff accounts, assigned work and audit history

Apply `drizzle/0005_staff_access.sql` before deploying the updated Worker. The local development server applies it automatically. The staff grant table supplements the existing school-scoped membership schema; authentication resolves every staff grant to the effective `staff` role before checking any permissions. Never provision staff by creating a bare `school_admin` membership. Administrator provisioning remains an operator workflow.

District administrators can invite staff for any district school; school administrators can invite and manage staff only within their own school. Supply the school email, school and the exact, unique assigned-owner name already used on portfolio plans/support items. Both permission checkboxes default to enabled: **Edit assigned records** and **Change the owner of assigned items**. Ownership changes require editing to be enabled. Staff cannot invite others, create students, manage privacy requests, roll years forward or change district settings. Administrators can change permissions, deactivate/reactivate accounts, and revoke pending invitations. Saved permission changes use version checks and commit with their audit event; every authenticated request checks active membership.

Invitations require the existing Resend email settings (`RESEND_API_KEY`, `REMINDER_FROM`, canonical HTTPS `APP_ORIGIN`) plus Cloudflare Access school identity (`ACCESS_TEAM_DOMAIN`, `ACCESS_AUD`). Protect `/join`, `/auth/invitation`, `/app` and every API/origin route with the same Access application and allow invited school identities through Access. The invitation email goes only to the administrator-entered staff email, without student data. Its random, hashed-at-rest, single-use token expires after 7 days. The link carries the secret in a URL fragment; the acceptance page removes it from the address bar and keeps it in memory. Acceptance requires a valid Access JWT whose email matches the invitation, then permanently binds the account to verified issuer/subject. Invitations are not passwords or shared operator access. Email failures invalidate the pending invitation; send a new invitation to retry. Existing memberships cannot be replaced through invitation acceptance.

Assignments currently use exact owner names within a school, consistent with the existing portfolio model. An immutable staff grant reserves that owner name and email, including while deactivated, to avoid silently handing an old account's work to a new person. Administrators must deliberately map the correct unique owner name; use distinctive names for staff with identical names. This release supports one school/district membership per identity. An owner assigned to multiple schools needs a future multi-school membership workflow.

A staff member can view the full portfolio context (including evidence and history) when they own the plan or at least one support item in their school. A plan owner with editing enabled can edit the portfolio. A support-only assignee can edit existing support items assigned to their owner name, while other support items and the plan are protected. Staff can transfer assigned plan/support ownership when permitted. If no assigned item remains, the record immediately leaves their server scope and browser roster. Current scope also governs roster/recovery listings, search/AI context, evidence retrieval, exports and history. Already downloaded documents and data returned before revocation cannot be recalled.

The panel's **Settings audit log** shows the latest 100 staff access and district settings events with actor and UTC timestamp. The underlying audit table retains events; **Privacy & access → Activity history** includes record edits and ownership changes with old/new staff owners. Invitation creation, email dispatch/failure, acceptance, revocation, permission changes and activation changes are audited. Ownership audit events commit atomically with portfolio/history updates. The fictional-data demo records these events in memory and never sends email.

Validation includes signed-identity invitation acceptance, token reuse, delivery failures, expiry/revocation, permission conflicts and audit rollback, assignment-specific writes, and shared student IDs across district/school boundaries. Provider delivery is mocked in tests; live email and Access configuration must be checked in the deployment. Local preview can use `ICAP_DEV_PORT=8788 npm run dev` when the default port is occupied.
