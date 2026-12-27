import Link from 'next/link';
import {
 ArrowRight,ArrowUpRight,BookOpen,BookMarked,CalendarDays,CheckCircle2,
 ChevronDown,ClipboardCheck,GraduationCap,Headphones,Library,
 MessageCircle,Sparkles,Target,Users,Video
} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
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
function noticeDate(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?'':new Intl.DateTimeFormat('en-IN',{
  timeZone:'Asia/Kolkata',day:'numeric',month:'short'
 }).format(date);
}
function Shortcut({href,label,detail,Icon}:{href:string;label:string;detail:string;Icon:LucideIcon}){
 return <Link href={href} className="pw-study-shortcut">
  <span className="pw-study-shortcut-icon"><Icon size={21} strokeWidth={1.8}/></span>
  <strong>{label}</strong><small>{detail}</small>
 </Link>;
}
function ZoneCard({href,label,detail,eyebrow,Icon}:{href:string;label:string;detail:string;eyebrow:string;Icon:LucideIcon}){
 return <Link href={href} className="pw-study-zone-card">
  <span className="pw-study-zone-icon"><Icon size={21} strokeWidth={1.7}/></span>
  <span className="pw-study-zone-copy"><small>{eyebrow}</small><strong>{label}</strong><span>{detail}</span></span>
  <ArrowUpRight size={17} className="pw-study-zone-arrow"/>
 </Link>;
}
function StudentDashboard({data,active,selectedBatchId,signedIn}:{
 data:StudentData|null;active:'home'|'study';selectedBatchId?:string;signedIn:boolean
}){
 const batches=data?.batches||[];
 const batch=batches.find(item=>item.id===selectedBatchId)||batches[0];
 const classes=(data?.classes||[]).filter(item=>!batch||item.batch_id===batch.id);
 const tasks=[...(data?.tasks||[])].filter(item=>!item.done).sort((a,b)=>{
  if(a.due_on&&b.due_on)return a.due_on.localeCompare(b.due_on);
  if(a.due_on)return -1;
  if(b.due_on)return 1;
  return 0;
 });
 const classHref=batch?scopedLink('/classes',batch.org_id,batch.id):'/classes';
 const today=new Date().toLocaleDateString('en-IN',{
  timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long'
 });
 const shortcuts=[
  {label:'All Classes',detail:'Live & scheduled',href:classHref,Icon:Video},
  {label:'All Tests',detail:'Assessments & exams',href:'/mock-tests',Icon:ClipboardCheck},
  {label:'My Doubts',detail:'Ask for help',href:'/doubts',Icon:MessageCircle},
  {label:'Community',detail:'Learn together',href:'/community',Icon:Users},
  {label:'Preparation Meter',detail:'Track your progress',href:'/performance',Icon:Target},
  {label:'Study Assistant',detail:'AI learning support',href:'/ai',Icon:Sparkles},
  {label:'Study Resources',detail:'Notes & materials',href:'/resources',Icon:Library},
  {label:'Infinite Practice',detail:'More questions',href:'/tests',Icon:BookMarked}
 ];
 const zone=[
  {label:'My Batches',detail:'Your active programmes',eyebrow:'YOUR COURSES',href:'/my-batches',Icon:GraduationCap},
  {label:'Class Schedule',detail:'View upcoming classes',eyebrow:'LIVE LEARNING',href:classHref,Icon:CalendarDays},
  {label:'Recorded Classes',detail:'Continue with lesson recordings',eyebrow:'WATCH & REVISE',href:'/video-lectures',Icon:Video},
  {label:'Study Material',detail:'Notes, books and resources',eyebrow:'YOUR LIBRARY',href:'/resources',Icon:BookOpen},
  {label:'Test Series',detail:'Practice and assessments',eyebrow:'TEST YOURSELF',href:'/tests',Icon:ClipboardCheck},
  {label:'My Performance',detail:'Review your learning activity',eyebrow:'YOUR PROGRESS',href:'/performance',Icon:Target}
 ];
 const otherWorkspaces=(data?.roleLinks||[]).filter(item=>item.label!=='Academic records & support');
 return <div className="pw-study-dashboard" data-active-view={active}>
  <header className="pw-study-dashboard-heading">
   <div className="pw-study-batch-heading">
    <span className="pw-study-eyebrow">YOUR BATCH</span>
    <h1>{batch?.title||'Your Study Space'}</h1>
    <p>{batch?'Your classes, practice and learning resources in one place.':'Your enrolled programmes and classes will appear here.'}</p>
   </div>
   <div className="pw-study-batch-actions">
    {batches.length>1?<form action={active==='study'?'/study':'/home'} method="get" className="pw-study-batch-select">
     <label htmlFor="pw-study-batch-select">Switch batch</label>
     <div><select id="pw-study-batch-select" name="batch" defaultValue={batch?.id||''}>
      {batches.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}
     </select><button type="submit" aria-label="Open selected batch"><ChevronDown size={16}/></button></div>
    </form>:<Link href="/my-batches" className="pw-study-batch-manage">My batches <ArrowUpRight size={15}/></Link>}
    <span className="pw-study-date"><CalendarDays size={15}/>{today}</span>
   </div>
  </header>

  {data?.unavailable&&<div className="pw-study-data-notice" role="status">
   <span><CheckCircle2 size={17}/></span><p>Some learning records could not be refreshed. The page is showing only records that loaded successfully.</p>
  </div>}

  <section className="pw-study-panel pw-study-quick-section" aria-labelledby="pw-study-quick-title">
   <div className="pw-study-section-heading">
    <div><span className="pw-study-eyebrow">YOUR LEARNING TOOLS</span><h2 id="pw-study-quick-title">Quick Access</h2></div>
    <Link href="/resources">Explore all <ArrowRight size={15}/></Link>
   </div>
   <div className="pw-study-shortcut-grid">
    {shortcuts.map(item=><Shortcut key={item.label} {...item}/>)}
   </div>
  </section>

  <div className="pw-study-dashboard-grid">
   <main className="pw-study-dashboard-main">
    <section className="pw-study-panel pw-study-events" aria-labelledby="pw-study-events-title">
     <div className="pw-study-section-heading">
      <div><span className="pw-study-eyebrow">YOUR SCHEDULE</span><h2 id="pw-study-events-title">Upcoming Events <span>({classes.length})</span></h2></div>
      <Link href={classHref}>View Schedule <ArrowRight size={15}/></Link>
     </div>
     {classes.length?<div className="pw-study-event-list">
      {classes.slice(0,5).map(item=>{
       const underway=Date.parse(item.starts_at)<=Date.now();
       const starts=new Date(item.starts_at);
       return <article className="pw-study-event" key={item.id}>
        <div className="pw-study-event-time">
         <strong>{starts.toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})}</strong>
         <small>{starts.toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short'})}</small>
        </div>
        <span className="pw-study-event-marker" aria-hidden="true"/>
        <div className="pw-study-event-copy">
         <div><span className={'pw-study-event-status'+(underway?' is-live':'')}>{underway?'In progress':'Class'}</span><small>{batch?.title||'Enrolled batch'}</small></div>
         <h3>{item.title}</h3>
        </div>
        <Link href={scopedLink('/classes',item.org_id,item.batch_id)} aria-label={'View '+item.title}><ArrowUpRight size={17}/></Link>
       </article>;
      })}
     </div>:<div className="pw-study-empty-event">
      <span><CalendarDays size={22}/></span>
      <div><strong>{data?.unavailable?'Your schedule is temporarily unavailable':'No upcoming events'}</strong><p>{data?.unavailable?'Refresh the page to try loading your published class schedule again.':batch?'There are no published classes coming up for this batch. You can still use your study resources and practice tools.':'Choose an active batch to see its published class schedule here.'}</p></div>
      <Link href={batch?classHref:'/my-batches'}>{batch?'Open schedule':'View batches'} <ArrowRight size={14}/></Link>
     </div>}
    </section>

    <section className="pw-study-panel pw-study-zone" aria-labelledby="pw-study-zone-title">
     <div className="pw-study-section-heading">
      <div><span className="pw-study-eyebrow">STUDY ANYTIME, ANYWHERE</span><h2 id="pw-study-zone-title">My Study Zone</h2></div>
      <Link href="/my-batches">View all <ArrowRight size={15}/></Link>
     </div>
     <div className="pw-study-zone-grid">
      {zone.map(item=><ZoneCard key={item.label} {...item}/>)}
     </div>
    </section>

    <section className="pw-study-panel pw-study-enrolled" aria-labelledby="pw-study-enrolled-title">
     <div className="pw-study-section-heading">
      <div><span className="pw-study-eyebrow">YOUR CLASSROOM</span><h2 id="pw-study-enrolled-title">Active Batches</h2></div>
      <Link href="/my-batches">My batches <ArrowRight size={15}/></Link>
     </div>
     {batches.length?<div className="pw-study-enrolled-list">
      {batches.slice(0,4).map(item=><article key={item.org_id+':'+item.id}>
       <span className="pw-study-enrolled-icon"><GraduationCap size={21}/></span>
       <div><strong>{item.title}</strong><small>Active enrollment</small></div>
       <Link href={scopedLink('/learning',item.org_id,item.id)}>Open batch <ArrowUpRight size={15}/></Link>
      </article>)}
     </div>:<div className="pw-study-empty-enrolled">
      <GraduationCap size={25}/><div><strong>{signedIn?'No active batches yet':'Sign in to view your batches'}</strong><p>{signedIn?'Your institution-assigned programmes will appear here once your enrollment has been activated.':'Your batch list, class schedule and progress are available after sign-in.'}</p></div>
      <Link href="/batches">Explore programmes <ArrowRight size={15}/></Link>
     </div>}
    </section>
   </main>

   <aside className="pw-study-dashboard-aside">
    <section className="pw-study-panel pw-study-tasks" id="planner" aria-labelledby="pw-study-tasks-title">
     <div className="pw-study-section-heading">
      <div><span className="pw-study-eyebrow">STAY ON TRACK</span><h2 id="pw-study-tasks-title">My Study Plan</h2></div>
      <span className="pw-study-count">{tasks.length}</span>
     </div>
     <p className="pw-study-panel-description">Your personal tasks and revision reminders.</p>
     {tasks.length?<div className="pw-study-task-list">
      {tasks.slice(0,5).map(task=><article key={task.id}>
       <span className="pw-study-task-mark"><CheckCircle2 size={16}/></span>
       <div><strong>{task.title}</strong><small>{taskDate(task.due_on)}</small></div>
      </article>)}
     </div>:<div className="pw-study-empty-small"><CheckCircle2 size={19}/><span>{data?.unavailable?'Your study plan could not be loaded.':'No pending tasks. Your study plan is clear.'}</span></div>}
     <Link className="pw-study-aside-link" href="/study#planner">Open study planner <ArrowRight size={14}/></Link>
    </section>

    <section className="pw-study-panel pw-study-notices" aria-labelledby="pw-study-notices-title">
     <div className="pw-study-section-heading">
      <div><span className="pw-study-eyebrow">LATEST UPDATES</span><h2 id="pw-study-notices-title">Announcements</h2></div>
      <Link href="/notifications" aria-label="All announcements"><ArrowUpRight size={16}/></Link>
     </div>
     {data?.announcementsUnavailable?<p className="pw-study-panel-empty-copy">Announcements are temporarily unavailable.</p>:
      data?.announcements.length?<div className="pw-study-notice-list">{data.announcements.slice(0,4).map(notice=><article key={notice.id}>
       <span>{noticeDate(notice.created_at)}</span><strong>{notice.title}</strong><p>{notice.body}</p>
      </article>)}</div>:
      <p className="pw-study-panel-empty-copy">No announcements have been published for your active student workspaces.</p>}
     <Link className="pw-study-aside-link" href="/notifications">View notifications <ArrowRight size={14}/></Link>
    </section>

    {otherWorkspaces.length>0&&<section className="pw-study-panel pw-study-roles" aria-labelledby="pw-study-roles-title">
     <span className="pw-study-eyebrow">YOUR ACCESS</span><h2 id="pw-study-roles-title">Other Workspaces</h2>
     {otherWorkspaces.map(item=><Link key={item.href} href={item.href}>{item.label}<ArrowUpRight size={14}/></Link>)}
    </section>}
    <section className="pw-study-help">
     <span><Headphones size={19}/></span><div><strong>Need help?</strong><p>Find help with classes, study resources or your account.</p><Link href="/help">Visit Help Centre <ArrowRight size={14}/></Link></div>
    </section>
   </aside>
  </div>
 </div>;
}

export async function StudentHome({active,query={}}:{
 active:'home'|'study';
 query?:{demo?:string;notice?:string;study?:string;batch?:string}
}){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame email={session.email||session.phone} active={active} fullNavigation roleLinks={data?.roleLinks}>
  <StudentDashboard data={data} active={active} selectedBatchId={query.batch} signedIn={!!session.signedIn}/>
 </StudyFrame>;
}
