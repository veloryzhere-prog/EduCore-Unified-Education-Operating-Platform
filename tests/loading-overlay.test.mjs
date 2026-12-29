import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('student page transitions use a non-blocking progress line and dashboard-matched route skeleton',()=>{
  const layout=read('src/app/layout.tsx');
  const loading=read('src/app/loading.tsx');
  const loader=read('src/components/study/edu-core-loader.tsx');
  const fallback=read('src/components/study/route-loading.tsx');
  const route=read('src/components/study/route-feedback.tsx');
  const css=read('src/app/loading.css');

  assert.ok(layout.includes("import './loading.css';"));
  assert.ok(loading.includes('StudentRouteLoading'));
  assert.ok(fallback.includes('studentLoadingRoute'));
  assert.ok(fallback.includes('StudentContentSkeleton'));
  assert.ok(!fallback.includes('data-student-shell="filko"')&&read('src/features/student/shell/student-skeleton.tsx').includes('data-skeleton-template={template}'));
  assert.ok(layout.includes('<RouteFeedback/>'));
  assert.ok(loader.includes('LoadingPill'));
  assert.ok(loader.includes("label = 'Loading your workspace'"));
  assert.ok(loader.includes("detail = 'Just a moment...'"));
  assert.ok(loader.includes('aria-live="polite"'));
  assert.ok(!loader.includes('EduCoreLoadingMark'));
  assert.ok(route.includes('<div className="ec-route-progress"'));
  assert.ok(route.includes("setPending(true)"));
  assert.ok(route.includes("data-ec-route-pending"));
  assert.ok(route.includes('window.scrollTo(0,0)'));
  assert.ok(route.includes('scrollIntoView'));
  assert.ok(css.includes('.ec-route-progress{'));
  assert.ok(css.includes('pointer-events:none'));
  assert.ok(!css.includes('.ec-route-loading{'));
  assert.ok(!loading.includes('LoadingScreen'));
  assert.ok(!css.includes('backdrop-filter:blur(3px)'));
  assert.ok(css.includes('@keyframes ec-loading-dot'));
  assert.ok(css.includes('prefers-reduced-motion:reduce'));
  assert.ok(css.includes('data-ec-reduced-motion'));
  assert.equal((css.match(/{/g)||[]).length,(css.match(/}/g)||[]).length,'loading CSS blocks balance');
});

test('route feedback ignores external, modified, download and same-page links',()=>{
  const route=read('src/components/study/route-feedback.tsx');
  assert.ok(route.includes('e.defaultPrevented'));
  assert.ok(route.includes('e.metaKey||e.ctrlKey||e.shiftKey||e.altKey'));
  assert.ok(route.includes("a.hasAttribute('download')"));
  assert.ok(route.includes('u.origin!==location.origin'));
  assert.ok(route.includes('u.pathname===location.pathname&&u.search===location.search'));
  assert.ok(route.includes('setPending(false)'));
  assert.ok(route.includes('setTimeout(clear,15000)'));
});
