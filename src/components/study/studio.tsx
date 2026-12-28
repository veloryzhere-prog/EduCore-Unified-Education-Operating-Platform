import Link from 'next/link';
import {type ReactNode} from 'react';
import {ArrowUpRight,BookOpen,CheckCircle2,Clock3,Flame,Search,House,GraduationCap,Target,MessagesSquare,Ellipsis} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import {access} from '@/lib/access';
import {NotificationShortcut} from './student-support-ui';
import {StudentSidebar} from './student-sidebar';
import {StudentMobileDrawer} from './student-mobile-drawer';
import {studentNavigationLabel,resolveStudentNavigation,resolveStudentNavigationGroup} from './student-navigation';

type DashboardStats={lessonsThisWeek:number;streakDays:number;available?:boolean};
export async function StudyFrame({
 children,email,active='home',compact:_compact=false,preview=false,
 fullNavigation:_fullNavigation=false,roleLinks:_roleLinks=[],dashboardVariant,
 dashboardStats
}:{children:ReactNode;email?:string;active?:string;compact?:boolean;preview?:boolean;fullNavigation?:boolean;roleLinks?:{href:string;label:string}[];dashboardVariant?:'filko';dashboardStats?:DashboardStats}){
 const allowPreview=preview&&(process.env.NODE_ENV!=='production'||process.env.EDUCORE_PLAYWRIGHT_PREVIEW==='1');
 const workspace=allowPreview?{organizations:[],aal:undefined}:await access();
 const user='user' in workspace ? workspace.user : undefined;
 const avatarUrl=typeof user?.user_metadata?.avatar_url==='string'?user.user_metadata.avatar_url:'';
 const title=studentNavigationLabel(active);
 const activeDock=resolveStudentNavigation(active)==='home'?'home':resolveStudentNavigationGroup(active);
 const initial=(email||'S').slice(0,1).toUpperCase();
 return <div className="ec-campusly ec-student-reference" data-app="campusly" data-student-reference="true" data-student-shell="filko" data-home-dashboard={dashboardVariant||undefined}>
  <input className="ec-cp-nav-toggle" id="ec-campusly-nav" type="checkbox" aria-label="Toggle navigation"/>
  <div className="app">
   <StudentSidebar active={active}/>
   <label className="ec-cp-overlay" htmlFor="ec-campusly-nav" aria-label="Close navigation"/>
   <div className="main">
    <header className="tb">
     <StudentMobileDrawer/>
     <form action="/library" method="get" className="search">
      <Search className="i"/><label className="sr" htmlFor="ec-student-global-search">Search the study library</label><input id="ec-student-global-search" name="q" type="search" maxLength={100} placeholder="Search the study library"/><kbd className="ec-cp-search-key">↵</kbd>
     </form>
     <span className="sp"/>
     {workspace.organizations.some(org=>org.roles.some(role=>['owner','admin','teacher','parent','finance'].includes(role)))&&<Link href="/workspaces" className="ib" aria-label="Switch workspace">Workspaces</Link>}
     {dashboardVariant&&<div className="ec-filko-top-stats" aria-label="Learning activity"><span><Flame size={16}/><strong>{dashboardStats?.available===false?'—':dashboardStats?.lessonsThisWeek??0}</strong><small>this week</small></span><span><Clock3 size={16}/><strong>{dashboardStats?.available===false?'—':dashboardStats?.streakDays??0}</strong><small>days</small></span></div>}
     <NotificationShortcut/>
     <Link className="av" href="/profile" aria-label="Open profile">{avatarUrl?<img src={avatarUrl} alt="" className="ec-filko-top-avatar"/>:initial}</Link>
     <div className="ec-cp-top-meta"><span className="email">{email||'Student account'}</span><span className="ec-cp-stat-note">{title}</span></div>
    </header>
    <main className="ct" id="main">{children}</main>
   </div>
  </div>
  <nav className="ec-cp-mobile-links" aria-label="Quick student navigation">
   {([{id:'home',href:'/home',label:'Home',Icon:House},{id:'learn',href:'/learn',label:'Learn',Icon:GraduationCap},{id:'practice',href:'/practice',label:'Practice',Icon:Target},{id:'ask',href:'/ask',label:'Ask',Icon:MessagesSquare},{id:'more',href:'/more',label:'More',Icon:Ellipsis}] as const).map(item=><Link key={item.id} href={item.href} aria-current={activeDock===item.id?'page':undefined}><item.Icon size={19} aria-hidden="true"/><span>{item.label}</span></Link>)}
  </nav>
 </div>;
}
export function StudyCard({
 id,subject,title,minutes,completed=false,description,icon:Icon=BookOpen,layout='default'
}:{id:string;subject:string;title:string;minutes:number;completed?:boolean;description?:string;icon?:LucideIcon;layout?:'default'|'timeline'}){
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
