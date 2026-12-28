import Link from 'next/link';
import {ArrowRight,ArrowUpRight,BookOpen,GraduationCap,Search,SlidersHorizontal} from 'lucide-react';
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
 return <div className="ec-v2-catalog-page">
  <div className="ec-v2-public-breadcrumb"><Link href="/">HOME</Link><span>/</span><span>COURSE CATALOGUE</span></div>
  <header className="ec-v2-catalog-intro"><div><span className="ec-v2-eyebrow">THE COURSE INDEX / EDUCORE</span><h1>Find a course.<br/><em>Find your direction.</em></h1><p>Explore institution-published programmes and learning paths. Compare the focus, understand the admission process and choose what comes next.</p></div><aside><span>CATALOGUE</span><strong>{unavailable?'—':String(filtered.length).padStart(2,'0')}</strong><small>Published programmes in this view</small><i>01 / 04</i></aside></header>
  <section className="ec-v2-catalog-tools">
   <form action="/courses" method="get" className="ec-v2-large-search"><Search size={19}/><input name="q" type="search" maxLength={100} placeholder="Search by course, subject or goal" aria-label="Search courses" defaultValue={query}/><input type="hidden" name="goal" value={goal}/><button type="submit">Search <ArrowUpRight size={15}/></button></form>
   <div className="ec-v2-goal-filters"><span><SlidersHorizontal size={14}/> FILTER BY GOAL</span><nav aria-label="Learning goals">{goals.map(g=><Link key={g.id} href={goalHref(g.id)} aria-current={goal===g.id?'page':undefined}>{g.id==='other'?'All courses':g.name}</Link>)}</nav></div>
  </section>
  <section className="ec-v2-catalog-results">
   <header className="ec-v2-section-head"><div><span className="ec-v2-eyebrow">AVAILABLE TO EXPLORE / 01</span><h2>{goal==='other'?'All published courses':goalName(goal)}</h2><p role="status">{unavailable?'The catalogue is temporarily unavailable.':filtered.length+' published '+(filtered.length===1?'programme':'programmes')}</p></div>{query&&<Link className="ec-v2-inline-link" href={goalHref(goal)}>Clear search <ArrowRight size={14}/></Link>}</header>
   {filtered.length?<div className="ec-v2-catalog-grid">{filtered.map((item,index)=><article className={'ec-v2-catalog-card ec-v2-catalog-tone-'+(index%4)} key={item.id}>
    <div className="ec-v2-catalog-art"><span>EDUCORE / PROGRAMME {String(index+1).padStart(2,'0')}</span><div><small>{goalName(item.goal)}</small><GraduationCap size={34}/></div><strong>{String(index+1).padStart(2,'0')}</strong><i/></div>
    <div className="ec-v2-catalog-card-body"><div className="ec-v2-card-meta"><span>INSTITUTION-PUBLISHED</span><span>COURSE</span></div><h3>{item.title}</h3><p>{item.description||'Open the programme overview to explore the published details and admission information.'}</p><Link href={'/courses/'+item.id}>Explore programme <ArrowUpRight size={16}/></Link></div>
   </article>)}</div>:<div className="ec-v2-empty-large"><BookOpen size={25}/><span>{unavailable?'CATALOGUE UNAVAILABLE':query?'NO MATCHING RESULTS':'NOTHING PUBLISHED YET'}</span><h2>{unavailable?'We could not load the course catalogue.':query?'Try a broader search.':'The next course will appear here.'}</h2><p>{unavailable?'Refresh this page in a moment.':query?'Change the search phrase or choose a different learning goal.':'Published programmes appear when an institution makes them available.'}</p>{query&&<Link href={goalHref(goal)}>Clear search <ArrowRight size={14}/></Link>}</div>}
  </section>
  <section className="ec-v2-catalog-bottom"><div><span className="ec-v2-eyebrow">PREFER A TIMETABLED COHORT?</span><h2>Explore active batches.</h2><p>See published start dates, validity periods, fee details and enrolment conditions.</p></div><Link href="/batches" className="ec-v2-button">Explore batches <ArrowRight size={16}/></Link></section>
 </div>;
}