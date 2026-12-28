import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('student dashboard uses the shared student shell and a batch-first learning hierarchy',()=>{
 const home=read('src/components/study/student-home.tsx');
 const homeRoute=read('src/app/home/page.tsx');
 const studyRoute=read('src/app/study/page.tsx');
 for(const element of ['ed-dashboard-reference-header','Welcome back','Your activities today','ed-dashboard-reference-activity-grid','Learning progress','ed-dashboard-reference-metrics','Lesson schedule','ed-dashboard-reference-calendar-grid','Study plan','Announcements','Continue exploring']){
  assert.ok(home.includes(element),'missing student dashboard content: '+element);
 }
 assert.ok(home.includes('<StudyFrame active={active}'));
 assert.ok(home.includes('query.batch'));
 assert.ok(home.includes('query.month'));
 assert.ok(home.includes('compact>'),'dashboard uses the compact icon-rail shell');
 assert.ok(!home.includes('ed-dashboard-feature-next'));
 assert.ok(!home.includes('ed-dash-activity-chart'));
 assert.ok(home.includes('ed-dashboard-reference-resource'),'reference resource rows are rendered');
 assert.ok(home.includes('monthHref'));
 assert.ok(home.includes('name="batch"'));
 assert.ok(homeRoute.includes('batch?:string'));
 assert.ok(homeRoute.includes('month?:string'));
 assert.ok(studyRoute.includes('batch?:string'));
 assert.ok(studyRoute.includes('month?:string'));
 assert.ok(!home.includes('DashboardReferenceFrame'));
 assert.ok(!home.includes('STUDENT OVERVIEW'));
 assert.ok(!home.includes('ec-overview'));
 assert.ok(!home.includes('Demo Student'));
});

test('dashboard cards are based on signed-in learner records rather than invented sample metrics',()=>{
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

test('student application uses one warm design layer and responsive layouts',()=>{
 const layout=read('src/app/layout.tsx');
 const css=read('src/app/reference-recreation.css');
 assert.ok(layout.indexOf("reference-recreation.css")>layout.indexOf("student-dashboard.css"));
 for(const selector of ['.studio.studio-reference','.studio-dashboard-reference','.ed-dashboard-reference-header','.ed-dashboard-reference-activity','.ed-dashboard-reference-metrics','.ed-dashboard-reference-calendar-grid','.ed-dashboard-reference-resource','.ed-library-v2','.ed-cbt-page','.ed-discussion-workspace']){
  assert.ok(css.includes(selector),'missing student experience selector: '+selector);
 }
 assert.ok(css.includes('grid-template-columns:repeat(4,minmax(0,1fr))'));
 assert.ok(css.includes('#FBF1CF')&&css.includes('#E7BE55')&&css.includes('#24231F'));
 assert.ok(css.includes('@media(max-width:1180px)')&&css.includes('@media(max-width:760px)')&&css.includes('@media(max-width:560px)'));
 const workspace=css.slice(css.indexOf('/* Student dashboard —'),css.indexOf('/*',css.indexOf('/* Student dashboard —')+8));
 assert.ok(!workspace.includes('linear-gradient'));
 assert.ok(css.includes('@media(max-width:760px)'));
 assert.ok(css.includes('prefers-reduced-motion'));
 const discussions=read('src/app/discussions/page.tsx');
 const studentShell=read('src/components/study/studio.tsx');
 assert.ok(discussions.includes('<StudyFrame active="community"'));
 assert.ok(discussions.includes('id="discussions-content"'));
 assert.ok(!discussions.includes('<main id="main" className="ed-discussion-reference-page">'));
 assert.ok(studentShell.includes("{id:'community',href:'/discussions',label:'Discussions'"));
 assert.ok(studentShell.includes('<Link href="/discussions" aria-current={groups.find(group=>group.id===\'connect\')!.'),'mobile Ask destination opens discussions');
});
