import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
function countPages(dir){
 let total=0;
 for(const entry of readdirSync(dir)){
  const path=join(dir,entry);
  if(statSync(path).isDirectory())total+=countPages(path);
  else if(entry==='page.tsx'||entry==='page.ts')total++;
 }
 return total;
}
test('platform-wide Academic Studio layer loads after the existing route styles',()=>{
 const layout=read('src/app/layout.tsx');
 assert.ok(layout.includes("import './platform-design-system.css';"));
 assert.ok(layout.trim().lastIndexOf("import './platform-design-system.css';")>layout.trim().lastIndexOf("import './loading.css';"));
});
test('Academic Studio tokens are active and the temporary blank UI override is removed',()=>{
 const css=read('src/app/platform-design-system.css');
 assert.ok(css.includes('--ed-canvas:'),'the shared warm canvas token is active');
 assert.ok(css.includes('--ed-paper:'));
 assert.ok(css.includes('--ed-ink:'));
 assert.ok(css.includes('--ed-mint:'));
 assert.ok(css.includes('--ed-honey:'));
 assert.ok(css.includes('.studio-reference:not(.studio-dashboard-reference)'));
 assert.ok(css.includes('.academy-shell'));
 assert.ok(css.includes('.ed-cbt-page'));
 assert.ok(css.includes(':focus-visible'));
 assert.ok(css.includes('prefers-reduced-motion'));
 assert.ok(!css.includes('body > *'),'the global hide selector is removed');
 assert.ok(!css.includes('display: none !important'),'page content is no longer hidden');
});
test('the unified design layer covers the complete App Router inventory',()=>{
 const routes=countPages(new URL('../src/app',import.meta.url).pathname);
 assert.ok(routes>=150,'expected the existing platform route inventory, found '+routes);
 const layout=read('src/app/layout.tsx');
 for(const family of ['reference-recreation.css','design-refresh.css','student-dashboard.css','platform-design-system.css']) assert.ok(layout.includes(family));
});
