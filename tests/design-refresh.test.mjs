import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('EduCore V2 replaces the old shared student design layer',()=>{
 const layout=read('src/app/layout.tsx');
 const css=read('src/app/educore-v2.css');
 assert.ok(layout.includes("import './educore-v2.css';"));
 assert.ok(layout.indexOf("educore-v2.css")>layout.indexOf("loading.css"));
 assert.ok(!layout.includes("import './phase-one.css';"));
 assert.ok(!layout.includes("import './platform-design-system.css';"));
 assert.ok(css.length>70000,'V2 has its own complete platform design layer');
 assert.ok(css.includes('--ev-ink:')&&css.includes('--ev-ember:')&&css.includes('--ev-paper:'));
 assert.equal((css.match(/{/g)||[]).length,(css.match(/}/g)||[]).length,'CSS blocks balance');
 assert.ok(css.includes('prefers-reduced-motion'));
});

test('public homepage uses a fresh editorial composition and preserves sign-in flows',()=>{
 const home=read('src/app/page.tsx');
 const promo=read('src/components/public/landing-promo-banner.tsx');
 const gate=read('src/components/public/landing-auth-gate.tsx');
 const css=read('src/app/educore-v2.css');
 assert.ok(home.includes('ec-v2-home-hero'));
 assert.ok(home.includes('ec-v2-home-programme-grid'));
 assert.ok(home.includes('ec-v2-home-feature-list'));
 assert.ok(home.includes('LandingAuthGate'));
 assert.ok(home.includes('LandingPhoneLogin'));
 assert.ok(home.includes('Promise.all([uiSession(),searchParams])'));
 assert.ok(home.includes('signedIn={session.signedIn}'));
 assert.ok(gate.includes('registerAccount')&&gate.includes('passwordSignIn'));
 assert.ok(gate.includes('role="dialog"')&&gate.includes('aria-modal="true"'));
 assert.ok(css.includes('.ec-v2-home-device')&&css.includes('.ec-v2-home-final'));
 assert.ok(promo.includes('Previous announcement')&&promo.includes('Next announcement'));
});

test('student and institution workspace frames share the new V2 navigation and surface system',()=>{
 const student=read('src/components/study/student-home.tsx');
 const studentShell=read('src/components/study/studio.tsx');
 const academicShell=read('src/components/academic/workspace-frame.tsx');
 const css=read('src/app/educore-v2.css');
 assert.ok(student.includes('ec-v2-page-head')&&student.includes('ec-v2-hero'));
 assert.ok(student.includes('ec-v2-course-stack'));
 assert.ok(student.includes('ec-v2-calendar-grid'));
 assert.ok(studentShell.includes('ec-v2-shell')&&studentShell.includes('ec-v2-sidebar'));
 assert.ok(studentShell.includes('ec-v2-mobile-nav'));
 assert.ok(studentShell.includes('YOUR WORKSPACES'));
 assert.ok(studentShell.includes("href='/discussions'")||studentShell.includes('href="/discussions"'));
 assert.ok(academicShell.includes('academy-shell'));
 assert.ok(css.includes('.academy-shell'));
 assert.ok(css.includes('.ec-v2-shell'));
 assert.ok(!student.includes('LearningMotionScene'));
 assert.ok(!studentShell.includes('PersistentRail'));
});

test('the V2 shared layer defines responsive, accessible components without a global hide rule',()=>{
 const css=read('src/app/educore-v2.css');
 for(const selector of ['.ec-v2-shell','.ec-v2-sidebar','.ec-v2-topbar','.ec-v2-dashboard-grid','.ec-v2-catalog-grid','.ec-v2-detail-layout','.ec-v2-reader-paper','.ec-v2-assessment-grid','.ec-v2-profile-page','.academy-shell']){
  assert.ok(css.includes(selector),'missing V2 surface: '+selector);
 }
 assert.ok(css.includes(':focus-visible'));
 assert.ok(css.includes('prefers-reduced-motion'));
 assert.ok(css.includes('@media(max-width:860px)'));
 assert.ok(!css.includes('display:none!important'));
 assert.ok(!css.includes('body > *'));
});
