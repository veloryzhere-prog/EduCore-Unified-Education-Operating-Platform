import Link from 'next/link';
import {ArrowRight,Award,BookMarked,BookOpen,CalendarDays,ChartNoAxesCombined,ClipboardList,Download,FileBadge,FileText,GraduationCap,LockKeyhole,Settings,ShoppingBag,Target,UserRound} from 'lucide-react';
import {accountSourceReady} from '@/lib/study/account-state.mjs';
import {knownCompletions} from '@/lib/study/progress-metrics.mjs';
import {lessons} from '@/lib/study/lessons.mjs';
import type {StudentData} from '@/lib/student-home-data';

const destinations=[
 {title:'Learning progress',description:'Review account-saved lesson completion, active courses and personal study tasks.',href:'/progress',source:'Account records',Icon:ChartNoAxesCombined},
 {title:'Performance',description:'Review sample test and practice activity recorded in this browser.',href:'/performance',source:'Local practice history',Icon:Target},
 {title:'Achievements',description:'Track personal milestones based on your recorded study activity.',href:'/achievements',source:'Local milestones',Icon:Award},
 {title:'Certificates',description:'See certificate availability and clearly labelled sample milestone records.',href:'/certificates',source:'Not an accredited credential',Icon:FileBadge},
 {title:'Academic calendar',description:'Open your published classes, tests, tasks and date-based study schedule.',href:'/calendar',source:'Published academic records',Icon:CalendarDays},
 {title:'Digital library',description:'Browse study modules, books and institution resources.',href:'/library',source:'Published and sample resources',Icon:BookOpen},
 {title:'My notes',description:'Create, search and organize your own private study notes.',href:'/my-notes',source:'Private notebook · local backup',Icon:FileText},
 {title:'Saved questions',description:'Return to questions you have bookmarked for revision.',href:'/saved-questions',source:'This device only',Icon:BookMarked},
 {title:'Downloads',description:'Open available sample chapter notes and resources.',href:'/downloads',source:'Sample resources',Icon:Download},
 {title:'My profile',description:'Review your verified account information and learning preferences.',href:'/profile',source:'Account linked',Icon:UserRound},
 {title:'Preferences',description:'Manage notification choices and display preferences.',href:'/settings',source:'Account and device settings',Icon:Settings},
 {title:'Account security',description:'Review sign-in, recovery and session controls.',href:'/account/security',source:'Authentication controls',Icon:LockKeyhole},
 {title:'Orders',description:'Review any recorded order or clearly marked simulated checkout.',href:'/orders',source:'Demo orders are not invoices',Icon:ShoppingBag},
 {title:'Explore courses',description:'Find published courses and available learning programmes.',href:'/courses',source:'Published catalogue',Icon:GraduationCap},
 {title:'Test history',description:'Review your submitted examination attempts and recorded results.',href:'/test-history',source:'Account-scoped examinations',Icon:ClipboardList}
] as const;

export function StudentMoreHub({data}:{data:StudentData|null}){
 const metrics=[
  {label:'Active courses',value:data&&accountSourceReady(data,'courses')?String(data.batches.length):'—'},
  {label:'Lessons completed',value:data&&accountSourceReady(data,'progress')?String(knownCompletions(data.completed,lessons.map(item=>item.id)).size):'—'},
  {label:'Open study tasks',value:data&&accountSourceReady(data,'tasks')?String(data.tasks.filter(task=>!task.done).length):'—'}
 ];
 const roles=(data?.roleLinks||[]).filter(item=>item.label!=='Academic records & support');
 const records=(data?.roleLinks||[]).filter(item=>item.label==='Academic records & support');
 return <div className="ec-campusly-page ec-student-hub ec-student-more-hub" data-student-hub="more">
  <header className="ec-student-hub-heading">
   <div><span className="ec-student-hub-kicker">STUDENT SPACE / MORE</span><h1>Your learning, progress and account.</h1><p>Personal records, study tools, preferences and account destinations in one place.</p></div>
   <Link className="ec-student-hub-primary" href="/profile"><UserRound size={17}/> Open profile</Link>
  </header>
  <section className="ec-student-hub-metrics" aria-label="Account learning summary">
   {metrics.map(item=><article key={item.label}><span>{item.label}</span><strong>{item.value}</strong></article>)}
   {data&&metrics.some(item=>item.value==='—')&&<p role="status">Some account records could not be refreshed. Unavailable values are not estimated.</p>}
  </section>
  <section className="ec-student-hub-grid" aria-label="More student destinations">
   {destinations.map(({title,description,href,source,Icon})=><Link className="ec-student-hub-card" href={href} key={href}>
    <span className="ec-student-hub-icon"><Icon size={21}/></span><span className="ec-student-hub-card-copy"><strong>{title}</strong><span>{description}</span><small>{source}</small></span><ArrowRight className="ec-student-hub-arrow" size={17}/>
   </Link>)}
  </section>
  {!!records.length&&<section className="ec-student-hub-updates"><header><div><h2>Institution records and support</h2><p>Open the correct institution to view your permitted academic records or submit a support ticket.</p></div></header><div className="ec-student-hub-role-links">{records.map((item,index)=><Link key={item.href} href={item.href}>{records.length===1?'Academic records & support':'Institution '+(index+1)+' · Records & support'}<ArrowRight size={15}/></Link>)}</div></section>}
  {!!roles.length&&<section className="ec-student-hub-updates"><header><div><span className="ec-student-hub-kicker">YOUR OTHER WORKSPACES</span><h2>Switch to an assigned workspace</h2><p>Only roles returned for your active institution memberships are shown.</p></div></header><div className="ec-student-hub-role-links">{roles.map(item=><Link href={item.href} key={item.href}>{item.label}<ArrowRight size={15}/></Link>)}</div></section>}
  <p className="ec-student-hub-boundary">Institution-linked progress is shown only when account records are available. Independent practice, saved questions, milestones and sample orders are device-local. Private notes can sync when account storage is available. Sample records are not official grades, certificates, invoices or institution-issued results.</p>
 </div>;
}
