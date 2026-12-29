import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Home uses one resource feature, four shortcuts and a compact agenda without duplicated metrics',()=>{
 const v=read('src/features/student/release/dashboard.tsx');
 assert.match(v,/data-dashboard-layout="compact"/);
 assert.equal((v.match(/className="ec-home-feature"/g)||[]).length,1);
 assert.equal((v.match(/className="ec-home-agenda-row"/g)||[]).length,3);
 assert.doesNotMatch(v,/ec-play-dashboard-top|ec-play-dashboard-bottom|ec-play-shortcuts/);
 assert.match(v,/resources.enrolledIds/);
 assert.match(v,/priorityTasks\(data\?\.tasks/);
 assert.match(v,/scopedUpcomingClasses\(data\?\.classes/);
 assert.match(v,/accountSourceReady/);
});
test('Compact navigation is opt-in to Home only, keeps full route groups and mobile library access',()=>{
 const shell=read('src/features/student/shell/student-shell.tsx');
 const frame=read('src/components/study/studio.tsx');
 const css=read('src/features/student/release/home-compact.css');
 assert.match(frame,/compactHome=\{compact&&active==='home'\}/);
 assert.match(shell,/compactHome\?null:'learn'/);
 assert.match(shell,/studentShellGroups\.map/);
 assert.match(shell,/ec2-compact-search/);
 assert.match(css,/data-compact-home="true"/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(read('src/app/layout.tsx'),/student\/release\/home-compact\.css/);
});
