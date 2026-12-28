import Link from 'next/link';
import {type ReactNode} from 'react';
import {
 ArrowUpRight,Bell,BookOpen,CalendarDays,ChevronDown,ClipboardCheck,Compass,LayoutGrid,Settings,
 FileText,GraduationCap,Headphones,LogOut,MessageCircle,NotebookPen,Search,
 ShieldCheck,ShoppingBag,Target,UserRound,Users,Building2,Wallet,Video,
} from 'lucide-react';
import {PersistentRail} from './persistent-rail';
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
function CompactStudentNav({active}:{active:string}){
 const items=[
  {href:'/home',label:'Dashboard',Icon:LayoutGrid,current:active==='home'||active==='study'},
  {href:'/library',label:'Digital library',Icon:BookOpen,current:active==='library'},
  {href:'/calendar',label:'Lesson calendar',Icon:CalendarDays,current:active==='calendar'},
  {href:'/settings',label:'Preferences',Icon:Settings,current:active==='settings'}
 ];
 return <nav className="studio-dashboard-icon-nav" aria-label="Student shortcuts">
  {items.map(({href,label,Icon,current})=><Link href={href} key={href} title={label} aria-label={label} aria-current={current?'page':undefined}><Icon size={21} strokeWidth={2}/></Link>)}
 </nav>;
}
function NavGroups({active,roleWorkspaceLinks,ariaLabel='Student navigation'}:{active:string;roleWorkspaceLinks:RoleLink[];ariaLabel?:string}){
 const normalized=aliases[active]||active;
 return <nav aria-label={ariaLabel} className="studio-nav">
  {groups.map(group=>{
   const selected=group.links.some(link=>link.id===normalized);
   const GroupIcon=group.icon;
   return <details className="studio-nav-group" key={group.id} open={selected} data-current={selected?'true':'false'}>
    <summary><span className="studio-nav-group-icon"><GroupIcon size={16}/></span><span className="studio-nav-label">{group.label}</span><ChevronDown size={14} className="studio-nav-chevron"/></summary>
    <div className="studio-nav-items">{group.links.map(({id,href,label,icon:Icon})=><Link href={href} key={id} aria-current={normalized===id?'page':undefined}><Icon size={17} strokeWidth={1.7}/><span>{label}</span></Link>)}</div>
   </details>;
  })}
  {roleWorkspaceLinks.length>0&&<div className="studio-nav-group studio-role-links"><span className="studio-nav-label">YOUR WORKSPACES</span>{roleWorkspaceLinks.map(({key,href,label,Icon})=><Link href={href} key={key}><Icon size={17}/><span>{label}</span></Link>)}</div>}
 </nav>;
}
export async function StudyFrame({
 children,email,active='home',preview:_legacyPreview=false,fullNavigation:_legacyFullNavigation=false,roleLinks:_legacyRoleLinks=[],compact=false
}:{children:ReactNode;email?:string;active?:string;preview?:boolean;fullNavigation?:boolean;roleLinks?:{href:string;label:string}[];compact?:boolean}){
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
 const inMore=groups.find(group=>group.id==='more')!.links.some(link=>link.id===normalized);
 if(compact)return <div className="studio studio-reference studio-dashboard-reference phase-one-shell">
  <div className="studio-dashboard-frame">
   <PersistentRail>
    <div className="p1-rail-brand">
     <Link href="/home" aria-label="EduCore home"><span className="p1-brand-mark">e</span><span><strong>EduCore</strong><small>STUDENT SPACE</small></span></Link>
    </div>
    <div className="p1-rail-context"><span>YOUR WORKSPACE</span><strong>My learning</strong><small>Everything in one place</small></div>
    <NavGroups active={active} roleWorkspaceLinks={roleWorkspaceLinks}/>
    <div className="studio-rail-end p1-rail-end">
     <Link href="/help"><Headphones size={17}/> Help centre</Link>
     <form action={signOut}><button><LogOut size={17}/> Sign out</button></form>
    </div>
   </PersistentRail>
   <div className="studio-main"><main id="main" className="studio-content">{children}</main></div>
  </div>
  <nav className="studio-dashboard-mobile-nav" aria-label="Student shortcuts">
   <Link href="/home" aria-current={active==='home'||active==='study'?'page':undefined}><LayoutGrid size={19}/><span>Home</span></Link>
   <Link href="/my-batches"><BookOpen size={19}/><span>Courses</span></Link>
   <Link href="/calendar"><CalendarDays size={19}/><span>Calendar</span></Link>
   <Link href="/settings"><Settings size={19}/><span>Settings</span></Link>
  </nav>
 </div>;
 return <div className="studio studio-reference">
  <header className="studio-global-header">
   <Link href="/home" className="studio-global-brand" aria-label="EduCore home"><span className="studio-brand-mark"><GraduationCap size={21}/></span><strong>EduCore</strong><span className="studio-brand-caption">STUDENT SPACE</span></Link>
   <Link href="/batches" className="studio-global-explore">Explore courses <ArrowUpRight size={14}/></Link>
   <div className="studio-global-actions">
    <Link href="/library" className="studio-header-search" aria-label="Explore learning resources"><Search size={17}/><span>Find a resource</span></Link>
    <NotificationShortcut/>
    <Link href="/profile" className="studio-global-account" aria-label="Open student account"><span className="studio-avatar"><UserRound size={17}/></span><span className="studio-account-email">{email||'Student account'}</span></Link>
   </div>
  </header>
  <PersistentRail>
   <NavGroups active={active} roleWorkspaceLinks={roleWorkspaceLinks}/>
   <div className="studio-rail-end"><Link href="/help"><Headphones size={17}/> Help centre</Link><form action={signOut}><button><LogOut size={17}/> Sign out</button></form></div>
  </PersistentRail>
  <div className="studio-main">
   <div className="studio-top"><span>{title}</span><span className="studio-top-context">EduCore student workspace</span></div>
   <main id="main" className="studio-content">{children}</main>
  </div>
  <nav className="studio-mobile-bottom" aria-label="Primary student navigation">
   <Link href="/home" aria-current={normalized==='home'?'page':undefined}><GraduationCap size={19}/><span>Home</span></Link>
   <Link href="/my-batches" aria-current={groups.find(group=>group.id==='learn')!.links.some(link=>link.id===normalized)?'page':undefined}><BookOpen size={19}/><span>Learn</span></Link>
   <Link href="/mock-tests" aria-current={groups.find(group=>group.id==='practice')!.links.some(link=>link.id===normalized)?'page':undefined}><ClipboardCheck size={19}/><span>Practice</span></Link>
   <Link href="/discussions" aria-current={groups.find(group=>group.id==='connect')!.links.some(link=>link.id===normalized)?'page':undefined}><MessageCircle size={19}/><span>Ask</span></Link>
   <details className="studio-mobile-more" data-active={inMore?'true':'false'}><summary><Compass size={19}/><span>More</span></summary>
    <div className="studio-mobile-more-panel">
     <div className="studio-mobile-more-group"><strong>RESOURCES</strong><Link href="/library">Digital library</Link><Link href="/books">Digital books</Link><Link href="/notes">Notes</Link><Link href="/downloads">Downloads</Link><Link href="/formula-sheets">Formula sheets</Link><Link href="/ncert">NCERT resources</Link></div>
     <div className="studio-mobile-more-group"><strong>YOUR RECORDS</strong><Link href="/calendar">Timetable & calendar</Link><Link href="/performance">My performance</Link><Link href="/progress">Learning progress</Link><Link href="/test-history">Test history</Link><Link href="/achievements">Achievements</Link><Link href="/certificates">Certificates</Link></div>
     <div className="studio-mobile-more-group"><strong>ASK & CONNECT</strong><Link href="/discussions">Discussions</Link><Link href="/doubts">My doubts</Link><Link href="/ai">Study assistant</Link><Link href="/mentorship">Mentorship</Link></div>
     <div className="studio-mobile-more-group"><strong>UPDATES</strong><Link href="/events">Events</Link><Link href="/announcements">Announcements</Link><Link href="/notifications">Notifications</Link></div>
     <div className="studio-mobile-more-group"><strong>ACCOUNT & STORE</strong><Link href="/profile">Profile</Link><Link href="/settings">Preferences</Link><Link href="/account/security">Account security</Link><Link href="/help">Help centre</Link><Link href="/store">Learning store</Link><Link href="/cart">Cart</Link><Link href="/wishlist">Wishlist</Link><Link href="/orders">Orders</Link><Link href="/subscriptions">Memberships</Link><Link href="/test-pass">Test pass</Link><Link href="/scholarships">Scholarships</Link></div>
    </div>
   </details>
  </nav>
 </div>;
}
export function StudyCard({id,subject,title,minutes,completed=false}:{id:string;subject:string;title:string;minutes:number;completed?:boolean}){
 return <Link href={'/study/'+id} className="studio-lesson"><div className={'studio-cover cover-'+id}><BookOpen size={32} strokeWidth={1.5}/><span>{subject}</span></div><div className="studio-lesson-text"><small>{minutes} min · Lesson & practice</small><h3>{title}</h3><span>{completed?'Completed — review':'Start lesson'} <span aria-hidden="true">↗</span></span></div></Link>;
}
