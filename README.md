# QuickResumeMaker

A browser-first resume and cover-letter studio. The app is designed to work without an account, backend, AI API, or document upload service.

## Features
- Live resume editor and print preview with modern, classic and compact layouts.
- Region-aware resume conventions for US, UK, Canada, EU, DACH, India, APAC and Middle East.
- Optional profile photo upload. Images are resized locally in the browser before being stored with the resume.
- A4 and US Letter page setup, font selection, accent colour, section ordering and custom sections.
- Work experience, education, skills, projects and certifications, plus flexible custom sections for awards, volunteering, publications, languages, coursework and more.
- Multiple local drafts with duplicate and delete actions; autosave uses IndexedDB with a localStorage fallback.
- JSON import/export and compressed share links (anyone with a share link can read the included resume data).
- ATS-friendly plain-text preview and copy.
- Local resume import and rebuild workflow for selectable-text PDF, DOCX and TXT files. Extracted text is mapped heuristically into a fresh editable resume; review all fields before use.
- PDF text extraction checker for reviewing selectable text in an existing PDF.
- Local resume quality review with actionable checks for contact details, summary, experience, skills, measurable impact and common vague phrases.
- DOCX export using a browser-side document generator, in addition to print-to-PDF and JSON backup.
- Client-side resume score and job-description match analysis with keyword and improvement suggestions.
- Editable cover-letter draft generator based on the current resume.
- Private job application tracker at `/workspace/`, with statuses, interview dates, notes, search and CSV export.
- Offline app shell and installable PWA manifest; pages and assets are refreshed from the network when online and served from cache when offline.
- Print-to-PDF with no app watermark. Use the browser print dialog and choose Save as PDF.

## Importing an existing resume
Open **Import resume** from the home page or builder. Select a selectable-text PDF, DOCX or TXT file. The browser extracts text, detects common section headings, and maps likely profile details, experience, education, skills, projects and certifications into a new resume draft. Choose **Create brand-new editable resume** to open the result in the builder.

The importer is heuristic rather than a perfect document parser. Complex columns, tables, graphics, unusual headings and unusual date formats can be misread. Scanned PDFs require OCR and are not supported by the lightweight importer. Always review the imported content and correct names, dates, employers and achievements.

## Privacy and limitations
Resume content and uploaded photos stay in the browser's local storage unless the user explicitly shares a link or exports a file. There is no server-side account or cloud sync. Job applications are stored locally in browser storage as well. Browser storage can be cleared by the user or limited by the browser. Share links contain the resume data in the URL and should be treated as public to anyone who receives the link.

The keyword comparison and resume score are heuristic tools, not actual employer ATS verdicts or hiring predictions. Cover letters are template-based drafts, not AI-generated claims. Users should verify all details and only include truthful qualifications. Photo use is optional and should follow local hiring norms.

## Client-side architecture
- PDF extraction: PDF.js.
- DOCX extraction: Mammoth browser build.
- DOCX export: `docx` package loaded only when requested.
- Resume drafts: IndexedDB with localStorage fallback.
- Job tracker: localStorage with CSV export.
- Offline app shell: versioned service worker and web app manifest.
- Resume and job-match checks: deterministic local TypeScript rules; no generative AI is used.

## Cache refresh and clean builds
The service worker uses a versioned cache, removes older QuickResumeMaker caches during activation, checks for updates on page load, and prefers fresh network responses while online. Cached pages and assets are used as an offline fallback. Updating the app does not clear resume drafts or job-tracker data stored in IndexedDB/localStorage.

If an old page remains visible after a deployment:
1. Reload the page once; the updated service worker should activate and refresh the page automatically.
2. If needed, perform a hard refresh: `Ctrl + Shift + R` on Windows/Linux or `Cmd + Shift + R` on macOS.
3. If the browser still shows an old version, open the site's browser storage/site settings and clear only **cached files** or unregister the site's service worker, then reload. Do not clear site data/storage unless you have exported your local resumes and job tracker first.

For a clean local production build, run:
```sh
npm install
npm run clean
npm run check
npm run build
```

The static website still uses the hosting provider's bandwidth allowance. There are no app-owned API calls, AI token charges or backend compute services in these workflows. See [client-side feature notes](docs/CLIENT_SIDE_FEATURES.md) for limitations.

## Development
```sh
npm install
npm run dev
npm run test
```
