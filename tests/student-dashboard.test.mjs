import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('student home and study routes share the batch-first PW-style dashboard structure',()=>{
 const home=read('src/components/study/student-home.tsx');
 const homeRoute=read('src/app/home/page.tsx');
 const studyRoute=read('src/app/study/page.tsx');
 for(const label of ['YOUR BATCH','Quick Access','Upcoming Events','My Study Zone','Active Batches','My Study Plan','Announcements']){
  assert.ok(home.includes(label),'missing dashboard section: '+label);
 }
 assert.ok(home.includes('data-active-view={active}'));
 assert.ok(home.includes('selectedBatchId'));
 assert.ok(home.includes('name="batch"'));
 assert.ok(homeRoute.includes('batch?:string'));
 assert.ok(studyRoute.includes('batch?:string'));
 assert.ok(!home.includes('STUDENT OVERVIEW'));
 assert.ok(!home.includes('ec-overview'));
 assert.ok(!home.includes('unsplash.com'));
});

test('student dashboard cards use the signed-in learner records rather than sample content',()=>{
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

test('student dashboard stylesheet loads after the shared student workspace styles',()=>{
 const layout=read('src/app/layout.tsx');
 const css=read('src/app/student-dashboard.css');
 assert.ok(layout.indexOf("student-dashboard.css")>layout.indexOf("student-os.css"));
 assert.ok(css.includes('.pw-study-dashboard'));
 assert.ok(css.includes('@media(max-width:760px)'));
 assert.ok(css.includes('.pw-study-shortcut-grid'));
 assert.ok(css.includes('.pw-study-zone-grid'));
});
