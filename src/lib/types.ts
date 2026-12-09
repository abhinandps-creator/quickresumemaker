export type Region = 'US' | 'UK' | 'Canada' | 'EU' | 'DACH' | 'India' | 'APAC' | 'Middle East';
export type TemplateId = 'modern' | 'classic' | 'compact';

export interface ResumeData {
  id: string;
  title: string;
  region: Region;
  template: TemplateId;
  accent: string;
  font: string;
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  summary: string;
  photo: string;
  nationality: string;
  workPermit: string;
  languages: string;
  educationScale: 'percentage' | 'cgpa' | 'gpa';
  education: { id: string; school: string; degree: string; location: string; start: string; end: string; score: string; details: string }[];
  experience: { id: string; company: string; role: string; location: string; start: string; end: string; current: boolean; bullets: string }[];
  skills: string;
  projects: { id: string; name: string; link: string; details: string }[];
  certifications: { id: string; name: string; issuer: string; date: string }[];
  customSections: { id: string; title: string; content: string }[];
  sectionOrder: string[];
}

export interface SavedResume { id: string; title: string; updatedAt: number; data: ResumeData; }