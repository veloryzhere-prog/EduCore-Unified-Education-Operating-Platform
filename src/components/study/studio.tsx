import Link from 'next/link';
import {type ReactNode} from 'react';
import {
 ArrowUpRight,BarChart3,BookOpen,BriefcaseBusiness,CheckCircle2,ChevronDown,ChevronRight,CircleHelp,
 FileText,Folder,Home,Layers,LogOut,Menu,Search,Settings,ShieldCheck,Star,UserRound,Users,Wallet
} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import {signOut} from '@/app/auth/actions';
import {access} from '@/lib/access';
import {workspaceEntries} from '@/lib/os-registry.mjs';
import {requiresMfa} from '@/lib/workspaces.mjs';
import {NotificationShortcut} from './student-support-ui';

const primaryLinks=[
 {id:'home',href:'/home',label:'Home',icon:Home},
 {id:'projects',href:'/my-batches',label:'Projects',icon:FileText},
 {id:'people',href:'/community',label:'People',icon:Users},
 {id:'analytics',href:'/progress',label:'Analytics',icon:BarChart3},
 {id:'settings',href:'/settings',label:'Settings',icon:Settings}
] satisfies {id:string;href:string;label:string;icon:LucideIcon}[];
const favoriteLinks=[
 {id:'starred',href:'/bookmarks',label:'Starred',icon:Star},
 {id:'design',href:'/library',label:'Design',icon:Folder},
 {id:'development',href:'/practice',label:'Development',icon:Folder}
] satisfies {id:string;href:string;label:string;icon:LucideIcon}[];
const spaceLinks=[
 {id:'product',href:'/courses',label:'Product',icon:Layers},
 {id:'marketing',href:'/announcements',label:'Marketing',icon:Users}
] satisfies {id:string;href:string;label:string;icon:LucideIcon}[];
const aliases:Record<string,string>={
 home:'home','my-batches':'projects',projects:'projects',
 community:'people',people:'people',doubts:'people',discussions:'people',
 progress:'analytics',performance:'analytics',analytics:'analytics',
 profile:'settings',security:'settings',settings:'settings',
 bookmarks:'starred',achievements:'starred',certificates:'starred',
 library:'design',learning:'design',courses:'product',notes:'design','my-notes':'design',
 practice:'development',study:'development',assessments:'development','mock-tests':'development',ai:'development',
 classes:'product',calendar:'product','video-lectures':'marketing',lectures:'marketing',live:'marketing',announcements:'marketing',
 notifications:'notifications',support:'help'
};
const titles:Record<string,string>={
 home:'Home',projects:'Projects',people:'People',analytics:'Analytics',settings:'Settings',
 starred:'Starred',design:'Design',development:'Development',product:'Product',marketing:'Marketing',
 notifications:'Notifications',help:'Help & Support'
};
type RoleLink={key:string;href:string;label:string;Icon:LucideIcon};
type DashboardStats={lessonsThisWeek:number;streakDays:number};
const roleMeta:Record<string,{label:string;icon:LucideIcon}>={
 teacher:{label:'Teaching workspace',icon:Users},
 parent:{label:'Parent portal',icon:UserRound},
 admin:{label:'Institute administration',icon:ShieldCheck},
 commerce:{label:'Finance workspace',icon:Wallet}
};
function IconNav({active,roleWorkspaceLinks}:{active:string;roleWorkspaceLinks:RoleLink[]}){
 const normalized=aliases[active]||active;
 const link=(item:{id:string;href:string;label:string;icon:LucideIcon})=>{
  const Icon=item.icon;
  return <Link key={item.id} className={'ec-cp-sidebar-link ec-cp-sidebar-'+item.id} href={item.href} aria-current={normalized===item.id?'page':undefined}>
   <span className="ec-cp-sidebar-icon"><Icon size={19} strokeWidth={1.8}/></span><span>{item.label}</span>
  </Link>;
 };
 return <nav className="ec-cp-sidebar-nav" aria-label="Workspace navigation">
  <section className="ec-cp-sidebar-section ec-cp-sidebar-primary">{primaryLinks.map(link)}</section>
  <section className="ec-cp-sidebar-section">
   <div className="ec-cp-sidebar-section-label">Favorites</div>
   {favoriteLinks.map(link)}
  </section>
  <section className="ec-cp-sidebar-section ec-cp-sidebar-spaces">
   <div className="ec-cp-sidebar-section-title"><span>Spaces</span><ChevronDown size={18}/></div>
   {spaceLinks.map(link)}
   <button type="button" className="ec-cp-sidebar-add" disabled aria-disabled="true"><span className="ec-cp-sidebar-add-icon">＋</span><span>Add space</span></button>
   {roleWorkspaceLinks.length>0&&<>
    <div className="ec-cp-sidebar-section-label ec-cp-sidebar-role-label">Your workspaces</div>
    {roleWorkspaceLinks.map(({key,href,label,Icon})=><Link key={key} className="ec-cp-sidebar-link ec-cp-sidebar-role-link" href={href}><span className="ec-cp-sidebar-icon"><Icon size={18} strokeWidth={1.8}/></span><span>{label}</span></Link>)}
   </>}
  </section>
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
 const title=titles[normalized]||primaryLinks.find(link=>link.id===normalized)?.label||favoriteLinks.find(link=>link.id===normalized)?.label||spaceLinks.find(link=>link.id===normalized)?.label||'Workspace';
 const initial=(email||'S').slice(0,1).toUpperCase();
 const rawName=(email||'Student').split('@')[0].replace(/[._-]+/g,' ').trim();
 const profileName=rawName?rawName.split(' ').filter(Boolean).map(part=>part.charAt(0).toUpperCase()+part.slice(1)).join(' '):'Student';
 return <div className="ec-campusly ec-student-reference" data-app="campusly" data-student-reference="true" data-home-dashboard={dashboardVariant||undefined}>
  <input className="ec-cp-nav-toggle" id="ec-campusly-nav" type="checkbox" aria-label="Toggle navigation"/>
  <div className="app">
   <aside className="sb ec-cp-workspace-sidebar" aria-label="Workspace sidebar">
    <Link href="/home" className="ec-cp-workspace-switch">
     <span className="ec-cp-workspace-icon"><BriefcaseBusiness size={20} strokeWidth={1.8}/></span>
     <span className="ec-cp-workspace-name">Workspace</span>
     <ChevronRight size={21} className="ec-cp-workspace-chevron"/>
    </Link>
    <form action="/courses" method="get" className="ec-cp-sidebar-search">
     <Search size={20} strokeWidth={1.9}/>
     <input name="q" type="search" placeholder="Search anything" aria-label="Search anything"/>
    </form>
    <IconNav active={active} roleWorkspaceLinks={roleWorkspaceLinks}/>
    <div className="ec-cp-sidebar-utilities">
     <NotificationShortcut/>
     <Link href="/help" className="ec-cp-sidebar-utility-link"><CircleHelp size={19} strokeWidth={1.8}/><span>Help &amp; Support</span></Link>
    </div>
    <details className="ec-cp-sidebar-profile">
     <summary>
      <span className="ec-cp-sidebar-avatar">{initial}</span>
      <span className="ec-cp-sidebar-profile-copy"><strong>{profileName}</strong><small>Student</small></span>
      <ChevronDown size={20} className="ec-cp-sidebar-profile-chevron"/>
     </summary>
     <div className="ec-cp-sidebar-profile-menu">
      <Link href="/profile">Profile &amp; account</Link>
      <Link href="/settings">Settings</Link>
      <form action={signOut}><button type="submit"><LogOut size={16}/> Sign out</button></form>
     </div>
    </details>
   </aside>
   <label className="ec-cp-overlay" htmlFor="ec-campusly-nav" aria-label="Close navigation"/>
   <div className="main">
    <header className="tb">
     <label className="ib burger" htmlFor="ec-campusly-nav" aria-label="Open navigation"><Menu className="i"/></label>
     <div className="ec-cp-top-title"><span>Workspace</span><strong>{title}</strong></div>
     <span className="sp"/>
     {dashboardVariant&&<div className="ec-filko-top-stats" aria-label="Learning activity">
      <span><strong>{dashboardStats?.lessonsThisWeek??0}</strong><small>lessons this week</small></span>
      <span><strong>{dashboardStats?.streakDays??0}</strong><small>day streak</small></span>
     </div>}
    </header>
    <main className="ct" id="main">{children}</main>
   </div>
  </div>
  <nav className="ec-cp-mobile-links" aria-label="Quick student navigation">
   <Link href="/home">Overview</Link><Link href="/my-batches">Courses</Link><Link href="/classes">Schedule</Link><Link href="/practice">Practice</Link><Link href="/doubts">Ask</Link>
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
