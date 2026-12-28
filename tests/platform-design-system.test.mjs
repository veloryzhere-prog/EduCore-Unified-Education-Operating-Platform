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
test('EduCore V2 is the active design layer loaded after legacy route CSS',()=>{
 const layout=read('src/app/layout.tsx');
 assert.ok(layout.includes("import './educore-v2.css';"));
 assert.ok(layout.trim().lastIndexOf("import './educore-v2.css';")>layout.trim().lastIndexOf("import './loading.css';"));
 assert.ok(!layout.includes("import './phase-one.css';"));
 assert.ok(!layout.includes("import './platform-design-system.css';"));
});
test('EduCore V2 defines a complete semantic visual language and accessibility behaviours',()=>{
 const css=read('src/app/educore-v2.css');
 for(const token of ['--ev-canvas:','--ev-paper:','--ev-ink:','--ev-ember:','--ev-violet:','--ev-sage:','--ev-radius:','--ev-ease:'])assert.ok(css.includes(token),'missing token '+token);
 for(const surface of ['.ec-v2-shell','.ec-v2-sidebar','.ec-v2-topbar','.ec-v2-dashboard-grid','.ec-v2-catalog-grid','.ec-v2-detail-layout','.ec-v2-reader-paper'])assert.ok(css.includes(surface),'missing V2 surface '+surface);
 assert.ok(css.includes(':focus-visible'));
 assert.ok(css.includes('prefers-reduced-motion'));
});
test('The V2 UI covers the current App Router inventory without a global hide rule',()=>{
 const routes=countPages(new URL('../src/app',import.meta.url).pathname);
 assert.ok(routes>=150,'expected the existing platform route inventory, found '+routes);
 const css=read('src/app/educore-v2.css');
 assert.ok(!css.includes('body > *'));
 assert.ok(!css.includes('display:none!important'));
});
