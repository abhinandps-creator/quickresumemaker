import type { ResumeData } from './types';

export async function downloadResumeDocx(data: ResumeData): Promise<void> {
  const { Document, HeadingLevel, Packer, Paragraph, TextRun } = await import('docx');
  const children: InstanceType<typeof Paragraph>[] = [];
  const addHeading = (text: string) => children.push(new Paragraph({ text, heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 100 } }));
  const addText = (text: string, bold = false) => { if (text.trim()) children.push(new Paragraph({ children: [new TextRun({ text, bold })], spacing: { after: 70 } })); };
  children.push(new Paragraph({ text: data.fullName || 'Resume', heading: HeadingLevel.TITLE }));
  addText(data.headline, true);
  addText([data.email, data.phone, data.location, data.website, data.linkedin].filter(Boolean).join(' | '));
  if (data.summary) { addHeading('Professional Summary'); addText(data.summary); }
  if (data.experience.length) {
    addHeading('Experience');
    for (const item of data.experience) {
      addText([item.role, item.company, item.location, item.start + ' – ' + (item.current ? 'Present' : item.end)].filter(Boolean).join(' | '), true);
      for (const bullet of item.bullets.split('\n').filter(Boolean)) children.push(new Paragraph({ text: bullet, bullet: { indent: 360 }, spacing: { after: 50 } }));
    }
  }
  if (data.education.length) {
    addHeading('Education');
    for (const item of data.education) { addText([item.degree, item.school, item.location, item.start + ' – ' + item.end, item.score].filter(Boolean).join(' | '), true); addText(item.details); }
  }
  if (data.skills) { addHeading('Skills'); addText(data.skills); }
  if (data.projects.length) { addHeading('Projects'); for (const item of data.projects) { addText(item.name + (item.link ? ' — ' + item.link : ''), true); addText(item.details); } }
  if (data.certifications.length) { addHeading('Certifications'); for (const item of data.certifications) addText([item.name, item.issuer, item.date].filter(Boolean).join(' — ')); }
  for (const section of data.customSections) { addHeading(section.title); addText(section.content); }
  const document = new Document({ sections: [{ properties: {}, children }] });
  const blob = await Packer.toBlob(document);
  const url = URL.createObjectURL(blob);
  const anchor = window.document.createElement('a');
  anchor.href = url; anchor.download = (data.fullName || 'resume').trim().replace(/[^a-z0-9_-]+/gi, '-') + '.docx';
  anchor.click(); URL.revokeObjectURL(url);
}
