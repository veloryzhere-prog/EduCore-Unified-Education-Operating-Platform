import Link from 'next/link';
import {type ReactNode} from 'react';
import {
 ArrowUpRight,Bell,BookOpen,CalendarDays,ChevronDown,ClipboardCheck,Compass,LayoutGrid,Settings,
 FileText,GraduationCap,Headphones,LogOut,MessageCircle,NotebookPen,Search,
 ShieldCheck,ShoppingBag,Target,UserRound,Users,Building2,Wallet,Video,
} from 'lucide-react';
import {signOut} from '@/app/auth/actions';
import {access} from '@/lib/access';
import {workspaceEntries} from '@/lib/os-registry.mjs';
import {requiresMfa} from '@/lib/workspaces.mjs';
import {NotificationShortcut} from './student-support-ui';

const groups=[
 {id:'start',label:'START',title:'Overview',icon:GraduationCap,links:[
  {id:'home',href:'/home',label:'Overview',icon:GraduationCap},
 ]},
 {id:'learn',label:'LEARN',title:'My learning',icon:BookOpen,links:[
  {id:'my-batches',href:'/my-batches',label:'My courses',icon:BookOpen},
  {id:'courses',href:'/batches',label:'Explore courses',icon:Compass},
  {id:'study',href:'/study',label:'Study Space',icon:NotebookPen},
  {id:'learning',href:'/learning',label:'Course workspace',icon:GraduationCap},
  {id:'classes',href:'/classes',label:'Class schedule',icon:CalendarDays},
  {id:'lectures',href:'/lectures',label:'Recorded lessons',icon:Video},
  {id:'live',href:'/live',label:'Live classroom',icon:Video},
  {id:'whiteboard',href:'/whiteboard',label:'Whiteboards',icon:NotebookPen},
 ]},
 {id:'practice',label:'PRACTICE',title:'Practice & assessments',icon:Target,links:[
  {id:'mock-tests',href:'/mock-tests',label:'Daily practice',icon:Target},
  {id:'tests',href:'/tests',label:'Test series',icon:ClipboardCheck},
  {id:'assessments',href:'/assessments',label:'Assignments',icon:FileText},
  {id:'question-bank',href:'/question-bank',label:'Question bank',icon:BookOpen},
  {id:'dpp',href:'/dpp',label:'Practice sets',icon:ClipboardCheck},
  {id:'pyqs',href:'/pyqs',label:'Previous year papers',icon:FileText},
  {id:'revision',href:'/revision',label:'Revision',icon:NotebookPen},
  {id:'flashcards',href:'/flashcards',label:'Flashcards',icon:BookOpen},
  {id:'mistakes',href:'/mistakes',label:'Mistake notebook',icon:FileText},
  {id:'saved-questions',href:'/saved-questions',label:'Saved questions',icon:BookOpen},
  {id:'test-history',href:'/test-history',label:'Test history',icon:CalendarDays},
 ]},
 {id:'connect',label:'ASK & CONNECT',title:'Get support',icon:MessageCircle,links:[
  {id:'doubts',href:'/doubts',label:'My doubts',icon:MessageCircle},
  {id:'community',href:'/discussions',label:'Discussions',icon:Users},
  {id:'assistant',href:'/ai',label:'Study assistant',icon:BookOpen},
  {id:'mentorship',href:'/mentorship',label:'Mentorship',icon:Users},
  {id:'announcements',href:'/announcements',label:'Announcements',icon:Bell},
 ]},
 {id:'more',label:'MORE',title:'Resources & account',icon:Compass,links:[
  {id:'library',href:'/library',label:'Digital library',icon:BookOpen},
  {id:'notes',href:'/notes',label:'Notes',icon:FileText},
  {id:'books',href:'/books',label:'Digital books',icon:BookOpen},
  {id:'downloads',href:'/downloads',label:'Downloads',icon:FileText},
  {id:'formula-sheets',href:'/formula-sheets',label:'Formula sheets',icon:NotebookPen},
  {id:'ncert',href:'/ncert',label:'NCERT resources',icon:BookOpen},
  {id:'calendar',href:'/calendar',label:'Timetable & calendar',icon:CalendarDays},
  {id:'performance',href:'/performance',label:'My performance',icon:Target},
  {id:'progress',href:'/progress',label:'Learning progress',icon:Target},
  {id:'achievements',href:'/achievements',label:'Achievements',icon:GraduationCap},
  {id:'certificates',href:'/certificates',label:'Certificates',icon:ShieldCheck},
  {id:'events',href:'/events',label:'Events',icon:CalendarDays},
  {id:'notifications',href:'/notifications',label:'Notifications',icon:Bell},
  {id:'profile',href:'/profile',label:'Profile',icon:UserRound},
  {id:'settings',href:'/settings',label:'Preferences',icon:Compass},
  {id:'support',href:'/help',label:'Help centre',icon:Headphones},
  {id:'store',href:'/store',label:'Learning store',icon:ShoppingBag},
  {id:'cart',href:'/cart',label:'Cart',icon:ShoppingBag},
  {id:'wishlist',href:'/wishlist',label:'Wishlist',icon:BookOpen},
  {id:'orders',href:'/orders',label:'Orders',icon:FileText},
  {id:'subscriptions',href:'/subscriptions',label:'Memberships',icon:ShieldCheck},
  {id:'test-pass',href:'/test-pass',label:'Test pass',icon:ClipboardCheck},
  {id:'scholarships',href:'/scholarships',label:'Scholarships',icon:GraduationCap},
 ]},
];
const aliases:Record<string,string>={
 practice:'mock-tests',assistant:'assistant',lectures:'lectures',live:'live',
 events:'events',achievements:'achievements',support:'support',security:'profile',
 notes:'notes',pyqs:'pyqs',py:'pyqs',resources:'library',dpp:'dpp',classes:'classes',library:'library',
 mentorship:'mentorship',announcements:'announcements',notifications:'notifications',profile:'profile',
 settings:'settings',orders:'orders',store:'store',cart:'cart',wishlist:'wishlist',subscriptions:'subscriptions',
 certificates:'certificates',progress:'progress',performance:'performance',whiteboard:'whiteboard',
 assessments:'assessments','my-batches':'my-batches','test-history':'test-history',
 'saved-questions':'saved-questions','question-bank':'question-bank','formula-sheets':'formula-sheets',
 flashcards:'flashcards',revision:'revision',mistakes:'mistakes',books:'books',downloads:'downloads',
 ncert:'ncert',calendar:'calendar',courses:'courses',learning:'learning','mock-tests':'mock-tests',
 tests:'tests',study:'study',home:'home',doubts:'doubts',community:'community','video-lectures':'lectures'
};
const titles:Record<string,string>={
 home:'Overview',study:'Study Space','my-batches':'My courses',courses:'Explore courses',
 learning:'Course workspace',classes:'Class schedule',lectures:'Recorded lessons',live:'Live classroom',
 tests:'Test series','mock-tests':'Daily practice',assessments:'Assignments',dpp:'Practice sets',
 pyqs:'Previous year papers','question-bank':'Question bank',revision:'Revision',flashcards:'Flashcards',
 mistakes:'Mistake notebook','saved-questions':'Saved questions','test-history':'Test history',
 doubts:'My doubts',community:'Community',assistant:'Study assistant',mentorship:'Mentorship',
 announcements:'Announcements',library:'Digital library',notes:'Notes',books:'Digital books',
 downloads:'Downloads','formula-sheets':'Formula sheets',ncert:'NCERT resources',calendar:'Timetable & calendar',
 performance:'My performance',progress:'Learning progress',achievements:'Achievements',
 certificates:'Certificates',events:'Events',notifications:'Notifications',profile:'Profile',
 settings:'Preferences',support:'Help centre',store:'Learning store',cart:'Cart',wishlist:'Wishlist',
 orders:'Orders',subscriptions:'Memberships','test-pass':'Test pass',scholarships:'Scholarships',
 whiteboard:'Whiteboards',security:'Account security'
};
type RoleLink={key:string;href:string;label:string;Icon:typeof GraduationCap};
const roleMeta:Record<string,{label:string;icon:typeof GraduationCap}>={
 teacher:{label:'Teaching workspace',icon:Users},
 parent:{label:'Parent portal',icon:UserRound},
 admin:{label:'Institute administration',icon:Building2},
 commerce:{label:'Finance workspace',icon:Wallet}
};

function NavGroups({active,roleWorkspaceLinks,ariaLabel='Student navigation'}:{active:string;roleWorkspaceLinks:RoleLink[];ariaLabel?:string}){
 const normalized=aliases[active]||active;
 return <nav aria-label={ariaLabel} className="ec-v2-nav">
  {groups.map(group=>{
   const selected=group.links.some(link=>link.id===normalized);
   const GroupIcon=group.icon;
   return <details className="ec-v2-nav-group" key={group.id} open={selected} data-current={selected?'true':'false'}>
    <summary><GroupIcon size={15}/><span>{group.label}</span><ChevronDown size={13}/></summary>
    <div className="ec-v2-nav-links">{group.links.map(({id,href,label,icon:Icon})=><Link href={href} key={id} aria-current={normalized===id?'page':undefined}><Icon size={16}/><span>{label}</span></Link>)}</div>
   </details>;
  })}
  {roleWorkspaceLinks.length>0&&<section className="ec-v2-role-links"><span>YOUR WORKSPACES</span>{roleWorkspaceLinks.map(({key,href,label,Icon})=><Link href={href} key={key}><Icon size={16}/><span>{label}</span></Link>)}</section>}
 </nav>;
}
export async function StudyFrame({children,email,active='home',compact:_compact=false}:{children:ReactNode;email?:string;active?:string;compact?:boolean;preview?:boolean;fullNavigation?:boolean;roleLinks?:{href:string;label:string}[]}){
 const {organizations,aal}=await access();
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
 const title=titles[normalized]||groups.flatMap(group=>group.links).find(link=>link.id===normalized)?.label||'Your learning space';
 const currentGroup=groups.find(group=>group.links.some(link=>link.id===normalized));
 const initial=(email||'S').slice(0,1).toUpperCase();
 return <div className="ec-v2-shell">
  <aside className="ec-v2-sidebar">
   <Link href="/home" className="ec-v2-brand" aria-label="EduCore home"><span className="ec-v2-brand-symbol">e</span><span><strong>EduCore</strong><small>LEARNING, IN MOTION</small></span></Link>
   <div className="ec-v2-sidebar-context"><span>YOUR WORKSPACE</span><strong>Student learning</strong><small>Learn · Practise · Progress</small></div>
   <NavGroups active={active} roleWorkspaceLinks={roleWorkspaceLinks}/>
   <div className="ec-v2-sidebar-footer">
    <Link href="/help"><Headphones size={16}/> Help centre <ArrowUpRight size={13}/></Link>
    <Link href="/settings"><Settings size={16}/> Preferences</Link>
    <form action={signOut}><button><LogOut size={16}/> Sign out</button></form>
   </div>
  </aside>
  <div className="ec-v2-work-area">
   <header className="ec-v2-topbar">
    <div className="ec-v2-breadcrumb"><span>EDUCORE</span><b>/</b><strong>{title}</strong>{currentGroup&&<small>{currentGroup.title}</small>}</div>
    <div className="ec-v2-top-actions">
     <Link href="/courses" className="ec-v2-top-search"><Search size={16}/><span>Find a course or resource</span><kbd>/</kbd></Link>
     <NotificationShortcut/>
     <Link href="/profile" className="ec-v2-profile" aria-label="Open student profile"><span>{initial}</span><i><strong>{email||'Student account'}</strong><small>View profile</small></i></Link>
    </div>
   </header>
   <main id="main" className="ec-v2-content">{children}</main>
   <footer className="ec-v2-footnote"><span>EDUCORE STUDENT SPACE</span><span>Built around your next step.</span></footer>
  </div>
  <nav className="ec-v2-mobile-nav" aria-label="Primary student navigation">
   <Link href="/home" aria-current={normalized==='home'?'page':undefined}><LayoutGrid size={19}/><span>Home</span></Link>
   <Link href="/my-batches" aria-current={normalized==='my-batches'?'page':undefined}><BookOpen size={19}/><span>Learn</span></Link>
   <Link href="/mock-tests" aria-current={['mock-tests','tests','assessments'].includes(normalized)?'page':undefined}><Target size={19}/><span>Practice</span></Link>
   <Link href="/calendar" aria-current={normalized==='calendar'?'page':undefined}><CalendarDays size={19}/><span>Plan</span></Link>
   <Link href="/discussions" aria-current={normalized==='doubts'?'page':undefined}><MessageCircle size={19}/><span>Ask</span></Link>
   <Link href="/profile" aria-current={normalized==='profile'?'page':undefined}><UserRound size={19}/><span>Account</span></Link>
  </nav>
 </div>;
}
export function StudyCard({id,subject,title,minutes,completed=false}:{id:string;subject:string;title:string;minutes:number;completed?:boolean}){
 return <Link href={'/study/'+id} className="ec-v2-lesson-card">
  <div className={'ec-v2-lesson-art ec-v2-lesson-'+id}><span>STUDY NOTE / {subject.toUpperCase()}</span><BookOpen size={30}/></div>
  <div className="ec-v2-lesson-body"><small>{minutes} MIN · LESSON & PRACTICE</small><h3>{title}</h3><span>{completed?'Completed · Review lesson':'Start lesson'} <ArrowUpRight size={14}/></span></div>
 </Link>;
}
