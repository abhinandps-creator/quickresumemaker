import type { ResumeData } from '../lib/types';

interface Props { data: ResumeData; }
const lines = (value: string) => value.split('\n').map(x => x.trim()).filter(Boolean);

export default function ResumePreview({ data }: Props) {
  const compact = data.template === 'compact';
  const heading = data.template === 'classic' ? 'uppercase tracking-widest border-b border-slate-300 pb-1' : 'font-bold tracking-tight';
  const section = (key: string) => {
    const title = key.charAt(0).toUpperCase() + key.slice(1);
    if (key === 'summary') return data.summary ? <section key={key}><h2 className={heading}>Profile</h2><p className="mt-2 leading-relaxed text-slate-700">{data.summary}</p></section> : null;
    if (key === 'experience') return data.experience.length ? <section key={key}><h2 className={heading}>Experience</h2>{data.experience.map(item => <article className="mt-3" key={item.id}><div className="flex flex-wrap justify-between gap-1"><strong>{item.role}</strong><span className="text-sm text-slate-500">{item.start} – {item.current ? 'Present' : item.end}</span></div><div className="flex flex-wrap justify-between text-sm"><span>{item.company}{item.location ? ' · ' + item.location : ''}</span></div><ul className="mt-1 list-disc pl-5 text-sm leading-relaxed text-slate-700">{lines(item.bullets).map((bullet, i) => <li key={i}>{bullet}</li>)}</ul></article>)}</section> : null;
    if (key === 'education') return data.education.length ? <section key={key}><h2 className={heading}>Education</h2>{data.education.map(item => <article className="mt-3" key={item.id}><div className="flex justify-between gap-2"><strong>{item.degree}</strong><span className="text-sm text-slate-500">{item.start} – {item.end}</span></div><p className="text-sm">{item.school}{item.location ? ' · ' + item.location : ''}{item.score ? ' · ' + item.score : ''}</p>{item.details && <p className="text-sm text-slate-600">{item.details}</p>}</article>)}</section> : null;
    if (key === 'skills') return data.skills ? <section key={key}><h2 className={heading}>Skills</h2><p className="mt-2 text-sm leading-relaxed">{data.skills}</p></section> : null;
    if (key === 'projects') return data.projects.length ? <section key={key}><h2 className={heading}>Projects</h2>{data.projects.map(item => <article className="mt-2" key={item.id}><strong>{item.name}</strong>{item.link && <span className="ml-2 text-xs text-slate-500">{item.link}</span>}<p className="text-sm text-slate-700">{item.details}</p></article>)}</section> : null;
    if (key === 'certifications') return data.certifications.length ? <section key={key}><h2 className={heading}>Certifications</h2>{data.certifications.map(item => <p className="mt-1 text-sm" key={item.id}><strong>{item.name}</strong> — {item.issuer} {item.date && '· ' + item.date}</p>)}</section> : null;
    const custom = data.customSections.find(item => item.id === key);
    return custom ? <section key={key}><h2 className={heading}>{custom.title}</h2><p className="mt-2 whitespace-pre-line text-sm">{custom.content}</p></section> : null;
  };

  return <article className={`resume-paper mx-auto min-h-[1056px] w-full max-w-[816px] bg-white px-10 py-11 text-[13px] text-slate-900 shadow-soft sm:px-12 ${compact ? 'space-y-3' : 'space-y-5'}`} style={{ fontFamily: data.font, ['--resume-accent' as string]: data.accent }}>
    <header className={`pb-4 ${data.template === 'classic' ? 'text-center' : ''}`} style={{ borderBottom: `2px solid ${data.accent}` }}>
      <h1 className="text-3xl font-extrabold tracking-tight">{data.fullName || 'Your Name'}</h1>
      {data.headline && <p className="mt-1 text-lg font-semibold" style={{ color: data.accent }}>{data.headline}</p>}
      <p className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-xs text-slate-600">
        {[data.location, data.phone, data.email, data.website, data.linkedin].filter(Boolean).map((item, i) => <span key={i}>{item}</span>)}
      </p>
      {(data.region === 'EU' || data.region === 'DACH' || data.region === 'India' || data.region === 'APAC' || data.region === 'Middle East') && (data.nationality || data.workPermit || data.languages) && <p className="mt-1 text-xs text-slate-600">{[data.nationality && 'Nationality: ' + data.nationality, data.workPermit && 'Work authorisation: ' + data.workPermit, data.languages && 'Languages: ' + data.languages].filter(Boolean).join(' · ')}</p>}
    </header>
    {data.sectionOrder.map(section)}
  </article>;
}