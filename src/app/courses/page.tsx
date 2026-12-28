import Link from 'next/link';
import {ArrowRight,ArrowUpRight,BookOpen,GraduationCap,Search,SlidersHorizontal} from 'lucide-react';
import {goals,validGoal,goalName} from '@/lib/consumer/goals';
import {getListings} from '@/lib/consumer/catalog';
import {uiSession} from '@/lib/ui-session';
import {StudyFrame} from '@/components/study/studio';
import {PublicCatalogueFrame} from '@/components/public/catalogue-frame';
export const dynamic='force-dynamic';
export default async function Courses({searchParams}:{searchParams:Promise<{goal?:string;q?:string;price?:string}>}){
 const p=await searchParams;
 const goal=validGoal(p.goal)?p.goal:'other';
 const [session,catalog]=await Promise.all([uiSession(),getListings(goal)]);
 const query=typeof p.q==='string'?p.q.slice(0,100).trim():'';
 const filtered=catalog.items.filter(x=>(x.title+' '+x.description).toLowerCase().includes(query.toLowerCase()));
 const goalHref=(id:string,search=query)=>{const params=new URLSearchParams({...(id&&id!=='other'?{goal:id}:{}),...(search?{q:search}:{})});return '/courses'+(params.size?'?'+params.toString():'')};
 const content=<div className="ec-campusly-page ec-course-explorer">
  <header className="ph"><div><div className="crumb">DISCOVER <span aria-hidden="true">/</span> COURSE CATALOGUE</div><h1>Explore courses</h1><p>Find a published programme that fits your learning goal. Course access begins only after institution approval.</p></div><Link className="btn" href="/my-batches"><BookOpen className="i"/> My courses</Link></header>
  <section className="card ec-course-search-card">
   <form action="/courses" method="get" className="ec-course-search"><Search className="i"/><input name="q" type="search" maxLength={100} defaultValue={query} placeholder="Search by course, subject or learning goal" aria-label="Search courses"/><input type="hidden" name="goal" value={goal}/><button type="submit" className="btn pri">Search <ArrowRight className="i"/></button></form>
   <div className="ec-course-filter"><span><SlidersHorizontal className="i"/> Learning goal</span><nav aria-label="Filter courses by goal">{goals.map(item=><Link key={item.id} href={goalHref(item.id)} aria-current={goal===item.id?'page':undefined}>{item.id==='other'?'All courses':item.name}</Link>)}</nav></div>
  </section>
  <header className="ec-course-results-head"><div><span className="ec-planner-section-kicker">PUBLISHED PROGRAMMES</span><h2>{goal==='other'?'Available courses':goalName(goal)}</h2><p role="status">{catalog.unavailable?'The course catalogue could not be refreshed.':filtered.length+' published '+(filtered.length===1?'programme':'programmes')}</p></div>{query&&<Link className="ec-cp-panel-link" href={goalHref(goal,'')}>Clear search <ArrowRight className="i"/></Link>}</header>
  {filtered.length?<section className="ec-course-grid">{filtered.map((item,index)=><article className="card ec-course-card" key={item.id}><div className={'ec-course-art tone-'+(index%4)}><span>{goalName(item.goal)}</span><GraduationCap size={30}/></div><div className="ec-course-card-copy"><span className="ec-planner-section-kicker">INSTITUTION-PUBLISHED</span><h3>{item.title}</h3><p>{item.description||'Open the programme details to review its published information and admission process.'}</p><footer><Link href={'/courses/'+item.id}>View course <ArrowUpRight className="i"/></Link></footer></div></article>)}</section>:<section className="card ec-cp-empty"><BookOpen className="i"/><strong>{catalog.unavailable?'Courses are temporarily unavailable.':query?'No courses match this search.':'No courses have been published yet.'}</strong><p>{catalog.unavailable?'Try again shortly.':query?'Try a broader search or select another learning goal.':'Published programmes will appear here when an institution makes them available.'}</p>{query&&<Link className="btn" href={goalHref(goal,'')}>Clear filters</Link>}</section>}
  <section className="card ec-course-batch-link"><div><span className="ec-planner-section-kicker">LOOKING FOR A TIMETABLED COHORT?</span><h2>Explore published batches</h2><p>Review class start dates, validity, fees and available admission details.</p></div><Link className="btn pri" href="/batches">Explore batches <ArrowRight className="i"/></Link></section>
 </div>;
 return session.signedIn?<StudyFrame email={session.email||undefined} active="courses">{content}</StudyFrame>:<PublicCatalogueFrame>{content}</PublicCatalogueFrame>;
}
