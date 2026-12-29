import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {indiaDate,validDate,validMonth,plannerSelection,selectedCourse,scopedUpcomingClasses,priorityTasks,dueLabel,activityMetrics} from '../src/lib/study/planning.mjs';
import {requiresAuthentication,crawlerDisallow} from '../src/lib/route-policy.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('planner accepts only actual calendar dates, including leap years',()=>{
 assert.equal(indiaDate('2026-12-28T19:00:00Z'),'2026-12-29');
 assert.equal(indiaDate('invalid'),'');
 for(const value of ['2026-00','2026-99','0000-01',{},null,'2026-1'])assert.equal(validMonth(value),false);
 for(const value of ['2026-02-29','2026-04-31','2026-12-32','2026-00-01',null,'2026-1-01'])assert.equal(validDate(value),false);
 assert.equal(validDate('2028-02-29'),true);
 assert.deepEqual(plannerSelection('2026-99','2026-12-31','2026-12-29'),{selectedMonth:'2026-12',selectedDate:'2026-12-31',fallbackDate:'2026-12-29'});
 assert.equal(plannerSelection('2026-02','2026-02-31','2026-12-29').selectedDate,'2026-02-01');
 assert.equal(plannerSelection('2026-12','2027-01-01','2026-12-29').selectedDate,'2026-12-29');
 assert.match(read('src/app/study/actions.ts'),/!due\|\|validDate\(due\)/);
});
test('an invalid explicit course selection cannot display another institution schedule',()=>{
 const batches=[{id:'a',org_id:'one'},{id:'b',org_id:'two'}];
 assert.equal(selectedCourse(batches,{}).batch.id,'a');
 assert.equal(selectedCourse(batches,{batch:'b'}).batch.org_id,'two');
 for(const q of [{org:'foreign'},{batch:'foreign'},{org:'two',batch:'a'}])assert.deepEqual(selectedCourse(batches,q),{batch:undefined,invalidScope:true});
 const rows=[{org_id:'one',batch_id:'a',starts_at:'2026-12-30T12:00:00Z',ends_at:'2026-12-30T13:00:00Z'},{org_id:'two',batch_id:'a',starts_at:'2026-12-29T12:00:00Z',ends_at:'2026-12-29T13:00:00Z'},{org_id:'one',batch_id:'a',starts_at:'bad',ends_at:'2026-12-29T14:00:00Z'}];
 assert.deepEqual(scopedUpcomingClasses(rows,batches[0]),[rows[0]]);
 assert.deepEqual(scopedUpcomingClasses(rows,undefined),[]);
 assert.match(read('src/components/study/student-planner.tsx'),/scopedUpcomingClasses\(data\?\.classes\|\|\[\],batch\)/);
});
test('priority queue excludes completed tasks and orders overdue, today, future and undated',()=>{
 const tasks=[{id:'future',title:'a',due_on:'2026-12-30',done:false},{id:'done',title:'b',due_on:'2026-12-20',done:true},{id:'overdue',title:'c',due_on:'2026-12-28',done:false},{id:'untimed',title:'d',due_on:null,done:false},{id:'today',title:'e',due_on:'2026-12-29',done:false}];
 assert.deepEqual(priorityTasks(tasks,'2026-12-29').map(t=>t.id),['overdue','today','future','untimed']);
 assert.equal(dueLabel(tasks[2],'2026-12-29'),'Overdue');
 assert.equal(dueLabel(tasks[4],'2026-12-29'),'Due today');
 assert.equal(tasks[0].id,'future','sort must not mutate user records');
});
test('self-study metrics use IST week boundaries, exclude future and deduplicate lesson IDs',()=>{
 const now='2026-12-29T05:00:00Z';
 const records=[{lesson:'a',completedAt:'2026-12-27T19:00:00Z'},{lesson:'a',completedAt:'2026-12-28T19:00:00Z'},{lesson:'b',completedAt:'2026-12-29T04:00:00Z'},{lesson:'c',completedAt:'2026-12-26T08:00:00Z'},{lesson:'future',completedAt:'2026-12-30T00:00:00Z'},{lesson:'bad',completedAt:'invalid'}];
 assert.deepEqual(activityMetrics(records,now),{lessonsThisWeek:2,streakDays:2});
});
test('Learn hub is protected and institutional curriculum remains separately scoped',()=>{
 const nav=read('src/components/study/student-navigation.ts'),shell=read('src/components/study/studio.tsx'),page=read('src/app/learn/page.tsx'),hub=read('src/components/study/student-learn-hub.tsx');
 assert.equal(requiresAuthentication('/learn'),true);
 assert.ok(crawlerDisallow.includes('/learn'));
 assert.match(nav,/learning:\{id:'learning',href:'\/learn'/);
 assert.match(read('src/features/student/shell/route-manifest.mjs'),/id:'learn',label:'Learn',path:'\/learn'/);
 assert.match(page,/studentHomeData\(\)/);
 assert.match(hub,/scopedLink\('\/learning',batch.org_id,batch.id\)/);
 assert.match(hub,/No active courses yet/);
 assert.match(hub,/Independent study tools/);
 assert.match(read('src/app/qa/learn/page.tsx'),/EDUCORE_PLAYWRIGHT_PREVIEW!=='1'\)notFound/);
});
test('data source failure is distinguished from a confirmed empty result',()=>{
 const data=read('src/lib/student-home-data.ts'),home=read('src/components/study/student-home.tsx');
 assert.match(data,/sources:\{courses:false,classes:false,tasks:false,progress:false\}/);
 assert.match(data,/if\(!tr.error\).*sources!\.tasks=true/);
 assert.match(data,/if\(!lr.error\)\{\s+view.sources!\.progress=true/);
 assert.match(home,/Independent study lessons/);
 assert.match(home,/class schedule unavailable/i);
 assert.match(home,/Task records are temporarily unavailable/);
 assert.match(home,/scopedLink\('\/learning',batch.org_id,batch.id\)/);
});
test('mobile navigation uses a keyboard-operable disclosure with focus handling',()=>{
 const drawer=read('src/features/student/shell/student-shell.tsx'),css=read('src/features/student/shell/shell.css');
 assert.match(drawer,/aria-expanded={drawerOpen}/);
 assert.match(drawer,/aria-controls="ec-student-sidebar-panel"/);
 assert.match(drawer,/event.key==='Escape'/);
 assert.match(drawer,/event.key!=='Tab'/);
 assert.match(drawer,/drawerButton.current\?\.focus\(\)/);
 assert.match(css,/prefers-reduced-motion:\s*reduce/);
 assert.match(css,/:focus-visible/);
});
