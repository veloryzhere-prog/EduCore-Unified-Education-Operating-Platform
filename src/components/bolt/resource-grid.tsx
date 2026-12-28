'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Search,BookOpen,FileText,PlayCircle,Clock,ChevronRight,Download,X} from 'lucide-react';
import type {Kind,Resource} from '@/lib/bolt/resources';
const SUBJECTS=['All','Physics','Chemistry','Mathematics','Biology','Other'],EXAMS=['All','JEE','NEET','Boards'],LEVELS=['All','11','12','Both'];
function safe(value:string){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}}
export function ResourceGrid({kind,rows,error}:{kind:Kind;rows:Resource[];error:boolean}){
 const [query,Q]=useState(''),[subject,S]=useState('All'),[exam,E]=useState('All'),[level,L]=useState('All'),[year,Y]=useState('All');
 const years=Array.from(new Set(rows.map(r=>r.year).filter((y):y is number=>y!==null))).sort((a,b)=>b-a);
 const filtered=rows.filter(r=>(subject==='All'||r.subject===subject)&&(exam==='All'||r.exam===exam)&&(level==='All'||r.class_level===level||r.class_level==='Both')&&(year==='All'||String(r.year)===year)&&(r.title+' '+r.description+' '+r.subject).toLowerCase().includes(query.toLowerCase().trim()));
 const Icon=kind==='notes'?BookOpen:kind==='pyqs'?FileText:PlayCircle;
 const isFiltered=query!==''||subject!=='All'||exam!=='All'||level!=='All'||year!=='All';
 const clear=()=>{Q('');S('All');E('All');L('All');Y('All')};
 return <div className="ec-cp-resource-browser">
  <section className="card ec-cp-resource-filters">
   <div className="ec-cp-resource-search-row"><h2>Find a resource <small>Filter by subject, exam and class</small></h2><label className="ec-cp-resource-search"><Search className="i"/><input aria-label="Search resources" type="search" placeholder={kind==='video-lectures'?'Search recorded lessons':'Search notes and papers'} value={query} onChange={e=>Q(e.target.value)}/></label></div>
   <div className="ec-cp-resource-subjects" aria-label="Filter by subject">{SUBJECTS.map(s=><button type="button" key={s} aria-pressed={subject===s} onClick={()=>S(s)} className={subject===s?'active':''}>{s==='All'?'All subjects':s}</button>)}</div>
   <div className="ec-cp-resource-controls">{[{name:'Exam',value:exam,set:E,options:EXAMS},{name:'Class',value:level,set:L,options:LEVELS},...(kind==='pyqs'?[{name:'Year',value:year,set:Y,options:['All',...years.map(String)]}]:[])].map(f=><label key={f.name}>{f.name}<select aria-label={f.name} value={f.value} onChange={e=>f.set(e.target.value)}>{f.options.map(s=><option key={s} value={s}>{s==='All'?'All':s}</option>)}</select></label>)}{isFiltered&&<button type="button" className="ec-cp-clear-filter" onClick={clear}><X className="i"/> Clear filters</button>}</div>
  </section>
  <div className="ec-cp-resource-results-head"><h2>{subject==='All'?'All resources':subject}</h2><span role="status">{error?'Resource library unavailable':filtered.length+' resources found'}</span></div>
  {error||!filtered.length?<div className="card ec-cp-empty"><Icon className="i"/><strong>{error?'Could not load resources':isFiltered?'No matching resources':'No published resources yet'}</strong><p>{error?'Try refreshing the page.':isFiltered?'Change or clear your filters.':'Browse the free lesson library while resources are being prepared.'}</p>{isFiltered?<button type="button" className="btn" onClick={clear}>Clear filters</button>:<Link href="/study" className="btn">Browse free lessons</Link>}</div>:
   <div className="ec-cp-resource-grid">{filtered.map(r=>{
    const url=safe(r.resource_url);
    return <article key={r.id} className="card ec-cp-resource-card">
     <header><span><Icon className="i"/></span><small>{r.year||r.exam}</small></header>
     <h3>{r.title}</h3><p className="ec-cp-resource-meta">{r.subject} · {r.exam} · Class {r.class_level}</p>
     {r.description&&<p className="ec-cp-resource-description">{r.description}</p>}
     <footer>{r.duration_minutes&&kind==='video-lectures'?<span className="ec-cp-resource-duration"><Clock className="i"/> {r.duration_minutes} min</span>:<span className="ec-cp-resource-duration">{r.year||r.exam}</span>}
      {url?<a href={url} target="_blank" rel="noopener noreferrer">{kind==='video-lectures'?'Watch lesson':'Open PDF'}{kind==='video-lectures'?<ChevronRight className="i"/>:<Download className="i"/>}</a>:<span className="ec-cp-resource-unavailable">Link unavailable</span>}
     </footer>
    </article>;
   })}</div>}
 </div>;
}
