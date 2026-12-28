import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('student application uses the rebuilt V2 learning shell and role-aware navigation',()=>{
 const shell=read('src/components/study/studio.tsx');
 assert.match(shell,/href="\/home"/);
 assert.match(shell,/ec-v2-shell/);
 assert.match(shell,/ec-v2-sidebar/);
 assert.match(shell,/ec-v2-nav-group/);
 assert.match(shell,/ec-v2-mobile-nav/);
 assert.match(shell,/href:'\/pyqs'/);
});
test('PY route config is locally declared',()=>{
 const source=read('src/app/py/page.tsx');
 assert.match(source,/export const dynamic\s*=\s*['"]force-dynamic['"]/);
 assert.doesNotMatch(source,/export\s*\{[^}]*dynamic[^}]*\}\s*from/);
});
test('EduCore V2 semantic tokens and active global stylesheet are installed',()=>{
 const css=read('src/app/educore-v2.css'),layout=read('src/app/layout.tsx');
 assert.match(css,/\.ec-v2-shell/);
 assert.match(css,/--ev-ember:#fa6946/);
 assert.match(css,/--ev-ink:#17181e/);
 assert.match(layout,/educore-v2\.css/);
 assert.ok(layout.includes('@fontsource-variable/inter'));
});
