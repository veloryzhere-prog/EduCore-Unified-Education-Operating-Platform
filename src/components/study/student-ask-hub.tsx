import Link from 'next/link';
import {ArrowRight,BookOpen,CalendarDays,Bell,Headphones,Megaphone,MessageCircle,MessagesSquare,Sparkles,Users} from 'lucide-react';
import {accountSourceReady} from '@/lib/study/account-state.mjs';
import type {StudentData} from '@/lib/student-home-data';

const modules=[
 {title:'My doubts',description:'Ask in an active course forum and follow replies to questions you started.',href:'/doubts',source:'Course-scoped questions',kind:'institution',Icon:MessageCircle},
 {title:'Student community',description:'Open course discussions for your active EduCore batches, with a local preview when no active course is linked.',href:'/community',source:'Course-scoped discussions',kind:'institution',Icon:Users},
 {title:'Study assistant',description:'Search EduCore lesson explanations by topic, subject or concept.',href:'/ai',source:'EduCore lesson library',kind:'library',Icon:Sparkles},
 {title:'Announcements',description:'Read updates published for your active institution memberships.',href:'/announcements',source:'Institution-published',kind:'institution',Icon:Megaphone},
 {title:'Notifications',description:'Check upcoming classes, institution notices and delivery preferences.',href:'/notifications',source:'Account-scoped',kind:'institution',Icon:Bell},
 {title:'Events',description:'Explore sample study events and keep a local planning list.',href:'/events',source:'Preview planning',kind:'preview',Icon:CalendarDays},
 {title:'Mentorship',description:'Review sample coaching topics and plan a practice slot locally.',href:'/mentorship',source:'Preview planning',kind:'preview',Icon:BookOpen},
 {title:'Help centre',description:'Find account guidance, common answers and support contact details.',href:'/help',source:'Help and guidance',kind:'help',Icon:Headphones}
] as const;

export function StudentAskHub({data,signedIn=data!==null}:{data:StudentData|null;signedIn?:boolean}){
 const updates=data?.announcements||[];
 const records=(data?.roleLinks||[]).filter(item=>item.label==='Academic records & support');
 const recordsAvailable=records.length>0;
 const hasCourseDiscussions=!!data?.batches.length;
 const coursesUnavailable=signedIn&&!accountSourceReady(data,'courses');
 const askDoubtHref=hasCourseDiscussions&&data?.batches[0]?'/discussions?org='+encodeURIComponent(data.batches[0].org_id)+'&batch='+encodeURIComponent(data.batches[0].id)+'&mine=1&compose=1#new-thread':'/doubts/new';
 return <div className="ec-campusly-page ec-student-hub ec-student-ask-hub" data-student-hub="ask">
  <header className="ec-student-hub-heading">
   <div><span className="ec-student-hub-kicker">STUDENT SPACE / ASK & CONNECT</span><h1>Ask, share and stay connected.</h1><p>Find explanations, ask questions, follow institution updates and get help when you need it.</p></div>
   <Link className="ec-student-hub-primary" href={askDoubtHref}><MessageCircle size={17}/> {signedIn&&!hasCourseDiscussions?'View doubt support':'Ask a doubt'}</Link>
  </header>
  <section className="ec-student-hub-grid" aria-label="Ask and connect destinations">
   {modules.map(module=>{
   const {title,description,href,source,kind,Icon}=module;
   const courseDestination=href==='/community'||href==='/doubts';
   const copy=courseDestination&&hasCourseDiscussions?(href==='/doubts'?'Ask in an active course forum and follow replies to your own questions.':'Open shared course discussions for your active EduCore batches.'):courseDestination&&coursesUnavailable?'Your course records could not be retrieved. Try again shortly.':courseDestination&&signedIn?'An active course is required before you can open institution-shared questions and discussions.':courseDestination?'Sample discussions are available as a local preview; sign in and join a course for shared conversations.':description;
   const dataSource=courseDestination&&hasCourseDiscussions?(href==='/doubts'?'Course-scoped questions':'Course-scoped discussions'):courseDestination&&coursesUnavailable?'Course records unavailable':courseDestination&&signedIn?'Course enrolment required':courseDestination?'Preview only':source;
   const dataKind=courseDestination&&hasCourseDiscussions?'institution':courseDestination&&signedIn?'help':courseDestination?'preview':kind;
   return <Link className="ec-student-hub-card" href={href} key={href}>
    <span className="ec-student-hub-icon"><Icon size={21}/></span><span className="ec-student-hub-card-copy"><strong>{title}</strong><span>{copy}</span><small data-kind={dataKind}>{dataSource}</small></span><ArrowRight className="ec-student-hub-arrow" size={17}/>
   </Link>;
  })}
   {recordsAvailable&&<Link className="ec-student-hub-card" href={records[0].href}>
    <span className="ec-student-hub-icon"><MessagesSquare size={21}/></span><span className="ec-student-hub-card-copy"><strong>Academic records & support</strong><span>Open your institution-scoped support tickets, released records and permitted account information.</span><small data-kind="institution">Verified institution access</small></span><ArrowRight className="ec-student-hub-arrow" size={17}/>
   </Link>}
  </section>
  <section className="ec-student-hub-updates">
   <header><div><span className="ec-student-hub-kicker">FROM YOUR INSTITUTION</span><h2>Latest announcements</h2><p>Only published notices returned for your active, permitted institution memberships appear here.</p></div><Link href="/announcements">All announcements <ArrowRight size={15}/></Link></header>
   {data?.announcementsUnavailable||(signedIn&&!data)?<p className="ec-student-hub-empty" role="status">Institution announcements could not be refreshed. Try again later.</p>:updates.length?<div className="ec-student-hub-update-list">{updates.slice(0,3).map(item=><article key={item.id}><span>{new Date(item.created_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'})}</span><div><strong>{item.title}</strong><p>{item.body}</p></div></article>)}</div>:<p className="ec-student-hub-empty">No published institution announcements are available for this account yet.</p>}
  </section>
  <p className="ec-student-hub-boundary">Event registrations and mentorship planning remain local preview tools. My Doubts and Community use authenticated, institution-scoped course discussions when active enrolments are available; signed-in accounts without an active course see an enrolment-required state, not sample records. Institution announcements and notifications use account-scoped records.</p>
 </div>;
}
