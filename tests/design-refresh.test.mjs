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
  assert.ok(student.includes('ed-dashboard-batch-banner'),'student overview leads with the active batch banner');
  assert.ok(student.includes('ed-dashboard-offering-grid'),'student overview follows the Batch Offerings layout');
  assert.ok(student.includes('ed-dashboard-event-list'),'next class is prioritized inside upcoming events');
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


test('full-page and in-app loading use the shared EduCore page-turn animation',()=>{
  const layout=read('src/app/layout.tsx');
  const loading=read('src/app/loading.tsx');
  const loader=read('src/components/study/edu-core-loader.tsx');
  const route=read('src/components/study/route-feedback.tsx');
  const css=read('src/app/loading.css');
  const legacy=read('src/app/recreation.css');
  assert.ok(layout.includes("import './loading.css';"),'loading styles are imported after the workspace styles');
  assert.ok(loading.includes('LoadingScreen'),'the route fallback uses the branded screen');
  assert.ok(loader.includes('EduCoreLoadingMark')&&loader.includes('aria-live="polite"'));
  assert.ok(route.includes('EduCoreLoadingMark')&&route.includes('Opening your next page'));
  assert.ok(css.includes('.ec-loading-page--left')&&css.includes('@keyframes ec-loading-write'));
  assert.ok(css.includes('.ec-loading-progress')&&css.includes('.ec-route-loading-track::after'));
  assert.ok(css.includes('prefers-reduced-motion:reduce')&&css.includes('data-ec-reduced-motion'));
  assert.ok(css.includes('#F7F5EE')&&css.includes('#D4A53D'));
  assert.ok(!legacy.includes('.ec-route-loading{'),'the old violet loader has been removed');
  assert.equal((css.match(/{/g)||[]).length,(css.match(/}/g)||[]).length,'loading CSS blocks balance');
});
