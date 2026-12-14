import { jsPDF } from 'jspdf';
import type { ResumeData } from './types';

export function downloadResumePdf(data: ResumeData) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: data.pageSize === 'A4' ? 'a4' : 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const accent = /^#[0-9a-f]{6}$/i.test(data.accent) ? data.accent : '#4f46e5';
  const rgb: [number, number, number] = [parseInt(accent.slice(1, 3), 16), parseInt(accent.slice(3, 5), 16), parseInt(accent.slice(5, 7), 16)];
  let y = margin;

  const ensureSpace = (height: number) => {
    if (y + height > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };
  const writeText = (value: string, size = 9, options: { bold?: boolean; color?: [number, number, number]; gap?: number } = {}) => {
    if (!value?.trim()) return;
    doc.setFont('helvetica', options.bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...(options.color || ([35, 42, 55] as [number, number, number])));
    const lines = doc.splitTextToSize(value.trim(), contentWidth) as string[];
    const lineHeight = size * 0.42;
    ensureSpace(lines.length * lineHeight + (options.gap ?? 1));
    doc.text(lines, margin, y);
    y += lines.length * lineHeight + (options.gap ?? 1);
  };
  const section = (heading: string) => {
    if (y > margin + 2) y += 3;
    ensureSpace(10);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...rgb);
    doc.text(heading.toUpperCase(), margin, y);
    y += 2;
    doc.setDrawColor(...rgb);
    doc.setLineWidth(0.35);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(21);
  doc.setTextColor(20, 30, 48);
  const nameLines = doc.splitTextToSize(data.fullName || 'Your Name', contentWidth) as string[];
  doc.text(nameLines, margin, y);
  y += nameLines.length * 9;
  if (data.headline) writeText(data.headline, 11, { bold: true, color: rgb, gap: 2 });
  const contact = [data.location, data.phone, data.email, data.website, data.linkedin].filter(Boolean).join('  |  ');
  if (contact) writeText(contact, 8, { color: [90, 99, 112], gap: 2 });
  if (data.summary) { section('Profile'); writeText(data.summary, 9); }

  for (const key of data.sectionOrder) {
    if (key === 'summary') continue;
    if (key === 'experience' && data.experience.length) {
      section('Experience');
      for (const item of data.experience) {
        writeText(item.role, 9.5, { bold: true, gap: 0.5 });
        writeText([item.company, item.location, [item.start, item.current ? 'Present' : item.end].filter(Boolean).join(' – ')].filter(Boolean).join('  |  '), 8, { color: [90, 99, 112], gap: 1 });
        for (const bullet of item.bullets.split('\n').map(x => x.trim()).filter(Boolean)) writeText('• ' + bullet, 8.5, { gap: 0.5 });
        y += 2;
      }
    } else if (key === 'education' && data.education.length) {
      section('Education');
      for (const item of data.education) {
        writeText(item.degree, 9.5, { bold: true, gap: 0.5 });
        writeText([item.school, item.location, [item.start, item.end].filter(Boolean).join(' – '), item.score].filter(Boolean).join('  |  '), 8.5, { gap: 1 });
        if (item.details) writeText(item.details, 8.5);
      }
    } else if (key === 'skills' && data.skills) {
      section('Skills'); writeText(data.skills, 8.5);
    } else if (key === 'projects' && data.projects.length) {
      section('Projects');
      for (const item of data.projects) { writeText([item.name, item.link].filter(Boolean).join('  |  '), 9.5, { bold: true }); writeText(item.details, 8.5); }
    } else if (key === 'certifications' && data.certifications.length) {
      section('Certifications');
      for (const item of data.certifications) writeText([item.name, item.issuer, item.date].filter(Boolean).join('  |  '), 8.5);
    } else {
      const custom = data.customSections.find(item => item.id === key);
      if (custom) { section(custom.title); writeText(custom.content, 8.5); }
    }
  }

  const safeName = (data.fullName || 'resume').trim().replace(/[^a-z0-9-_]+/gi, '-').replace(/^-|-$/g, '') || 'resume';
  doc.save(safeName + '.pdf');
}
