import {DemoEnrollments} from './demo-learning';
import Link from 'next/link';
import {ArrowRight,BookOpen,CalendarDays,ChevronDown,ChevronRight,ClipboardList,FileText,GraduationCap,Library,MessageCircle,PlayCircle,Video,Users,Headphones} from 'lucide-react';
import {StudyFrame} from './studio';
import {uiSession} from '@/lib/ui-session';
import {demoEvents,demoBatches} from '@/lib/ui-demo';
import {price} from '@/lib/academic/batch-catalog';
const offerings=[{title:'All Classes',href:'/video-lectures',Icon:Video,color:'#fbe8ed',ink:'#b13a56'},{title:'All Tests',href:'/tests',Icon:ClipboardList,color:'#fce8f3',ink:'#b04486'},{title:'My Doubts',href:'/ai',Icon:MessageCircle,color:'#e9edff',ink:'#565cc2'},{title:'Digital Books',href:'/resources',Icon:Library,color:'#ede7ff',ink:'#6551c8'},{title:'Community',href:'/discussions',Icon:Users,color:'#f2e8fe',ink:'#8956be'},{title:'Notes',href:'/notes',Icon:BookOpen,color:'#e6f4f0',ink:'#237f62'},{title:'PYQs',href:'/pyqs',Icon:FileText,color:'#fff3d7',ink:'#a87917'},{title:'Test Pass',href:'/mock-tests',Icon:GraduationCap,color:'#f9e6f5',ink:'#ab4a91'}];
export async function StudentHome({active}:{active:'home'|'study'}){
 const session=await uiSession();
 return <StudyFrame email={session.email} active={active} preview>
 {active==='home'?<div className="ec-study-banner"><div><small>WELCOME TO EDUCORE</small><h1>Your learning starts here</h1><p>Explore classes, batches, tests and resources.</p></div><Link className="ec-batch-switch" href="/study">Go to Study <ChevronRight size={17}/></Link></div>:<div className="ec-study-banner"><div><small>YOUR BATCH</small><h1>JEE Target 2027 <ChevronDown size={19}/></h1><p>Development preview · Sample learning experience</p></div><Link href="/batches" className="ec-batch-switch">Explore batches <ChevronRight size={17}/></Link></div>}
 <DemoEnrollments/>
 <section className="ec-student-section"><h2>Batch Offerings</h2><div className="ec-offerings">{offerings.map(({title,href,Icon,color,ink})=><Link key={href} href={href}><span className="ec-offering-icon" style={{background:color,color:ink}}><Icon size={21} strokeWidth={1.8}/></span><span>{title}</span><ChevronRight size={15} className="ec-offering-arrow"/></Link>)}</div></section>
 <section className="ec-student-section"><div className="ec-section-heading"><h2>Upcoming Events ({demoEvents.length})</h2><Link href="/events">View all <ArrowRight size={15}/></Link></div><div className="ec-event-grid">{demoEvents.slice(0,2).map(e=><article className="ec-event-card" key={e.id}><div className="ec-event-icon"><Video size={24}/></div><div><small>{e.time} · {e.type}</small><h3>{e.title}</h3><p>{e.subject} · Sample schedule</p><Link href={e.href}>View details <ChevronRight size={14}/></Link></div></article>)}</div></section>
 <section className="ec-student-section"><div className="ec-section-heading"><h2>Explore Batches</h2><Link href="/batches">View all <ArrowRight size={15}/></Link></div><div className="ec-batch-grid">{demoBatches.slice(0,3).map(b=><article className="ec-batch-card" key={b.slug}><div className="ec-batch-art" style={{background:b.theme}}><div><small>EDUCORE · DEMO</small><h3>{b.title}</h3><p>{b.subjects.join(' • ')}</p></div><GraduationCap size={46} strokeWidth={1.4}/></div><div className="ec-batch-copy"><h3>{b.title}</h3><p>{b.subtitle}</p><div><strong>{price(b.price_paise)}</strong><Link href={'/batches/'+b.slug}>Explore <ChevronRight size={15}/></Link></div></div></article>)}</div></section>
 <section className="ec-student-section"><Link className="ec-support-link" href="/help"><Headphones size={20}/> Need help? Visit the Help Centre <ChevronRight size={17}/></Link></section>
 </StudyFrame>
}
