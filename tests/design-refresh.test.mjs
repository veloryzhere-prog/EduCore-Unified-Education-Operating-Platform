import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('EduCore public homepage uses its original editorial identity and keeps working learning entry points',()=>{
 const home=read('src/app/page.tsx');
 const nav=read('src/components/public/landing-navigation.tsx');
 const promo=read('src/components/public/landing-promo-banner.tsx');
 const catalogue=read('src/components/public/landing-catalogue.tsx');
 const css=read('src/app/public-editorial.css');
 assert.ok(home.includes('EduCoreLandingNav'));
 assert.ok(home.includes('LandingPromoBanner'));
 assert.ok(home.includes('LandingAuthGate'));
 assert.ok(home.includes('LandingPhoneLogin'));
 assert.ok(home.includes('aria-label="Policies and support"')&&home.includes('trustLinks.map'));
 assert.ok(home.includes('ec-public-hero')&&home.includes('/brand/educore-learning-hero.webp'));
 assert.ok(home.includes('ec-public-path-grid')&&home.includes('getListings(\'other\')'));
 assert.ok(nav.includes('All Courses'));
 assert.ok(promo.includes('Previous announcement')&&promo.includes('Next announcement'));
 assert.ok(catalogue.includes('items.filter')&&catalogue.includes('aria-pressed')&&catalogue.includes('Course details'));
 assert.ok(css.includes('.ec-public-hero'));
 assert.ok(css.includes('prefers-reduced-motion'));
 assert.ok(!home.includes('ec-v2-home-hero'));
});

test('student dashboard keeps its visual reference and shares the canonical sidebar',()=>{
 const home=read('src/components/study/student-home.tsx');
 const shell=read('src/components/study/studio.tsx');
 const sidebar=read('src/features/student/shell/student-shell.tsx');
 const nav=read('src/features/student/shell/student-shell.tsx');
 const css=read('src/app/campusly-student.css');
 const referenceCss=read('src/app/student-reference.css');
 for(const marker of ['ec-filko-dashboard','ec-filko-hero','ec-filko-feature-card','ec-filko-module','ec-filko-scheduled','data-reference-region="welcome"','data-reference-region="lessons-progress"','data-reference-region="schedule-calendar"'])assert.ok(home.includes(marker),'missing '+marker);
 assert.ok(home.includes('StudentOverviewView')&&home.includes('studentHomeData()'));
 assert.ok(shell.includes('ec-campusly')&&read('src/features/student/shell/student-shell.tsx').includes('ec2-menu-button')&&shell.includes('dashboardVariant'));
 assert.ok(shell.includes('<StudentShell active={active}'));
 assert.ok(sidebar.includes('ec2-sidebar-bottom')&&sidebar.includes('href="/help"'));
 assert.ok(nav.includes('ec2-nav-children')&&nav.includes("aria-current={route?.id===item.id?'page':undefined}"));
  assert.ok(!nav.includes('initial=')&&!nav.includes('animate='));
 assert.ok(css.includes('.ec-campusly .sb'));
 assert.ok(referenceCss.includes('.ec-campusly[data-student-shell="filko"]'));
 assert.ok(referenceCss.includes('.ec-filko-feature-art')&&referenceCss.includes('.ec-filko-module'));
 assert.ok(referenceCss.includes('@media(max-width:560px)')&&referenceCss.includes('prefers-reduced-motion'));
 assert.ok(!home.includes('ec-cp-course-table')&&!home.includes('ec-cp-task-list'));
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
 assert.ok(shell.includes('<StudentShell active={active}'));
});
