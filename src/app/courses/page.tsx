import {uiSession} from '@/lib/ui-session';
import {DemoCatalogue} from '@/components/study/demo-batches';
import Link from 'next/link';
import {Search,BookOpen,ArrowRight,GraduationCap,SlidersHorizontal} from 'lucide-react';
import {BoltShell} from '@/components/bolt/shell';
import {goals,validGoal,goalName} from '@/lib/consumer/goals';
import {getListings} from '@/lib/consumer/catalog';
export const dynamic='force-dynamic';
const colors=['bg-[#e9eefc] text-[#344a91]','bg-[#e8f4ee] text-[#246344]','bg-[#fff0dd] text-[#84501b]','bg-[#eeeaff] text-[#5142a5]'];
export default async function Courses({searchParams}:{searchParams:Promise<{goal?:string;q?:string;price?:string}>}){
 const p=await searchParams;
 if(process.env.EDUCORE_LIVE_STUDENT_DATA!=='1'&&!(await uiSession()).signedIn)return <DemoCatalogue mode="courses" fee={p.price==='paid'||p.price==='free'?p.price:''} query={typeof p.q==='string'?p.q.slice(0,100):''} category={typeof p.goal==='string'&&['jee','neet','class-11','class-12'].includes(p.goal)?p.goal:''}/>;
 const goal=validGoal(p.goal)?p.goal:'other';
 const query=typeof p.q==='string'?p.q.slice(0,100).trim():'';
 const {items,unavailable}=await getListings(goal);
 const filtered=items.filter(x=>(x.title+' '+x.description).toLowerCase().includes(query.toLowerCase()));
 function href(id:string){return '/courses?goal='+encodeURIComponent(id)+(query?'&q='+encodeURIComponent(query):'')}
 return <BoltShell><div className="min-h-screen bg-[#f8f8fa] text-[#24242a]"><div className="mx-auto max-w-[1360px] px-4 py-7 sm:px-8 lg:py-9">
 <nav aria-label="Breadcrumb" className="mb-5 flex gap-2 text-xs text-[#666674]"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Courses</span></nav>
 <header className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-2xl font-semibold sm:text-3xl">Explore courses</h1><p className="mt-2 text-sm text-[#626271]">Choose your exam and find the right programme.</p></div><Link href="/batches" className="inline-flex items-center gap-2 rounded-lg border border-[#5142c7] bg-white px-4 py-3 text-sm font-semibold text-[#5142c7]"><GraduationCap size={18}/> Explore batches</Link></header>
 <form action="/courses" className="mb-6 flex items-center gap-3 rounded-lg border border-[#e1e1e7] bg-white p-2 sm:max-w-[620px]"><Search size={20} className="ml-2 shrink-0 text-[#666674]"/><input name="q" type="search" aria-label="Search courses" maxLength={100} placeholder="Search courses or topics" defaultValue={query} className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm focus-visible:outline-2 focus-visible:outline-[#5142c7]"/><input type="hidden" name="goal" value={goal}/><button className="rounded-md bg-[#5142c7] px-4 py-2 text-sm font-semibold text-white">Search</button></form>
 <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
 <aside className="rounded-xl border border-[#e5e5eb] bg-white p-4"><h2 className="mb-4 flex items-center gap-2 text-base font-semibold"><SlidersHorizontal size={18}/> Learning goals</h2><nav aria-label="Course goals" className="flex flex-wrap gap-2 lg:flex-col">{goals.map(g=><Link key={g.id} aria-current={goal===g.id?'page':undefined} href={href(g.id)} className={'rounded-lg px-3 py-2.5 text-sm font-medium '+(goal===g.id?'bg-[#eeebff] text-[#5142c7]':'text-[#454550] hover:bg-[#f4f3fa]')}>{g.id==='other'?'All courses':g.name}</Link>)}</nav><Link href="/resources" className="mt-5 block border-t border-[#ececf0] pt-4 text-sm font-medium text-[#5142c7]">Free study resources →</Link></aside>
 <section aria-label="Course results"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-lg font-semibold">{goal==='other'?'All courses':goalName(goal)}</h2><p role="status" className="mt-1 text-xs text-[#626271]">{unavailable?'Catalogue unavailable':filtered.length+' published '+(filtered.length===1?'course':'courses')}</p></div>{query&&<Link href={'/courses?goal='+encodeURIComponent(goal)} className="text-sm font-medium text-[#5142c7]">Clear search</Link>}</div>
 <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((item,i)=><article key={item.id} className="flex min-w-0 flex-col rounded-xl border border-[#e2e2e8] bg-white p-3">
 <div className={'flex aspect-[16/9] items-center justify-between gap-3 rounded-lg p-4 '+colors[i%colors.length]}><div className="min-w-0"><p className="text-xs font-semibold uppercase">{goalName(item.goal)}</p><p className="mt-2 line-clamp-3 text-xl font-bold leading-tight">{item.title}</p></div><BookOpen size={42} strokeWidth={1.5} className="shrink-0" aria-hidden="true"/></div>
 <div className="flex flex-1 flex-col px-1 pt-4"><h3 className="text-base font-semibold">{item.title}</h3><p className="mb-4 mt-2 line-clamp-3 text-sm leading-6 text-[#626271]">{item.description||'Explore the course details.'}</p><Link href={'/courses/'+item.id} className="mt-auto flex items-center justify-center gap-2 rounded-lg border border-[#5142c7] px-3 py-2.5 text-sm font-semibold text-[#5142c7] hover:bg-[#eeebff]">View course <ArrowRight size={16}/></Link></div>
 </article>)}</div>
 {!filtered.length&&<div className="rounded-xl border border-[#e2e2e8] bg-white p-10 text-center"><BookOpen size={34} className="mx-auto mb-4 text-[#5142c7]"/><h3 className="text-lg font-semibold">{unavailable?'Course listings temporarily unavailable':query?'No matching courses':'No published courses yet'}</h3><p className="mt-2 text-sm text-[#626271]">{unavailable?'Try refreshing the catalogue.':query?'Try a different search or goal.':'Explore free learning resources while the academic team prepares the catalogue.'}</p><Link href={query?'/courses?goal='+encodeURIComponent(goal):'/resources'} className="mt-5 inline-flex rounded-lg bg-[#5142c7] px-4 py-2.5 text-sm font-semibold text-white">{query?'Clear search':'Explore free resources'}</Link></div>}
 </section></div></div></div></BoltShell>
}

