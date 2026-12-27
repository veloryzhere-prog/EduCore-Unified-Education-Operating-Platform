import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('student application uses internal home and persistent sidebar',()=>{const s=read('src/components/study/studio.tsx');assert.match(s,/href="\/home"/);assert.match(s,/<PersistentRail>/);assert.match(s,/href:'\/pyqs'/)});
test('PY route config is locally declared',()=>{const s=read('src/app/py/page.tsx');assert.match(s,/export const dynamic\s*=\s*['"]force-dynamic['"]/);assert.doesNotMatch(s,/export\s*\{[^}]*dynamic[^}]*\}\s*from/)});
test('student design tokens and scoped stylesheet installed',()=>{const s=read('src/app/student-design.css');assert.match(s,/\.studio\.studio-reference/);assert.match(s,/--ec-app-primary:#5a4bda/);assert.match(read('src/app/layout.tsx'),/student-design\.css/);assert.match(read('package.json'),/@fontsource-variable\/inter/)});
