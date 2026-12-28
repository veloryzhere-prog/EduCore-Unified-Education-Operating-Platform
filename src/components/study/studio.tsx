import Link from 'next/link';
import {type ReactNode} from 'react';
import {
 ArrowUpRight,Award,Bell,BookOpen,CalendarDays,CheckCircle2,CheckSquare,Clock3,ClipboardCheck,FileText,
 Flame,GraduationCap,Headphones,LayoutDashboard,LogOut,Menu,MessageCircle,
 Search,Settings,ShieldCheck,Target,UserRound,Users,Wallet,Video,Sparkles,Zap
} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import {Button} from '@/components/ui/button';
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
const dashboardLinks=[
 {id:'home',href:'/home',label:'Dashboard',icon:LayoutDashboard},
 {id:'courses',href:'/my-batches',label:'My courses',icon:GraduationCap},
 {id:'library',href:'/library',label:'Digital Library',icon:BookOpen},
 {id:'practice',href:'/practice',label:'Practice',icon:Target},
 {id:'tests',href:'/tests',label:'Test Series',icon:ClipboardCheck},
 {id:'schedule',href:'/classes',label:'Schedule',icon:CalendarDays},
 {id:'videos',href:'/video-lectures',label:'Video Guides',icon:Video},
 {id:'notifications',href:'/notifications',label:'Notifications',icon:Bell},
 {id:'achievements',href:'/achievements',label:'Achievements',icon:Award},
 {id:'profile',href:'/profile',label:'Profile',icon:UserRound},
 {id:'settings',href:'/settings',label:'Settings',icon:Settings}
];
const aliases:Record<string,string>={
 home:'home',study:'tasks','my-batches':'courses',courses:'courses',learning:'courses',
 classes:'schedule',calendar:'schedule',lectures:'videos',live:'schedule',library:'library',
 notes:'library','my-notes':'library',books:'library',downloads:'library',resources:'library',
 tests:'tests','mock-tests':'practice',practice:'practice',pyqs:'library',dpp:'practice',
 assessments:'tests',achievements:'achievements',certificates:'achievements',
 progress:'achievements',performance:'achievements',doubts:'practice',community:'practice',
 assistant:'practice',announcements:'notifications',notifications:'notifications',
 profile:'profile',settings:'settings',security:'settings',support:'notifications'
};
const titles:Record<string,string>={
 home:'Dashboard',courses:'My courses',library:'Digital Library',practice:'Practice',tests:'Test Series',schedule:'Schedule',videos:'Video Guides',notifications:'Notifications',achievements:'Achievements',profile:'Profile',settings:'Settings',lessons:'Lessons',tasks:'My Task',certificates:'Certificate',calendar:'Calendar',conversation:'Conversation'
};
type RoleLink={key:string;href:string;label:string;Icon:typeof GraduationCap};
type DashboardStats={lessonsThisWeek:number;streakDays:number};
const roleMeta:Record<string,{label:string;icon:typeof GraduationCap}>={
 teacher:{label:'Teaching workspace',icon:Users},
 parent:{label:'Parent portal',icon:UserRound},
 admin:{label:'Institute administration',icon:ShieldCheck},
 commerce:{label:'Finance workspace',icon:Wallet}
};
function IconNav({active,roleWorkspaceLinks,dashboardVariant=false}:{active:string;roleWorkspaceLinks:RoleLink[];dashboardVariant?:boolean}){
 const normalized=aliases[active]||active;
 const links=dashboardLinks;
 return <nav className="nav" aria-label="Student navigation">
  <section>
   {links.map(({id,href,label,icon:Icon})=><Link key={id} href={href} aria-current={normalized===id?'page':undefined}><Icon className="i"/><span>{label}</span></Link>)}
  </section>
  {!dashboardVariant&&roleWorkspaceLinks.length>0&&<section><div className="lbl">YOUR WORKSPACES</div>{roleWorkspaceLinks.map(({key,href,label,Icon})=><Link href={href} key={key}><Icon className="i"/><span>{label}</span></Link>)}</section>}
 </nav>;
}
export async function StudyFrame({
 children,email,active='home',compact:_compact=false,preview=false,
 fullNavigation:_fullNavigation=false,roleLinks:_roleLinks=[],dashboardVariant,
 dashboardStats
}:{
 children:ReactNode;email?:string;active?:string;compact?:boolean;preview?:boolean;fullNavigation?:boolean;
 roleLinks?:{href:string;label:string}[];dashboardVariant?:'filko';dashboardStats?:DashboardStats
}){
 const workspace=preview&&process.env.NODE_ENV!=='production'?{organizations:[],aal:undefined}:await access();
 const {organizations,aal}=workspace;
 const user='user' in workspace ? workspace.user : undefined;
 const avatarUrl=typeof user?.user_metadata?.avatar_url==='string'?user.user_metadata.avatar_url:'';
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
 return <div className="ec-campusly ec-student-reference" data-app="campusly" data-student-reference="true" data-home-dashboard={dashboardVariant||undefined}>
  <input className="ec-cp-nav-toggle" id="ec-campusly-nav" type="checkbox" aria-label="Toggle navigation"/>
  <div className="app">
   <aside className="sb" aria-label="Main navigation">
    <Link href="/home" className="brand"><span className="mk">e</span><span><strong>EduCore</strong><small>Student workspace</small></span></Link>
    <IconNav active={active} roleWorkspaceLinks={roleWorkspaceLinks} dashboardVariant={!!dashboardVariant}/>
    {dashboardVariant?<section className="ec-filko-sidebar-promo">
     <span className="ec-filko-promo-mark"><Zap size={25}/></span>
     <h2>Your next level starts here</h2>
     <Button asChild className="ec-filko-promo-button"><Link href="/courses">Explore courses <ArrowUpRight size={15}/></Link></Button>
    </section>:<Link href="/courses" className="ec-cp-upskill"><span><Sparkles className="i"/></span><strong>Upskill now</strong><ArrowUpRight className="i"/></Link>}
    <div className="foot">
     <Link href="/help">Help centre</Link><br/>
     <form action={signOut}><button type="submit" className="ec-cp-signout"><LogOut className="i"/> Sign out</button></form>
    </div>
   </aside>
   <label className="ec-cp-overlay" htmlFor="ec-campusly-nav" aria-label="Close navigation"/>
   <div className="main">
    <header className="tb">
     <label className="ib burger" htmlFor="ec-campusly-nav" aria-label="Open navigation"><Menu className="i"/></label>
     <form action="/library" method="get" className="search">
      <Search className="i"/><label className="sr" htmlFor="ec-student-global-search">Search courses, notes, lessons and resources</label><input id="ec-student-global-search" name="q" type="search" placeholder="Search courses, notes, lessons and resources"/><kbd className="ec-cp-search-key">↵</kbd>
     </form>
     <span className="sp"/>
     {dashboardVariant&&<div className="ec-filko-top-stats" aria-label="Learning activity">
      <span><Flame size={16}/><strong>{dashboardStats?.lessonsThisWeek??0}</strong><small>this week</small></span>
      <span><Clock3 size={16}/><strong>{dashboardStats?.streakDays??0}</strong><small>days</small></span>
     </div>}
     <NotificationShortcut/>
     <Link className="av" href="/profile" aria-label="Open profile">{avatarUrl?<img src={avatarUrl} alt="" className="ec-filko-top-avatar"/>:initial}</Link>
     <div className="ec-cp-top-meta"><span className="email">{email||'Student account'}</span><span className="ec-cp-stat-note">{title}</span></div>
    </header>
    <main className="ct" id="main">{children}</main>
   </div>
  </div>
  <nav className="ec-cp-mobile-links" aria-label="Quick student navigation">
   <Link href="/home">Home</Link><Link href="/library">Library</Link><Link href="/classes">Schedule</Link><Link href="/notifications">Alerts</Link><Link href="/profile">Profile</Link>
  </nav>
 </div>;
}
export function StudyCard({
 id,subject,title,minutes,completed=false,description,icon:Icon=BookOpen,layout='default'
}:{
 id:string;subject:string;title:string;minutes:number;completed?:boolean;
 description?:string;icon?:LucideIcon;layout?:'default'|'timeline'
}){
 if(layout==='timeline')return <Link href={'/study/'+id} className="card ec-cp-lesson ec-cp-lesson-timeline">
  <span className={'ec-cp-timeline-icon'+(completed?' completed':'')}><Icon className="i"/>{completed&&<CheckCircle2 className="ec-cp-timeline-check"/>}</span>
  <span className="ec-cp-timeline-title"><strong>{title}</strong><small>{subject} · {minutes} min lesson</small></span>
  <span className="ec-cp-timeline-description">{description||'Open this lesson and continue your learning.'}</span>
 </Link>;
 return <Link href={'/study/'+id} className="card ec-cp-lesson">
  <div className="ec-cp-course"><span className="ec-cp-course-mark"><BookOpen className="i"/></span><span className="ec-cp-course-copy"><strong>{title}</strong><small>{subject} · {minutes} min lesson</small></span><ArrowUpRight className="i"/></div>
  <small className="ec-cp-stat-note">{completed?'Completed · revisit lesson':'Read lesson and try the practice question'}</small>
 </Link>;
}
