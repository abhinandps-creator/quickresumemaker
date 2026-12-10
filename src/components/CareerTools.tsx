import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Calculator, CheckCircle2, ClipboardList } from 'lucide-react';

const questions = [
  { group: 'Behavioral', prompt: 'Tell me about a time you solved a difficult problem.' },
  { group: 'Behavioral', prompt: 'Describe a disagreement with a teammate and how you handled it.' },
  { group: 'Behavioral', prompt: 'Tell me about a mistake and what you learned from it.' },
  { group: 'Behavioral', prompt: 'Describe a time you took initiative without being asked.' },
  { group: 'Leadership', prompt: 'How do you prioritize competing deadlines?' },
  { group: 'Leadership', prompt: 'Tell me about a time you influenced a decision without formal authority.' },
  { group: 'Role fit', prompt: 'Which project best demonstrates the skills required for this role?' },
  { group: 'Role fit', prompt: 'What would your first 30 days in this role look like?' },
  { group: 'Motivation', prompt: 'Why are you interested in this role and organization?' },
  { group: 'Motivation', prompt: 'What kind of work environment helps you do your best work?' }
];
const checklist = ['Review the job description and required skills','Prepare a concise introduction','Choose 3–5 STAR examples','Prepare role-specific questions','Check interview time, location and technology','Prepare a copy of the resume','Plan a concise follow-up message'];
const KEY = 'quickresume-star-notes-v1';

export default function CareerTools() {
  const [salary, setSalary] = useState('60000');
  const [tax, setTax] = useState('20');
  const [currency, setCurrency] = useState('USD');
  const [start, setStart] = useState('2020-01-01');
  const [end, setEnd] = useState(new Date().toISOString().slice(0,10));
  const [question, setQuestion] = useState(questions[0].prompt);
  const [star, setStar] = useState({ situation:'', task:'', action:'', result:'' });
  useEffect(() => { const saved = localStorage.getItem(KEY); if (saved) { try { setStar(JSON.parse(saved)); } catch { /* keep empty draft */ } } }, []);
  const [done, setDone] = useState<string[]>([]);
  const monthly = useMemo(() => Math.max(0, Number(salary) || 0) * (1 - Math.min(100, Math.max(0, Number(tax) || 0)) / 100) / 12, [salary,tax]);
  const months = useMemo(() => {
    const a = new Date(start), b = new Date(end);
    if (!start || !end || Number.isNaN(a.getTime()) || Number.isNaN(b.getTime()) || b < a) return null;
    return Math.max(0, (b.getFullYear()-a.getFullYear())*12 + b.getMonth()-a.getMonth() - (b.getDate()<a.getDate()?1:0));
  }, [start,end]);
  const updateStar = (key: keyof typeof star, value: string) => {
    const next = { ...star, [key]: value }; setStar(next); localStorage.setItem(KEY, JSON.stringify(next));
  };
  return <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
    <header className="mb-8"><a href="/workspace/" className="text-xs font-bold uppercase tracking-widest text-indigo-600"><ArrowLeft size={13} className="mr-1 inline"/>Career workspace</a><h1 className="mt-3 text-3xl font-extrabold">Interview and career tools</h1><p className="mt-1 text-sm text-slate-500">Practice, calculate and prepare with local browser tools.</p></header>
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="font-bold"><Calculator size={17} className="mr-2 inline"/>Salary calculator</h2><p className="mt-1 text-xs text-slate-500">Simple estimate based on the tax percentage you enter. Not a tax calculation.</p><div className="mt-4 grid grid-cols-2 gap-3"><label className="text-xs font-semibold text-slate-600">Currency<select className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm" value={currency} onChange={e=>setCurrency(e.target.value)}>{['USD','INR','GBP','EUR','CAD','AUD','AED'].map(x=><option key={x}>{x}</option>)}</select></label><label className="text-xs font-semibold text-slate-600">Annual gross<input type="number" min="0" className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm" value={salary} onChange={e=>setSalary(e.target.value)}/></label><label className="col-span-2 text-xs font-semibold text-slate-600">Estimated tax / deductions (%)<input type="number" min="0" max="100" className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm" value={tax} onChange={e=>setTax(e.target.value)}/></label></div><div className="mt-4 rounded-xl bg-indigo-50 p-4"><p className="text-xs text-indigo-700">Estimated monthly after deductions</p><p className="mt-1 text-2xl font-extrabold">{new Intl.NumberFormat(undefined,{style:'currency',currency,maximumFractionDigits:0}).format(monthly)}</p></div></section>
      <section className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="font-bold"><Calculator size={17} className="mr-2 inline"/>Experience calculator</h2><p className="mt-1 text-xs text-slate-500">Calculate elapsed time between two dates.</p><div className="mt-4 grid grid-cols-2 gap-3"><label className="text-xs font-semibold text-slate-600">Start date<input type="date" className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm" value={start} onChange={e=>setStart(e.target.value)}/></label><label className="text-xs font-semibold text-slate-600">End date<input type="date" className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm" value={end} onChange={e=>setEnd(e.target.value)}/></label></div><div className="mt-4 rounded-xl bg-emerald-50 p-4"><p className="text-xs text-emerald-700">Elapsed experience</p><p className="mt-1 text-2xl font-extrabold">{months===null?'Check dates':Math.floor(months/12)+' years, '+months%12+' months'}</p></div></section>
      <section className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="font-bold"><ClipboardList size={17} className="mr-2 inline"/>Interview question practice</h2><label className="mt-4 block text-xs font-semibold text-slate-600">Choose a question<select className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm" value={question} onChange={e=>setQuestion(e.target.value)}>{questions.map(item=><option key={item.prompt} value={item.prompt}>{item.group}: {item.prompt}</option>)}</select></label><div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm font-semibold">{question}</div><p className="mt-2 text-xs text-slate-500">Use the STAR method: Situation, Task, Action and Result. Keep your answer specific and truthful.</p></section>
      <section className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="font-bold">STAR answer builder</h2><p className="mt-1 text-xs text-slate-500">Your draft is saved locally in this browser.</p><div className="mt-4 space-y-3">{([['situation','Situation'],['task','Task'],['action','Action'],['result','Result']] as const).map(([key,label])=><label key={key} className="block text-xs font-semibold text-slate-600">{label}<textarea className="mt-1 min-h-20 w-full rounded-xl border px-3 py-2.5 text-sm font-normal" value={star[key]} onChange={e=>updateStar(key,e.target.value)} placeholder={'Describe the '+label.toLowerCase()+'…'}/></label>)}</div></section>
    </div>
    <section className="mt-5 rounded-2xl border bg-white p-5 shadow-sm"><h2 className="font-bold">Interview preparation checklist</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{checklist.map(item=><label key={item} className="flex items-start gap-2 text-sm"><input type="checkbox" checked={done.includes(item)} onChange={e=>setDone(current=>e.target.checked?[...current,item]:current.filter(x=>x!==item))}/><span>{item}</span>{done.includes(item)&&<CheckCircle2 size={15} className="ml-auto text-emerald-600"/>}</label>)}</div></section>
  </main>;
}
