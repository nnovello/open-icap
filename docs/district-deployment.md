# District deployment and operations

Open ICAP is source-available under the [District Use License](../LICENSE), offered by Advocate Intelligent Marketing LLC, doing business as Advocate. Registered public school districts pay no software license fee for their own district deployment. Infrastructure and optional provider services remain the district's responsibility.

## Installation checklist

1. Obtain the source release, retain its license and version, install Node.js 24 or newer, and run `npm ci`, `npm test`, `npm run check`, and `npm run build`.
2. Register the district with Advocate. An authorized representative must accept the exact license version after district approvals. Until online email is configured, use Advocate's written registration process. Retain the accepted license and signed JSON receipt.
3. Create a district-controlled Cloudflare account and private D1 database with the intended jurisdiction. Replace the database placeholder in `wrangler.jsonc`. Configure an HTTPS custom domain and `APP_ORIGIN`. Keep public workers.dev and preview origins disabled.
4. Review and apply every migration in `drizzle/`, in order, through Wrangler. Do not edit already applied migrations. The licensing migration is `0006_district_license.sql`; role management also requires `0007_school_admin_roles.sql`. Existing Educator grants remain restricted, existing School Admins retain their role, and pending invitations remain Educator invitations.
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
