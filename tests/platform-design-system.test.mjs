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
test('shared platform shells receive the same design tokens and component rules',()=>{
 const css=read('src/app/platform-design-system.css');
 for(const selector of ['.studio-reference:not(.studio-dashboard-reference)','.ei-shell','.academy-shell','.pw-reference','.bolt-site','.ed-account','.ed-discussion-reference-page','.ed-cbt-page']){
  assert.ok(css.includes(selector),'missing platform family: '+selector);
 }
 for(const token of ['--ed-canvas:','--ed-paper:','--ed-ink:','--ed-mint:','--ed-pink:','--ed-lilac:','--ed-honey:']){
  assert.ok(css.includes(token),'missing design token '+token);
 }
 for(const pattern of ['Tables, activity feeds','Shared buttons','Responsive behaviour','prefers-reduced-motion',':focus-visible']){
  assert.ok(css.includes(pattern),'missing shared design-system behaviour '+pattern);
 }
});
test('the unified design layer covers the complete App Router inventory',()=>{
 const routes=countPages(new URL('../src/app',import.meta.url).pathname);
 assert.ok(routes>=150,'expected the existing platform route inventory, found '+routes);
 const layout=read('src/app/layout.tsx');
 for(const family of ['reference-recreation.css','design-refresh.css','student-dashboard.css','platform-design-system.css']) assert.ok(layout.includes(family));
});
