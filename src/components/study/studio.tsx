import Link from 'next/link';
import {type ReactNode} from 'react';
import {
 ArrowUpRight,Award,BookOpen,CalendarDays,CheckSquare,ClipboardCheck,FileText,
 GraduationCap,Headphones,LayoutDashboard,LogOut,Menu,MessageCircle,
 Search,Settings,ShieldCheck,Target,UserRound,Users,Wallet,Video
} from 'lucide-react';
import {signOut} from '@/app/auth/actions';
import {access} from '@/lib/access';
import {workspaceEntries} from '@/lib/os-registry.mjs';
import {requiresMfa} from '@/lib/workspaces.mjs';
import {NotificationShortcut} from './student-support-ui';

const groups=[
 {id:'main',label:'MY SPACE',links:[
  {id:'home',href:'/home',label:'Overview',icon:LayoutDashboard},
  {id:'my-batches',href:'/my-batches',label:'My courses',icon:BookOpen},
  {id:'courses',href:'/courses',label:'Explore courses',icon:GraduationCap},
  {id:'classes',href:'/classes',label:'Class schedule',icon:CalendarDays},
  {id:'calendar',href:'/calendar',label:'Academic calendar',icon:CalendarDays},
 ]},
 {id:'study',label:'LEARNING',links:[
  {id:'study',href:'/study',label:'Study planner',icon:CheckSquare},
  {id:'learning',href:'/learning',label:'Course workspace',icon:BookOpen},
  {id:'lectures',href:'/lectures',label:'Recorded lessons',icon:Video},
  {id:'live',href:'/live',label:'Live classes',icon:Video},
  {id:'library',href:'/library',label:'Study library',icon:BookOpen},
  {id:'my-notes',href:'/my-notes',label:'My notes',icon:FileText},
  {id:'notes',href:'/notes',label:'Published notes',icon:BookOpen},
 ]},
 {id:'ASSESSMENTS',label:'PRACTICE & PROGRESS',links:[
  {id:'mock-tests',href:'/mock-tests',label:'Practice tests',icon:Target},
  {id:'tests',href:'/tests',label:'Test series',icon:ClipboardCheck},
  {id:'assessments',href:'/assessments',label:'Assignments',icon:FileText},
  {id:'progress',href:'/progress',label:'My progress',icon:Target},
  {id:'performance',href:'/performance',label:'Performance',icon:ShieldCheck},
  {id:'achievements',href:'/achievements',label:'Explore badges',icon:Award},
 ]},
 {id:'COMMUNITY',label:'SUPPORT & COMMUNITY',links:[
  {id:'doubts',href:'/doubts',label:'Ask a doubt',icon:MessageCircle},
  {id:'community',href:'/discussions',label:'Discussions',icon:Users},
  {id:'announcements',href:'/announcements',label:'Announcements',icon:MessageCircle},
  {id:'assistant',href:'/ai',label:'Study assistant',icon:Target},
 ]},
 {id:'ACCOUNT',label:'ACCOUNT',links:[
  {id:'notifications',href:'/notifications',label:'Notifications',icon:MessageCircle},
  {id:'profile',href:'/profile',label:'Profile',icon:UserRound},
  {id:'settings',href:'/settings',label:'Preferences',icon:Settings},
  {id:'support',href:'/help',label:'Help centre',icon:Headphones},
 ]}
];
const aliases:Record<string,string>={
 practice:'mock-tests',assistant:'assistant',lectures:'lectures',live:'live',
 security:'profile',resources:'library',classes:'classes',calendar:'calendar',
 books:'library',downloads:'library',pyqs:'mock-tests',dpp:'mock-tests',achievements:'achievements','my-notes':'my-notes',
 whiteboard:'learning','my-batches':'my-batches','test-history':'tests',
 'saved-questions':'mock-tests','question-bank':'mock-tests','formula-sheets':'library',
 flashcards:'study',revision:'study',mistakes:'progress',community:'community',
 home:'home',study:'study',learning:'learning',courses:'courses',tests:'tests',
 announcements:'announcements',notifications:'notifications',profile:'profile',
 settings:'settings',progress:'progress',performance:'performance',doubts:'doubts',
 assessments:'assessments',support:'support'
};
const titles:Record<string,string>={
 calendar:'Academic calendar',
 home:'Overview',study:'Study planner','my-batches':'My courses',courses:'Explore courses',
 learning:'Course workspace',classes:'Class schedule',lectures:'Recorded lessons',
 live:'Live classes',tests:'Test series','mock-tests':'Practice tests','my-notes':'My notes',
 assessments:'Assignments',achievements:'Explore badges',doubts:'Ask a doubt',community:'Discussions',assistant:'Study assistant',
 announcements:'Announcements',library:'Study library',notes:'Published notes',
 progress:'My progress',performance:'Performance',notifications:'Notifications',
 profile:'Profile',settings:'Preferences',support:'Help centre'
};
type RoleLink={key:string;href:string;label:string;Icon:typeof GraduationCap};
const roleMeta:Record<string,{label:string;icon:typeof GraduationCap}>={
 teacher:{label:'Teaching workspace',icon:Users},
 parent:{label:'Parent portal',icon:UserRound},
 admin:{label:'Institute administration',icon:ShieldCheck},
 commerce:{label:'Finance workspace',icon:Wallet}
};
function IconNav({active,roleWorkspaceLinks}:{active:string;roleWorkspaceLinks:RoleLink[]}){
 const normalized=aliases[active]||active;
 return <nav className="nav" aria-label="Student navigation">
  {groups.map(group=>{
   const links=group.links;
   return <section key={group.id}>
    <div className="lbl">{group.label}</div>
    {links.map(({id,href,label,icon:Icon})=><Link key={id} href={href} aria-current={normalized===id?'page':undefined}><Icon className="i"/><span>{label}</span></Link>)}
   </section>;
  })}
  {roleWorkspaceLinks.length>0&&<section><div className="lbl">YOUR WORKSPACES</div>{roleWorkspaceLinks.map(({key,href,label,Icon})=><Link href={href} key={key}><Icon className="i"/><span>{label}</span></Link>)}</section>}
 </nav>;
}
export async function StudyFrame({
 children,email,active='home',compact:_compact=false,preview=false,
 fullNavigation:_fullNavigation=false,roleLinks:_roleLinks=[]
}:{children:ReactNode;email?:string;active?:string;compact?:boolean;preview?:boolean;fullNavigation?:boolean;roleLinks?:{href:string;label:string}[]}){
 const workspace=preview&&process.env.NODE_ENV!=='production'?{organizations:[],aal:undefined}:await access();
 const {organizations,aal}=workspace;
 const workspaceLinks=workspaceEntries(organizations,aal);
 const financeLinks=organizations.filter(org=>org.roles.includes('finance')).map(org=>({
  role:'commerce',org:org.id,href:'/commerce?org='+encodeURIComponent(org.id),
  verificationRequired:requiresMfa(org.roles)&&aal!=='aal2'
 }));
 const roleWorkspaceLinks:RoleLink[]=[...workspaceLinks,...financeLinks].filter(entry=>entry.role!=='student').map(entry=>{
  const meta=roleMeta[entry.role]||{label:'Institution workspace',icon:ShieldCheck};
  const suffix=organizations.length>1?' · '+entry.org.slice(0,6):'';
  return {key:entry.role+entry.org,href:entry.verificationRequired?'/security?next='+encodeURIComponent(entry.href):entry.href,label:(entry.verificationRequired?'Verify access · ':'')+meta.label+suffix,Icon:meta.icon};
 });
 const normalized=aliases[active]||active;
 const title=titles[normalized]||groups.flatMap(group=>group.links).find(link=>link.id===normalized)?.label||'Student workspace';
 const initial=(email||'S').slice(0,1).toUpperCase();
 return <div className="ec-campusly" data-app="campusly">
  <input className="ec-cp-nav-toggle" id="ec-campusly-nav" type="checkbox" aria-label="Toggle navigation"/>
  <div className="app">
   <aside className="sb" aria-label="Main navigation">
    <Link href="/home" className="brand"><span className="mk">e</span><span><strong>EduCore</strong><small>Student learning space</small></span></Link>
    <IconNav active={active} roleWorkspaceLinks={roleWorkspaceLinks}/>
    <div className="foot">
     <Link href="/help">Help centre</Link><br/>
     <form action={signOut}><button type="submit" className="ec-cp-signout"><LogOut className="i"/> Sign out</button></form>
    </div>
   </aside>
   <label className="ec-cp-overlay" htmlFor="ec-campusly-nav" aria-label="Close navigation"/>
   <div className="main">
    <header className="tb">
     <label className="ib burger" htmlFor="ec-campusly-nav" aria-label="Open navigation"><Menu className="i"/></label>
     <form action="/courses" method="get" className="search">
      <Search className="i"/><span className="sr">Search courses</span><input name="q" type="search" placeholder="Search courses, lessons and resources"/>
     </form>
     <span className="sp"/>
     <NotificationShortcut/>
     <Link className="av" href="/profile" aria-label="Open profile">{initial}</Link>
     <div className="ec-cp-top-meta"><span className="email">{email||'Student account'}</span><span className="ec-cp-stat-note">{title}</span></div>
    </header>
    <main className="ct" id="main">{children}</main>
   </div>
  </div>
  <nav className="ec-cp-mobile-links" aria-label="Quick student navigation">
   <Link href="/home">Overview</Link><Link href="/my-batches">Courses</Link><Link href="/classes">Schedule</Link><Link href="/mock-tests">Practice</Link><Link href="/doubts">Ask</Link>
  </nav>
 </div>;
}
export function StudyCard({id,subject,title,minutes,completed=false}:{id:string;subject:string;title:string;minutes:number;completed?:boolean}){
 return <Link href={'/study/'+id} className="card ec-cp-lesson">
  <div className="ec-cp-course"><span className="ec-cp-course-mark"><BookOpen className="i"/></span><span className="ec-cp-course-copy"><strong>{title}</strong><small>{subject} · {minutes} min lesson</small></span><ArrowUpRight className="i"/></div>
  <small className="ec-cp-stat-note">{completed?'Completed · revisit lesson':'Read lesson and try the practice question'}</small>
 </Link>;
}
