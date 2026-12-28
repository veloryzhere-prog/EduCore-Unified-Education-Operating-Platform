import Link from 'next/link';
import {type ReactNode} from 'react';
import {
 ArrowUpRight,Award,BookOpen,CalendarDays,CheckSquare,ClipboardCheck,FileText,
 GraduationCap,Headphones,LayoutDashboard,LogOut,Menu,MessageCircle,
 Search,Settings,ShieldCheck,Target,UserRound,Users,Wallet,Video,Sparkles
} from 'lucide-react';
import {signOut} from '@/app/auth/actions';
import {access} from '@/lib/access';
import {workspaceEntries} from '@/lib/os-registry.mjs';
import {requiresMfa} from '@/lib/workspaces.mjs';
import {NotificationShortcut} from './student-support-ui';

const groups=[
 {id:'main',label:'',links:[
  {id:'home',href:'/home',label:'Dashboard',icon:LayoutDashboard},
  {id:'lessons',href:'/library',label:'Lessons',icon:BookOpen},
  {id:'tasks',href:'/study',label:'My Task',icon:CheckSquare},
  {id:'certificates',href:'/certificates',label:'Certificate',icon:Award},
  {id:'calendar',href:'/calendar',label:'Calendar',icon:CalendarDays},
  {id:'conversation',href:'/doubts',label:'Conversation',icon:MessageCircle},
  {id:'settings',href:'/settings',label:'Setting',icon:Settings},
 ]}
];
const aliases:Record<string,string>={
 home:'home',study:'tasks','my-batches':'lessons',courses:'lessons',learning:'lessons',
 classes:'calendar',calendar:'calendar',lectures:'lessons',live:'lessons',library:'lessons',
 notes:'lessons','my-notes':'lessons',books:'lessons',downloads:'lessons',resources:'lessons',
 tests:'lessons','mock-tests':'lessons',practice:'lessons',pyqs:'lessons',dpp:'lessons',
 assessments:'tasks',achievements:'certificates',certificates:'certificates',
 progress:'lessons',performance:'lessons',doubts:'conversation',community:'conversation',
 assistant:'conversation',announcements:'conversation',notifications:'conversation',
 profile:'settings',settings:'settings',security:'settings',support:'conversation'
};
const titles:Record<string,string>={
 home:'Dashboard',lessons:'Lessons',tasks:'My Task',certificates:'Certificate',
 calendar:'Calendar',conversation:'Conversation',settings:'Setting'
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
 return <div className="ec-campusly ec-student-reference" data-app="campusly" data-student-reference="true">
  <input className="ec-cp-nav-toggle" id="ec-campusly-nav" type="checkbox" aria-label="Toggle navigation"/>
  <div className="app">
   <aside className="sb" aria-label="Main navigation">
    <Link href="/home" className="brand"><span className="mk">e</span><span><strong>EduCore</strong><small>Student workspace</small></span></Link>
    <IconNav active={active} roleWorkspaceLinks={roleWorkspaceLinks}/>
    <Link href="/courses" className="ec-cp-upskill"><span><Sparkles className="i"/></span><strong>Upskill now</strong><ArrowUpRight className="i"/></Link>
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
