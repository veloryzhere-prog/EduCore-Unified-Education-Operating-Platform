import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('Home uses one resource feature, four shortcuts and a compact agenda and dedicated batch card without duplicated metrics',()=>{
 const v=read('src/features/student/release/dashboard.tsx');
 assert.match(v,/data-dashboard-layout="compact"/);
 assert.equal((v.match(/className="ec-home-feature"/g)||[]).length,1);
 assert.equal((v.match(/className="ec-home-agenda-row"/g)||[]).length,2);
 assert.doesNotMatch(v,/ec-play-dashboard-top|ec-play-dashboard-bottom|ec-play-shortcuts/);
 assert.match(v,/resources.enrolledIds/);
 assert.match(v,/priorityTasks\(data\?\.tasks/);
 assert.match(v,/scopedUpcomingClasses\(data\?\.classes/);
 assert.match(v,/accountSourceReady/);
});
test('Compact navigation is consistent across student routes and retains mobile library access',()=>{
 const shell=read('src/features/student/shell/student-shell.tsx');
 const frame=read('src/components/study/studio.tsx');
 const css=read('src/features/student/release/home-compact.css');
 assert.match(frame,/compactHome=\{compact&&active==='home'\}/);
 assert.match(shell,/compactHome\?null:'learn'/);
 assert.match(shell,/studentShellGroups\.map/);
 assert.match(shell,/ec2-compact-search/);
 assert.match(css,/data-compact-home="true"/);
 assert.match(css,/\[data-ec-student\]\.ec2-shell \.ec2-study-art/);
 assert.match(shell,/visibleStudentRoutes\(section.id\)/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(read('src/app/layout.tsx'),/student\/release\/home-compact\.css/);
});
