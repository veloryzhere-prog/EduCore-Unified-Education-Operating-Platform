import Link from 'next/link';
import {type ReactNode} from 'react';
import {
  BookOpen,CalendarDays,ClipboardCheck,Compass,FileText,GraduationCap,
  Headphones,LogOut,MessageCircle,Bell,UserRound,ChevronDown,Users,
  Building2,Wallet,Video,ShieldCheck
} from 'lucide-react';
import {PersistentRail} from './persistent-rail';
import {signOut} from '@/app/auth/actions';
import {access} from '@/lib/access';
import {workspaceEntries} from '@/lib/os-registry.mjs';
import {requiresMfa} from '@/lib/workspaces.mjs';

const groups=[
 {id:'learning',label:'LEARNING',icon:GraduationCap,links:[
  {id:'home',href:'/home',label:'Overview',icon:GraduationCap},
  {id:'courses',href:'/batches',label:'Explore courses',icon:Compass},
  {id:'my-batches',href:'/my-batches',label:'My courses',icon:BookOpen},
  {id:'study',href:'/study',label:'Study planner',icon:CalendarDays},
  {id:'classes',href:'/live',label:'Live classes',icon:Video},
  {id:'lectures',href:'/video-lectures',label:'Recorded classes',icon:Video},
  {id:'tests',href:'/tests',label:'Assessments',icon:ClipboardCheck}
 ]},
 {id:'resources',label:'RESOURCES & SUPPORT',icon:BookOpen,links:[
  {id:'notes',href:'/notes',label:'Notes',icon:FileText},
  {id:'pyqs',href:'/pyqs',label:'Previous year papers',icon:ClipboardCheck},
  {id:'library',href:'/resources',label:'Resource library',icon:BookOpen},
  {id:'doubts',href:'/doubts',label:'Doubts & help',icon:MessageCircle},
  {id:'notifications',href:'/notifications',label:'Notifications',icon:Bell}
 ]},
 {id:'account',label:'ACCOUNT',icon:UserRound,links:[
  {id:'profile',href:'/profile',label:'Profile',icon:UserRound},
  {id:'support',href:'/help',label:'Support centre',icon:Headphones}
 ]}
];

const aliases:Record<string,string>={
 'video-lectures':'lectures',
 'mock-tests':'tests',
 'py':'pyqs',
 'resources':'library',
 'events':'notifications'
};
const titles:Record<string,string>={
 home:'Overview',courses:'Explore courses','my-batches':'My courses',
 study:'Study planner',classes:'Live classes',lectures:'Recorded classes',
 tests:'Assessments',notes:'Notes',pyqs:'Previous year papers',
 library:'Resource library',doubts:'Doubts & help',
 notifications:'Notifications',profile:'Profile',support:'Support centre',
 commerce:'Finance workspace'
};
const roleMeta:Record<string,{label:string;icon:typeof GraduationCap}>={
 teacher:{label:'Teaching workspace',icon:Users},
 parent:{label:'Parent portal',icon:UserRound},
 admin:{label:'Institute administration',icon:Building2},
 commerce:{label:'Finance workspace',icon:Wallet}
};

type RoleLink={key:string;href:string;label:string;Icon:typeof GraduationCap};

function NavGroups({active,roleWorkspaceLinks,ariaLabel='Student navigation'}:{active:string;roleWorkspaceLinks:RoleLink[];ariaLabel?:string}){
 const normalized=aliases[active]||active;
 return <nav aria-label={ariaLabel} className="studio-nav">
  {groups.map(group=>{
   const selected=group.links.some(link=>link.id===normalized);
   const GroupIcon=group.icon;
   return <details className="studio-nav-group" key={group.id} open data-current={selected?'true':'false'}>
    <summary>
     <span className="studio-nav-group-icon"><GroupIcon size={16}/></span>
     <span className="studio-nav-label">{group.label}</span>
     <ChevronDown size={14} className="studio-nav-chevron"/>
    </summary>
    <div className="studio-nav-items">
     {group.links.map(({id,href,label,icon:Icon})=><Link href={href} key={id} aria-current={normalized===id?'page':undefined}><Icon size={17} strokeWidth={1.7}/><span>{label}</span></Link>)}
    </div>
   </details>;
  })}
  {roleWorkspaceLinks.length>0&&<div className="studio-nav-group studio-role-links">
   <span className="studio-nav-label">YOUR WORKSPACES</span>
   {roleWorkspaceLinks.map(({key,href,label,Icon})=><Link href={href} key={key}><Icon size={17}/><span>{label}</span></Link>)}
  </div>}
 </nav>;
}

export async function StudyFrame({
 children,email,active='home',preview:_legacyPreview=false,
 fullNavigation:_legacyFullNavigation=false,roleLinks:_legacyRoleLinks=[]
}:{children:ReactNode;email?:string;active?:string;preview?:boolean;fullNavigation?:boolean;roleLinks?:{href:string;label:string}[]}){
 const {organizations,aal}=await access();
 const workspaceLinks=workspaceEntries(organizations,aal);
 const financeLinks=organizations.filter(org=>org.roles.includes('finance')).map(org=>({
  role:'commerce',org:org.id,href:'/commerce?org='+encodeURIComponent(org.id),
  verificationRequired:requiresMfa(org.roles)&&aal!=='aal2'
 }));
 const roleWorkspaceLinks:RoleLink[]=[...workspaceLinks,...financeLinks]
  .filter(entry=>entry.role!=='student')
  .map(entry=>{
   const meta=roleMeta[entry.role]||{label:'Institution workspace',icon:ShieldCheck};
   const suffix=organizations.length>1?' · '+entry.org.slice(0,6):'';
   const destination=entry.href;
   return {
    key:entry.role+entry.org,
    href:entry.verificationRequired?'/security?next='+encodeURIComponent(destination):destination,
    label:(entry.verificationRequired?'Verify access · ':'')+meta.label+suffix,
    Icon:meta.icon
   };
  });
 const normalized=aliases[active]||active;
 const title=titles[normalized]||'Your learning space';

 return <div className="studio studio-reference">
  <header className="studio-global-header">
   <Link href="/home" className="studio-global-brand" aria-label="EduCore home">
    <span className="studio-brand-mark"><GraduationCap size={21}/></span>
    <strong>EduCore</strong><span className="studio-brand-caption">STUDENT SPACE</span>
   </Link>
   <Link href="/batches" className="studio-global-explore">Explore courses <Compass size={14}/></Link>
   <div className="studio-global-actions">
    <Link href="/notifications" className="studio-header-icon" aria-label="Notifications"><Bell size={18}/></Link>
    <Link href="/profile" className="studio-global-account" aria-label="Open student account">
     <span className="studio-avatar"><UserRound size={17}/></span>
     <span className="studio-account-email">{email||'Student account'}</span>
    </Link>
   </div>
  </header>

  <PersistentRail>
   <NavGroups active={active} roleWorkspaceLinks={roleWorkspaceLinks}/>
   <div className="studio-rail-end">
    <form action={signOut}><button><LogOut size={17}/> Sign out</button></form>
   </div>
  </PersistentRail>

  <div className="studio-main">
   <details className="studio-mobile-nav">
    <summary><span>MENU</span><strong>{title}</strong><ChevronDown size={17}/></summary>
    <div className="studio-mobile-nav-panel">
     <NavGroups active={active} roleWorkspaceLinks={roleWorkspaceLinks} ariaLabel="Mobile student navigation"/>
     <form action={signOut}><button><LogOut size={17}/> Sign out</button></form>
    </div>
   </details>
   <div className="studio-top"><span>{title}</span><span className="studio-top-context">EduCore student workspace</span></div>
   <main id="main" className="studio-content">{children}</main>
  </div>
 </div>;
}

export function StudyCard({id,subject,title,minutes,completed=false}:{id:string;subject:string;title:string;minutes:number;completed?:boolean}){
 return <Link href={'/study/'+id} className="studio-lesson">
  <div className={'studio-cover cover-'+id}><BookOpen size={32} strokeWidth={1.5}/><span>{subject}</span></div>
  <div className="studio-lesson-text"><small>{minutes} min · Lesson & practice</small><h3>{title}</h3><span>{completed?'Completed — review':'Start lesson'} <span aria-hidden="true">↗</span></span></div>
 </Link>;
}
