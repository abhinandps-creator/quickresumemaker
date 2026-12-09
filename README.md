# QuickResumeMaker

Privacy-first, client-side resume and CV builder for international job seekers.

## Stack
- Astro static site generation
- React + TypeScript editor island
- Tailwind CSS
- Browser-only draft storage (IndexedDB with localStorage fallback)
- Browser print-to-PDF (selectable text)
- pdfjs-dist for local PDF text extraction

## Local development
```bash
npm install
npm run dev
```

## Production build
```bash
npm run check
npm run build
npm run preview
```

Deploy the generated `dist/` directory to Cloudflare Pages. Build command: `npm run build`; output directory: `dist`; Node.js version: 20 or newer.

## Privacy
Resume data stays in the browser. There is no account, server-side resume database, or upload endpoint in this starter. Shared links encode resume JSON in the URL fragment; anyone with the link can read the encoded resume. Avoid including sensitive personal details in shared links.

## PDF export
Use the **Download PDF** action in the builder, then choose **Save as PDF** in the browser print dialog. The resume preview is normal HTML text, not a canvas, so the resulting PDF text remains selectable.

## PDF ATS check
The checker reads a PDF locally in the browser through PDF.js. It does not upload the selected file. Results are heuristic and cannot guarantee how a particular employer's ATS will parse a document.

## Domain
The Astro site URL is configured as `https://quickresumemaker.online` in `astro.config.mjs`. Add that custom domain in Cloudflare Pages and update its DNS records as instructed by Cloudflare.