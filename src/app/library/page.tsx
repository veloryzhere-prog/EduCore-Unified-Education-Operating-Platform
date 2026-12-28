import Link from 'next/link';
import {ArrowRight,BookOpen,CalendarDays,GraduationCap,Video,FileText,ClipboardList} from 'lucide-react';
import {AcademicHub} from '@/components/study/academic-library';
import {StudyFrame} from '@/components/study/studio';
import {serverClient} from '@/lib/supabase/server';
export const dynamic='force-dynamic';
type Batch={id:string;slug:string;title:string;category:string|null;description:string|null;price_paise:number|null;starts_on:string|null};
function price(value:number|null){return value===null?'Price on request':value===0?'Free':'₹'+(value/100).toLocaleString('en-IN',{maximumFractionDigits:0})}
export default async function Page({searchParams}:{searchParams:Promise<{q?:string}>}){
 const params=await searchParams,s=await serverClient();
 const {data:rows,error}=await s.from('ec_batch_listings').select('id,slug,title,category,description,price_paise,starts_on').eq('published',true).order('starts_on').limit(100);
 const batches=(rows||[]) as Batch[],query=(params.q||'').trim().toLowerCase();
 const shown=batches.filter(b=>!query||[b.title,b.category,b.description].join(' ').toLowerCase().includes(query));
 return <StudyFrame active="library"><div className="ec-filko-page ec-filko-library">
  <header className="ec-filko-library-heading"><div><span className="ec-planner-section-kicker">LEARN · DISCOVER · GROW</span><h1>Digital Library</h1><p>Explore learning batches, recorded lessons, books and practice resources in one place.</p></div><span className="ec-filko-library-count"><GraduationCap size={19}/><strong>{batches.length}</strong><small>published batches</small></span></header>
  <section className="ec-filko-library-hero"><div><span className="ec-filko-library-kicker">FIND YOUR NEXT CLASS</span><h2>Make your next<br/><em>big move.</em></h2><p>Compare available batches, explore the syllabus and choose a learning path that fits your goals.</p><form action="/library" className="ec-filko-library-search"><BookOpen size={16}/><input name="q" type="search" defaultValue={params.q||''} placeholder="Search courses, subjects and batches"/><button type="submit">Search</button></form></div><div className="ec-filko-library-hero-art" aria-hidden="true"><span className="orbit"/><span className="orbit orbit-two"/><span className="hero-book"><BookOpen size={44}/></span><span className="hero-cap"><GraduationCap size={30}/></span><span className="hero-star">✳</span></div></section>
  <section className="ec-filko-catalog-section"><header className="ec-filko-catalog-heading"><div><span className="ec-planner-section-kicker">EXPLORE BATCHES</span><h2>Find the right batch</h2><p>Published courses from your connected institutions.</p></div><span>{shown.length} available</span></header>
   {error?<div className="ec-filko-library-empty"><strong>Batch catalogue temporarily unavailable</strong><p>Browse your study resources below while the catalogue reconnects.</p></div>:shown.length?<div className="ec-filko-batch-grid">{shown.map((batch,i)=><article className={'ec-filko-batch-card batch-tone-'+(i%4)} key={batch.id}><div className="ec-filko-batch-art"><span>{batch.category||'STUDY BATCH'}</span><GraduationCap size={39}/><b>{String(i+1).padStart(2,'0')}</b></div><div className="ec-filko-batch-copy"><span className="ec-filko-batch-eyebrow">EDUCORE COURSE</span><h3>{batch.title}</h3><p>{batch.description||'Explore the course syllabus, schedule and learning outcomes.'}</p><div className="ec-filko-batch-meta"><span><CalendarDays size={13}/> {batch.starts_on?new Date(batch.starts_on).toLocaleDateString('en-IN'):'Flexible start'}</span></div><footer><strong>{price(batch.price_paise)}</strong><Link href={'/batches/'+batch.slug}>Explore batch <ArrowRight size={14}/></Link></footer></div></article>)}</div>:<div className="ec-filko-library-empty"><BookOpen size={24}/><strong>No published batches yet</strong><p>Your institution's published batches will appear here. Browse self-study resources below.</p><Link href="/my-batches">View my courses <ArrowRight size={14}/></Link></div>}
  </section>
  <section className="ec-filko-resource-section"><header><div><span className="ec-planner-section-kicker">YOUR STUDY TOOLKIT</span><h2>Browse resources</h2><p>Quick access to the resources already available in EduCore.</p></div></header><div className="ec-filko-resource-tools">
   <Link href="/video-lectures"><span><Video size={17}/></span><strong>Video guides</strong><small>Recorded lessons</small><ArrowRight size={13}/></Link>
   <Link href="/notes"><span><FileText size={17}/></span><strong>Notes</strong><small>Chapter-wise notes</small><ArrowRight size={13}/></Link>
   <Link href="/practice"><span><ClipboardList size={17}/></span><strong>Practice</strong><small>Question practice</small><ArrowRight size={13}/></Link>
   <Link href="/formula-sheets"><span><BookOpen size={17}/></span><strong>Formula sheets</strong><small>Quick revision</small><ArrowRight size={13}/></Link>
  </div></section>
  <section className="ec-filko-free-library"><header><div><span className="ec-planner-section-kicker">SELF-PACED LEARNING</span><h2>Digital study collections</h2><p>Continue with books, questions and revision tools in your library.</p></div><Link href="/books">Open books <ArrowRight size={14}/></Link></header><AcademicHub initialQuery={params.q||''}/></section>
 </div></StudyFrame>;
}
