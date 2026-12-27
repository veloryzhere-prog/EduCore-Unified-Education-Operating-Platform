import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('student dashboard follows a focused, batch-first learning layout',()=>{
 const home=read('src/components/study/student-home.tsx');
 const homeRoute=read('src/app/home/page.tsx');
 const studyRoute=read('src/app/study/page.tsx');
 for(const selector of ['ed-dashboard-heading','ed-dashboard-top-grid','ed-dashboard-middle-grid','ed-dashboard-bottom-grid','Recent enrolled course','Your Resources','To do list','Upcoming Lesson']){
  assert.ok(home.includes(selector),'missing reference dashboard element: '+selector);
 }
 assert.ok(home.includes('DashboardReferenceFrame'));
 assert.ok(home.includes('query.batch'));
 assert.ok(home.includes('query.month'));
 assert.ok(home.includes('name="batch"'));
 assert.ok(homeRoute.includes('batch?:string'));
 assert.ok(homeRoute.includes('month?:string'));
 assert.ok(studyRoute.includes('batch?:string'));
 assert.ok(studyRoute.includes('month?:string'));
 assert.ok(!home.includes('STUDENT OVERVIEW'));
 assert.ok(!home.includes('ec-overview'));
 assert.ok(!home.includes('Demo Student'));
});

test('student dashboard cards use signed-in learner records rather than sample content',()=>{
 const data=read('src/lib/student-home-data.ts');
 const home=read('src/components/study/student-home.tsx');
 assert.ok(data.includes("s.from('ec_enrollments')"));
 assert.ok(data.includes("s.from('ec_class_sessions')"));
 assert.ok(data.includes("s.from('ec_announcements')"));
 assert.ok(data.includes("s.from('ec_study_tasks')"));
 assert.ok(data.includes(".eq('published',true)"));
 assert.ok(data.includes(".eq('user_id',user.id)"));
 assert.ok(home.includes('data?.announcements'));
 assert.ok(home.includes('data?.tasks'));
 assert.ok(home.includes('data?.batches'));
 assert.ok(home.includes('data?.classes'));
});

test('student reference dashboard chrome and page styles load after the base student shell',()=>{
 const layout=read('src/app/layout.tsx');
 const css=read('src/app/reference-recreation.css');
 assert.ok(layout.indexOf("reference-recreation.css")>layout.indexOf("student-dashboard.css"));
 assert.ok(css.includes('.ed-dashboard-sidebar'));
 assert.ok(css.includes('.ed-dashboard-top-grid'));
 assert.ok(css.includes('@media(max-width:760px)'));
});
