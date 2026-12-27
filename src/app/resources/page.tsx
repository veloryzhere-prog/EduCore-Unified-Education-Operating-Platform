import Link from 'next/link';
import {BookOpen,FileText,PlayCircle,ArrowUpRight} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {access} from '@/lib/access';
import {resources,safeResourceUrl,type Kind} from '@/lib/bolt/resources';
export const dynamic='force-dynamic';

const catalogue=[
 {kind:'notes' as Kind,title:'Chapter notes',description:'Published subject notes and chapter material.',href:'/notes',Icon:BookOpen},
 {kind:'pyqs' as Kind,title:'Previous year papers',description:'Published exam papers and year-wise resources.',href:'/pyqs',Icon:FileText},
 {kind:'video-lectures' as Kind,title:'Recorded classes',description:'Published video lessons and class recordings.',href:'/video-lectures',Icon:PlayCircle}
];

export default async function ResourcesPage(){
 const {user}=await access();
 const results=await Promise.all(catalogue.map(item=>resources(item.kind)));
 return <StudyFrame email={user.email} active="library">
  <div className="ec-app-page">
   <header className="ec-page-heading"><div><h1>Study resources</h1><p>Published learning material from your EduCore institution.</p></div></header>
   <div className="grid gap-3 md:grid-cols-3">
    {catalogue.map((item,index)=>{
     const result=results[index],Icon=item.Icon;
     return <section className="ec-surface" key={item.kind}>
      <div className="mb-3 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-md bg-[#f0edff] text-[#5142c7]"><Icon size={21}/></span><div><h2 className="m-0 text-base">{item.title}</h2><small className="text-[#777]">{result.error?'Unavailable':result.rows.length+' published'}</small></div></div>
      <p className="text-sm">{item.description}</p>
      {result.error?<p role="status" className="text-sm">This catalogue is temporarily unavailable.</p>:result.rows.length?<div className="mt-3 grid gap-2">{result.rows.slice(0,4).map(row=>{
       const url=safeResourceUrl(row.resource_url);
       return <div className="border-t border-[#eee] pt-2" key={row.id}><strong className="block text-sm">{row.title}</strong><small className="block text-xs text-[#777]">{[row.subject,row.exam,row.class_level].filter(Boolean).join(' · ')}</small>{url&&<a className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#5142c7]" href={url} target="_blank" rel="noopener noreferrer">Open resource <ArrowUpRight size={13}/></a>}</div>;
      })}</div>:<p className="mt-3 border-t border-[#eee] pt-3 text-sm text-[#777]">No resources have been published here yet. No sample catalogue entries are being shown.</p>}
      <Link className="mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[#5142c7]" href={item.href}>Open catalogue <ArrowUpRight size={15}/></Link>
     </section>;
    })}
   </div>
  </div>
 </StudyFrame>;
}
