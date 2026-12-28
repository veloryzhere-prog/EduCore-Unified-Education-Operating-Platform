import Link from 'next/link';
import {type ReactNode} from 'react';
import {ArrowUpRight,BookOpen,CheckCircle2,Clock3,Flame,Menu,Search} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import {access} from '@/lib/access';
import {NotificationShortcut} from './student-support-ui';
import {StudentSidebar} from './student-sidebar';
import {studentNavigationLabel} from './student-navigation';

type DashboardStats={lessonsThisWeek:number;streakDays:number};
export async function StudyFrame({
 children,email,active='home',compact:_compact=false,preview=false,
 fullNavigation:_fullNavigation=false,roleLinks:_roleLinks=[],dashboardVariant,
 dashboardStats
}:{
 children:ReactNode;email?:string;active?:string;compact?:boolean;preview?:boolean;fullNavigation?:boolean;
 roleLinks?:{href:string;label:string}[];dashboardVariant?:'filko';dashboardStats?:DashboardStats
}){
 const allowPreview=preview&&(process.env.NODE_ENV!=='production'||process.env.EDUCORE_PLAYWRIGHT_PREVIEW==='1');
 const workspace=allowPreview?{organizations:[],aal:undefined}:await access();
 const user='user' in workspace ? workspace.user : undefined;
 const avatarUrl=typeof user?.user_metadata?.avatar_url==='string'?user.user_metadata.avatar_url:'';
 const title=studentNavigationLabel(active);
 const initial=(email||'S').slice(0,1).toUpperCase();
 return <div className="ec-campusly ec-student-reference" data-app="campusly" data-student-reference="true" data-student-shell="filko" data-home-dashboard={dashboardVariant||undefined}>
  <input className="ec-cp-nav-toggle" id="ec-campusly-nav" type="checkbox" aria-label="Toggle navigation"/>
  <div className="app">
   <StudentSidebar active={active}/>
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
