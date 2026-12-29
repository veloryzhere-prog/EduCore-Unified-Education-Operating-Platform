import Link from 'next/link';
import {type ReactNode} from 'react';
import {ArrowUpRight,BookOpen,CheckCircle2} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';
import {access} from '@/lib/access';
import {requiresMfa} from '@/lib/workspaces.mjs';
import {StudentShell} from '@/features/student/shell/student-shell';

type DashboardStats={lessonsThisWeek:number;streakDays:number;available?:boolean};

/** No new privileges: use the verified organizations and existing RLS. */
async function headerAnnouncement(workspace:Awaited<ReturnType<typeof access>>|null){
 if(!workspace)return null;
 const permitted=workspace.organizations.filter(org=>org.roles.includes('student')&&(!requiresMfa(org.roles)||workspace.aal==='aal2')).map(org=>org.id);
 if(!permitted.length)return null;
 try{
  const {data,error}=await workspace.supabase.from('ec_announcements').select('title,org_id').in('org_id',permitted).eq('published',true).order('created_at',{ascending:false}).limit(1).maybeSingle();
  if(error||!data||!permitted.includes(data.org_id)||typeof data.title!=='string'||!data.title.trim())return null;
  return {title:data.title.trim().slice(0,180)};
 }catch{return null}
}

export async function StudyFrame({
 children,email,active='home',preview=false,dashboardVariant,compact=false
}:{children:ReactNode;email?:string;active?:string;compact?:boolean;preview?:boolean;fullNavigation?:boolean;roleLinks?:{href:string;label:string}[];dashboardVariant?:'filko';dashboardStats?:DashboardStats}){
 const allowPreview=preview&&(process.env.NODE_ENV!=='production'||process.env.EDUCORE_PLAYWRIGHT_PREVIEW==='1');
 const workspace=allowPreview?null:await access();
 const user=workspace?.user;
 const displayName=typeof user?.user_metadata?.full_name==='string'?user.user_metadata.full_name.trim():'';
 const accountName=displayName||'My profile';
 const initial=(displayName||email||'S').slice(0,1).toUpperCase();
 const announcement=await headerAnnouncement(workspace);
 const showWorkspaces=!!workspace?.organizations.some(org=>org.roles.some(role=>['owner','admin','teacher','parent','finance'].includes(role)));
 return <StudentShell active={active} initial={initial} accountName={accountName} showWorkspaces={showWorkspaces} announcement={announcement} compactHome={compact&&active==='home'}>
  {/* Temporary compatibility island: page body styles will be replaced by D03–D07. */}
  <div className="ec2-legacy-content ec-campusly ec-student-reference" data-app="campusly" data-student-reference="true" data-student-shell="filko" data-home-dashboard={dashboardVariant||undefined}>
   <div className="ct">{children}</div>
  </div>
 </StudentShell>;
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
