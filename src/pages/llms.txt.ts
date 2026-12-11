import type { APIRoute } from 'astro';

const content = `# QuickResumeMaker

> QuickResumeMaker is a free, browser-based resume builder and job-search toolkit. It helps people create and export resumes, compare resume text with job descriptions, import existing documents, and organize applications. Resume and job-search content is processed in the browser; the product does not require an account or a generative-AI API.

## Official website

- https://quickresumemaker.online/

## Main tools

- [Resume builder](https://quickresumemaker.online/builder/): Create, edit, preview, and export a resume.
- [ATS-style resume checker](https://quickresumemaker.online/ats-checker/): Compare pasted resume text with a job description and identify overlapping and missing terms.
- [Resume importer](https://quickresumemaker.online/import/): Extract selectable text from PDF, DOCX, and TXT files locally and create an editable draft.
- [Career workspace](https://quickresumemaker.online/workspace/): Track job applications and interview notes in browser storage.
- [Career tools](https://quickresumemaker.online/career-tools/): Use interview preparation and career calculators.

## Role-specific resume guides

- [Data analyst resume builder](https://quickresumemaker.online/resume-for-data-analyst/): Highlight SQL, analytics tools, dashboards, projects, and measurable business outcomes.
- [Marketing manager resume builder](https://quickresumemaker.online/resume-for-marketing-manager/): Present campaign performance, channel strategy, budgets, and growth outcomes.
- [Product manager resume builder](https://quickresumemaker.online/resume-for-product-manager/): Explain product strategy, discovery, prioritisation, launches, and product metrics.
- [Project manager resume builder](https://quickresumemaker.online/resume-for-project-manager/): Show delivery scope, timelines, budgets, risks, and stakeholder leadership.
- [Software engineer resume builder](https://quickresumemaker.online/resume-for-software-engineer/): Describe technical skills, engineering projects, reliability, scale, and impact.
- [UX designer resume builder](https://quickresumemaker.online/resume-for-ux-designer/): Cover user research, interaction design, accessibility, usability, and portfolio work.

## About the project

- Creator: Abhinand PS
- Product: QuickResumeMaker
- Cost: Free to use
- Platform: Browser-based web application
- Privacy model: Resume drafts and job-search data are stored locally in browser storage.

## Accuracy and limitations

The ATS-style match and resume quality scores are heuristic estimates based on text overlap and common resume signals. They are not scores from an employer's applicant tracking system, do not predict hiring outcomes, and do not guarantee interviews. The product does not currently use generative AI to evaluate resumes. Imported documents may need manual correction; scanned PDFs requiring OCR are not supported by the lightweight importer.

## Privacy

Exported files and share links are user-initiated. Anyone with a resume share link may be able to read the data embedded in that link. See https://quickresumemaker.online/privacy/ for the privacy explanation.

## Policies and project information

- [About](https://quickresumemaker.online/about/)
- [Privacy](https://quickresumemaker.online/privacy/)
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
