'use client';

import {usePathname} from 'next/navigation';
import {Skeleton} from '@/components/ui/skeleton';

const studentRoutePrefixes=[
 '/home','/learn','/my-batches','/library','/practice','/tests','/classes','/video-lectures',
 '/notifications','/achievements','/profile','/settings','/study','/progress',
 '/certificates','/calendar','/doubts','/account/security','/my-notes','/courses',
 '/learning','/announcements','/test-history','/batches','/qa/student-overview'
];

function routeTemplate(pathname:string){
 if(pathname==='/home'||pathname==='/qa/student-overview')return 'overview';
 if(['/learn','/my-batches','/courses','/learning'].some(route=>pathname===route||pathname.startsWith(route+'/')))return 'courses';
 if(['/library','/books','/notes','/my-notes'].some(route=>pathname===route||pathname.startsWith(route+'/')))return 'library';
 if(['/tests','/test-history','/practice','/dpp'].some(route=>pathname===route||pathname.startsWith(route+'/')))return 'assessment';
 if(['/classes','/calendar','/study'].some(route=>pathname===route||pathname.startsWith(route+'/')))return 'schedule';
 return 'workspace';
}

function PageSkeleton({template}:{template:string}){
 return <section className={'ec-student-route-skeleton-content is-'+template}>
  <header className="ec-student-skeleton-page-head">
   <Skeleton className="ec-student-skeleton-bar" style={{width:116,height:10}}/>
   <Skeleton className="ec-student-skeleton-bar" style={{width:'min(320px,72%)',height:31}}/>
   <Skeleton className="ec-student-skeleton-bar" style={{width:'min(420px,86%)',height:12}}/>
  </header>
  {template==='courses'&&<>
   <div className="ec-student-skeleton-courses">{[1,2].map(item=><div className="ec-student-skeleton-course" key={item}><span className="ec-student-skeleton-bar cover"/><span className="ec-student-skeleton-bar line"/><span className="ec-student-skeleton-bar line short"/><span className="ec-student-skeleton-bar action"/></div>)}</div>
  </>}
  {template==='library'&&<>
   <div className="ec-student-skeleton-search"><span/><i/></div>
   <div className="ec-student-skeleton-filters">{[1,2,3,4,5].map(item=><i key={item}/>)}</div>
   <div className="ec-student-skeleton-books">{[1,2,3,4,5].map(item=><div className="ec-student-skeleton-book" key={item}><span/><i/><b/></div>)}</div>
  </>}
  {template==='assessment'&&<>
   <div className="ec-student-skeleton-filters">{[1,2,3,4].map(item=><i key={item}/>)}</div>
   <div className="ec-student-skeleton-assessment">{[1,2,3,4].map(item=><div className="ec-student-skeleton-assessment-row" key={item}><i/><span><b/><small/></span><em/></div>)}</div>
  </>}
  {template==='schedule'&&<>
   <div className="ec-student-skeleton-week">{[1,2,3,4,5,6,7].map(item=><i key={item}/>)}</div>
   <div className="ec-student-skeleton-agenda">{[1,2,3,4].map(item=><div key={item}><i/><span><b/><small/></span></div>)}</div>
  </>}
  {template==='workspace'&&<>
   <div className="ec-student-skeleton-workspace-grid">{[1,2,3].map(item=><div key={item}><span/><b/><small/></div>)}</div>
   <div className="ec-student-skeleton-agenda">{[1,2,3].map(item=><div key={item}><i/><span><b/><small/></span></div>)}</div>
  </>}
 </section>;
}

export function StudentRouteLoading(){
 const pathname=usePathname()||'/';
 const isStudentRoute=studentRoutePrefixes.some(route=>pathname===route||pathname.startsWith(route+'/'));
 if(!isStudentRoute)return null;
 const template=routeTemplate(pathname);
 return <>
  <div className="ec-campusly ec-student-reference ec-student-route-skeleton" data-app="campusly" data-student-reference="true" data-student-shell="filko" data-skeleton-template={template} aria-hidden="true">
   <div className="app">
    <aside className="sb">
     <div className="brand"><strong>EduCore</strong></div>
     <nav className="nav">
      {['Dashboard','My courses','Digital Library','Practice','Test Series','Schedule','Video Guides','Notifications','Achievements','Profile','Settings'].map((item,index)=><div className={'ec-student-skeleton-nav-item'+(index===0&&template==='overview'?' is-active':'')} key={item}><i/><span>{item}</span></div>)}
     </nav>
     <section className="ec-filko-sidebar-promo"><span className="ec-filko-promo-mark"><i/></span><h2>Your next level starts here</h2><span className="ec-student-skeleton-button"/></section>
     <div className="foot">Help centre</div>
    </aside>
    <div className="main">
     <header className="tb"><span className="ib burger"><i/></span><div className="search"><i/><span>Search courses, notes, lessons and resources</span></div><span className="sp"/><div className="ec-student-skeleton-activity"><i/><i/></div><span className="av">E</span></header>
     <main className="ct" id="main">
      {template==='overview'?<>
       <section className="ec-filko-hero">
        <div className="ec-filko-hero-copy"><Skeleton className="ec-student-skeleton-bar" style={{width:100,height:14}}/><Skeleton className="ec-student-skeleton-bar" style={{width:'90%',height:32}}/><Skeleton className="ec-student-skeleton-bar" style={{width:'72%',height:32}}/><span className="ec-student-skeleton-button"/></div>
        <div className="ec-filko-feature-cards">{[1,2,3].map(item=><div className={'ec-filko-feature-card feature-'+item} key={item}><Skeleton className="ec-student-skeleton-bar" style={{width:25,height:12}}/><Skeleton className="ec-student-skeleton-bar" style={{width:'78%',height:18,marginTop:24}}/><span className="ec-student-skeleton-art"/></div>)}</div>
       </section>
       <div className="ec-filko-content-grid">
        <section className="ec-filko-module-column"><div className="ec-filko-module ec-surface"><header className="ec-filko-module-heading"><Skeleton className="ec-student-skeleton-bar" style={{width:190,height:25}}/><Skeleton className="ec-student-skeleton-bar" style={{width:130,height:12}}/></header><div className="ec-filko-lesson-list">{[1,2,3,4].map(item=><div className="ec-student-skeleton-row" key={item}><i/><span><b/><small/></span></div>)}</div></div></section>
        <aside className="ec-filko-schedule-column"><div className="ec-filko-scheduled"><Skeleton className="ec-student-skeleton-bar" style={{width:120,height:24}}/><Skeleton className="ec-student-skeleton-bar" style={{width:'85%',height:70}}/><Skeleton className="ec-student-skeleton-bar" style={{width:'85%',height:70}}/></div></aside>
       </div>
      </>:<PageSkeleton template={template}/>}
     </main>
    </div>
   </div>
   <nav className="ec-cp-mobile-links"><span>Home</span><span>Library</span><span>Schedule</span><span>Alerts</span><span>Profile</span></nav>
  </div>
  <p className="ec-student-skeleton-status" role="status" aria-live="polite">Loading your EduCore workspace</p>
 </>;
}
