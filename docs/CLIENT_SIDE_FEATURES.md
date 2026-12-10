# Client-side feature architecture

QuickResumeMaker is intentionally browser-first. Resume content, imported documents, photos, job descriptions and application tracking are processed locally.

## Supported without an application backend
- Resume editor, live preview, templates, section ordering, local drafts and duplicate versions.
- PDF text extraction with PDF.js; DOCX text extraction with Mammoth; TXT import.
- Heuristic resume parsing into editable profile, summary, experience, education, skills, projects and certifications.
- Local keyword comparison and deterministic resume quality checks.
- Cover-letter templates, text export, JSON backup/restore and browser print-to-PDF.
- Job application tracker stored in localStorage and CSV export.
- PWA shell caching for previously visited pages.

## Important limitations
- Scanned PDFs need OCR. OCR is not bundled because it adds a substantial download and CPU cost; users can use selectable-text PDFs or convert/OCR documents locally before importing.
- Parsing is heuristic. Dates, job titles and employers can be ambiguous; users must review extracted fields before saving.
- Grammar and writing helpers are rule-based, not generative AI.
- Browser storage can be cleared or quota-limited by the browser. Users should export JSON backups.
- Static hosting still has provider bandwidth limits. The app itself does not require a dedicated backend or API service.
- Service-worker offline support is strongest after the relevant pages and assets have been visited once. A static site's route fallback depends on the hosting provider.
- Notifications, cloud sync, cross-device sync, live job feeds, email sending, and collaborative editing are not included because they require external services or backend infrastructure.

## Local import formats
- PDF: selectable text via PDF.js.
- DOCX: text extraction via Mammoth's browser build.
- TXT: native File API.
- DOC, RTF and image-only PDFs are not directly parsed in this version.
