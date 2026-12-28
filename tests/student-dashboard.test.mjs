import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('student dashboard is a new V2 learning overview with a rebuilt shared shell',()=>{
 const home=read('src/components/study/student-home.tsx');
 const route=read('src/app/home/page.tsx');
 const study=read('src/app/study/page.tsx');
 const shell=read('src/components/study/studio.tsx');
 for(const element of ['ec-v2-dashboard','ec-v2-page-head','ec-v2-hero','ec-v2-metrics','ec-v2-course-stack','ec-v2-shortcut-grid','ec-v2-task-list','ec-v2-calendar-grid','ec-v2-agenda-item','ec-v2-announcements']){
  assert.ok(home.includes(element),'missing V2 student dashboard element: '+element);
 }
 assert.ok(home.includes('<StudyFrame active={active}'));
 assert.ok(home.includes('query.batch'));
 assert.ok(home.includes('query.month'));
 assert.ok(home.includes('name="batch"'));
 assert.ok(home.includes('monthHref'));
 assert.ok(route.includes('batch?:string'));
 assert.ok(route.includes('month?:string'));
 assert.ok(study.includes('batch?:string'));
 assert.ok(study.includes('month?:string'));
 assert.ok(shell.includes('ec-v2-sidebar'));
 assert.ok(shell.includes('ec-v2-mobile-nav'));
 assert.ok(shell.includes('href="/discussions"'));
 assert.ok(!home.includes('Demo Student'));
 assert.ok(!home.includes('demoBatches'));
});

test('dashboard metrics and agenda use actual signed-in learner and institution records',()=>{
 const data=read('src/lib/student-home-data.ts');
 const home=read('src/components/study/student-home.tsx');
 for(const relation of ["s.from('ec_enrollments')","s.from('ec_class_sessions')","s.from('ec_announcements')","s.from('ec_study_tasks')","s.from('ec_free_study_progress')"]){
  assert.ok(data.includes(relation),'missing data source '+relation);
 }
 assert.ok(data.includes(".eq('published',true)"));
 assert.ok(data.includes(".eq('user_id',user.id)"));
 for(const record of ['data?.announcements','data?.tasks','data?.batches','data?.classes','data?.completed']){
  assert.ok(home.includes(record),'missing actual student data binding '+record);
 }
 assert.ok(home.includes('completedLessons'));
 assert.ok(home.includes('eventDate'));
 assert.ok(home.includes("timeZone:'Asia/Kolkata'"));
});

test('new V2 shared styles cover dashboard, library, assessment, discussion and mobile layouts',()=>{
 const layout=read('src/app/layout.tsx');
 const css=read('src/app/educore-v2.css');
 const discussion=read('src/app/discussions/page.tsx');
 const shell=read('src/components/study/studio.tsx');
 assert.ok(layout.includes("import './educore-v2.css';"));
 for(const selector of ['.ec-v2-dashboard-grid','.ec-v2-hero','.ec-v2-calendar-grid','.ec-v2-content .ed-library-page','.ec-v2-content .ed-cbt-page','.ec-v2-content .ed-discussion-workspace','.ec-v2-assessment-grid','.ec-v2-mobile-nav']){
  assert.ok(css.includes(selector),'missing V2 selector: '+selector);
 }
 assert.ok(css.includes('@media(max-width:860px)'));
 assert.ok(css.includes('prefers-reduced-motion'));
 assert.ok(discussion.includes('<StudyFrame active="community"'));
 assert.ok(discussion.includes('id="discussions-content"'));
 assert.ok(shell.includes("href='/discussions'")||shell.includes('href="/discussions"'));
});
