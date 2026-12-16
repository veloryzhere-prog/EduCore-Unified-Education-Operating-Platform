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
 return <div className="py-5">
  <div className="rounded-lg border border-[#e4e4e4] bg-white p-4">
   <div className="flex flex-wrap items-center justify-between gap-3"><h2 style={{fontSize:17}}>Explore by subject</h2><label className="flex w-full items-center gap-2 rounded border border-[#d9d9dc] bg-white px-3 sm:w-[300px]"><Search size={17} className="shrink-0 text-[#777]"/><input aria-label="Search resources" type="search" placeholder={kind==='video-lectures'?'Search lectures':'Search resources'} value={query} onChange={e=>Q(e.target.value)} className="min-w-0 flex-1 bg-transparent py-2.5 text-sm"/></label></div>
   <div className="mt-4 flex flex-wrap gap-2" aria-label="Filter by subject">{SUBJECTS.map(s=><button type="button" key={s} aria-pressed={subject===s} onClick={()=>S(s)} className={'rounded border px-3 py-2 text-sm '+(subject===s?'border-[#6751d2] bg-[#eeeaff] text-[#4834ae]':'border-[#e2e2e5] bg-white text-[#444]')}>{s==='All'?'All subjects':s}</button>)}</div>
   <div className="mt-4 flex flex-wrap items-center gap-3">{[{name:'Exam',value:exam,set:E,options:EXAMS},{name:'Class',value:level,set:L,options:LEVELS},...(kind==='pyqs'?[{name:'Year',value:year,set:Y,options:['All',...years.map(String)]}]:[])].map(f=><label key={f.name} className="flex items-center gap-2 text-xs text-[#555]">{f.name}<select aria-label={f.name} className="rounded border border-[#dedee5] bg-white px-3 py-2 text-sm text-[#333]" value={f.value} onChange={e=>f.set(e.target.value)}>{f.options.map(s=><option key={s} value={s}>{s==='All'?'All':s}</option>)}</select></label>)}{isFiltered&&<button type="button" onClick={clear} className="inline-flex items-center gap-1 text-sm text-[#5142c7]"><X size={15}/> Clear filters</button>}</div>
  </div>
  <div className="my-5 flex flex-wrap items-center justify-between gap-2"><h2 style={{fontSize:18}}>{subject==='All'?'All resources':subject}</h2><p className="text-xs" role="status">{error?'Resource library unavailable':filtered.length+' resources found'}</p></div>
  {error||!filtered.length?<div className="rounded-lg border border-[#e4e4e4] bg-white p-9 text-center"><Icon size={34} className="mx-auto mb-3 text-[#5948c9]"/><h3 className="font-semibold">{error?'Could not load resources':isFiltered?'No matching resources':'No published resources yet'}</h3><p className="mt-2 text-sm">{error?'Try refreshing the page.':isFiltered?'Change or clear your filters.':'Browse the free lesson library while resources are being prepared.'}</p>{isFiltered?<button type="button" onClick={clear} className="mt-4 rounded border border-[#5948c9] px-4 py-2 text-sm text-[#5142c7]">Clear filters</button>:<Link href="/study" className="mt-4 inline-flex rounded border border-[#5948c9] px-4 py-2 text-sm text-[#5142c7]">Browse free lessons</Link>}</div>:
  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(r=>{const url=safe(r.resource_url);return <article key={r.id} className="flex min-w-0 flex-col rounded-lg border border-[#e4e4e4] bg-white p-4">
   <div className="mb-3 flex items-center justify-between gap-2"><span className="grid size-10 shrink-0 place-items-center rounded-md bg-[#eeebff] text-[#5142c7]"><Icon size={22}/></span><span className="text-xs text-[#666]">{r.year||r.exam}</span></div>
   <h3 className="break-words text-sm font-semibold leading-6">{r.title}</h3><p className="mt-1 text-xs">{r.subject} · {r.exam} · Class {r.class_level}</p>{r.description&&<p className="mt-2 line-clamp-2 text-xs leading-5">{r.description}</p>}
   <div className="mt-auto pt-4">{r.duration_minutes&&kind==='video-lectures'?<p className="mb-2 flex items-center gap-1 text-xs"><Clock size={13}/> {r.duration_minutes} min</p>:null}{url?<a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-2 border-t border-[#eee] pt-3 text-sm font-medium text-[#5142c7]">{kind==='video-lectures'?'Watch lecture':'Open PDF'}{kind==='video-lectures'?<ChevronRight size={17}/>:<Download size={16}/>}</a>:<p className="border-t border-[#eee] pt-3 text-xs" role="status">Resource link unavailable</p>}</div>
   </article>})}</div>}
 </div>
}
