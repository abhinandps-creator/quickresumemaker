import React, { useState } from 'react';
import LZString from 'lz-string';
import { ArrowRight, FileText, Upload } from 'lucide-react';
import { createResume } from '../lib/defaults';
import { extractResumeText, parseResumeText } from '../lib/resume-import';

export default function ImportResume() {
  const [result, setResult] = useState<ReturnType<typeof parseResumeText> | null>(null);
  const [fileName, setFileName] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [region, setRegion] = useState<'US'|'UK'|'Canada'|'EU'|'DACH'|'India'|'APAC'|'Middle East'>('US');

  const readFile = async (file?: File) => {
    if (!file) return;
    setBusy(true); setResult(null); setFileName(file.name); setStatus('Reading and extracting text locally…');
    try {
      const text = await extractResumeText(file);
      const parsed = parseResumeText(text);
      setResult(parsed);
      setStatus(text.trim().length > 80 ? 'Extraction complete. Review the detected content before creating your new resume.' : 'Very little text was extracted. This may be a scanned PDF; OCR is not bundled.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not read this document.');
    } finally { setBusy(false); }
  };

  const createFreshResume = () => {
    if (!result) return;
    const fresh = { ...createResume(region), ...result.data, id: crypto.randomUUID(), title: (result.data.fullName || 'Imported') + ' — rebuilt resume' };
    const hash = LZString.compressToEncodedURIComponent(JSON.stringify(fresh));
    window.location.href = '/builder/#r=' + hash;
  };

  return <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <header className="mb-8"><a href="/" className="text-xs font-bold uppercase tracking-widest text-indigo-600">QuickResumeMaker</a><h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Rebuild your resume from an existing file.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">Upload a PDF, DOCX or TXT resume. We extract its text in your browser, identify common sections, and turn the content into a brand-new editable resume using our templates. Nothing is uploaded.</p></header>
    <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
      <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
        <label className="block"><span className="mb-2 block text-xs font-bold text-slate-600">Target resume region</span><select className="w-full rounded-xl border px-3 py-3 text-sm" value={region} onChange={event => setRegion(event.target.value as typeof region)}>{['US','UK','Canada','EU','DACH','India','APAC','Middle East'].map(item => <option key={item}>{item}</option>)}</select></label>
        <div className="flex items-end"><label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700"><Upload size={16}/>{busy ? 'Processing…' : 'Upload resume'}<input className="sr-only" type="file" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" onChange={event => readFile(event.target.files?.[0])}/></label></div>
      </div>
      <p className="mt-3 text-xs text-slate-400">Supported: selectable-text PDF, DOCX and TXT. Scanned/image-only PDFs require OCR and are not supported by this lightweight importer.</p>
      {fileName && <p className="mt-4 text-xs text-slate-500"><FileText size={14} className="mr-1 inline"/>{fileName}</p>}
      {status && <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{status}</p>}
      {result && <div className="mt-6 space-y-5">
        <div className="grid gap-3 sm:grid-cols-4">{[['Sections',result.detectedSections.length],['Experience',result.data.experience?.length ?? 0],['Education',result.data.education?.length ?? 0],['Projects',result.data.projects?.length ?? 0]].map(([label,value]) => <div key={String(label)} className="rounded-xl bg-indigo-50 p-4"><p className="text-xs text-indigo-700">{label}</p><p className="mt-1 text-2xl font-extrabold">{value}</p></div>)}</div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border p-4"><h2 className="mb-3 font-bold">Detected profile</h2><dl className="space-y-2 text-sm">{[['Name',result.data.fullName],['Email',result.data.email],['Phone',result.data.phone],['LinkedIn',result.data.linkedin],['Website',result.data.website],['Skills',result.data.skills]].map(([label,value]) => <div key={String(label)}><dt className="text-xs font-semibold text-slate-400">{label}</dt><dd className="break-words">{value || 'Not detected'}</dd></div>)}</dl></div>
          <div className="rounded-2xl border p-4"><h2 className="mb-3 font-bold">Detected content</h2><p className="text-sm">Summary: {result.data.summary ? 'Found' : 'Not found'}</p><p className="mt-1 text-sm">Experience entries: {result.data.experience?.length ?? 0}</p><p className="mt-1 text-sm">Education entries: {result.data.education?.length ?? 0}</p><p className="mt-1 text-sm">Certifications: {result.data.certifications?.length ?? 0}</p><p className="mt-1 text-sm">Projects: {result.data.projects?.length ?? 0}</p></div>
        </div>
        {result.warnings.length > 0 && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4"><h2 className="font-bold text-amber-900">Review needed</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900">{result.warnings.map((warning,index) => <li key={index}>{warning}</li>)}</ul></div>}
        <details className="rounded-2xl border p-4"><summary className="cursor-pointer text-sm font-bold">Inspect extracted text</summary><pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap text-xs leading-5 text-slate-600">{result.text.slice(0,16000)}</pre></details>
        <button onClick={createFreshResume} className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white">Create brand-new editable resume <ArrowRight size={16}/></button>
        <p className="text-xs leading-5 text-slate-400">This creates a new draft in the builder. Extraction is heuristic: verify all names, employers, dates and achievements. Your original file is not modified or uploaded.</p>
      </div>}
    </section>
    <p className="mt-6 text-center text-xs text-slate-400"><a href="/builder/" className="underline">Open blank resume builder</a> · <a href="/workspace/" className="underline">Career workspace</a></p>
  </main>;
}
