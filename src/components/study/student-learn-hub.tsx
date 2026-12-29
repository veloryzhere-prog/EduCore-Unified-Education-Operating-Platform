import Link from 'next/link';
import type {ReactNode} from 'react';
import {ArrowRight,BookOpen,CalendarDays,ClipboardCheck,GraduationCap,LibraryBig,NotebookPen,Video} from 'lucide-react';
import type {StudentData} from '@/lib/student-home-data';
import {scopedLink} from '@/lib/os-registry.mjs';
const tools=[
 {href:'/library',title:'Library',copy:'Class resources and reading',Icon:LibraryBig,tone:'mint'},
 {href:'/video-lectures',title:'Video lectures',copy:'Watch published lessons',Icon:Video,tone:'lavender'},
 {href:'/my-notes',title:'My notes',copy:'Your personal notebook',Icon:NotebookPen,tone:'pink'},
 {href:'/study',title:'Study planner',copy:'Make a plan for your day',Icon:CalendarDays,tone:'blue'},
 {href:'/classes',title:'Class timetable',copy:'Find scheduled lessons',Icon:GraduationCap,tone:'yellow'},
 {href:'/practice',title:'Practice',copy:'Work through questions',Icon:ClipboardCheck,tone:'coral'}
] as const;
export function StudentLearnHub({data,freeResource}:{data:StudentData|null;freeResource?:ReactNode}){
 const batches=data?.batches||[],coursesReady=!!data&&(data.sources?.courses??!data.unavailable);
 return <div className="ec-play-page" data-student-hub="learn">
  <header className="ec-play-welcome"><div><h1>Make time to learn.</h1><p>Continue a course or choose a tool for independent study.</p></div><Link className="ec-play-button outline" href="/courses">Explore courses <ArrowRight size={17}/></Link></header>
  {freeResource}
  <section><div className="ec-play-section-title"><h2>Independent study tools</h2></div><div className="ec-play-tool-grid">{tools.map(({href,title,copy,Icon,tone})=><Link key={href} href={href} className="ec-play-shortcut" data-tone={tone}><Icon size={38} strokeWidth={1.8}/><div><h3>{title}</h3><p>{copy}</p></div><ArrowRight className="ec-play-tile-arrow" size={20}/></Link>)}</div></section>
  <section className="ec-play-panel"><div className="ec-play-section-title"><h2>Enrolled courses</h2><Link href="/my-batches">My batches <ArrowRight size={16}/></Link></div>
   {batches.length?<div className="ec-play-course-grid">{batches.map((batch,index)=><article className="ec-play-course-card" key={batch.org_id+':'+batch.id}><div className="ec-play-course-art" data-tone={['lavender','mint','coral'][index%3]}><GraduationCap size={50} strokeWidth={1.5}/></div><h3>{batch.title}</h3><Link className="ec-play-button dark" href={scopedLink('/learning',batch.org_id,batch.id)}>Continue course <ArrowRight size={17}/></Link><Link href={scopedLink('/classes',batch.org_id,batch.id)}>Class schedule</Link></article>)}</div>:<div className="ec-play-empty"><BookOpen size={28}/><h3>{coursesReady?'No active courses yet':'Enrolment records unavailable'}</h3><p>{coursesReady?'Explore the catalogue or use your Free Resource batch.':'Try again shortly. No enrolment change has been made.'}</p><Link href="/courses">Browse catalogue <ArrowRight size={17}/></Link></div>}
  </section>
 </div>;
}
