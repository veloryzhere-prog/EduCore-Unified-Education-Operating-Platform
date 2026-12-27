import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(new URL('../'+path, import.meta.url), 'utf8');

test('the reference-led design layer loads after legacy application styles', () => {
  const layout = read('src/app/layout.tsx');
  assert.ok(layout.includes("import './design-refresh.css';"));
  assert.ok(layout.indexOf("design-refresh.css") > layout.indexOf("trust-quality.css"));
});

test('the public homepage and navigation expose the new editorial composition', () => {
  const home = read('src/app/page.tsx');
  const nav = read('src/components/pw-reference/navigation.tsx');
  for (const selector of ['ec-editorial-hero','ec-hero-collage','ec-editorial-course-grid','Popular courses']) {
    assert.ok(home.includes(selector), selector);
  }
  assert.ok(home.includes("redirect('/home')"), 'signed-in users retain the student home redirect');
  assert.ok(nav.includes('action="/batches"'), 'course search submits to the course catalogue');
  assert.ok(nav.includes('name="q"'), 'course search has a query field');
  assert.ok(nav.includes('ec-mobile-navigation'), 'mobile navigation is available');
  assert.ok(nav.includes('aria-expanded={mobile}'), 'mobile navigation exposes its expanded state');
});

test('all shared application families receive the common visual layer', () => {
  const css = read('src/app/design-refresh.css');
  for (const selector of [
    '.pw-reference','.studio.studio-reference','.ei-shell','.academy-shell',
    '.ec-institution','.ec-trust','.ec-cbt-app','.cbt','.es-store',
    '.ec-engage','.bolt-site','.ed-header'
  ]) assert.ok(css.includes(selector), selector);
  assert.ok(css.includes('@media(max-width:540px)'), 'phone layout rules exist');
  assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'), 'reduced motion is respected');
  assert.equal((css.match(/{/g)||[]).length, (css.match(/}/g)||[]).length, 'CSS blocks are balanced');
});
