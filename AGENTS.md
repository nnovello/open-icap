# Project requirements

Student-data privacy is a core product requirement, explicitly requested by the project owner. Preserve this requirement in all future design, implementation, testing and deployment work.

- Keep each district's student data siloed. Derive district and school scope from authenticated server membership; never trust a district, school, student or document identifier supplied by the browser as authorization.
- Enforce scope on every record and evidence operation, including search/AI assignment, uploads, listings, previews, downloads, exports, history, reminders and deletion. Known identifiers must not allow access across districts or unauthorized schools.
- Keep evidence bytes and metadata private. Use authenticated retrieval, no-store responses and nonpublic storage. Preserve retention holds and cascade approved student deletion through associated evidence.
- Both Full AI and Safe AI may receive approved structured requirement statuses under request-local student aliases. Never send names, real IDs, contact details, school/staff identities, raw questions, free-text records, evidence bytes/text, filenames, evidence locations, assignment instructions or alias-to-identity mappings to any model. Keep mappings inside authenticated ICAP; restore real names only after inference in the authorized UI when student details are revealed. Preserve strict prompt allowlists, district/school scoping and Safe AI network isolation.
- Preserve display privacy for names, narrative, filenames, previews and downloads. Avoid sensitive data in application logs, analytics, public URLs, browser persistence or build artifacts.
- Include meaningful regression tests for district/school isolation when changing data access, especially shared student identifiers and known document identifiers. Explain any material privacy limitation before release.
