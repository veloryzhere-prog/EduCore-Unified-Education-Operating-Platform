import Link from 'next/link';
import {Search,BookOpen,ArrowRight,GraduationCap,SlidersHorizontal,Compass} from 'lucide-react';
import {BoltShell} from '@/components/bolt/shell';
import {goals,validGoal,goalName} from '@/lib/consumer/goals';
import {getListings} from '@/lib/consumer/catalog';
export const dynamic='force-dynamic';
export default async function Courses({searchParams}:{searchParams:Promise<{goal?:string;q?:string;price?:string}>}){
 const p=await searchParams;
 const goal=validGoal(p.goal)?p.goal:'other';
 const query=typeof p.q==='string'?p.q.slice(0,100).trim():'';
 const {items,unavailable}=await getListings(goal);
 const filtered=items.filter(x=>(x.title+' '+x.description).toLowerCase().includes(query.toLowerCase()));
 const goalHref=(id:string)=>'/courses?'+new URLSearchParams({...(id&&id!=='other'?{goal:id}:{}),...(query?{q:query}:{})}).toString();
 return <BoltShell><main className="p1-public-page p1-course-catalog"><div className="p1-public-inner">
  <nav className="p1-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Course catalogue</span></nav>
  <header className="p1-page-intro"><div><span className="p1-eyebrow">THE EDUCORE COURSE CATALOGUE</span><h1>Find the right course for your next milestone.</h1><p>Explore published programmes, understand what each course covers and choose a learning path that matches your goal.</p></div><aside className="p1-intro-aside"><strong>Start with your goal</strong><span>Filter the catalogue by the exam or stage you are preparing for.</span></aside></header>
  <form action="/courses" method="get" className="p1-search-panel"><Search size={19}/><input name="q" type="search" maxLength={100} placeholder="Search courses, subjects or topics" aria-label="Search courses" defaultValue={query}/><input type="hidden" name="goal" value={goal}/><button type="submit">Search catalogue</button></form>
  <div className="p1-catalog-body">
   <aside className="p1-filter-panel"><h2><SlidersHorizontal size={16} style={{display:'inline',marginRight:7,verticalAlign:'-3px'}}/>Learning goals</h2><nav aria-label="Course goals">{goals.map(g=><Link key={g.id} href={goalHref(g.id)} aria-current={goal===g.id?'page':undefined}>{g.id==='other'?'All courses':g.name}</Link>)}</nav><Link href="/batches"><Compass size={15} style={{display:'inline',marginRight:6,verticalAlign:'-3px'}}/> Explore active batches</Link></aside>
   <section aria-label="Course results"><div className="p1-results-head"><div><h2>{goal==='other'?'All published courses':goalName(goal)}</h2><p role="status">{unavailable?'Catalogue temporarily unavailable':filtered.length+' published '+(filtered.length===1?'course':'courses')}</p></div>{query&&<Link href={goalHref(goal)} className="p1-clear-filter">Clear search</Link>}</div>
    {filtered.length?<div className="p1-course-grid">{filtered.map((item,i)=><article className="p1-course-card" key={item.id}>
     <div className={'p1-course-art tone-'+(i%4)}><small>{goalName(item.goal)}</small><strong>{item.title}</strong><BookOpen size={44} strokeWidth={1.35}/></div>
     <div className="p1-card-copy"><div className="p1-card-meta"><span>Published programme</span><span>Course</span></div><h3>{item.title}</h3><p>{item.description||'Explore the published course details and admission information.'}</p><Link className="p1-card-cta" href={'/courses/'+item.id}><span>View course details <ArrowRight size={14}/></span><GraduationCap size={17}/></Link></div>
    </article>)}</div>:<div className="p1-empty-state"><BookOpen size={35}/><h3>{unavailable?'Course catalogue unavailable':query?'No matching courses':'No published courses yet'}</h3><p>{unavailable?'The catalogue could not be refreshed. Please try again shortly.':query?'Try a different search term or learning goal.':'Published courses will appear here when the academic team makes them available.'}</p><Link href={query?goalHref(goal):'/batches'}>{query?'Clear search':'Explore batches'} <ArrowRight size={14}/></Link></div>}
   </section>
  </div>
 </div></main></BoltShell>;
}
