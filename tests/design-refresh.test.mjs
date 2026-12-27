import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(new URL('../'+path, import.meta.url), 'utf8');

test('the shared design layer loads after legacy application styles', () => {
  const layout = read('src/app/layout.tsx');
  assert.ok(layout.includes("import './design-refresh.css';"));
  assert.ok(layout.indexOf("design-refresh.css") > layout.indexOf("trust-quality.css"));
});

test('the public homepage uses the cinematic 3D learning scene', () => {
  const home = read('src/app/page.tsx');
  const scene = read('src/components/visual/learning-motion-scene.tsx');
  const nav = read('src/components/pw-reference/navigation.tsx');
  for (const selector of ['ec-cinematic-hero','LearningMotionScene','ec-editorial-course-grid','Popular courses']) {
    assert.ok(home.includes(selector), selector);
  }
  assert.ok(home.includes("redirect('/home')"), 'signed-in users retain the student home redirect');
  assert.ok(scene.includes('onPointerMove={move}'), '3D camera responds to pointer movement');
  assert.ok(scene.includes('onPointerLeave={reset}'), '3D camera returns to neutral');
  assert.ok(nav.includes('action="/batches"'), 'course search submits to the course catalogue');
  assert.ok(nav.includes('name="q"'), 'course search has a query field');
  assert.ok(nav.includes('ec-mobile-navigation'), 'mobile navigation is available');
  assert.ok(nav.includes('aria-expanded={mobile}'), 'mobile navigation exposes its expanded state');
});

test('student, teacher, admin and academic workspaces share the motion language', () => {
  const student = read('src/components/study/student-home.tsx');
  const studio = read('src/components/study/studio.tsx');
  const teacher = read('src/app/teacher/page.tsx');
  const admin = read('src/app/admin/page.tsx');
  const institute = read('src/components/academic/institute-frame.tsx');
  const academic = read('src/components/academic/workspace-frame.tsx');
  assert.ok(student.includes('ec-workspace-welcome') && student.includes('ec-student-motion-intro'));
  assert.ok(teacher.includes('LearningMotionScene') && teacher.includes('ec-role-motion-banner'));
  assert.ok(admin.includes('LearningMotionScene') && admin.includes('ec-role-motion-banner'));
  for (const shell of [studio,institute,academic]) assert.ok(shell.includes('ec-header-orbit-mark'));
});

test('the motion layer is dimensional, responsive and respects reduced motion', () => {
  const css = read('src/app/design-refresh.css');
  for (const selector of [
    '.ec-motion-scene','.ec-motion-object-stack','.ec-motion-ring','.ec-motion-jelly',
    '.ec-motion-glass','.ec-cinematic-hero','.ec-role-motion-banner',
    '.studio-reference .ec-workspace-welcome','.ei-header','.academy-shell .academy-top'
  ]) assert.ok(css.includes(selector), selector);
  assert.ok(css.includes('perspective:1250px'), '3D perspective exists');
  assert.ok(css.includes('conic-gradient'), 'glossy multi-colour 3D material exists');
  assert.ok(css.includes('@keyframes ec-orbit-turn'), 'orbiting geometry animates');
  assert.ok(css.includes('@keyframes ec-jelly-pulse'), 'liquid 3D form animates');
  assert.ok(css.includes('@media(max-width:560px)'), 'phone camera/layout breakpoint exists');
  assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'), 'reduced motion is respected');
  assert.doesNotMatch(css, /\\[class\\*="[^"]*\\[[^"]*"/, 'Tailwind arbitrary-value brackets must not appear inside CSS attribute-selector strings');
  assert.equal((css.match(/{/g)||[]).length, (css.match(/}/g)||[]).length, 'CSS blocks are balanced');
});
