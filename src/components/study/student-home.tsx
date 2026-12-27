import Link from 'next/link';
import {
 ArrowDownToLine,ArrowRight,ArrowUpRight,Award,BookOpen,CalendarDays,
 CheckCircle2,ChevronDown,ClipboardCheck,Clock3,FileText,GraduationCap,
 MessageCircle,Sparkles,Ticket,Users,Video,Zap
} from 'lucide-react';
import {studentHomeData,type StudentData} from '@/lib/student-home-data';
import {scopedLink} from '@/lib/os-registry.mjs';
import {StudyFrame} from './studio';
import {uiSession} from '@/lib/ui-session';

function taskDate(value:string|null){
 if(!value)return 'No due date';
 const date=new Date(value+'T12:00:00+05:30');
 return Number.isNaN(date.getTime())?'No due date':new Intl.DateTimeFormat('en-IN',{
  timeZone:'Asia/Kolkata',day:'numeric',month:'short'
 }).format(date);
}
function eventDate(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?'':new Intl.DateTimeFormat('en-IN',{
  timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short'
 }).format(date);
}
function eventTime(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?'':new Intl.DateTimeFormat('en-IN',{
  timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'
 }).format(date);
}

const offerings=[
 {label:'All Classes',href:'/classes',Icon:Video,tone:'sand'},
 {label:'All Tests',href:'/tests',Icon:ClipboardCheck,tone:'olive'},
 {label:'My Doubts',href:'/doubts',Icon:MessageCircle,tone:'clay'},
 {label:'Digital Books',href:'/books',Icon:BookOpen,tone:'stone'},
 {label:'Community',href:'/discussions',Icon:Users,tone:'olive'},
 {label:'CatchUp',href:'/revision',Icon:Zap,tone:'honey',tag:'NEW'},
 {label:'Pi',href:'/ai',Icon:Sparkles,tone:'clay'},
 {label:'Test Pass',href:'/test-pass',Icon:Ticket,tone:'sand'}
];
const moreOfferings=[
 {label:'Recorded classes',href:'/video-lectures',Icon:Video},
 {label:'Study notes',href:'/notes',Icon:FileText},
 {label:'Previous year papers',href:'/pyqs',Icon:BookOpen},
 {label:'Class calendar',href:'/calendar',Icon:CalendarDays},
 {label:'Downloads',href:'/downloads',Icon:ArrowDownToLine},
 {label:'Saved questions',href:'/saved-questions',Icon:ClipboardCheck},
 {label:'Achievements',href:'/achievements',Icon:Award},
 {label:'Scholarships',href:'/scholarships',Icon:GraduationCap}
];

function StudentDashboard({data,query,signedIn,active}:{
 data:StudentData|null;query:{batch?:string;month?:string};signedIn:boolean;active:'home'|'study'
}){
 const batches=data?.batches||[];
 const batch=batches.find(item=>item.id===query.batch)||batches[0];
 const classes=(data?.classes||[])
  .filter(item=>!batch||item.batch_id===batch.id)
  .sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 const nextClass=classes[0];
 const tasks=(data?.tasks||[]).filter(item=>!item.done).slice().sort((a,b)=>{
  if(a.due_on&&b.due_on)return a.due_on.localeCompare(b.due_on);
  if(a.due_on)return -1;
  if(b.due_on)return 1;
  return 0;
 });
 const classHref=batch?scopedLink('/classes',batch.org_id,batch.id):'/classes';
 const learningHref=batch?scopedLink('/learning',batch.org_id,batch.id):'/my-batches';
 const calendarBase=batch?scopedLink('/calendar',batch.org_id,batch.id):'/calendar';
 const selectedMonth=/^\d{4}-\d{2}$/.test(query.month||'')?query.month!:
  new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit'}).format(new Date());
 const calendarHref=calendarBase+(calendarBase.includes('?')?'&':'?')+'month='+selectedMonth;
 const now=Date.now();
 const nextIsLive=!!nextClass&&Date.parse(nextClass.starts_at)<=now&&Date.parse(nextClass.ends_at)>=now;
 const upcoming=classes.slice(0,4);
 const otherWorkspaces=(data?.roleLinks||[]).filter(item=>item.label!=='Academic records & support');
 const monthLabel=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long'}).format(new Date());
 return <div className="ed-dashboard" data-active-view={active}>
  {batch?<section className="ed-dashboard-batch-banner" aria-label="Your current batch">
   <div className="ed-dashboard-batch-copy">
    <span className="ed-dashboard-eyebrow">YOUR BATCH</span>
    <h1>{batch.title}</h1>
    <p>Your classes, practice and revision — all in one place.</p>
    <Link href={learningHref} className="ed-dashboard-primary">Open batch <ArrowUpRight size={15}/></Link>
   </div>
   <div className="ed-dashboard-batch-side">
    <span className="ed-dashboard-enrolled"><i/> ACTIVE ENROLMENT</span>
    {batches.length>1?<form action={active==='study'?'/study':'/home'} method="get" className="ed-dashboard-batch-select">
     <label htmlFor="ed-dashboard-batch">SWITCH BATCH</label>
     <div><select id="ed-dashboard-batch" name="batch" defaultValue={batch.id}>
      {batches.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}
     </select><button type="submit" aria-label="Switch batch"><ChevronDown size={15}/></button></div>
     {query.month&&<input type="hidden" name="month" value={query.month}/>}
    </form>:<span className="ed-dashboard-batch-count">{batches.length} active batch</span>}
   </div>
  </section>:<section className="ed-dashboard-batch-empty">
   <div><span className="ed-dashboard-eyebrow">YOUR BATCH</span>
    <h1>{signedIn?'Your enrolled batch will appear here':'Sign in to view your batch'}</h1>
    <p>{signedIn?'An active institution enrollment is required before a batch can be displayed.':'Your classes, tests and study material appear after sign-in.'}</p>
   </div>
   <Link href={signedIn?'/my-batches':'/login'}>{signedIn?'View my batches':'Sign in'} <ArrowRight size={15}/></Link>
  </section>}

  <section className="ed-dashboard-offerings" aria-labelledby="ed-dashboard-offerings-title">
   <header className="ed-dashboard-section-heading">
    <h2 id="ed-dashboard-offerings-title">Batch Offerings</h2>
    <Link href="/my-batches">My batches <ArrowRight size={14}/></Link>
   </header>
   <div className="ed-dashboard-offering-grid">
    {offerings.map(({label,href,Icon,tone,tag})=><Link className="ed-dashboard-offering" href={href} key={label}>
     <span className={'ed-dashboard-offering-icon tone-'+tone}><Icon size={21} strokeWidth={1.8}/></span>
     <span className="ed-dashboard-offering-copy"><strong>{label}</strong>{tag&&<small>{tag}</small>}</span>
     <ArrowRight size={15} className="ed-dashboard-offering-arrow"/>
    </Link>)}
   </div>
   <div className="ed-dashboard-offering-more">
    <details>
     <summary>Show More <ChevronDown size={14}/></summary>
     <div className="ed-dashboard-offering-extra">
      {moreOfferings.map(({label,href,Icon})=><Link href={href} key={href}><Icon size={16}/>{label}</Link>)}
     </div>
    </details>
   </div>
  </section>

  <section className="ed-dashboard-events" aria-labelledby="ed-dashboard-events-title">
   <header className="ed-dashboard-section-heading">
    <h2 id="ed-dashboard-events-title">Upcoming Events <span>({classes.length})</span></h2>
    <Link href={calendarHref}>View schedule <ArrowRight size={14}/></Link>
   </header>
   {upcoming.length?<div className="ed-dashboard-event-list">
    {upcoming.map((item,index)=><article className={'ed-dashboard-event'+(index===0?' is-next':'')} key={item.id}>
     <div className="ed-dashboard-event-date">
      <strong>{new Date(item.starts_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit'})}</strong>
      <span>{new Date(item.starts_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',month:'short'})}</span>
     </div>
     <div className="ed-dashboard-event-main">
      <span className="ed-dashboard-event-kicker">{index===0?(nextIsLive?'LIVE NOW':'NEXT UP'):'SCHEDULED CLASS'}</span>
      <h3>{item.title}</h3>
      <p><CalendarDays size={13}/>{eventDate(item.starts_at)} <span>·</span> <Clock3 size={13}/>{eventTime(item.starts_at)}{item.ends_at?' – '+eventTime(item.ends_at):''}</p>
     </div>
     <Link href={scopedLink('/classes',item.org_id,item.batch_id)} aria-label={'View '+item.title}><ArrowUpRight size={17}/></Link>
    </article>)}
   </div>:<div className="ed-dashboard-events-empty">
    <CalendarDays size={22}/>
    <div><strong>No upcoming events</strong><p>Published classes for your active batch will appear here.</p></div>
   </div>}
  </section>

  <section className="ed-dashboard-study-zone" aria-label="Your study updates">
   <div className="ed-dashboard-study-list" id="planner">
    <header><div><span className="ed-dashboard-eyebrow">YOUR TASKS</span><h2>Study Plan <span>{tasks.length}</span></h2></div><Link href="/study#planner">View all <ArrowRight size={13}/></Link></header>
    {tasks.length?<div className="ed-dashboard-task-list">{tasks.slice(0,3).map(task=><article key={task.id}>
     <span className="ed-dashboard-task-check"><CheckCircle2 size={16}/></span><div><strong>{task.title}</strong><small>{taskDate(task.due_on)}</small></div>
    </article>)}</div>:<p className="ed-dashboard-zone-empty">{data?.unavailable?'Your study plan could not be loaded.':'No pending study tasks.'}</p>}
   </div>
   <div className="ed-dashboard-announcement-list">
    <header><div><span className="ed-dashboard-eyebrow">FROM YOUR INSTITUTE</span><h2>Announcements</h2></div><Link href="/notifications" aria-label="All notifications"><ArrowUpRight size={15}/></Link></header>
    {data?.announcementsUnavailable?<p className="ed-dashboard-zone-empty">Announcements are temporarily unavailable.</p>:
     data?.announcements.length?<div>{data.announcements.slice(0,2).map(item=><article key={item.id}><small>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'}).format(new Date(item.created_at))}</small><strong>{item.title}</strong><p>{item.body}</p></article>)}</div>:
     <p className="ed-dashboard-zone-empty">No new announcements.</p>}
   </div>
  </section>
  {data?.unavailable&&<p className="ed-dashboard-data-notice" role="status">Some learning records could not be refreshed. Only records that loaded successfully are shown.</p>}
  {otherWorkspaces.length>0&&<section className="ed-dashboard-other-workspaces"><span>Other workspaces</span>{otherWorkspaces.map(item=><Link key={item.href} href={item.href}>{item.label}<ArrowUpRight size={13}/></Link>)}</section>}
 </div>;
}

export async function StudentHome({active='home',query={}}:{
 active:'home'|'study';
 query?:{demo?:string;notice?:string;study?:string;batch?:string;month?:string}
}){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame active={active} email={session.email||session.phone||undefined}>
  <StudentDashboard data={data} query={query} signedIn={!!session.signedIn} active={active}/>
 </StudyFrame>;
}