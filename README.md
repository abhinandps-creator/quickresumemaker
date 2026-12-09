# QuickResumeMaker

Privacy-first, client-side international resume and CV maker.

## Stack
Astro static site generation, React + TypeScript editor island, Tailwind CSS, IndexedDB/localStorage draft storage, browser print-to-PDF, and PDF.js local text extraction.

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

Deploy `dist/` to Cloudflare Pages. Build command: `npm run build`; output directory: `dist`; use Node.js 20+.

## Privacy
Resume data stays in the browser. Shared URLs encode resume data in the fragment; anyone with that link can read it. Do not share sensitive details through share links.

## PDF
The resume is rendered as normal HTML text. Use Print / Save as PDF in the browser for selectable text. The PDF checker extracts text locally; its heuristic result is not an ATS guarantee.

## Domain
The site is configured for https://quickresumemaker.online in astro.config.mjs. Add the domain in Cloudflare Pages and configure DNS as Cloudflare directs.