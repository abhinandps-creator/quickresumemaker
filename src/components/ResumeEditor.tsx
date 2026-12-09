import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Download, FileJson, FileText, Plus, Printer, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import ResumePreview from './ResumePreview';
import { createResume, regions } from '../lib/defaults';
import { deleteResume, listResumes, saveResume } from '../lib/storage';
import type { Region, ResumeData, SavedResume } from '../lib/types';

const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100';
const labelClass = 'mb-1.5 block text-xs font-semibold text-slate-600';
const uid = () => crypto.randomUUID();

export default function ResumeEditor() {
  const [data, setData] = useState<ResumeData>(() => createResume('US'));
  const [drafts, setDrafts] = useState<SavedResume[]>([]);
  const [tab, setTab] = useState<'edit' | 'preview' | 'ats' | 'checker'>('edit');
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState('Your resume is stored only in this browser.');
  const [pdfText, setPdfText] = useState('');
  const [pdfStatus, setPdfStatus] = useState('');
  const [activeSection, setActiveSection] = useState('personal');
  const fileRef = useRef<HTMLInputElement>(null);
  const pdfRef = useRef<HTMLInputElement>(null);
  const regional = ['EU', 'DACH', 'India', 'APAC', 'Middle East'].includes(data.region);
  const update = <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => setData(current => ({ ...current, [key]: value }));

  useEffect(() => {
    listResumes().then(setDrafts);
    const hash = window.location.hash.slice(1);
    if (hash.startsWith('r=')) {
      const decoded = decompressFromEncodedURIComponent(hash.slice(2));
      if (decoded) {
        try { setData(JSON.parse(decoded) as ResumeData); setNotice('Shared resume loaded from the URL.'); }
        catch { setNotice('This shared resume link is invalid.'); }
      }
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveResume(data).then(() => setSaved(true)).catch(() => setSaved(false));
    }, 800);
    return () => window.clearTimeout(timer);
  }, [data]);

  const ordered = useMemo(() => data.sectionOrder, [data.sectionOrder]);
  const moveSection = (index: number, direction: -1 | 1) => {
    const next = [...ordered];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    update('sectionOrder', next);
  };
  const updateItem = <K extends 'education' | 'experience' | 'projects' | 'certifications'>(key: K, id: string, patch: Partial<ResumeData[K][number]>) => {
    update(key, data[key].map(item => item.id === id ? { ...item, ...patch } : item) as ResumeData[K]);
  };
  const removeItem = (key: 'education' | 'experience' | 'projects' | 'certifications', id: string) => update(key, data[key].filter(item => item.id !== id) as never);

  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'resume-data.json'; a.click(); URL.revokeObjectURL(url);
  };
  const importJson = async (file?: File) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as ResumeData;
      if (!parsed.fullName || !Array.isArray(parsed.experience) || !Array.isArray(parsed.education)) throw new Error('Invalid resume file');
      setData({ ...createResume(parsed.region || 'US'), ...parsed }); setNotice('Resume imported successfully.');
    } catch { setNotice('Could not import this file. Please choose a QuickResumeMaker JSON export.'); }
  };
  const share = async () => {
    const url = window.location.origin + window.location.pathname + '#r=' + compressToEncodedURIComponent(JSON.stringify(data));
    try { await navigator.clipboard.writeText(url); setNotice('Private share link copied. Anyone with the link can read its contents.'); }
    catch { window.prompt('Copy your share link:', url); }
  };
  const newResume = () => { setData(createResume(data.region)); setNotice('New resume created.'); };
  const addCustom = () => {
    const item = { id: uid(), title: 'Additional Information', content: '' };
    update('customSections', [...data.customSections, item]);
    update('sectionOrder', [...data.sectionOrder, item.id]);
  };
  const checkPdf = async (file?: File) => {
    if (!file) return;
    setPdfStatus('Reading PDF locally…'); setPdfText('');
    try {
      const pdfjs = await import('pdfjs-dist');
      const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
      const bytes = new Uint8Array(await file.arrayBuffer());
      const pdf = await pdfjs.getDocument({ data: bytes }).promise;
      let text = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        text += content.items.map(item => 'str' in item ? item.str : '').join(' ') + '\n';
      }
      setPdfText(text);
      setPdfStatus(text.trim().length > 80 ? 'Text found. This is a heuristic check, not an ATS guarantee.' : 'Very little selectable text found. This PDF may be image-based.');
    } catch { setPdfStatus('Could not read this PDF. Try a standard, non-password-protected PDF.'); }
  };

  const nav = [
    ['personal', 'Personal details'], ['summary', 'Professional summary'], ['experience', 'Experience'],
    ['education', 'Education'], ['skills', 'Skills'], ['projects', 'Projects'], ['certifications', 'Certifications'], ['layout', 'Design & order']
  ] as const;
  const field = (title: string, value: string, onChange: (value: string) => void, placeholder = '', type = 'text') => <label className="block"><span className={labelClass}>{title}</span><input className={inputClass} type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} /></label>;
  const area = (title: string, value: string, onChange: (value: string) => void, hint = '') => <label className="block"><span className={labelClass}>{title}</span><textarea className={inputClass + ' min-h-28 resize-y'} value={value} onChange={e => onChange(e.target.value)} />{hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}</label>;

  return <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-6 sm:px-6">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-xs font-bold uppercase tracking-[.2em] text-indigo-600">QuickResumeMaker</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight">Build a resume that gets you noticed.</h1><p className="mt-1 text-sm text-slate-500">Free · Private · No account required</p></div>
      <div className="flex flex-wrap gap-2">
        <button className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold" onClick={newResume}><Plus size={16} className="mr-1 inline"/>New</button>
        <button className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold" onClick={exportJson}><FileJson size={16} className="mr-1 inline"/>Export</button>
        <button className="rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700" onClick={() => window.print()}><Download size={16} className="mr-1 inline"/>Download PDF</button>
      </div>
    </div>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-900">
      <span>{notice}</span><span className="font-semibold">{saved ? <><Check size={14} className="mr-1 inline"/>Auto-saved on this device</> : 'Saving…'}</span>
    </div>
    <div className="mb-4 flex gap-2 overflow-x-auto rounded-2xl bg-white p-1.5 shadow-sm">
      {(['edit', 'preview', 'ats', 'checker'] as const).map(value => <button key={value} onClick={() => setTab(value)} className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold capitalize ${tab === value ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>{value === 'ats' ? 'ATS X-Ray' : value === 'checker' ? 'PDF checker' : value}</button>)}
    </div>

    {tab === 'edit' && <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="no-print rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
        <p className="px-3 py-2 text-xs font-bold uppercase tracking-widest text-slate-400">Sections</p>
        {nav.map(([id, title]) => <button key={id} onClick={() => setActiveSection(id)} className={`mb-1 w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium ${activeSection === id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}>{title}</button>)}
        <div className="mt-5 border-t border-slate-100 pt-4"><p className="px-3 text-xs font-bold uppercase tracking-widest text-slate-400">Your drafts</p>{drafts.slice(0, 5).map(item => <button key={item.id} className="mt-1 block w-full truncate rounded-lg px-3 py-2 text-left text-xs text-slate-600 hover:bg-slate-50" onClick={() => setData(item.data)}>{item.title}</button>)}<button onClick={() => fileRef.current?.click()} className="mt-2 px-3 text-xs font-semibold text-indigo-600"><Upload size={13} className="mr-1 inline"/>Import JSON</button><input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={e => importJson(e.target.files?.[0])}/></div>
      </aside>
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
        {activeSection === 'personal' && <div className="space-y-4"><div><h2 className="text-lg font-bold">Personal details</h2><p className="text-sm text-slate-500">Choose the conventions used in your target job market.</p></div>
          <div className="grid gap-3 sm:grid-cols-2"><label><span className={labelClass}>Target region</span><select className={inputClass} value={data.region} onChange={e => update('region', e.target.value as Region)}>{regions.map(r => <option key={r}>{r}</option>)}</select></label>{field('Full name', data.fullName, v => update('fullName', v), 'Your name')}{field('Professional headline', data.headline, v => update('headline', v), 'e.g. Senior Software Engineer')}{field('Email', data.email, v => update('email', v), 'you@example.com', 'email')}{field('Phone', data.phone, v => update('phone', v), '+1 555 000 0000')}{field('City / Location', data.location, v => update('location', v), 'City, Country')}{field('Website / Portfolio', data.website, v => update('website', v))}{field('LinkedIn', data.linkedin, v => update('linkedin', v))}{regional && <>{field('Nationality (optional)', data.nationality, v => update('nationality', v))}{field('Work authorisation / permit (optional)', data.workPermit, v => update('workPermit', v))}{field('Languages (include CEFR levels, e.g. German B2)', data.languages, v => update('languages', v))}</>}</div>
          <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">{data.region === 'US' || data.region === 'Canada' || data.region === 'UK' ? 'Default page: Letter. Photo and sensitive personal details are not included by default.' : 'Default page: A4. Local conventions vary by employer; add a photo or personal details only when appropriate for the role and country.'}</p>
        </div>}
        {activeSection === 'summary' && <div className="space-y-4"><h2 className="text-lg font-bold">Professional summary</h2>{area('Summary', data.summary, v => update('summary', v), 'A concise 3–5 line overview of your value.')}</div>}
        {activeSection === 'experience' && <div className="space-y-4"><div className="flex items-center justify-between"><h2 className="text-lg font-bold">Work experience</h2><button onClick={() => update('experience', [...data.experience, { id: uid(), company: '', role: '', location: '', start: '', end: '', current: false, bullets: '' }])} className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700"><Plus size={14} className="mr-1 inline"/>Add role</button></div>{data.experience.map(item => <div key={item.id} className="space-y-3 rounded-xl border border-slate-100 p-4"><div className="flex justify-between"><strong className="text-sm">Position</strong><button onClick={() => removeItem('experience', item.id)} className="text-slate-400 hover:text-red-600"><Trash2 size={15}/></button></div><div className="grid gap-3 sm:grid-cols-2">{field('Job title', item.role, v => updateItem('experience', item.id, { role: v }))}{field('Company', item.company, v => updateItem('experience', item.id, { company: v }))}{field('Location', item.location, v => updateItem('experience', item.id, { location: v }))}{field('Start', item.start, v => updateItem('experience', item.id, { start: v }))}{field('End', item.end, v => updateItem('experience', item.id, { end: v }))}<label className="flex items-center gap-2 pt-6 text-sm"><input type="checkbox" checked={item.current} onChange={e => updateItem('experience', item.id, { current: e.target.checked })}/>Currently working here</label></div>{area('Achievements (one bullet per line; quantify impact)', item.bullets, v => updateItem('experience', item.id, { bullets: v }))}</div>)}</div>}
        {activeSection === 'education' && <div className="space-y-4"><div className="flex items-center justify-between"><h2 className="text-lg font-bold">Education</h2><button onClick={() => update('education', [...data.education, { id: uid(), school: '', degree: '', location: '', start: '', end: '', score: '', details: '' }])} className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700"><Plus size={14} className="mr-1 inline"/>Add education</button></div>{data.education.map(item => <div key={item.id} className="space-y-3 rounded-xl border border-slate-100 p-4"><div className="flex justify-between"><strong className="text-sm">Education</strong><button onClick={() => removeItem('education', item.id)}><Trash2 size={15} className="text-slate-400"/></button></div><div className="grid gap-3 sm:grid-cols-2">{field('Institution', item.school, v => updateItem('education', item.id, { school: v }))}{field('Degree / qualification', item.degree, v => updateItem('education', item.id, { degree: v }))}{field('Location', item.location, v => updateItem('education', item.id, { location: v }))}{field('Start year', item.start, v => updateItem('education', item.id, { start: v }))}{field('End year', item.end, v => updateItem('education', item.id, { end: v }))}<label><span className={labelClass}>{data.region === 'India' ? 'CGPA / percentage' : 'Grade (optional)'}</span><input className={inputClass} value={item.score} onChange={e => updateItem('education', item.id, { score: e.target.value })} placeholder={data.region === 'India' ? 'e.g. 8.7/10 CGPA' : 'e.g. 3.8 GPA'}/></label></div>{area('Relevant details', item.details, v => updateItem('education', item.id, { details: v }))}</div>)}</div>}
        {activeSection === 'skills' && <div className="space-y-4"><h2 className="text-lg font-bold">Skills</h2>{area('Skills', data.skills, v => update('skills', v), 'Separate skills with commas. Put the most relevant first.')}</div>}
        {activeSection === 'projects' && <div className="space-y-4"><div className="flex items-center justify-between"><h2 className="text-lg font-bold">Projects</h2><button onClick={() => update('projects', [...data.projects, { id: uid(), name: '', link: '', details: '' }])} className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700"><Plus size={14} className="mr-1 inline"/>Add project</button></div>{data.projects.map(item => <div key={item.id} className="space-y-3 rounded-xl border border-slate-100 p-4"><div className="flex justify-between"><strong className="text-sm">Project</strong><button onClick={() => removeItem('projects', item.id)}><Trash2 size={15} className="text-slate-400"/></button></div>{field('Project name', item.name, v => updateItem('projects', item.id, { name: v }))}{field('Link', item.link, v => updateItem('projects', item.id, { link: v }))}{area('Description / outcome', item.details, v => updateItem('projects', item.id, { details: v }))}</div>)}</div>}
        {activeSection === 'certifications' && <div className="space-y-4"><div className="flex items-center justify-between"><h2 className="text-lg font-bold">Certifications</h2><button onClick={() => update('certifications', [...data.certifications, { id: uid(), name: '', issuer: '', date: '' }])} className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700"><Plus size={14} className="mr-1 inline"/>Add certification</button></div>{data.certifications.map(item => <div key={item.id} className="grid gap-3 rounded-xl border border-slate-100 p-4 sm:grid-cols-2"><div className="sm:col-span-2 flex justify-between"><strong className="text-sm">Certificate</strong><button onClick={() => removeItem('certifications', item.id)}><Trash2 size={15} className="text-slate-400"/></button></div>{field('Certificate', item.name, v => updateItem('certifications', item.id, { name: v }))}{field('Issuer', item.issuer, v => updateItem('certifications', item.id, { issuer: v }))}{field('Date', item.date, v => updateItem('certifications', item.id, { date: v }))}</div>)}</div>}
        {activeSection === 'layout' && <div className="space-y-5"><div><h2 className="text-lg font-bold">Design & section order</h2><p className="text-sm text-slate-500">Keep the layout simple for reliable ATS parsing.</p></div><div className="grid gap-3 sm:grid-cols-2"><label><span className={labelClass}>Template</span><select className={inputClass} value={data.template} onChange={e => update('template', e.target.value as ResumeData['template'])}><option value="modern">Modern clean</option><option value="classic">Classic professional</option><option value="compact">Compact one-column</option></select></label><label><span className={labelClass}>Font</span><select className={inputClass} value={data.font} onChange={e => update('font', e.target.value)}><option>DM Sans</option><option>Arial</option><option>Georgia</option><option>Manrope</option><option>Calibri</option></select></label><label><span className={labelClass}>Accent color</span><input type="color" className="h-11 w-full rounded-lg border border-slate-200 bg-white p-1" value={data.accent} onChange={e => update('accent', e.target.value)}/></label></div><div className="space-y-2"><p className={labelClass}>Reorder sections</p>{ordered.map((id, index) => <div key={id} className="flex items-center gap-2 rounded-xl border border-slate-100 px-3 py-2"><span className="flex-1 text-sm font-medium">{data.customSections.find(s => s.id === id)?.title || id[0].toUpperCase() + id.slice(1)}</span><button disabled={index === 0} onClick={() => moveSection(index, -1)} className="rounded p-1 text-slate-500 disabled:opacity-20"><ArrowUp size={15}/></button><button disabled={index === ordered.length - 1} onClick={() => moveSection(index, 1)} className="rounded p-1 text-slate-500 disabled:opacity-20"><ArrowDown size={15}/></button></div>)}</div><button onClick={addCustom} className="rounded-xl border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-700"><Plus size={15} className="mr-1 inline"/>Add custom section</button>{data.customSections.map(item => <div key={item.id} className="space-y-2 rounded-xl bg-slate-50 p-3">{field('Section title', item.title, v => update('customSections', data.customSections.map(s => s.id === item.id ? { ...s, title: v } : s)))}{area('Content', item.content, v => update('customSections', data.customSections.map(s => s.id === item.id ? { ...s, content: v } : s)))}<button onClick={() => { update('customSections', data.customSections.filter(s => s.id !== item.id)); update('sectionOrder', data.sectionOrder.filter(s => s !== item.id)); }} className="text-xs font-semibold text-red-600">Remove section</button></div>)}</div>}
        <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-4"><span className="text-xs text-slate-400">Changes save automatically on this device.</span><button onClick={() => setTab('preview')} className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white">Preview resume →</button></div>
      </div>
    </div>}

    {tab === 'preview' && <div className="space-y-4"><div className="no-print flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold">Live resume preview</h2><p className="text-xs text-slate-500">Letter for US/UK/Canada · A4 for EU and other regions. Browser print settings may override page size.</p></div><div className="flex gap-2"><button onClick={share} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold">Share link</button><button onClick={() => window.print()} className="rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white"><Printer size={15} className="mr-1 inline"/>Print / PDF</button></div></div><div id="resume-to-print"><ResumePreview data={data}/></div></div>}

    {tab === 'ats' && <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-lg font-bold">ATS X-Ray</h2><p className="text-sm text-slate-500">A linear text view of your resume, without columns or decorative layout.</p></div><button onClick={() => navigator.clipboard.writeText([data.fullName, data.headline, data.email, data.phone, data.summary, ...data.experience.map(x => x.role + ' — ' + x.company + '\n' + x.bullets), ...data.education.map(x => x.degree + ' — ' + x.school), data.skills].join('\n\n'))} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold">Copy text</button></div><pre className="whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-5 font-mono text-xs leading-6 text-slate-700">{[data.fullName, data.headline, [data.email, data.phone, data.location, data.linkedin].filter(Boolean).join(' | '), '\nPROFESSIONAL SUMMARY', data.summary, '\nWORK EXPERIENCE', ...data.experience.map(x => x.role + ' | ' + x.company + ' | ' + x.start + '–' + (x.current ? 'Present' : x.end) + '\n' + x.bullets), '\nEDUCATION', ...data.education.map(x => x.degree + ' | ' + x.school + ' | ' + x.start + '–' + x.end + ' ' + x.score), '\nSKILLS', data.skills, '\nPROJECTS', ...data.projects.map(x => x.name + '\n' + x.details), '\nCERTIFICATIONS', ...data.certifications.map(x => x.name + ' — ' + x.issuer)].filter(Boolean).join('\n\n')}</pre><p className="mt-3 text-xs text-slate-400">Tip: use standard headings, job-title keywords, and measurable achievements. No automated score can guarantee ATS success.</p></div>}

    {tab === 'checker' && <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7"><h2 className="text-lg font-bold">PDF ATS text checker</h2><p className="mt-1 text-sm text-slate-500">Select a PDF to extract its selectable text in this browser. The file is not uploaded.</p><button onClick={() => pdfRef.current?.click()} className="mt-5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"><Upload size={15} className="mr-1 inline"/>Choose PDF</button><input ref={pdfRef} className="hidden" type="file" accept="application/pdf,.pdf" onChange={e => checkPdf(e.target.files?.[0])}/>{pdfStatus && <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">{pdfStatus}</p>}{pdfText && <><div className="mt-4 flex flex-wrap gap-2 text-xs"><span className="rounded-lg bg-indigo-50 px-3 py-2 font-semibold text-indigo-700">{pdfText.trim().split(/\s+/).length} words detected</span><span className="rounded-lg bg-slate-100 px-3 py-2">{pdfText.length} characters</span><span className="rounded-lg bg-slate-100 px-3 py-2">{(pdfText.match(/\n/g) || []).length + 1} extracted lines</span></div><pre className="mt-4 max-h-[480px] overflow-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-700">{pdfText}</pre></>}</div>}

    <p className="no-print mt-8 text-center text-xs text-slate-400">QuickResumeMaker · Your information stays on your device · <a href="/" className="underline">Home</a></p>
  </div>;
}