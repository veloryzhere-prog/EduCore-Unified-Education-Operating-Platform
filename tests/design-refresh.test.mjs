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

test('public homepage follows the EduCore editorial layout and uses one real-time 3D artwork',()=>{
  const home=read('src/app/page.tsx');
  const scene=read('src/components/visual/learning-motion-scene.tsx');
  const nav=read('src/components/public/landing-navigation.tsx');
  assert.ok(home.includes('ec-landing-hero'));
  assert.ok(home.includes('ec-landing-exam-grid'));
  assert.equal((home.match(/<LearningMotionScene\/>/g)||[]).length,1,'one focal 3D scene');
  assert.ok(home.includes("const session=await uiSession()"),'public homepage reads the session for contextual navigation');
  assert.ok(!home.includes("redirect('/home')"),'signed-in visitors can still see the public landing page');
  assert.ok(scene.includes("getContext('webgl'"));
  assert.ok(scene.includes('sceneDistance'));
  assert.ok(scene.includes('surfaceNormal'));
  assert.ok(!scene.includes('\\n      const coarsePointer'), 'source line breaks must not be written as literal backslash-n characters');
  assert.ok(scene.includes('prefers-reduced-motion'));
  assert.ok(scene.includes('new IntersectionObserver'),'pause the canvas when it is off-screen');
  assert.ok(scene.includes('coarsePointer?1:1.25'),'limit shader resolution on touch devices');
  assert.ok(!scene.includes('ec-motion-float-card'),'no fake floating feature cards');
  assert.ok(nav.includes('action="/batches"'));
  assert.ok(nav.includes('name="q"'));
  assert.ok(nav.includes('ec-landing-mobile-menu'));
  assert.ok(nav.includes('categoriesOpen'));
});

test('operational workspaces use content-first headers rather than repeated animated banners',()=>{
  const student=read('src/components/study/student-home.tsx');
  const teacher=read('src/app/teacher/page.tsx');
  const admin=read('src/app/admin/page.tsx');
  const parent=read('src/components/academic/parent-workspace.tsx');
  const studentShell=read('src/components/study/studio.tsx');
  const instituteShell=read('src/components/academic/institute-frame.tsx');
  const academicShell=read('src/components/academic/workspace-frame.tsx');
  assert.ok(student.includes('ec-workspace-page-heading'));
  for(const source of [student,teacher,admin,parent]) assert.ok(!source.includes('LearningMotionScene'));
  for(const source of [student,teacher,admin,parent]) assert.ok(!source.includes('ec-role-motion-banner')&&!source.includes('ec-student-motion-intro'));
  for(const source of [studentShell,instituteShell,academicShell]) assert.ok(!source.includes('ec-header-orbit-mark'));
  assert.ok(teacher.includes('Teaching overview'));
  assert.ok(admin.includes('Academic operations'));
  assert.ok(parent.includes('Learning overview'));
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
