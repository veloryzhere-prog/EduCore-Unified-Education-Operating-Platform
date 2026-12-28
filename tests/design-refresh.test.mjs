import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('one compact shared design layer loads after page styles',()=>{
  const layout=read('src/app/layout.tsx');
  const css=read('src/app/design-refresh.css');
  assert.ok(layout.includes("import './design-refresh.css';"));
  assert.ok(layout.indexOf("design-refresh.css")>layout.indexOf("trust-quality.css"));
  assert.equal((css.match(/:root\s*\{/g)||[]).length,1,'one token source');
  assert.ok(css.length<50000,'shared design layer remains maintainable');
  assert.ok((css.match(/!important/g)||[]).length<=15,'avoid specificity patching');
  assert.equal((css.match(/{/g)||[]).length,(css.match(/}/g)||[]).length,'CSS blocks balance');
});

test('public homepage recreates the supplied promotional and overlapping hero layout',()=>{
  const home=read('src/app/page.tsx');
  const promo=read('src/components/public/landing-promo-banner.tsx');
  const nav=read('src/components/public/landing-navigation.tsx');
  const css=read('src/app/landing-page.css');
  assert.ok(home.includes('ec-pw-hero'));
  assert.ok(home.includes('ec-pw-exam-strip'));
  assert.ok(home.includes('LandingPromoBanner'));
  assert.ok(home.includes('Promise.all([uiSession(),searchParams])'),'homepage loads session and query state together');
  assert.ok(!home.includes('verifyMobile')&&!home.includes('phoneVerified'),'homepage has no phone-verification gate');
  assert.ok(home.includes('signedIn={session.signedIn}'),'navigation receives the authenticated session state');
  assert.ok(!home.includes("redirect('/home')"),'signed-in visitors can still see the public landing page');
  assert.ok(promo.includes('Previous announcement')&&promo.includes('Next announcement'));
  assert.ok(nav.includes('All Courses')&&nav.includes('Ask Doubt'));
  assert.ok(nav.includes('/home')&&nav.includes('/login'));
  assert.ok(css.includes('margin:-30px auto 0'));
  assert.ok(css.includes('.ec-pw-hero-visual'));
  assert.ok(css.includes('prefers-reduced-motion'));
});

test('operational workspaces use content-first headers rather than repeated animated banners',()=>{
  const student=read('src/components/study/student-home.tsx');
  const teacher=read('src/app/teacher/page.tsx');
  const admin=read('src/app/admin/page.tsx');
  const parent=read('src/components/academic/parent-workspace.tsx');
  const studentShell=read('src/components/study/studio.tsx');
  const instituteShell=read('src/components/academic/institute-frame.tsx');
  const academicShell=read('src/components/academic/workspace-frame.tsx');
  const institutionShell=read('src/components/institution/institution.tsx');
  assert.ok(student.includes('ed-dashboard-reference-header')&&student.includes('Welcome back'),'student overview follows the annotated welcome header');
  assert.ok(student.includes('ed-dashboard-reference-course'),'active batch is presented in the reference course panel');
  assert.ok(student.includes('ed-dashboard-reference-activity-grid'),'student overview has the paired pastel activity cards');
  assert.ok(student.includes('ed-dashboard-reference-calendar-grid'),'student overview has the compact lesson calendar');
  assert.ok(student.includes("import {StudyFrame} from './studio'"));
  assert.ok(!student.includes('DashboardReferenceFrame'));
  for(const source of [student,teacher,admin,parent]) assert.ok(!source.includes('LearningMotionScene'));
  for(const source of [student,teacher,admin,parent]) assert.ok(!source.includes('ec-role-motion-banner')&&!source.includes('ec-student-motion-intro'));
  for(const source of [studentShell,instituteShell,academicShell]) assert.ok(!source.includes('ec-header-orbit-mark'));
  assert.ok(teacher.includes('Teaching overview'));
  assert.ok(admin.includes('Academic operations'));
  assert.ok(parent.includes('Learning overview'));
  assert.ok(institutionShell.includes('<PWNav signedIn={session.signedIn}/>'));
  assert.ok(!institutionShell.includes('session.preview'));
});

test('the shared UI avoids the previous decorative patch-stack signatures',()=>{
  const css=read('src/app/design-refresh.css');
  const scene=read('src/components/visual/learning-motion-scene.tsx');
  assert.ok(!css.includes('.ec-motion-float-card'));
  assert.ok(!css.includes('.ec-role-motion-banner'));
  assert.ok(!css.includes('.ec-header-orbit-mark'));
  assert.ok(!css.includes('[class*="'),'avoid Tailwind class substring selectors');
  assert.ok(css.includes('.studio.studio-reference'));
  assert.ok(css.includes('.ei-shell'));
  assert.ok(css.includes('.academy-shell'));
  assert.ok(css.includes('prefers-reduced-motion'));
  assert.ok(scene.includes('requestAnimationFrame'));
  assert.ok(scene.includes('gl.deleteProgram'));
});
