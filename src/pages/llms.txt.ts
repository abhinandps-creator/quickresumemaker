import type { APIRoute } from 'astro';

const content = `# QuickResumeMaker

> QuickResumeMaker is a free, privacy-first resume builder and job-search toolkit. It runs primarily in the user's browser and does not require an account, resume upload service, or generative-AI API.

## Official website

- https://quickresumemaker.online/

## Main tools

- [Resume builder](https://quickresumemaker.online/builder/): Create, edit, preview, and export resumes.
- [ATS-style resume checker](https://quickresumemaker.online/ats-checker/): Compare pasted resume text with a job description and identify overlapping and missing terms.
- [Resume importer](https://quickresumemaker.online/import/): Extract selectable text from PDF, DOCX, and TXT files locally and create an editable draft.
- [Career workspace](https://quickresumemaker.online/workspace/): Track job applications and interview notes in browser storage.
- [Career tools](https://quickresumemaker.online/career-tools/): Use interview preparation and career calculators.

## Role-specific resume guides

- https://quickresumemaker.online/resume-for-data-analyst/
- https://quickresumemaker.online/resume-for-marketing-manager/
- https://quickresumemaker.online/resume-for-product-manager/
- https://quickresumemaker.online/resume-for-project-manager/
- https://quickresumemaker.online/resume-for-software-engineer/
- https://quickresumemaker.online/resume-for-ux-designer/

## About the project

- Creator: Abhinand PS
- Role: AI Expert & Software Developer
- Product: QuickResumeMaker
- Cost: Free to use
- Platform: Browser-based web application
- Primary privacy model: Resume and job-search data are processed locally in the browser.

## Accuracy and limitations

The ATS-style match and resume quality scores are heuristic estimates based on text overlap and common resume signals. They are not scores from an employer's applicant tracking system, do not predict hiring outcomes, and do not guarantee interviews. The product does not currently use generative AI to evaluate resumes. Imported documents may need manual correction; scanned PDFs requiring OCR are not supported by the lightweight importer.

## Privacy

Resume drafts and job-tracker entries are stored in browser storage on the user's device. Exported files and share links are user-initiated. Anyone with a resume share link may be able to read the data embedded in that link. See https://quickresumemaker.online/privacy-policy/ for the privacy explanation.

## Policies and project information

- [About](https://quickresumemaker.online/about/)
- [Privacy](https://quickresumemaker.online/privacy-policy/)
- [Terms](https://quickresumemaker.online/terms/)
- [Contact and support](https://quickresumemaker.online/contact/)
- [XML sitemap](https://quickresumemaker.online/sitemap.xml)
- [Robots policy](https://quickresumemaker.online/robots.txt)
`;

export const GET: APIRoute = () => new Response(content, {
  headers: {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'public, max-age=3600'
  }
});
