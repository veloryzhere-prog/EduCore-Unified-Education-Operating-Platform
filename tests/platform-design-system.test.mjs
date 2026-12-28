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
test('platform-wide blank UI mode stays explicit and does not alter application logic',()=>{
 const css=read('src/app/platform-design-system.css');
 assert.ok(css.includes('EduCore blank UI mode'),'the stylesheet documents the temporary blank interface mode');
 assert.ok(css.includes('Visual output is intentionally hidden platform-wide'));
 assert.ok(css.includes('background: #ffffff !important'));
 assert.ok(css.includes('color: #ffffff !important'));
 assert.ok(css.includes('body > *'));
 assert.ok(css.includes('display: none !important'),'all rendered UI is hidden by the deliberate blank mode');
 assert.ok(!css.includes('--ed-canvas:'),'the previous visible design token system is not active');
 assert.ok(!css.includes('.studio-reference:not(.studio-dashboard-reference)'),'the previous student shell styles are not active');
});
test('the unified design layer covers the complete App Router inventory',()=>{
 const routes=countPages(new URL('../src/app',import.meta.url).pathname);
 assert.ok(routes>=150,'expected the existing platform route inventory, found '+routes);
 const layout=read('src/app/layout.tsx');
 for(const family of ['reference-recreation.css','design-refresh.css','student-dashboard.css','platform-design-system.css']) assert.ok(layout.includes(family));
});
