import Link from 'next/link';
import {BoltShell} from '@/components/bolt/shell';
import {serverClient} from '@/lib/supabase/server';
import {categories,price,type BatchListing} from '@/lib/academic/batch-catalog';
import {BookOpen,CalendarDays,ArrowRight,Search,SlidersHorizontal,GraduationCap,Clock3} from 'lucide-react';
export const dynamic='force-dynamic';
function formatDate(value:string){const d=new Date(value);return Number.isNaN(d.getTime())?value:new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(d)}
export default async function Batches({searchParams}:{searchParams:Promise<{category?:string;q?:string;price?:string;real?:string}>}){
 const p=await searchParams;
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
 return <BoltShell><main className="p1-public-page p1-batch-catalog"><div className="p1-public-inner">
  <nav className="p1-breadcrumbs" aria-label="Breadcrumb"><Link href="/home">Home</Link><span>/</span><span aria-current="page">Explore batches</span></nav>
  <header className="p1-page-intro"><div><span className="p1-eyebrow">FIND YOUR LEARNING COHORT</span><h1>A focused batch. A clearer way forward.</h1><p>Compare published learning cohorts by programme, start date and fee. Individual access is confirmed by the institution.</p></div><aside className="p1-intro-aside"><strong>Explore with confidence</strong><span>Only published batch listings are shown. Your enrolment status is checked separately.</span></aside></header>
  <form action="/batches" method="get" className="p1-search-panel"><Search size={19}/><input name="q" type="search" maxLength={120} placeholder="Search batch name or programme" aria-label="Search batches" defaultValue={query}/><input type="hidden" name="category" value={category}/><input type="hidden" name="price" value={fee}/><button type="submit">Search batches</button></form>
  <nav className="p1-filter-chips" aria-label="Programme categories">{[{id:'',label:'All batches'},...categories].map(c=><Link key={c.id||'all'} href={hrefFor(c.id)} aria-current={category===c.id?'page':undefined}>{c.label}</Link>)}</nav>
  <div className="p1-catalog-body">
   <aside className="p1-filter-panel"><h2><SlidersHorizontal size={16} style={{display:'inline',marginRight:7,verticalAlign:'-3px'}}/>Refine results</h2><form action="/batches" className="p1-filter-form"><input type="hidden" name="q" value={query}/><input type="hidden" name="category" value={category}/><label>Fee type<select name="price" defaultValue={fee}><option value="">All fees</option><option value="free">Free</option><option value="paid">Paid</option></select></label><button type="submit">Apply filter</button></form><Link href="/my-batches"><GraduationCap size={15} style={{display:'inline',marginRight:6,verticalAlign:'-3px'}}/>My enrolled courses</Link></aside>
   <section aria-label="Available batches"><div className="p1-results-head"><div><h2>{category?categories.find(c=>c.id===category)?.label+' batches':'Published batches'}</h2><p role="status">{r.error?'Batch catalogue unavailable':rows.length+' published '+(rows.length===1?'batch':'batches')}</p></div>{(query||fee||category)&&<Link href="/batches" className="p1-clear-filter">Clear filters</Link>}</div>
    {rows.length?<div className="p1-batch-grid">{rows.map((b,i)=><article className="p1-batch-card" key={b.id}>
     <div className={'p1-batch-artwork tone-'+(i%4)}><small>{categories.find(c=>c.id===b.category)?.label||'EDUCORE PROGRAMME'}</small><strong>{b.title}</strong><GraduationCap size={43}/></div>
     <div className="p1-card-copy"><div className="p1-card-meta"><span>Published cohort</span><span>{b.price_paise===0?'No batch fee':'Fee listed'}</span></div><h3>{b.title}</h3><p>{b.description||'Open the batch overview for syllabus, dates and admission information.'}</p>
      <div className="p1-batch-meta"><span><CalendarDays size={14}/>Starts {formatDate(b.starts_on)}</span><span><Clock3 size={14}/>Until {formatDate(b.valid_until)}</span></div>
      <div className="p1-card-cta"><strong>{price(b.price_paise)}</strong><Link href={'/batches/'+b.slug}>View batch <ArrowRight size={14}/></Link></div>
     </div>
    </article>)}</div>:<div className="p1-empty-state"><BookOpen size={35}/><h3>{r.error?'Batch catalogue unavailable':query||fee||category?'No matching batches':'No published batches yet'}</h3><p>{r.error?'Batch listings could not be loaded. Refresh and try again.':query||fee||category?'Change the filters or clear them to see other published cohorts.':'Published batches will appear here when an institution makes them available.'}</p><Link href="/batches">View all batches <ArrowRight size={14}/></Link></div>}
   </section>
  </div>
 </div></main></BoltShell>;
}
