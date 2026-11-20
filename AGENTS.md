# Project requirements

Student-data privacy is a core product requirement, explicitly requested by the project owner. Preserve this requirement in all future design, implementation, testing and deployment work.

- Keep each district's student data siloed. Derive district and school scope from authenticated server membership; never trust a district, school, student or document identifier supplied by the browser as authorization.
- Enforce scope on every record and evidence operation, including search/AI assignment, uploads, listings, previews, downloads, exports, history, reminders and deletion. Known identifiers must not allow access across districts or unauthorized schools.
- Keep evidence bytes and metadata private. Use authenticated retrieval, no-store responses and nonpublic storage. Preserve retention holds and cascade approved student deletion through associated evidence.
- Do not send student records, evidence files, filenames or assignment instructions to external AI services. Preserve the existing Full AI allowlist and Safe AI isolation boundaries.
- Preserve display privacy for names, narrative, filenames, previews and downloads. Avoid sensitive data in application logs, analytics, public URLs, browser persistence or build artifacts.
- Include meaningful regression tests for district/school isolation when changing data access, especially shared student identifiers and known document identifiers. Explain any material privacy limitation before release.
