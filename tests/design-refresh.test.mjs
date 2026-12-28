import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('previous EduCore public landing page is restored with its original sections',()=>{
 const home=read('src/app/page.tsx');
 const nav=read('src/components/public/landing-navigation.tsx');
 const promo=read('src/components/public/landing-promo-banner.tsx');
 const footer=read('src/components/pw-reference/navigation.tsx');
 const css=read('src/app/landing-page.css');
 assert.ok(home.includes('EduCoreLandingNav'));
 assert.ok(home.includes('LandingPromoBanner'));
 assert.ok(home.includes('LandingAuthGate'));
 assert.ok(home.includes('LandingPhoneLogin'));
 assert.ok(home.includes('PWFooter'));
 assert.ok(home.includes('ec-pw-hero'));
 assert.ok(home.includes('ec-pw-exam-strip'));
 assert.ok(nav.includes('All Courses'));
 assert.ok(promo.includes('Previous announcement')&&promo.includes('Next announcement'));
 assert.ok(footer.includes('EduCore'));
 assert.ok(css.includes('.ec-pw-hero'));
 assert.ok(css.includes('prefers-reduced-motion'));
 assert.ok(!home.includes('ec-v2-home-hero'));
});

test('student dashboard follows the Filko reference while retaining EduCore student data',()=>{
 const home=read('src/components/study/student-home.tsx');
 const shell=read('src/components/study/studio.tsx');
 const css=read('src/app/campusly-student.css');
 const referenceCss=read('src/app/student-reference.css');
 for(const marker of ['ec-filko-dashboard','ec-filko-hero','ec-filko-feature-card','ec-filko-module','ec-filko-scheduled','data-reference-region="welcome"','data-reference-region="lessons-progress"','data-reference-region="schedule-calendar"']){
  assert.ok(home.includes(marker),'missing Filko dashboard section '+marker);
 }
 assert.ok(home.includes('StudentOverviewView'));
 assert.ok(home.includes('studentHomeData()'));
 assert.ok(shell.includes('ec-campusly'));
 assert.ok(shell.includes('ec-cp-nav-toggle'));
 assert.ok(shell.includes('dashboardVariant'));
 assert.ok(shell.includes('Your workspaces'));
 assert.ok(css.includes('.ec-campusly .sb'));
 assert.ok(referenceCss.includes('.ec-campusly[data-home-dashboard="filko"]'));
 assert.ok(referenceCss.includes('.ec-filko-feature-art'));
 assert.ok(referenceCss.includes('.ec-filko-module'));
 assert.ok(referenceCss.includes('@media(max-width:560px)'));
 assert.ok(referenceCss.includes('prefers-reduced-motion'));
 assert.ok(!home.includes('ec-cp-course-table'));
 assert.ok(!home.includes('ec-cp-task-list'));
});

test('remaining legacy route inventory exists and Campusly remains isolated to student workspace',()=>{
 const layout=read('src/app/layout.tsx');
 const css=read('src/app/campusly-student.css');
 const shell=read('src/components/study/studio.tsx');
 assert.ok(layout.includes("import './campusly-student.css';"));
 assert.ok(layout.includes("import './landing-page.css';"));
 assert.ok(css.startsWith('/* EduCore student workspace — adapted from Campusly'));
 assert.ok(css.includes('.ec-campusly'));
 assert.ok(!css.includes('body > *'));
 assert.ok(shell.includes('ec-campusly'));
 assert.ok(shell.includes('workspaceEntries(organizations,aal)'));
 assert.ok(shell.includes('requiresMfa'));
});
