import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {studentShellRoutes,studentShellGroups,resolveStudentShellRoute,studentLoadingRoute} from '../src/features/student/shell/route-manifest.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('D02 all 50 audited primary families resolve uniquely and use the five groups',()=>{
 const inventory=JSON.parse(read('docs/student-experience/route-inventory.json'));
 assert.deepEqual(new Set(studentShellRoutes.map(r=>r.path)),new Set(inventory.primaryFamilies));
 assert.equal(studentShellRoutes.length,50);
 assert.equal(new Set(studentShellRoutes.map(r=>r.id)).size,50);
 assert.deepEqual(studentShellGroups.map(g=>g.id),['home','learn','practice','ask','more']);
 for(const entry of studentShellRoutes){assert.equal(resolveStudentShellRoute(entry.path)?.id,entry.id);assert.ok(entry.template)}
});
test('D02 distinct routes, nested links and aliases retain correct group and template',()=>{
 for(const [path,id] of [['/learning?org=one','curriculum'],['/my-batches','courses'],['/mock-tests','mockTests'],['/tests/abc/result','tests'],['/analysis','analysis'],['/reports','reports'],['/account/security','security'],['/account/payments','orders'],['/doubts/thread-1','doubts'],['/profile/edit#phone','profile'],['/batches/free-class-11','catalogue'],['/cart','store']])assert.equal(resolveStudentShellRoute(path)?.id,id,path);
 assert.equal(resolveStudentShellRoute('/tests/test-id/attempt')?.template,'exam');
 assert.equal(resolveStudentShellRoute('/tests/test-id/attempt')?.focus,true);
 assert.equal(resolveStudentShellRoute('/tests/test-id/result')?.focus,false);
});
test('D02 loading never draws student chrome for landing public catalogue staff or unknown routes',()=>{
 for(const path of ['/','/courses','/courses/example','/batches','/batches/example','/auth','/teacher','/admin','/parent','/finance','/home-other','/account','/account/security-extra'])assert.equal(studentLoadingRoute(path),null,path);
 assert.equal(studentLoadingRoute('/question-bank')?.template,'assessment');
 assert.equal(studentLoadingRoute('/account/security')?.template,'form');
 assert.equal(studentLoadingRoute('/community/thread')?.template,'thread');
});
test('D02 shell owns the one main, keyboard drawer, real library search and canonical mobile nav',()=>{
 const shell=read('src/features/student/shell/student-shell.tsx');
 const studio=read('src/components/study/studio.tsx');
 assert.match(shell,/<main id="main"/);
 assert.match(shell,/aria-controls="ec-student-sidebar-panel"/);
 assert.match(shell,/event.key==='Escape'/);
 assert.match(shell,/event.key!=='Tab'/);
 assert.match(shell,/inert=\{drawerOpen\|\|undefined\}/);
 assert.match(shell,/action="\/library"/);
 assert.match(shell,/studentShellGroups\.map/);
 assert.match(studio,/await access\(\)/);
 assert.match(studio,/eq\('published',true\)/);
 assert.match(studio,/org\.roles\.includes\('student'\)/);
 assert.match(studio,/requiresMfa\(org\.roles\)/);
 assert.doesNotMatch(studio,/<StudentSidebar|<StudentMobileDrawer|<nav|<main/);
});
test('D02 skeleton is content-only and has reduced-motion support',()=>{
 const loader=read('src/features/student/shell/student-skeleton.tsx');
 const css=read('src/features/student/shell/shell.css');
 assert.match(loader,/aria-busy="true"/);
 assert.match(loader,/role="status"/);
 assert.doesNotMatch(loader,/<(?:nav|a|button|input|main|aside)\b/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/data-ec-reduced-motion/);
 assert.match(css,/env\(safe-area-inset-bottom/);
});
