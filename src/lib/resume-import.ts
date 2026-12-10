import type { ResumeData } from './types';

export interface ResumeImportResult {
  text: string;
  data: Partial<ResumeData>;
  warnings: string[];
  detectedSections: string[];
}

const sectionAliases: Record<string, string[]> = {
  summary: ['summary', 'professional summary', 'profile', 'career profile', 'objective', 'professional profile', 'about me'],
  experience: ['experience', 'work experience', 'professional experience', 'employment history', 'work history', 'career history'],
  education: ['education', 'academic background', 'academic qualifications', 'qualifications'],
  skills: ['skills', 'technical skills', 'core skills', 'key skills', 'competencies', 'areas of expertise'],
  projects: ['projects', 'selected projects', 'personal projects', 'key projects'],
  certifications: ['certifications', 'certificates', 'licenses', 'licences', 'professional development']
};

const clean = (value: string) => value.replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').trim();
const id = () => globalThis.crypto?.randomUUID?.() ?? `import-${Date.now()}-${Math.random().toString(36).slice(2)}`;

function headingFor(line: string): string | undefined {
  const normalized = clean(line).toLowerCase().replace(/[:|•]+$/g, '').replace(/[^a-z &/]/g, '').trim();
  return Object.entries(sectionAliases).find(([, aliases]) => aliases.includes(normalized))?.[0];
}

function sectionBlocks(lines: string[]) {
  const blocks: Record<string, string[]> = {};
  let current = 'intro';
  for (const line of lines) {
    const heading = headingFor(line);
    if (heading) {
      current = heading;
      blocks[current] ??= [];
    } else {
      (blocks[current] ??= []).push(line);
    }
  }
  return blocks;
}

function splitEntries(lines: string[]) {
  const entries: string[][] = [];
  let current: string[] = [];
  for (const line of lines) {
    if (!line) continue;
    const looksLikeNewEntry = /(?:19|20)\d{2}|present|current|\bjan\b|\bfeb\b|\bmar\b|\bapr\b|\bmay\b|\bjun\b|\bjul\b|\baug\b|\bsep\b|\boct\b|\bnov\b|\bdec\b/i.test(line);
    if (looksLikeNewEntry && current.length >= 2) {
      entries.push(current);
      current = [];
    }
    current.push(line);
  }
  if (current.length) entries.push(current);
  return entries;
}

export function parseResumeText(raw: string): ResumeImportResult {
  const text = raw.replace(/\r/g, '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const lines = text.split('\n').map(clean).filter(Boolean);
  const blocks = sectionBlocks(lines);
  const intro = blocks.intro ?? [];
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? '';
  const phone = text.match(/(?:\+?\d[\d ().-]{7,}\d)/)?.[0]?.trim() ?? '';
  const linkedin = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w-]+/i)?.[0] ?? '';
  const website = text.match(/(?:https?:\/\/)?(?:www\.)?[\w-]+\.(?:com|io|dev|net|org|me|co)(?:\/[^\s]*)?/i)?.[0] ?? '';
  const nameCandidate = intro.find(line => !line.includes('@') && !/\d/.test(line) && line.split(' ').length >= 2 && line.split(' ').length <= 5 && !/resume|curriculum vitae/i.test(line)) ?? '';
  const summary = (blocks.summary ?? []).join('\n').trim();
  const skillLines = blocks.skills ?? [];
  const skills = skillLines.join(', ').replace(/[•|]/g, ', ').replace(/\s*,\s*/g, ', ').trim();
  const experience = splitEntries(blocks.experience ?? []).map(entry => {
    const first = entry[0] ?? '';
    const role = first.length < 90 ? first : '';
    const company = entry[1] && !/\d{4}/.test(entry[1]) ? entry[1] : '';
    const dateLine = entry.find(x => /(?:19|20)\d{2}|present|current/i.test(x)) ?? '';
    const years = dateLine.match(/(?:19|20)\d{2}|present|current/gi) ?? [];
    const bullets = entry.slice(role && company ? 2 : 1).filter(x => x.length > 18).map(x => x.replace(/^[•●▪*-]\s*/, '')).join('\n');
    return { id: id(), role, company, location: '', start: years[0] ?? '', end: years[1] ?? '', current: /present|current/i.test(dateLine), bullets };
  }).filter(x => x.role || x.company || x.bullets);
  const education = splitEntries(blocks.education ?? []).map(entry => {
    const first = entry[0] ?? '';
    const second = entry[1] ?? '';
    const dateLine = entry.find(x => /(?:19|20)\d{2}/.test(x)) ?? '';
    const years = dateLine.match(/(?:19|20)\d{2}/g) ?? [];
    return { id: id(), school: first, degree: second, location: '', start: years[0] ?? '', end: years[1] ?? years[0] ?? '', score: '', details: entry.slice(2).join(' ') };
  }).filter(x => x.school || x.degree);
  const projects = (blocks.projects ?? []).map(line => line.replace(/^[•●▪*-]\s*/, '')).filter(x => x.length > 8).map(line => ({ id: id(), name: line.slice(0, 80), link: '', details: line.length > 80 ? line.slice(80) : '' }));
  const certifications = (blocks.certifications ?? []).map(line => line.replace(/^[•●▪*-]\s*/, '')).filter(Boolean).map(line => ({ id: id(), name: line, issuer: '', date: '' }));
  const warnings: string[] = [];
  if (!nameCandidate) warnings.push('Name was not confidently identified. Please check Personal details.');
  if (!summary) warnings.push('No clearly labelled summary section was found.');
  if (!experience.length) warnings.push('No work experience entries were confidently detected.');
  if (!education.length) warnings.push('No education entries were confidently detected.');
  if (!skills) warnings.push('No clearly labelled skills section was found.');
  if (text.trim().length < 100) warnings.push('Very little text was extracted. This may be a scanned/image-only document.');
  return {
    text,
    data: {
      fullName: nameCandidate,
      email,
      phone,
      linkedin,
      website,
      summary,
      skills,
      experience,
      education,
      projects,
      certifications
    },
    warnings,
    detectedSections: Object.keys(blocks).filter(key => key !== 'intro')
  };
}

export async function extractResumeText(file: File): Promise<string> {
  const extension = file.name.toLowerCase().split('.').pop();
  if (extension === 'txt' || file.type === 'text/plain') return file.text();
  if (extension === 'docx' || file.type.includes('wordprocessingml')) {
    const mammoth = await import('mammoth/mammoth.browser');
    const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return result.value;
  }
  if (extension === 'pdf' || file.type === 'application/pdf') {
    const pdfjs = await import('pdfjs-dist');
    const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const pages: string[] = [];
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const rows = new Map<number, string[]>();
      for (const item of content.items) {
        if (!('str' in item) || !item.str.trim()) continue;
        const y = Math.round(item.transform[5] / 3) * 3;
        rows.set(y, [...(rows.get(y) ?? []), item.str]);
      }
      pages.push([...rows.entries()].sort((a, b) => b[0] - a[0]).map(([, parts]) => parts.join(' ')).join('\n'));
    }
    return pages.join('\n');
  }
  throw new Error('Unsupported file. Upload a PDF, DOCX or TXT resume.');
}
