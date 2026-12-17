import {DemoCatalogue} from '@/components/study/demo-batches';
import Link from 'next/link';
import {BoltShell} from '@/components/bolt/shell';
import {serverClient} from '@/lib/supabase/server';
import {categories,price,type BatchListing} from '@/lib/academic/batch-catalog';
import {BookOpen,CalendarDays,ArrowRight,Search,SlidersHorizontal,GraduationCap} from 'lucide-react';

export const dynamic='force-dynamic';

const accents:Record<string,string>={jee:'bg-[#eeeafe] text-[#4c359b]',neet:'bg-[#e8f5ee] text-[#246344]','class-11':'bg-[#fff2df] text-[#815019]','class-12':'bg-[#e8effd] text-[#304d8a]'};
const field='mt-2 w-full rounded-lg border border-[#dedee5] bg-white px-3 py-2.5 text-sm text-[#24242a] focus-visible:outline-2 focus-visible:outline-[#5a4bda]';
function formatDate(value:string){const d=new Date(value);return Number.isNaN(d.getTime())?value:new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(d)}

export default async function Batches({searchParams}:{searchParams:Promise<{category?:string;q?:string;price?:string;real?:string}>}){
  const p=await searchParams;
  const category=categories.some(c=>c.id===p.category)?p.category||'':'';
  const query=typeof p.q==='string'?p.q.trim().slice(0,120):'';
  const fee=p.price==='free'||p.price==='paid'?p.price:'';
  if(process.env.EDUCORE_LIVE_STUDENT_DATA!=='1'&&p.real!=='1')return <DemoCatalogue category={category} query={query} fee={fee}/>;
  const s=await serverClient();
  let req=s.from('ec_batch_listings').select('*').eq('published',true).order('starts_on').limit(200);
  if(category)req=req.eq('category',category);
  if(fee==='free')req=req.eq('price_paise',0);
  if(fee==='paid')req=req.gt('price_paise',0);
  const r=await req;
  const rows=((r.data||[]) as BatchListing[]).filter(x=>(x.title+' '+x.description).toLowerCase().includes(query.toLowerCase()));
  function categoryHref(id:string){const params=new URLSearchParams({real:"1"});if(id)params.set('category',id);if(query)params.set('q',query);if(fee)params.set('price',fee);const suffix=params.toString();return '/batches'+(suffix?'?'+suffix:'')}
  return <BoltShell>
    <div className="min-h-screen bg-[#f8f8fa] text-[#24242a]">
      <div className="mx-auto max-w-[1360px] px-4 py-7 sm:px-8 lg:py-9">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#666674]"><Link href="/home">Home</Link><span aria-hidden="true">/</span><span>Explore batches</span></nav>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div><h1 className="text-2xl font-semibold sm:text-[30px]">Batches</h1><p className="mt-1 text-sm text-[#626271]">Find the right course for your learning goal.</p></div>
          <Link href="/home" className="inline-flex items-center gap-2 rounded-lg border border-[#5a4bda] bg-white px-4 py-2.5 text-sm font-semibold text-[#5142c7]"><GraduationCap size={18}/> My learning</Link>
        </div>
        <nav aria-label="Exam categories" className="mb-6 flex flex-wrap gap-2">
          {[{id:'',label:'All batches'},...categories].map(c=><Link key={c.id||'all'} href={categoryHref(c.id)} aria-current={category===c.id?'page':undefined} className={'rounded-lg border px-4 py-2.5 text-sm font-medium '+(category===c.id?'border-[#5a4bda] bg-[#eeebff] text-[#5142c7]':'border-[#e1e1e7] bg-white text-[#44444e] hover:border-[#5a4bda]')}>{c.label}</Link>)}
        </nav>
        <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="rounded-xl border border-[#e6e6ec] bg-white p-4">
            <div className="mb-4 flex items-center justify-between"><h2 className="flex items-center gap-2 text-base font-semibold"><SlidersHorizontal size={17}/> Filters</h2><Link href="/batches" className="text-xs font-medium text-[#5142c7]">Clear</Link></div>
            <form action="/batches" className="space-y-4"><input type="hidden" name="real" value="1"/>
              <label className="block text-sm font-medium">Search batches<input type="search" name="q" maxLength={120} className={field} defaultValue={query} placeholder="Search by name"/></label>
              <label className="block text-sm font-medium">Exam category<select name="category" className={field} defaultValue={category}><option value="">All exams</option>{categories.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
              <label className="block text-sm font-medium">Price<select name="price" className={field} defaultValue={fee}><option value="">All prices</option><option value="free">Free</option><option value="paid">Paid</option></select></label>
              <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#5142c7] px-4 py-3 text-sm font-semibold text-white hover:bg-[#4033aa]"><Search size={16}/> Apply filters</button>
            </form>
          </aside>
          <section aria-label="Available batches">
            <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">{category?categories.find(c=>c.id===category)?.label+' batches':'All batches'}</h2><p role="status" className="text-sm text-[#626271]">{r.error?'Catalogue unavailable':rows.length+' results'}</p></div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {rows.map(b=><article key={b.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#e2e2e8] bg-white p-3 shadow-[0_1px_3px_#1717230a]">
                <div className={'relative flex aspect-[16/9] items-center justify-between gap-3 overflow-hidden rounded-lg p-4 '+(accents[b.category]||accents.jee)}>
                  <div className="min-w-0"><span className="text-xs font-semibold uppercase tracking-wide">{categories.find(c=>c.id===b.category)?.label||'EduCore'}</span><p className="mt-2 line-clamp-3 text-xl font-bold leading-tight">{b.title}</p><span className="mt-2 block text-xs font-medium">EduCore learning programme</span></div>
                  <BookOpen size={48} strokeWidth={1.4} className="shrink-0" aria-hidden="true"/>
                </div>
                <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
                  <h3 className="text-base font-semibold leading-snug">{b.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-[#626271]">{b.description}</p>
                  <div className="mt-4 space-y-2 text-xs text-[#555562]"><p className="flex items-center gap-2"><CalendarDays size={15}/> Starts on {formatDate(b.starts_on)}</p><p className="flex items-center gap-2"><CalendarDays size={15}/> Valid until {formatDate(b.valid_until)}</p></div>
                  <div className="mt-auto pt-4"><div className="mb-3 border-t border-[#ececf0] pt-3"><strong className="text-xl font-semibold">{price(b.price_paise)}</strong></div><Link href={'/batches/'+b.slug} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#5142c7] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#4033aa]">Explore batch <ArrowRight size={15}/></Link></div>
                </div>
              </article>)}
            </div>
            {!rows.length&&<div className="rounded-xl border border-[#e2e2e8] bg-white px-6 py-14 text-center"><BookOpen size={38} className="mx-auto mb-4 text-[#5142c7]"/><h3 className="text-lg font-semibold">{r.error?'Unable to load batches':'No matching batches'}</h3><p className="mt-2 text-sm text-[#626271]">{r.error?'Please try again shortly.':'Try changing your filters or explore the free study library.'}</p><Link href={r.error?categoryHref(category):'/study'} className="mt-5 inline-flex rounded-lg bg-[#5142c7] px-4 py-2.5 text-sm font-semibold text-white">{r.error?'Try again':'Start free learning'}</Link></div>}
          </section>
        </div>
      </div>
    </div>
  </BoltShell>
}
