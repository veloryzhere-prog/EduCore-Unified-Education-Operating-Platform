import Link from 'next/link';
import {ArrowRight,BookOpen,CalendarDays,Headphones,Megaphone,MessageCircle,MessagesSquare,Sparkles,Users,Video} from 'lucide-react';
import type {StudentData} from '@/lib/student-home-data';

const modules=[
 {title:'My doubts',description:'Write a question, organise your thinking and keep your own working together.',href:'/doubts',source:'Saved on this device',kind:'local',Icon:MessageCircle},
 {title:'Student community',description:'Explore sample discussions and collect ideas for your next study session.',href:'/community',source:'Saved on this device',kind:'local',Icon:Users},
 {title:'Study assistant',description:'Search EduCore lesson explanations by topic, subject or concept.',href:'/ai',source:'EduCore lesson library',kind:'library',Icon:Sparkles},
 {title:'Announcements',description:'Read updates published for your active institution memberships.',href:'/announcements',source:'Institution-published',kind:'institution',Icon:Megaphone},
 {title:'Notifications',description:'Check upcoming classes, institution notices and delivery preferences.',href:'/notifications',source:'Account-scoped',kind:'institution',Icon:Video},
 {title:'Events',description:'Explore sample study events and keep a local planning list.',href:'/events',source:'Preview planning',kind:'preview',Icon:CalendarDays},
 {title:'Mentorship',description:'Review sample coaching topics and plan a practice slot locally.',href:'/mentorship',source:'Preview planning',kind:'preview',Icon:BookOpen},
 {title:'Help centre',description:'Find account guidance, common answers and support contact details.',href:'/help',source:'Help and guidance',kind:'help',Icon:Headphones}
] as const;

export function StudentAskHub({data}:{data:StudentData|null}){
 const updates=data?.announcements||[];
 const recordsAvailable=!!data?.roleLinks.length;
 return <div className="ec-campusly-page ec-student-hub ec-student-ask-hub" data-student-hub="ask">
  <header className="ec-student-hub-heading">
   <div><span className="ec-student-hub-kicker">STUDENT SPACE / ASK & CONNECT</span><h1>Ask, share and stay connected.</h1><p>Find explanations, ask questions, follow institution updates and get help when you need it.</p></div>
   <Link className="ec-student-hub-primary" href="/doubts/new"><MessageCircle size={17}/> Ask a doubt</Link>
  </header>
  <section className="ec-student-hub-grid" aria-label="Ask and connect destinations">
   {modules.map(({title,description,href,source,kind,Icon})=><Link className="ec-student-hub-card" href={href} key={href}>
    <span className="ec-student-hub-icon"><Icon size={21}/></span><span className="ec-student-hub-card-copy"><strong>{title}</strong><span>{description}</span><small data-kind={kind}>{source}</small></span><ArrowRight className="ec-student-hub-arrow" size={17}/>
   </Link>)}
   {recordsAvailable&&<Link className="ec-student-hub-card" href="/account/records">
    <span className="ec-student-hub-icon"><MessagesSquare size={21}/></span><span className="ec-student-hub-card-copy"><strong>Academic records & support</strong><span>Open your institution-scoped support tickets, released records and permitted account information.</span><small data-kind="institution">Verified institution access</small></span><ArrowRight className="ec-student-hub-arrow" size={17}/>
   </Link>}
  </section>
  <section className="ec-student-hub-updates">
   <header><div><span className="ec-student-hub-kicker">FROM YOUR INSTITUTION</span><h2>Latest announcements</h2><p>Only published notices returned for your active, permitted institution memberships appear here.</p></div><Link href="/announcements">All announcements <ArrowRight size={15}/></Link></header>
   {data?.announcementsUnavailable?<p className="ec-student-hub-empty" role="status">Institution announcements could not be refreshed. Try again later.</p>:updates.length?<div className="ec-student-hub-update-list">{updates.slice(0,3).map(item=><article key={item.id}><span>{new Date(item.created_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'})}</span><div><strong>{item.title}</strong><p>{item.body}</p></div></article>)}</div>:<p className="ec-student-hub-empty">No published institution announcements are available for this account yet.</p>}
  </section>
  <p className="ec-student-hub-boundary">Doubts, community posts, event registrations and mentorship planning are local preview tools. They are not sent to teachers or other learners and do not create live bookings. Institution announcements and notifications use account-scoped records.</p>
 </div>;
}
