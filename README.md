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
- Local PDF text extraction checker for reviewing selectable text in an existing PDF.
- Job-description keyword comparison that runs locally. It is a writing aid, not an ATS score or hiring prediction.
- Editable cover-letter draft generator based on the current resume.
- Print-to-PDF with no app watermark. Use the browser print dialog and choose Save as PDF.

## Privacy and limitations
Resume content and uploaded photos stay in the browser's local storage unless the user explicitly shares a link or exports a file. There is no server-side account or cloud sync. Browser storage can be cleared by the user or limited by the browser. Share links contain the resume data in the URL and should be treated as public to anyone who receives the link.

The keyword comparison is intentionally simple and does not predict ATS outcomes. Cover letters are template-based drafts, not AI-generated claims. Users should verify all details and only include truthful qualifications. Photo use is optional and should follow local hiring norms.

## Development
```sh
npm install
npm run dev
npm run check
npm run build
```
