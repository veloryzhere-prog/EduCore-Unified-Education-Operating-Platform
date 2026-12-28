'use client';
import Link from 'next/link';
import {useState} from 'react';
import {ArrowLeft,ArrowRight,ArrowUpRight,BookOpen,GraduationCap,Sparkles} from 'lucide-react';
import {goals,goalName} from '@/lib/consumer/goals';
import type {Listing} from '@/lib/consumer/catalog';

const pageSize=4;
const tones=['lilac','yellow','peach','cream'] as const;
export function LandingCatalogue({items,unavailable}:{items:Listing[];unavailable:boolean}){
 const [goal,setGoal]=useState('other'),[page,setPage]=useState(0);
 const filtered=goal==='other'?items:items.filter(item=>item.goal===goal);
 const pageCount=Math.max(1,Math.ceil(filtered.length/pageSize));
 const currentPage=Math.min(page,pageCount-1);
 const visible=filtered.slice(currentPage*pageSize,(currentPage+1)*pageSize);
 const catalogueHref=goal==='other'?'/courses':'/courses?goal='+encodeURIComponent(goal);
 return <section className="ec-public-catalogue" aria-labelledby="ec-public-catalogue-title">
  <div className="ec-public-section-head"><div><h2 id="ec-public-catalogue-title">Discover your next <em>course.</em></h2><p>Explore programmes published by EduCore institutions.</p></div><Link href={catalogueHref} className="ec-public-text-link">Full catalogue <ArrowUpRight size={17}/></Link></div>
  <div className="ec-public-catalogue-controls"><div className="ec-public-filter-list" role="group" aria-label="Filter published courses">{goals.map(item=><button type="button" key={item.id} aria-pressed={goal===item.id} onClick={()=>{setGoal(item.id);setPage(0)}}>{item.id==='other'?'All courses':item.name}</button>)}</div>{!unavailable&&filtered.length>pageSize&&<div className="ec-public-pagination"><button type="button" aria-label="Previous courses" disabled={currentPage===0} onClick={()=>setPage(currentPage-1)}><ArrowLeft size={19}/></button><span aria-live="polite">{currentPage+1} / {pageCount}</span><button type="button" aria-label="Next courses" disabled={currentPage>=pageCount-1} onClick={()=>setPage(currentPage+1)}><ArrowRight size={19}/></button></div>}</div>
  <p className="ec-public-result-status" role="status">{unavailable?'The catalogue is temporarily unavailable.':filtered.length+' published '+(filtered.length===1?'course':'courses')}</p>
  {!unavailable&&visible.length?<div className="ec-public-course-grid">{visible.map((item,index)=><article key={item.id} className="ec-public-course-card"><div className={'ec-public-course-art ec-public-tone-'+tones[(currentPage*pageSize+index)%tones.length]}><span>{goalName(item.goal)}</span><BookOpen className="ec-public-art-book" size={69} strokeWidth={1.4}/><Sparkles className="ec-public-art-star" size={30} strokeWidth={1.5}/><GraduationCap className="ec-public-art-cap" size={43} strokeWidth={1.5}/></div><div className="ec-public-course-copy"><h3>{item.title}</h3><p>{item.description||'Review the published programme details.'}</p><Link className="ec-public-button ec-public-outline" href={'/courses/'+item.id}>Course details <ArrowUpRight size={16}/></Link></div></article>)}</div>:<div className="ec-public-empty"><BookOpen size={34} strokeWidth={1.5}/><div><h3>{unavailable?'We could not load published courses.':goal==='other'?'No courses have been published yet.':'No published courses match this goal.'}</h3><p>{unavailable?'Try again from the full catalogue.':goal==='other'?'New programmes will appear here as institutions publish them.':'Choose another learning goal or explore published batches.'}</p></div>{goal!=='other'&&!unavailable?<button className="ec-public-button ec-public-outline" type="button" onClick={()=>{setGoal('other');setPage(0)}}>Show all courses</button>:<Link className="ec-public-button ec-public-outline" href={unavailable?'/courses':'/batches'}>{unavailable?'Open catalogue':'Explore batches'} <ArrowRight size={16}/></Link>}</div>}
 </section>;
}
