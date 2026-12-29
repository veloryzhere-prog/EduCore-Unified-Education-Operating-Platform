import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {visibleStudentRoutes,studentShellRoutes} from '../src/features/student/shell/route-manifest.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Visible navigation is smaller while all original routes remain resolvable',()=>{
 const ids=['home','learn','practice','ask','more'].flatMap(visibleStudentRoutes).map(r=>r.id);
 assert.equal(new Set(ids).size,ids.length);
 for(const id of ['certificates','achievements','performance','progress','analysis','reports'])assert.ok(!ids.includes(id));
 for(const id of ['profile','preferences','security','library','questionBank','courses'])assert.ok(ids.includes(id));
 assert.equal(studentShellRoutes.length,50);
});
test('Profile only edits within profile, with verified auth and class/goal persistence',()=>{
 const p=read('src/app/profile/page.tsx'),a=read('src/app/profile/edit/actions.ts'),old=read('src/app/profile/edit/page.tsx');
 assert.match(p,/editHref='\/profile\?edit=1'/);
 assert.match(p,/action=\{updateStudentProfile\}/);
 assert.match(p,/name="class"/);
 assert.match(a,/parseClass\(form.get\('class'\)\)/);
 assert.match(a,/update\(\{goal,class_level:level\}\)\.eq\('user_id',user.id\)/);
 assert.match(old,/redirect\('\/profile\?edit=1/);
 assert.doesNotMatch(p,/ec-profile-metrics|ec_free_study_progress|ec_study_tasks/);
 assert.doesNotMatch(read('src/features/student/free-resources/view.tsx'),/action=\{saveResourceClass\}/);
});
test('New original illustration is shared across real student destinations',()=>{
 assert.ok(existsSync(new URL('../public/brand/educore-study-kit.webp',import.meta.url)));
 for(const p of ['src/app/profile/page.tsx','src/features/student/release/dashboard.tsx','src/features/student/shell/student-shell.tsx','src/features/student/account/views.tsx'])assert.match(read(p),/educore-study-kit\.webp/);
});

test('Navigation resets the independent content scroll area on route changes',()=>{const shell=read('src/features/student/shell/student-shell.tsx');assert.match(shell,/main\.current\?\.scrollTo/);assert.match(shell,/focusAfterNavigation/);assert.match(shell,/preventScroll:true/);});
