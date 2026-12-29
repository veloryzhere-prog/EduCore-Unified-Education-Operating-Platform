import Link from 'next/link';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {loadFreeResources} from '@/features/student/free-resources/data';
import {ClassDashboard} from '@/features/student/release/dashboard';
import {onboardingApplies,onboardingHref} from '@/features/student/release/contracts.mjs';
import {
 ArrowRight,ArrowUpRight,Award,BriefcaseBusiness,CalendarDays,FileText,Folder,Mic,MessageSquareText
} from 'lucide-react';
import {lessons as studyLessons} from '@/lib/study/lessons.mjs';
import {studentHomeData,type StudentData} from '@/lib/student-home-data';
import {scopedLink} from '@/lib/os-registry.mjs';
import {indiaDate,activityMetrics,selectedCourse,scopedUpcomingClasses,priorityTasks,dueLabel,validDate} from '@/lib/study/planning.mjs';
import {StudyCard,StudyFrame} from './studio';
import {Surface,ActionLink} from './design';
import {Button} from '@/components/ui/button';
import {uiSession} from '@/lib/ui-session';
import {Alert} from '@/components/ui/alert';
import {Badge} from '@/components/ui/badge';
import {Progress} from '@/components/ui/progress';
import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue} from '@/components/ui/select';
import {Tooltip,TooltipContent,TooltipProvider,TooltipTrigger} from '@/components/ui/tooltip';

type OverviewQuery={batch?:string;org?:string;month?:string};
type DashboardStats={lessonsThisWeek:number;streakDays:number;available?:boolean};

function classTime(start:string,end:string){
 const format=(value:string)=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(new Date(value));
 return format(start)+(end?' – '+format(end):'')+' IST';
}

function FeaturedLessonArt({variant}:{variant:number}){
 if(variant===0)return <svg viewBox="0 0 220 150" aria-hidden="true" focusable="false">
  <path d="M18 119H202" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".45"/>
  <path d="M28 96C66 72 91 72 125 54" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 7" opacity=".42"/>
  <path d="M119 53l10 1-4 9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  <circle cx="72" cy="101" r="13" fill="#fffdf4" stroke="currentColor" strokeWidth="3"/><circle cx="72" cy="101" r="4" fill="currentColor"/>
  <circle cx="151" cy="76" r="19" fill="#fffdf4" stroke="currentColor" strokeWidth="3"/><circle cx="151" cy="76" r="6" fill="currentColor"/>
  <path d="M39 133h34m-9-8l9 8-9 8M128 133h53" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".5"/>
 </svg>;
 if(variant===1)return <svg viewBox="0 0 220 150" aria-hidden="true" focusable="false">
  <path d="M110 13v23m-8-8l8 8 8-8M110 137v-23m-8 8l8-8 8 8M19 75h24m-8-8l8 8-8 8M201 75h-24m8-8l-8 8 8 8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
  <rect x="70" y="44" width="80" height="62" rx="9" fill="#fff8e7" stroke="currentColor" strokeWidth="3"/>
  <path d="M86 63h48M86 76h34" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".5"/>
  <circle cx="110" cy="91" r="5" fill="currentColor"/><path d="M51 119h118" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".3"/>
 </svg>;
 return <svg viewBox="0 0 220 150" aria-hidden="true" focusable="false">
  <path d="M26 118L108 49l81 69" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity=".55"/>
  <path d="M41 116h148" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".38"/>
  <circle cx="112" cy="75" r="18" fill="#fffdf4" stroke="currentColor" strokeWidth="3"/>
  <path d="M106 69l13 6-13 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M135 52l11-9m-4 0l4 0 0 4M145 70l17-3m-6-4l6 4-4 6M151 91l12 8m-7-1l7 1-1-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity=".65"/>
 </svg>;
}

export function StudentOverviewView({data,query,stats}:{data:StudentData|null;query:OverviewQuery;stats:DashboardStats}){
 const batches=data?.batches||[];
 const {batch,invalidScope}=selectedCourse(batches,query);
 const classes=scopedUpcomingClasses(data?.classes||[],batch);
 const progressReady=!!data&&(data.sources?.progress??!data.unavailable);
 const coursesReady=!!data&&(data.sources?.courses??!data.unavailable);
 const tasksReady=!!data&&(data.sources?.tasks??!data.unavailable);
 const classesReady=!!data&&(data.sources?.classes??!data.unavailable);
 const completedIds=new Set(data?.completed||[]);
 const featuredLessons=studyLessons.slice(0,3);
 const moduleLessons=studyLessons.slice(0,5);
 const moduleDone=moduleLessons.filter(item=>completedIds.has(item.id)).length;
 const modulePercent=moduleLessons.length?Math.round(moduleDone/moduleLessons.length*100):0;
 const firstName=(data?.displayName||'').trim().split(/\s+/)[0];
 const now=new Date();
 const todayKey=indiaDate(now.toISOString());
 const tomorrowDate=new Date(Date.UTC(Number(todayKey.slice(0,4)),Number(todayKey.slice(5,7))-1,Number(todayKey.slice(8,10))+1));
 const tomorrowKey=tomorrowDate.toISOString().slice(0,10);
 const dateKeys=[...new Set(classes.map(item=>indiaDate(item.starts_at)))];
 const classGroups=dateKeys.slice(0,3).map(key=>({
  key,
  label:key===todayKey?'Today':key===tomorrowKey?'Tomorrow':new Intl.DateTimeFormat('en-IN',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'}).format(new Date(key+'T12:00:00Z')),
  rows:classes.filter(item=>indiaDate(item.starts_at)===key).slice(0,3)
 }));
 const scheduleHref=batch?scopedLink('/classes',batch.org_id,batch.id):'/classes';
 const lessonIcons=[Folder,BriefcaseBusiness,Mic,MessageSquareText,FileText];
 const completedThisWeek=stats.lessonsThisWeek;
 const tasks=priorityTasks(data?.tasks||[],todayKey).slice(0,3);
 const welcomeHeading=progressReady&&completedThisWeek>0
  ?<>You've completed <span>{completedThisWeek} {completedThisWeek===1?'self-study lesson':'self-study lessons'}</span> this week</>
  :<>Your next learning milestone <span>starts here</span></>;

 return <div className="ec-filko-dashboard" data-ec-overview="learner">
  {(!data||data.unavailable)&&<Alert variant="warning" className="card ec-filko-warning">Some student records could not be refreshed. Only records that loaded successfully are shown.</Alert>}

  <section className="ec-filko-hero" aria-label="Weekly learning summary" data-reference-region="dashboard-heading">
   <div className="ec-filko-hero-copy" data-reference-region="welcome">
    <p className="ec-filko-salutation">Hi{firstName?', '+firstName:''}!</p>
    <h1>{welcomeHeading}</h1>
    <p className="ec-p3-overview-context">Self-study progress · institutional coursework is tracked separately.</p>
    <Button asChild className="ec-filko-primary-button">
     <Link href="/progress">View Progress <ArrowUpRight size={16}/></Link>
    </Button>
   </div>
   <div className="ec-filko-feature-cards" aria-label="Featured independent study lessons">
    {featuredLessons.map((lesson,index)=><Link href={'/study/'+lesson.id} className={'ec-filko-feature-card feature-'+(index+1)} key={lesson.id}>
     <span className="ec-filko-feature-number">{String(index+1).padStart(2,'0')}</span>
     <strong>{lesson.title}</strong>
     <span className={'ec-filko-feature-art art-'+(index+1)} role="img" aria-label={index===0?'Motion diagram':index===1?'Newton force diagram':'Kinetic energy illustration'}><FeaturedLessonArt variant={index}/></span>
    </Link>)}
   </div>
  </section>

  <section className="ec-p3-overview-focus" aria-label="Learning focus">
   <div className="ec-p3-overview-course"><h2>Institution learning</h2>{invalidScope&&<p role="status">The requested course is not available. Choose an active course instead.</p>}{batch?<><h3>{batch.title}</h3><p>Open the actual curriculum and institution-assigned activities.</p><Link className="ec-p3-action" href={scopedLink('/learning',batch.org_id,batch.id)}>Continue course <ArrowRight size={16}/></Link></>:<><p>{coursesReady?'No active course selected. Independent study is always available.':'Enrolment records could not be confirmed.'}</p><Link className="ec-p3-action" href="/my-batches">My courses <ArrowRight size={16}/></Link></>}</div>
   <div className="ec-p3-overview-tasks"><h2>Priority tasks</h2>{tasksReady?(tasks.length?<ul>{tasks.map(task=><li key={task.id}><Link href={'/study'+(validDate(task.due_on)?'?month='+task.due_on!.slice(0,7)+'&date='+task.due_on:'')+'#planner-tasks'}>{task.title}<small>{dueLabel(task,todayKey)}</small></Link></li>)}</ul>:<p>No open tasks yet. Add a personal study task to your planner.</p>):<p>Task records are temporarily unavailable.</p>}<Link className="ec-p3-text-link" href="/study">Open planner <ArrowRight size={15}/></Link></div>
  </section>
  <div className="ec-filko-content-grid" data-reference-region="primary-dashboard-grid">
   <div className="ec-filko-module-column">
    <Surface className="ec-filko-module" data-reference-region="lessons-progress">
     <header className="ec-filko-module-heading">
      <div className="ec-filko-module-title">
       <span>YOUR LEARNING PATH</span>
       <h2>Independent study lessons</h2><p className="ec-p3-self-study-note">General EduCore lessons, not your institution curriculum.</p>
      </div>
      <div className="ec-filko-progress-summary">
       {progressReady?<><TooltipProvider><Tooltip><TooltipTrigger asChild><span className="ec-filko-progress-tooltip" tabIndex={0} aria-label={moduleDone+' of '+moduleLessons.length+' featured lessons completed'}><Progress value={modulePercent} className="ec-filko-progress-track"/></span></TooltipTrigger><TooltipContent side="top">{moduleDone} of {moduleLessons.length} featured lessons completed</TooltipContent></Tooltip></TooltipProvider>
       <strong>{modulePercent}%</strong></>:<strong aria-label="Self-study progress unavailable">—</strong>}
      </div>
     </header>



     <div className="ec-filko-lesson-list">
      {moduleLessons.map((lesson,index)=>{
       const Icon=lessonIcons[index%lessonIcons.length];
       const description=String(lesson.sections?.[0]?.[1]||'Continue this topic in your study library.').split(/[.!?]/)[0].slice(0,112);
       return <StudyCard key={lesson.id} id={lesson.id} title={lesson.title} subject={lesson.subject} minutes={lesson.minutes} completed={completedIds.has(lesson.id)} icon={Icon} description={description} layout="timeline"/>;
      })}
      {!moduleLessons.length&&<p className="ec-filko-empty">Your lessons will appear here when study resources are available.</p>}
     </div>
     <ActionLink href="/library" variant="outline" className="ec-filko-module-footer">Open lesson library <ArrowRight size={15}/></ActionLink>
    </Surface>
   </div>

   <aside className="ec-filko-schedule-column">
    <section className="ec-filko-scheduled" data-reference-region="schedule-calendar">
     <header className="ec-filko-scheduled-heading">
      <h2>Scheduled</h2>{batch&&<p className="ec-p3-self-study-note">{batch.title} · IST</p>}
      <ActionLink href={scheduleHref} variant="outline" className="ec-filko-see-all">See all</ActionLink>
     </header>
     {batches.length>1&&<form action="/home" method="get" className="ec-filko-batch-switch">
      <label htmlFor="ec-filko-batch">Schedule course</label>
      <Select name="batch" defaultValue={batch?.id||''}>
       <SelectTrigger id="ec-filko-batch" aria-label="Choose a course schedule"><SelectValue placeholder="Choose a course"/></SelectTrigger>
       <SelectContent>{batches.map(item=><SelectItem key={item.org_id+':'+item.id} value={item.id}>{item.title}</SelectItem>)}</SelectContent>
      </Select>
      <button type="submit">Switch</button>
     </form>}
     {classGroups.length?classGroups.map(group=><section className="ec-filko-day-group" key={group.key}>
      <h3>{group.label}</h3>
      {group.rows.map(item=>{
       const start=Date.parse(item.starts_at);
       const minutes=Math.max(0,Math.ceil((start-now.getTime())/60000));
       const running=start<=now.getTime()&&Date.parse(item.ends_at)>now.getTime();
       const timeLabel=running?'In progress':minutes<=60&&minutes>0?'Starts in '+minutes+' min':classTime(item.starts_at,item.ends_at);
       return <article className="ec-filko-event-card" key={item.id}>
        <div className="ec-filko-event-main">
         <strong>{item.title}</strong>
         <span>{timeLabel}</span>
        </div>
        <Badge variant={running?'success':'secondary'} className="ec-filko-event-type"><i/>{running?'Live now':'Class'}</Badge>
       </article>;
      })}
     </section>):<div className="ec-filko-empty-schedule">
      <CalendarDays size={22}/>
      <strong>{classesReady?'No classes scheduled yet':'Class schedule unavailable'}</strong>
      <p>{classesReady?'Upcoming published sessions from the selected course will appear here.':'Try again shortly. No class has been removed.'}</p>
     </div>}
    </section>

    <section className="ec-filko-schedule-footer">
     <div><span className="ec-filko-schedule-footer-icon"><Award size={18}/></span><span><strong>Keep your progress growing</strong><small>{progressReady?completedIds.size+' self-study lessons recorded':'Self-study progress unavailable'}</small></span></div>
     <ActionLink href="/achievements" variant="outline">Achievements <ArrowUpRight size={14}/></ActionLink>
    </section>
   </aside>
  </div>
 </div>;
}

export async function StudentHome({active='home',query={}}:{active:'home'|'study';query?:{demo?:string;notice?:string;study?:string;batch?:string;org?:string;month?:string}}){
 const w=await access();
 const [data,resources]=await Promise.all([studentHomeData(),loadFreeResources(w.supabase,w.user.id,{})]);
 if(!resources.unavailable&&!resources.preferredClass&&onboardingApplies(w.organizations,'/home'))redirect(onboardingHref('/home'));
 return <StudyFrame active={active} email={w.user.email||w.user.phone} compact><ClassDashboard data={data} resources={resources} query={query}/></StudyFrame>;
}
