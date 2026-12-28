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
test('Campusly student portal CSS is loaded after the previous shared UI layers',()=>{
 const layout=read('src/app/layout.tsx');
 assert.ok(layout.includes("import './campusly-student.css';"));
 assert.ok(layout.indexOf("campusly-student.css")>layout.indexOf("educore-v2.css"));
 assert.ok(layout.indexOf("campusly-student.css")>layout.indexOf("reference-recreation.css"));
 assert.ok(layout.includes("import './landing-page.css';"));
});
test('Campusly design tokens, layout and interactive components are scoped to the student portal',()=>{
 const css=read('src/app/campusly-student.css');
 for(const token of ['--accent:#3f7258','--bg:#f5f3ed','--surface:#fffefa','--ink:#242c26','--c1:#3f7258'])assert.ok(css.includes(token),'missing token '+token);
 for(const selector of ['.ec-campusly .app','.ec-campusly .sb','.ec-campusly .tb','.ec-campusly .ct','.ec-campusly .card','.ec-campusly .kpi','.ec-campusly .ec-cp-agenda','.ec-campusly .ec-cp-mini-cal','.ec-campusly .ec-v2-assessment-grid','.ec-campusly .ec-v2-profile-page','.ec-campusly .ed-library-page']){
  assert.ok(css.includes(selector),'missing Campusly surface '+selector);
 }
 assert.ok(css.includes(':focus-visible'));
 assert.ok(css.includes('prefers-reduced-motion'));
 assert.equal((css.match(/{/g)||[]).length,(css.match(/}/g)||[]).length,'CSS blocks balance');
 assert.ok(!css.includes('body > *'),'student portal styles stay scoped');
});
test('The platform route inventory remains intact and no global blank-screen rule is active',()=>{
 const routes=countPages(new URL('../src/app',import.meta.url).pathname);
 assert.ok(routes>=150,'expected the existing route inventory, found '+routes);
 const css=read('src/app/campusly-student.css');
 assert.ok(!css.includes('display:none!important'));
 assert.ok(!css.includes('body > *'));
});
test('the adapted Campusly source includes its MIT licence notice',()=>{
 const license=read('licenses/Campusly-MIT.txt');
 const docs=read('docs/DESIGN-SOURCES.md');
 assert.ok(license.includes('MIT License'));
 assert.ok(docs.includes('Campusly'));
 assert.ok(docs.includes('mmrahmanbappi'));
});
