import React, { useEffect, useMemo, useState } from 'react';
import { BriefcaseBusiness, CalendarDays, Download, Plus, Search, Trash2 } from 'lucide-react';

type Status = 'Saved' | 'Applied' | 'Screening' | 'Interview' | 'Offer' | 'Rejected';
type Application = { id: string; company: string; role: string; location: string; url: string; date: string; status: Status; interviewDate: string; notes: string; };
const KEY = 'quickresume-applications-v1';
const statuses: Status[] = ['Saved', 'Applied', 'Screening', 'Interview', 'Offer', 'Rejected'];
const empty = (): Application => ({ id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()), company: '', role: '', location: '', url: '', date: new Date().toISOString().slice(0, 10), status: 'Saved', interviewDate: '', notes: '' });

export default function CareerWorkspace() {
  const [items, setItems] = useState<Application[]>([]);
  const [form, setForm] = useState<Application>(empty);
  const [query, setQuery] = useState('');
  const [ready, setReady] = useState(false);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { setItems([]); } setReady(true); }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(items)); }, [items, ready]);
  const visible = useMemo(() => items.filter(item => [item.company, item.role, item.location, item.status].join(' ').toLowerCase().includes(query.toLowerCase())), [items, query]);
  const update = (key: keyof Application, value: string) => setForm(current => ({ ...current, [key]: value }));
  const save = (event: React.FormEvent) => { event.preventDefault(); if (!form.company.trim() || !form.role.trim()) return; setItems(current => [form, ...current.filter(item => item.id !== form.id)]); setForm(empty()); };
  const exportCsv = () => {
    const columns: (keyof Application)[] = ['company', 'role', 'location', 'url', 'date', 'status', 'interviewDate', 'notes'];
    const csv = [columns.join(','), ...items.map(item => columns.map(key => '"' + String(item[key] ?? '').replace(/"/g, '""') + '"').join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'job-applications.csv'; anchor.click(); URL.revokeObjectURL(url);
  };
  const count = (status: Status) => items.filter(item => item.status === status).length;
  return <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
    <header className="mb-7 flex flex-wrap items-end justify-between gap-3"><div><a href="/" className="text-xs font-bold uppercase tracking-widest text-indigo-600">QuickResumeMaker</a><h1 className="mt-2 text-3xl font-extrabold">Career workspace</h1><p className="mt-1 text-sm text-slate-500">Track applications and prepare for interviews. Data stays in this browser.</p></div><a href="/career-tools/" className="rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold">Interview & career tools</a><button onClick={exportCsv} disabled={!items.length} className="rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold disabled:opacity-40"><Download size={15} className="mr-1 inline"/>Export CSV</button></header>
    <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{statuses.map(status => <div key={status} className="rounded-2xl border bg-white p-4"><p className="text-xs text-slate-500">{status}</p><p className="mt-1 text-2xl font-extrabold">{count(status)}</p></div>)}</div>
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <form onSubmit={save} className="h-fit space-y-3 rounded-2xl border bg-white p-5 shadow-sm"><h2 className="font-bold">{items.some(item => item.id === form.id) ? 'Edit application' : 'Add application'}</h2>
        {([['company','Company'],['role','Job title'],['location','Location'],['url','Job URL']] as const).map(([key,label]) => <label key={key} className="block"><span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span><input className="w-full rounded-xl border px-3 py-2.5 text-sm" value={form[key]} onChange={event => update(key,event.target.value)} /></label>)}
        <div className="grid grid-cols-2 gap-2"><label className="text-xs font-semibold text-slate-600">Applied date<input type="date" className="mt-1 w-full rounded-xl border px-2 py-2 text-sm" value={form.date} onChange={event => update('date',event.target.value)}/></label><label className="text-xs font-semibold text-slate-600">Interview date<input type="date" className="mt-1 w-full rounded-xl border px-2 py-2 text-sm" value={form.interviewDate} onChange={event => update('interviewDate',event.target.value)}/></label></div>
        <label className="block text-xs font-semibold text-slate-600">Status<select className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm" value={form.status} onChange={event => update('status',event.target.value)}>{statuses.map(status => <option key={status}>{status}</option>)}</select></label>
        <label className="block text-xs font-semibold text-slate-600">Notes<textarea className="mt-1 min-h-24 w-full rounded-xl border px-3 py-2.5 text-sm" value={form.notes} onChange={event => update('notes',event.target.value)}/></label>
        <button className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white"><Plus size={15} className="mr-1 inline"/>Save application</button>
      </form>
      <section className="space-y-3"><div className="relative"><Search size={16} className="absolute left-3 top-3 text-slate-400"/><input className="w-full rounded-xl border bg-white py-2.5 pl-9 pr-3 text-sm" placeholder="Search company, role or status" value={query} onChange={event => setQuery(event.target.value)}/></div>
        {visible.length ? visible.map(item => <article key={item.id} className="rounded-2xl border bg-white p-4 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold">{item.role}</h3><p className="text-sm text-slate-600">{item.company}{item.location ? ' · '+item.location : ''}</p><p className="mt-1 text-xs text-slate-400">Added {item.date || 'date not set'}</p></div><div className="flex items-center gap-2"><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">{item.status}</span><button title="Edit" onClick={() => setForm(item)} className="rounded-lg border px-3 py-1.5 text-xs">Edit</button><button title="Delete" onClick={() => setItems(current => current.filter(x => x.id !== item.id))} className="rounded-lg p-2 text-slate-400 hover:text-red-600"><Trash2 size={15}/></button></div></div>{item.interviewDate && <p className="mt-3 text-xs text-indigo-700"><CalendarDays size={13} className="mr-1 inline"/>Interview: {item.interviewDate}</p>}{item.url && <a className="mt-2 inline-block text-xs text-indigo-600 underline" href={item.url} target="_blank" rel="noreferrer">Open job listing</a>}{item.notes && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{item.notes}</p>}</article>) : <div className="rounded-2xl border border-dashed p-10 text-center text-sm text-slate-500"><BriefcaseBusiness size={24} className="mx-auto mb-2"/>No applications yet. Add your first role to start tracking.</div>}
      </section>
    </div>
  </main>;
}
