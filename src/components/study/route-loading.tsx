'use client';

import {usePathname} from 'next/navigation';

const studentRoutePrefixes=[
 '/home','/my-batches','/library','/practice','/tests','/classes','/video-lectures',
 '/notifications','/achievements','/profile','/settings','/study','/progress',
 '/certificates','/calendar','/doubts','/account/security','/my-notes','/courses',
 '/learning','/announcements','/test-history','/batches','/qa/student-overview'
];

export function StudentRouteLoading(){
 const pathname=usePathname()||'/';
 const isStudentRoute=studentRoutePrefixes.some(route=>pathname===route||pathname.startsWith(route+'/'));
 if(!isStudentRoute)return null;
 return <>
  <div className="ec-campusly ec-student-reference ec-student-route-skeleton" data-app="campusly" data-student-reference="true" data-student-shell="filko" aria-hidden="true">
   <div className="app">
    <aside className="sb">
     <div className="brand"><strong>EduCore</strong></div>
     <nav className="nav">
      {['Dashboard','My courses','Digital Library','Practice','Test Series','Schedule','Video Guides','Notifications','Achievements','Profile','Settings'].map((item,index)=><div className={'ec-student-skeleton-nav-item'+(index===0?' is-active':'')} key={item}><i/><span>{item}</span></div>)}
     </nav>
     <section className="ec-filko-sidebar-promo"><span className="ec-filko-promo-mark"><i/></span><h2>Your next level starts here</h2><span className="ec-student-skeleton-button"/></section>
     <div className="foot">Help centre</div>
    </aside>
    <div className="main">
     <header className="tb"><span className="ib burger"><i/></span><div className="search"><i/><span>Search courses, notes, lessons and resources</span></div><span className="sp"/><div className="ec-student-skeleton-activity"><i/><i/></div><span className="av">E</span></header>
     <main className="ct" id="main">
      <section className="ec-filko-hero">
       <div className="ec-filko-hero-copy"><span className="ec-student-skeleton-bar" style={{width:'100px',height:'14px'}}/><span className="ec-student-skeleton-bar" style={{width:'90%',height:'32px'}}/><span className="ec-student-skeleton-bar" style={{width:'72%',height:'32px'}}/><span className="ec-student-skeleton-button"/></div>
       <div className="ec-filko-feature-cards">{[1,2,3].map(item=><div className={'ec-filko-feature-card feature-'+item} key={item}><span className="ec-student-skeleton-bar" style={{width:'25px',height:'12px'}}/><span className="ec-student-skeleton-bar" style={{width:'78%',height:'18px',marginTop:'24px'}}/><span className="ec-student-skeleton-art"/></div>)}</div>
      </section>
      <div className="ec-filko-content-grid">
       <section className="ec-filko-module-column"><div className="ec-filko-module ec-surface"><header className="ec-filko-module-heading"><span className="ec-student-skeleton-bar" style={{width:'190px',height:'25px'}}/><span className="ec-student-skeleton-bar" style={{width:'130px',height:'12px'}}/></header><div className="ec-filko-lesson-list">{[1,2,3,4].map(item=><div className="ec-student-skeleton-row" key={item}><i/><span><b/><small/></span></div>)}</div></div></section>
       <aside className="ec-filko-schedule-column"><div className="ec-filko-scheduled"><span className="ec-student-skeleton-bar" style={{width:'120px',height:'24px'}}/><span className="ec-student-skeleton-bar" style={{width:'85%',height:'70px'}}/><span className="ec-student-skeleton-bar" style={{width:'85%',height:'70px'}}/></div></aside>
      </div>
     </main>
    </div>
   </div>
   <nav className="ec-cp-mobile-links"><span>Home</span><span>Library</span><span>Schedule</span><span>Alerts</span><span>Profile</span></nav>
  </div>
  <p className="ec-student-skeleton-status" role="status" aria-live="polite">Loading your EduCore workspace</p>
 </>;
}
