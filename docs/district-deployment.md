# District deployment and operations

Open ICAP is source-available under the [District Use License](../LICENSE), offered by Advocate Intelligent Marketing LLC, doing business as Advocate. Registered public school districts pay no software license fee for their own district deployment. Infrastructure and optional provider services remain the district's responsibility.

## Installation checklist

1. Obtain the source release, retain its license and version, install Node.js 24 or newer, and run `npm ci`, `npm test`, `npm run check`, and `npm run build`.
2. Register the district with Advocate. An authorized representative must accept the exact license version after district approvals. Until online email is configured, use Advocate's written registration process. Retain the accepted license and signed JSON receipt.
3. Create a district-controlled Cloudflare account and private D1 database with the intended jurisdiction. Replace the database placeholder in `wrangler.jsonc`. Configure an HTTPS custom domain and `APP_ORIGIN`. Keep public workers.dev and preview origins disabled.
4. Review and apply every migration in `drizzle/`, in order, through Wrangler. Do not edit already applied migrations. The licensing migration is `0006_district_license.sql`; role management also requires `0007_school_admin_roles.sql`; privacy maintenance requires `0008_privacy_operations.sql`; the request queue and detail workflow require `0009_privacy_request_workflow.sql`. Existing Educator grants remain restricted, existing School Admins retain their role, and pending invitations remain Educator invitations.
5. Provision the district, schools, and named administrator memberships as described in the README. Each identity belongs to its authenticated district and school. The receipt registration ID is not an application tenant ID and grants no school membership.
6. Configure `DISTRICT_LICENSE_MODE=required`, `DISTRICT_LICENSE_REGISTRATION_ID` from the receipt, `DISTRICT_LICENSE_JURISDICTION`, and `LICENSE_REGISTRATION_URL`. Verify the district's configured name and jurisdiction match the receipt.
7. Configure the school identity provider through Cloudflare Access, require MFA, and protect all application and origin routes. Verify the Access team domain, audience, and exact issuer/subject membership mapping. Temporary operator access is for installation only; disable it after named staff identity works.
8. Deploy the build. Sign in as a district administrator, open `/license-setup`, and import the receipt. Signature verification is local and uses only the public keys included in the application. The district's student data is never sent to the licensing service.
9. Verify access using separate district and school accounts, establish backup and incident procedures below, and complete district data-use and operating approvals before adding actual records.

## Required runtime settings

| Setting | Purpose |
| --- | --- |
| `DB` binding | District student database; never point it at Advocate's registry database. |
| `APP_ORIGIN` | Canonical HTTPS application origin. |
| `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD` | School identity verification configuration. |
| `DISTRICT_LICENSE_MODE=required` | Production receipt gate. Local fictional-data evaluation uses `evaluation`. |
| `DISTRICT_LICENSE_REGISTRATION_ID` | Server-configured district registration ID from the signed receipt. |
| `DISTRICT_LICENSE_JURISDICTION` | State/jurisdiction as recorded in the receipt. |
| `LICENSE_REGISTRATION_URL` | Advocate's registration URL; can be changed to a later official domain. |

Student-data storage, identity, email, and AI settings are described in the README. No Stripe account, hosted subscription, private receipt-signing key, or operator registration-service key is required for district self-hosting.

## Optional email and AI

Review the README’s invitation abuse limits before enabling email. A dedicated encrypted `INVITATION_RATE_LIMIT_SECRET` is recommended; the existing Resend API key is the fallback. Verify that only trusted ingress supplies `CF-Connecting-IP`. Try It invitations are signed links shared through visitors’ own email apps or copied links. Enable them with `DEMO_INVITES_ENABLED=true` and the encrypted invitation secret; no email-provider account is required. Recipients join the sender’s shared AI allowance across networks.

Assigned staff invitations and reminders require the README's Resend settings and verified sender. Reminder email contains counts and dates rather than student names or records. Do not repurpose the licensing service's sender, credentials, or database as district identity.

**Safe AI · Model sourced from [Hugging Face · New York](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct)**  
<small>Model: SmolLM2-135M-Instruct</small>

The model is developed by Hugging Face and runs privately on Cloudflare; questions and records are not sent to Hugging Face. Staff review its responses.

No AI is the default. Safe AI requires the separately deployed no-egress service and its isolation declaration. Full AI requires explicit district consent and transmits only the application-defined allowlist. Both modes may receive approved structured requirement statuses under temporary student aliases. Names, real IDs, other identifying details, original questions, free-text records, uploaded evidence, filenames and alias mappings never go to either model. PII means personally identifiable information, such as student names or student IDs. After the model responds, the authenticated UI can restore names only when authorized staff reveal student details.

## Updates and rollback

Test a new release against a nonproduction copy using fictional or appropriately secured district data. Review release notes, new migrations, decoder licenses, identity behavior, and any new license version before rollout. Preserve existing public receipt-verification keys and receipts. A changed license must receive a separate acceptance; ordinary code fixes must not silently overwrite accepted terms.

Back up the database and record the currently deployed Worker version before applying migrations. Apply new schema before the compatible application release. Reverting Worker code does not undo migrations; keep schema-compatible rollback procedures and test them. Keep the previous known-good artifact and configuration inventory, excluding secrets from source control.

## Backups, restoration, and retention

### Scheduled requirements and educator tasks

Apply `0010_scheduled_tasks.sql` after migrations 0008 and 0009, before serving the task-scheduling release. It adds scoped schedules, per-year educator completion and student portfolio-year entry timestamps, plus triggers for new portfolios and year rollover. Existing portfolios receive a migration-time baseline; the migration does not infer historical enrollment, past assignments or completion. Back up and test the migration on an isolated copy. The schema contains no provider credentials and adds no model data path.

Verify School Admin, District Admin, assigned Educator, read-only and support-only access with fictional records; include known task/student identifiers across schools and districts. Check release dates, annual recurrence, old worksheet versions, late-entry deadlines, staff completion/reopening and service retrieval mode. Task reminders use the existing district email configuration and explicit school/owner mappings. No schedule depends on successful email delivery or AI availability. A deployment does not create local school requirements; administrators explicitly save them.

Include `scheduled_tasks`, `educator_task_completions` and `student_schedule_entries` in governed backup and disposal inventories. Entry timestamps cascade on whole-student active deletion; student completion is derived from existing scoped portfolio content and is not copied to a separate completion register. School schedules and educator completion require their own district-approved operational retention schedule; archiving is reversible and does not destroy those records. Do not put student-specific narratives in shared schedule titles. See the grade scheduling section in `docs/resource-authoring.md` for completion and role behavior.

Use district-approved encrypted backup storage, restricted provider account roles, and an explicit backup expiry schedule. Include the full D1 database, where uploaded evidence bytes live in private chunks. A student summary, CSV, or JSON evidence index is not a full backup of uploaded originals.

Test restoration into an isolated environment before treating backups as usable. Reapply approved deletion tombstones and current membership revocations before serving restored data. Verify district and school isolation, evidence retrieval, active retention holds, historical portfolios, and the installed license receipt. Do not expose a test restore on an unprotected origin.

Distinguish active record deletion, retained audit/tombstone data, expired backup copies, and already downloaded exports. The district must approve each retention schedule. Holds and open access/correction requests can prevent deletion; do not remove them to perform routine cleanup.

## Access reviews and incidents

Review named administrator access, staff assignments, inactive memberships, pending invitations, Cloudflare roles, and backup access regularly and after personnel changes. Use short-lived operator access only when needed and rotate affected secrets after suspected compromise.

Keep logs free of student payloads, file names, download links, and credentials. Define who reviews provider error rates, authentication failures, backup status, and failed reminder deliveries without adding student-data analytics.

For an incident, preserve relevant evidence, contain the affected identity or route, rotate compromised credentials, and follow the district's notification and response procedures. Do not destroy records or retention holds as part of containment. Test scoped record retrieval and permission boundaries before restoring service.

## Licensing outages and support

An installed receipt has no routine online licensing check. Advocate's registration outage does not interrupt an already licensed installation. Keep a local copy of the receipt and terms with operational records. If a receipt is missing or mismatched, identity, account setup, scoped record retrieval, privacy requests, holds, and approved deletion remain available while the district resolves registration.

The public application cannot prevent someone from modifying source to bypass a setup check. License permissions and application authorization serve different purposes; never rely on receipt possession to authorize access to a student.


## Privacy maintenance release

Apply `0008_privacy_operations.sql` before this release. Configure `DELETION_HMAC_KEY` as a stable random encrypted secret of at least 48 characters. Keep its backup separately with restricted recovery material. Production destruction fails closed without it. Do not change or lose it without reconciling existing keyed suppressions. Evaluation-only fallback is for fictional data.

Administrators use **Privacy & access → Apply correction** on a verified Correction request. The maintenance route is independent of subscription/license entitlement, remains district/school scoped, version-checked and audited, and rejects identifier/school/year/owner reassignment. The fields maintenance API can also correct supported structured factual fields; normal decision requirements still apply. Uploaded file metadata can be corrected, and a request-bound corrected copy can be added without ordinary entitlement. The old file remains until separate approved removal. Approved targeted file or worksheet removal respects other open requests and all holds and updates stored historical references/content. Records with more than 200 snapshots fail without mutation and need an operator-assisted full-history removal. Keep an external restricted removal ledger for reconciliation of older backups before restoration.

Full-record JSON packets include amendment decisions and a superseded-history notice. They do not contain a ZIP of uploaded originals; retrieve and review those separately. Privacy request pagination prevents silently dropping older open work. Neither the software's access due date nor a request status substitutes for the District's actual rights process.

Approved whole-student deletion now removes student-linked audit events and writes a fixed-code keyed suppression record instead of raw ID/narrative. Use **Minimize legacy deletion records** only under approved retention authority to convert earlier tombstones and remove associated audit events; this does not change old backups. Treat keyed records as protected data and dispose of them only after their recovery-risk purpose and required retention end. Verify backups/provider copies separately before issuing a final destruction notice.

**Service end & retrieval** records actual agreement dates and an authority reference independently of billing. Retrieval mode blocks routine record operations, uploads and inference, and the scheduler excludes that tenant. Billing-inactive hosted tenants also stop reminder processing. Rights maintenance and retrieval remain available; no automatic irreversible cleanup is scheduled from a failed payment. The operator must follow the signed retention schedule and verify all stores/providers and notice delivery. SSO sign-out now uses the fixed Cloudflare Access logout route after local session cleanup; verify that behavior with configured identities and its account-wide effects before release.

## Privacy request queue and case workflow

Apply `0009_privacy_request_workflow.sql` after 0008 before serving this release. Back up and review the database using the district's deployment procedure. This compatible migration adds versioned workflow metadata and student-linked request events. Existing status and notes are preserved; the migration does not infer verification, response readiness, delivery, assignment or closure evidence. No new credentials or provider integrations are required for this workflow.

Privacy & access offers Open, Overdue, Completed and All views, type/search filters, deadline ordering and pagination. Open means Identity review or Verified · in progress; Completed includes Responded and Closed. The existing response target remains 45 calendar days after receipt. District staff must assess applicable procedures and any earlier deadline. The queue is scoped to authenticated administrators, including during subscription lapse and service-end retrieval mode. Educators cannot inspect or manage cases.

Open a request to assign an authorized active administrator, verify identity/record rights, review corrections, record the reviewed response, record actual secure delivery, and close the case. References should point to district-approved restricted verification/delivery evidence; do not enter identity documents or secrets. The application does not verify the underlying evidence, send responses or notify assigned owners. Staff perform those actions through approved channels. Preparing/downloading a review copy records an export, not delivery. Full record JSON includes workflow history and requires staff review/redaction before disclosure; original evidence is retrieved separately.

Verification, preparation, delivery and closure have distinct server-side checks. A changed student version after response preparation requires a fresh review. Updates require the current request version; conflicting saves are rejected without an extra event or audit entry. Reopening preserves earlier activity and the original deadline while clearing response readiness/delivery for the new response. Documented withdrawal or closure without disclosure requires a reason. Existing Responded/Closed cases lacking structured evidence show a legacy notice; reopen them to start structured tracking if appropriate.

Workflow events and correction amendments stay in the tenant/student scope, with paginated request history. They cascade through an approved student purge. A closed case does not itself authorize disposal; additional holds and district retention authority still apply. Names, notes and evidence references follow display privacy; search text is cleared on hide and case form drafts remain detached until reveal. Case contents are not sent to AI.

## School worksheet libraries and direct scans

After migration 0010, apply `0011_school_worksheets.sql` and `0012_worksheet_permissions.sql` in order before serving this version. The migrations add template history, school recommendation visibility, district and personal templates and per-school settings. Existing activities remain intact. Verify the defaults in **ICAP guide → Worksheet studio → Permissions** for each school. School admins can manage their own library and educators with editing access can plan and assign work to their own students. Educator personal copies are opt-in.

Test district and school template scope, private library isolation, read-only access and revocation on fictional records. Saved prompts become part of the student portfolio and stay available to authorized staff even when the creator loses access to the library. Review [worksheet roles and limits](resource-authoring.md#worksheet-studio) before inviting educators.

The app and fictional demo permit camera access from their own origin. Additional host policies can restrict camera use. The scanner requires a secure top-level page, a supported camera and user permission. It does not request microphone access. Direct capture bypasses the photo library and does not write to persistent application storage on the device. The browser or operating system may create temporary data. Schools requiring a guarantee of no local writes should keep the camera disabled. Choosing an existing file is a separate workflow. Test phones and laptop webcams with fictional pages before staff use.
