import type { ResumeData } from './types';

export interface AuditFinding { id: string; title: string; detail: string; severity: 'high' | 'medium' | 'tip'; }
export interface ResumeAudit { score: number; findings: AuditFinding[]; strengths: string[]; }

export function auditResume(data: ResumeData): ResumeAudit {
  const findings: AuditFinding[] = [];
  const strengths: string[] = [];
  const add = (id: string, title: string, detail: string, severity: AuditFinding['severity'] = 'medium') => findings.push({ id, title, detail, severity });
  if (!data.fullName.trim()) add('name', 'Add your name', 'Your name should be easy to identify at the top of the document.', 'high'); else strengths.push('Name is present.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) add('email', 'Check your email address', 'Add a professional email address with a valid format.', 'high'); else strengths.push('Email address looks valid.');
  if (!data.phone.trim()) add('phone', 'Consider adding a phone number', 'A reachable phone number can help recruiters contact you.');
  if (!data.headline.trim()) add('headline', 'Add a target headline', 'State the role or professional specialty you are pursuing.');
  if (data.summary.trim().length < 80) add('summary', 'Strengthen your summary', 'Aim for a concise 2–4 line summary that includes your specialty, experience level and strongest evidence.'); else strengths.push('Professional summary has useful detail.');
  if (!data.experience.length) add('experience', 'Add work experience', 'Include relevant employment, internships, freelance work or practical experience.', 'high');
  if (data.experience.length && data.experience.every(item => !item.bullets.trim())) add('bullets', 'Add achievement bullets', 'Describe what you delivered, the action you took and the result.');
  const bullets = data.experience.flatMap(item => item.bullets.split('\n').map(line => line.trim()).filter(Boolean));
  if (bullets.length >= 3) strengths.push('Experience includes multiple bullet points.');
  if (bullets.length && !bullets.some(line => /\b(\d+%?|\$\s?\d+|\d+[kKmM]?\+?|increased|reduced|saved|improved|grew|delivered)\b/i.test(line))) add('metrics', 'Add evidence and measurable impact', 'Where truthful, quantify scale, time saved, revenue, quality, users or improvements.');
  if (bullets.some(line => /\b(responsible for|duties included|helped with|worked on)\b/i.test(line))) add('weak-phrases', 'Replace vague phrases', 'Try precise action verbs and describe your direct contribution.');
  if (data.education.length) strengths.push('Education section is present.'); else add('education', 'Add education or training', 'Include degrees, relevant coursework, bootcamps or professional training.');
  if (!data.skills.trim()) add('skills', 'Add relevant skills', 'List skills that are relevant to the roles you are applying for.', 'high'); else strengths.push('Skills section is present.');
  if (data.skills.split(/[,;\n]/).filter(x => x.trim()).length > 25) add('skills-focus', 'Prioritize your skills', 'A shorter, role-relevant skills list is usually easier to scan.', 'tip');
  if (data.projects.length) strengths.push('Projects section is present.');
  if (!data.linkedin && !data.website) add('links', 'Consider adding a professional link', 'Add LinkedIn, a portfolio or a relevant project link if you have one.', 'tip');
  if (data.summary && /passionate|hardworking|team player/i.test(data.summary)) add('cliches', 'Make summary more specific', 'Replace generic claims with evidence, domain expertise and concrete outcomes.', 'tip');
  const score = Math.max(0, Math.min(100, 100 - findings.reduce((total, finding) => total + (finding.severity === 'high' ? 15 : finding.severity === 'medium' ? 8 : 3), 0)));
  return { score, findings, strengths };
}
