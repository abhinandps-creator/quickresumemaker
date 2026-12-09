import type { ResumeData, Region } from './types';

export const regions: Region[] = ['US', 'UK', 'Canada', 'EU', 'DACH', 'India', 'APAC', 'Middle East'];

export function createResume(region: Region = 'US'): ResumeData {
  return {
    id: crypto.randomUUID(), title: 'My resume', region, template: 'modern', accent: '#4f46e5', font: 'DM Sans',
    fullName: 'Alex Morgan', headline: 'Product Designer', email: 'alex.morgan@email.com', phone: '+1 555 010 2040',
    location: 'New York, NY', website: 'alexmorgan.design', linkedin: 'linkedin.com/in/alexmorgan',
    summary: 'Product designer with 6+ years of experience turning complex problems into intuitive digital experiences. Skilled at partnering with engineering and research teams to ship accessible, measurable products.',
    photo: '', nationality: '', workPermit: '', languages: 'English — Native',
    educationScale: region === 'India' ? 'cgpa' : 'gpa',
    education: [{ id: crypto.randomUUID(), school: 'University of Design', degree: 'B.A. Interaction Design', location: 'New York, NY', start: '2015', end: '2019', score: '', details: 'Graduated with distinction' }],
    experience: [{ id: crypto.randomUUID(), company: 'Northstar Studio', role: 'Senior Product Designer', location: 'New York, NY', start: '2021', end: '', current: true, bullets: 'Led end-to-end design for a platform used by 120K+ customers.\nImproved activation by 24% through research-led onboarding experiments.\nBuilt a design system adopted by 5 product teams.' }],
    skills: 'Product strategy, UX research, Figma, Prototyping, Design systems, Accessibility, SQL',
    projects: [{ id: crypto.randomUUID(), name: 'Open Banking Redesign', link: '', details: 'Redesigned core money-management flows, reducing task completion time by 32%.' }],
    certifications: [{ id: crypto.randomUUID(), name: 'Professional Scrum Product Owner I', issuer: 'Scrum.org', date: '2023' }],
    customSections: [],
    sectionOrder: ['summary', 'experience', 'education', 'skills', 'projects', 'certifications']
  };
}

export const sampleResume = createResume('US');