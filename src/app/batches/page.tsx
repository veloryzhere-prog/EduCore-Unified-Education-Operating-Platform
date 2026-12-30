import {FavoriteButton} from '@/features/student/favorites/button';
import {favoriteIds} from '@/features/student/favorites/data';
import Link from 'next/link';
import {BoltShell} from '@/components/bolt/shell';
import {PublicCatalogueFrame} from '@/components/public/catalogue-frame';
import {uiSession} from '@/lib/ui-session';
import {serverClient} from '@/lib/supabase/server';
import {categories,price,type BatchListing} from '@/lib/academic/batch-catalog';
import {BookOpen,CalendarDays,ArrowRight,ArrowUpRight,Search,SlidersHorizontal,GraduationCap,Clock3} from 'lucide-react';
export const dynamic='force-dynamic';
function formatDate(value:string){const d=new Date(value);return Number.isNaN(d.getTime())?value:new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(d)}
export default async function Batches({searchParams}:{searchParams:Promise<{category?:string;q?:string;price?:string;real?:string}>}){
 const [p,session]=await Promise.all([searchParams,uiSession()]);
 const saved=session.signedIn?await favoriteIds('batch'):null;
 const category=categories.some(c=>c.id===p.category)?p.category||'':'';
 const query=typeof p.q==='string'?p.q.trim().slice(0,120):'';
 const fee=p.price==='free'||p.price==='paid'?p.price:'';
 const s=await serverClient();
 let req=s.from('ec_batch_listings').select('*').eq('published',true).order('starts_on').limit(200);
 if(category)req=req.eq('category',category);
 if(fee==='free')req=req.eq('price_paise',0);
 if(fee==='paid')req=req.gt('price_paise',0);
 const r=await req;
 const rows=((r.data||[]) as BatchListing[]).filter(x=>(x.title+' '+x.description).toLowerCase().includes(query.toLowerCase()));
 const hrefFor=(id:string)=>{const params=new URLSearchParams();if(id)params.set('category',id);if(query)params.set('q',query);if(fee)params.set('price',fee);return '/batches'+(params.size?'?'+params.toString():'')};
 const content=<div className="ec-v2-catalog-page ec-v2-batch-catalog">
  <div className="ec-v2-public-breadcrumb"><Link href="/">HOME</Link><span>/</span><span>LEARNING BATCHES</span></div>
  <header className="ec-v2-catalog-intro"><div><span className="ec-v2-eyebrow">FIND YOUR COHORT / EDUCORE</span><h1>Make learning<br/><em>a shared rhythm.</em></h1><p>Choose from institution-published cohorts. Review the timetable, syllabus and fee before you take the next step.</p></div><aside><span>ENROLMENT STANDARD</span><GraduationCap size={28}/><strong>Verified access</strong><small>Only confirmed enrolments unlock the classroom.</small><i>02 / 04</i></aside></header>
  <section className="ec-v2-catalog-tools">
   <form action="/batches" method="get" className="ec-v2-large-search"><Search size={19}/><input name="q" type="search" maxLength={120} placeholder="Search batch or programme" aria-label="Search batches" defaultValue={query}/><input type="hidden" name="category" value={category}/><input type="hidden" name="price" value={fee}/><button type="submit">Search <ArrowUpRight size={15}/></button></form>
   <div className="ec-v2-goal-filters"><span><SlidersHorizontal size={14}/> PROGRAMME</span><nav aria-label="Programme categories">{[{id:'',label:'All batches'},...categories].map(c=><Link key={c.id||'all'} href={hrefFor(c.id)} aria-current={category===c.id?'page':undefined}>{c.label}</Link>)}</nav></div>
   <form action="/batches" className="ec-v2-fee-filter"><input type="hidden" name="q" value={query}/><input type="hidden" name="category" value={category}/><label>Fee filter<select name="price" defaultValue={fee}><option value="">All fees</option><option value="free">No fee</option><option value="paid">Paid</option></select></label><button type="submit">Apply filter</button><Link href="/my-batches">My courses <ArrowUpRight size={14}/></Link></form>
  </section>
  <section className="ec-v2-catalog-results">
   <header className="ec-v2-section-head"><div><span className="ec-v2-eyebrow">PUBLISHED COHORTS / 02</span><h2>{category?categories.find(c=>c.id===category)?.label+' batches':'All available batches'}</h2><p role="status">{r.error?'The batch catalogue is unavailable.':rows.length+' published '+(rows.length===1?'batch':'batches')}</p></div>{(query||fee||category)&&<Link className="ec-v2-inline-link" href="/batches">Clear filters <ArrowRight size={14}/></Link>}</header>
   {rows.length?<div className="ec-v2-batch-grid">{rows.map((b,index)=><article className="ec-v2-batch-card" key={b.id}>
    <div className={'ec-v2-batch-art ec-v2-batch-tone-'+(index%4)}><span>{categories.find(c=>c.id===b.category)?.label||'EDUCORE PROGRAMME'}</span><GraduationCap size={35}/><strong>{String(index+1).padStart(2,'0')}</strong><i/></div>
    <div className="ec-v2-batch-card-body"><div className="ec-v2-card-meta"><span>INSTITUTION-PUBLISHED</span><span>{b.price_paise===0?'NO BATCH FEE':'FEE LISTED'}</span></div><h3>{b.title}</h3>{session.signedIn&&<FavoriteButton kind="batch" id={b.id} saved={saved?.includes(b.id)??false} disabled={saved===null} label={b.title}/>}<p>{b.description||'Open the cohort overview for syllabus, dates and admission information.'}</p><div className="ec-v2-batch-dates"><span><CalendarDays size={14}/> Starts {formatDate(b.starts_on)}</span><span><Clock3 size={14}/> Until {formatDate(b.valid_until)}</span></div><div className="ec-v2-batch-card-foot"><strong>{price(b.price_paise)}</strong><Link href={'/batches/'+b.slug}>View batch <ArrowUpRight size={15}/></Link></div></div>
   </article>)}</div>:<div className="ec-v2-empty-large"><BookOpen size={25}/><span>{r.error?'BATCH LIST UNAVAILABLE':query||fee||category?'NO MATCHING BATCHES':'NO PUBLISHED BATCHES'}</span><h2>{r.error?'We could not load the batch catalogue.':query||fee||category?'Adjust the filters and try again.':'New cohorts will appear here.'}</h2><p>{r.error?'Refresh this page in a moment.':query||fee||category?'Clear a filter or choose another programme.':'Institutions publish their cohorts here when enrolment is ready.'}</p><Link href="/batches">View all batches <ArrowRight size={14}/></Link></div>}
  </section>
 </div>;
 return session.signedIn?<BoltShell active="batches">{content}</BoltShell>:<PublicCatalogueFrame>{content}</PublicCatalogueFrame>;
}