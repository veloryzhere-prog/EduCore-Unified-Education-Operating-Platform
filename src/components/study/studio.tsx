import Link from 'next/link';
import {type ReactNode} from 'react';
import {BookOpen,CalendarDays,ClipboardCheck,Compass,FileText,GraduationCap,Headphones,LogOut,MessageCircle,Bell,UserRound,ChevronDown,Users,Building2,Wallet,Video,ShieldCheck} from 'lucide-react';
import {PersistentRail} from './persistent-rail';
import {signOut} from '@/app/auth/actions';
import {access} from '@/lib/access';
import {workspaceEntries} from '@/lib/os-registry.mjs';
import {requiresMfa} from '@/lib/workspaces.mjs';

const groups=[
 {label:'LEARNING',links:[
  {id:'home',href:'/home',label:'Overview',icon:GraduationCap},
  {id:'courses',href:'/batches',label:'Explore courses',icon:Compass},
  {id:'my-batches',href:'/my-batches',label:'My courses',icon:BookOpen},
  {id:'lectures',href:'/video-lectures',label:'Recorded classes',icon:Video},
  {id:'classes',href:'/live',label:'Live classes',icon:CalendarDays},
  {id:'tests',href:'/tests',label:'Assessments',icon:ClipboardCheck},
  {id:'study',href:'/study',label:'Study planner',icon:CalendarDays}
 ]},
 {label:'RESOURCES & SUPPORT',links:[
  {id:'notes',href:'/notes',label:'Notes & papers',icon:FileText},
  {id:'pyqs',href:'/pyqs',label:'Previous year papers',icon:ClipboardCheck},
  {id:'library',href:'/resources',label:'Resource library',icon:BookOpen},
  {id:'doubts',href:'/doubts',label:'Doubts & help',icon:MessageCircle},
  {id:'notifications',href:'/notifications',label:'Notifications',icon:Bell}
 ]},
 {label:'ACCOUNT',links:[
  {id:'profile',href:'/profile',label:'Profile',icon:UserRound},
  {id:'support',href:'/help',label:'Support centre',icon:Headphones}
 ]}
];

const roleMeta:Record<string,{label:string;icon:typeof GraduationCap}>={
 teacher:{label:'Teaching workspace',icon:Users},
 parent:{label:'Parent portal',icon:UserRound},
 admin:{label:'Institute administration',icon:Building2},
 commerce:{label:'Finance workspace',icon:Wallet}
};

export async function StudyFrame({
 children,email,active='home',preview:_legacyPreview=false,fullNavigation:_legacyFullNavigation=false,roleLinks:_legacyRoleLinks=[]
}:{children:ReactNode;email?:string;active?:string;preview?:boolean;fullNavigation?:boolean;roleLinks?:{href:string;label:string}[]}){
 const {organizations,aal}=await access();
 const workspaceLinks=workspaceEntries(organizations,aal);
 const financeLinks=organizations.filter(org=>org.roles.includes('finance')).map(org=>({
  role:'commerce',org:org.id,href:'/commerce?org='+encodeURIComponent(org.id),
  verificationRequired:requiresMfa(org.roles)&&aal!=='aal2'
 }));
 const roleWorkspaceLinks=[...workspaceLinks,...financeLinks]
  .filter(entry=>entry.role!=='student')
  .map(entry=>{
   const meta=roleMeta[entry.role]||{label:'Institution workspace',icon:ShieldCheck};
   const suffix=organizations.length>1?' · '+entry.org.slice(0,6):'';
   return {key:entry.role+entry.org,href:entry.verificationRequired?'/security?next='+encodeURIComponent(entry.href):entry.href,label:(entry.verificationRequired?'Verify access · ':'')+meta.label+suffix,Icon:meta.icon};
  });
 const title=groups.flatMap(group=>group.links).find(link=>link.id===active)?.label||
  ({classes:'Class schedule',practice:'Practice',events:'Events',achievements:'Achievements'} as Record<string,string>)[active]||'My learning';

 return <div className="studio studio-reference">
  <header className="studio-global-header">
   <Link href="/home" className="studio-global-brand" aria-label="EduCore home"><span className="studio-brand-mark"><GraduationCap size={21}/></span><strong>EduCore</strong></Link>
   <div className="studio-global-account"><Link href="/profile"><span className="studio-avatar"><UserRound size={17}/></span><span className="studio-account-email">{email||'Student account'}</span><ChevronDown size={15}/></Link></div>
  </header>
  <PersistentRail>
   <nav aria-label="Student navigation">
    {groups.map(group=><div className="studio-nav-group" key={group.label}><span className="studio-nav-label">{group.label}</span>{group.links.map(({id,href,label,icon:Icon})=><Link href={href} key={id} aria-current={active===id?'page':undefined}><Icon size={18} strokeWidth={1.65}/><span>{label}</span></Link>)}</div>)}
    {roleWorkspaceLinks.length>0&&<div className="studio-nav-group"><span className="studio-nav-label">YOUR WORKSPACES</span>{roleWorkspaceLinks.map(({key,href,label,Icon})=><Link href={href} key={key}><Icon size={18} strokeWidth={1.65}/><span>{label}</span></Link>)}</div>}
   </nav>
   <div className="studio-rail-end"><form action={signOut}><button><LogOut size={17}/> Sign out</button></form></div>
  </PersistentRail>
  <div className="studio-main">
   <details className="studio-mobile-nav">
    <summary><span>MENU</span><strong>{title}</strong><ChevronDown size={17}/></summary>
    <div className="studio-mobile-nav-panel">
     <nav aria-label="Mobile student navigation">
      {groups.map(group=><div className="studio-nav-group" key={group.label}><span className="studio-nav-label">{group.label}</span>{group.links.map(({id,href,label,icon:Icon})=><Link href={href} key={id} aria-current={active===id?'page':undefined}><Icon size={17}/><span>{label}</span></Link>)}</div>)}
      {roleWorkspaceLinks.length>0&&<div className="studio-nav-group"><span className="studio-nav-label">YOUR WORKSPACES</span>{roleWorkspaceLinks.map(({key,href,label,Icon})=><Link href={href} key={key}><Icon size={17}/><span>{label}</span></Link>)}</div>}
     </nav>
     <form action={signOut}><button><LogOut size={17}/> Sign out</button></form>
    </div>
   </details>
   <div className="studio-top"><span>{title}</span></div>
   <main id="main" className="studio-content">{children}</main>
  </div>
 </div>;
}

export function StudyCard({id,subject,title,minutes,completed=false}:{id:string;subject:string;title:string;minutes:number;completed?:boolean}){
 return <Link href={'/study/'+id} className="studio-lesson"><div className={'studio-cover cover-'+id}><BookOpen size={32} strokeWidth={1.5}/><span>{subject}</span></div><div className="studio-lesson-text"><small>{minutes} min · Lesson & practice</small><h3>{title}</h3><span>{completed?'Completed — review':'Start lesson'} <span aria-hidden="true">↗</span></span></div></Link>;
}
