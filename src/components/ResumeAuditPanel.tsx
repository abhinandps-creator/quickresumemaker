import React from 'react';
import { Download } from 'lucide-react';
import type { ResumeData } from '../lib/types';
import { auditResume } from '../lib/resume-audit';

export default function ResumeAuditPanel({ data }: { data: ResumeData }) {
  const audit = auditResume(data);
  const report = [
    'Resume quality review: ' + audit.score + '/100',
    '',
    'Improvement suggestions',
    ...audit.findings.map(item => '- ' + item.title + ': ' + item.detail),
    '',
    'Detected strengths',
    ...audit.strengths.map(item => '- ' + item)
  ].join('\n');
  const download = () => {
    const url = URL.createObjectURL(new Blob([report], { type: 'text/plain;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'resume-review.txt'; anchor.click(); URL.revokeObjectURL(url);
  };
  const repeatedSpaces = /\s{2,}/.test([data.fullName, data.summary, data.skills, ...data.experience.map(x => x.bullets)].join(' '));
  const repeatedWords = /\b(\w+)\s+\1\b/i.test([data.summary, ...data.experience.map(x => x.bullets)].join(' '));
  return <div className="rounded-2xl border bg-white p-5 shadow-sm sm:p-7">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-bold">Resume quality review</h2><p className="text-sm text-slate-500">Local, rule-based checks. Not an ATS prediction.</p></div><strong className="text-3xl text-indigo-600">{audit.score}/100</strong></div>
    <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600" style={{ width: audit.score + '%' }}/></div>
    <div className="mt-5 grid gap-5 md:grid-cols-2"><section><h3 className="mb-2 text-sm font-bold">Suggestions ({audit.findings.length})</h3><div className="space-y-2">{audit.findings.map(item => <article key={item.id} className="rounded-xl border p-3"><div className="flex items-center justify-between gap-2"><strong className="text-sm">{item.title}</strong><span className="text-[10px] font-bold uppercase text-slate-400">{item.severity}</span></div><p className="mt-1 text-xs leading-5 text-slate-600">{item.detail}</p></article>)}</div></section>
    <section><h3 className="mb-2 text-sm font-bold">Strengths ({audit.strengths.length})</h3><ul className="space-y-2">{audit.strengths.map((item,index) => <li key={index} className="rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{item}</li>)}</ul><h3 className="mb-2 mt-5 text-sm font-bold">Writing cleanup</h3><ul className="space-y-2 text-xs text-slate-600"><li>{repeatedSpaces ? 'Repeated spaces detected; review spacing.' : 'No repeated spaces detected.'}</li><li>{repeatedWords ? 'Adjacent repeated words detected.' : 'No adjacent repeated words detected.'}</li><li>{/\b(responsible for|duties included|helped with)\b/i.test(report) ? 'Consider replacing vague phrases with specific actions.' : 'Use specific action verbs and measurable outcomes where truthful.'}</li></ul></section></div>
    <button onClick={download} className="mt-5 rounded-xl border px-4 py-2.5 text-sm font-semibold"><Download size={15} className="mr-1 inline"/>Download review report</button>
  </div>;
}
