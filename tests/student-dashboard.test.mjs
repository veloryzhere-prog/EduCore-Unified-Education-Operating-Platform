import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Student Overview follows the selected reference regions and seven-item shell',()=>{
 const home=read('src/components/study/student-home.tsx');
 const shell=read('src/components/study/studio.tsx');
 const referenceCss=read('src/app/student-reference.css');
 const regions=[
  'data-reference-region="dashboard-heading"',
  'data-reference-region="welcome"',
  'data-reference-region="lessons-progress"',
  'data-reference-region="schedule-calendar"',
  'data-reference-region="certificate-preview"',
  'data-reference-region="lessons-chart"',
  'data-reference-region="badges"'
 ];
 for(const region of regions)assert.ok(home.includes(region),'missing locked Overview region '+region);
 for(const label of ['Dashboard','Your subjects','Upcoming classes','Study tasks','Certificates','Lessons learned','Every milestone matters.','Explore achievements'])assert.ok(home.includes(label));
 for(const label of ['Dashboard','Lessons','My Task','Certificate','Calendar','Conversation','Setting'])assert.ok(shell.includes("label:'"+label+"'"));
 assert.ok(shell.includes('data-student-reference="true"'));
 assert.ok(shell.includes('ec-cp-upskill'));
 assert.ok(shell.includes('href="/courses"'));
 assert.ok(home.includes('StudentOverviewView'));
 assert.ok(home.includes('studentHomeData()'));
 assert.ok(home.includes('query.batch'));
 assert.ok(home.includes('query.month'));
 assert.ok(home.includes("scopedLink('/calendar'"));
 assert.ok(referenceCss.includes('.ec-campusly .ec-lt-overview'));
 assert.ok(referenceCss.includes('.ec-lt-line-chart'));
});

test('Overview progress and activity are sourced from authenticated EduCore records',()=>{
 const data=read('src/lib/student-home-data.ts');
 const home=read('src/components/study/student-home.tsx');
 for(const relation of ["s.from('ec_enrollments')","s.from('ec_class_sessions')","s.from('ec_announcements')","s.from('ec_study_tasks')","s.from('ec_free_study_progress')"]){
  assert.ok(data.includes(relation),'missing signed-in data source '+relation);
 }
 assert.ok(data.includes("select('lesson,completed_at')"));
 assert.ok(data.includes("eq('published',true)"));
 assert.ok(data.includes("eq('user_id',user.id)"));
 for(const field of ['data?.batches','data?.classes','data?.completed','data?.completedActivity']){
  assert.ok(home.includes(field),'missing authenticated learner data field '+field);
 }
 assert.ok(home.includes('timeZone:\'Asia/Kolkata\''));
 assert.ok(home.includes('data?.tasks'),'dashboard task summary uses authenticated Study Planner records');
 assert.ok(home.includes('pendingTasks.slice(0,3)'));
 assert.ok(home.includes('taskDueLabel(task.due_on,todayDate)'));
 assert.ok(!home.includes('data?.announcements'),'institution updates remain on their dedicated route');
 assert.ok(!home.includes('96.5%')&&!home.includes('70.4%'));
 assert.ok(!home.includes('studyHours')&&!home.includes('fakeXp'));
});

test('Other student surfaces keep their dedicated routes and existing server operations',()=>{
 const classes=read('src/app/classes/page.tsx');
 const progress=read('src/app/progress/page.tsx');
 const announcements=read('src/app/announcements/page.tsx');
 const calendar=read('src/app/calendar/page.tsx');
 for(const page of [classes,progress,announcements,calendar]){
  assert.ok(page.includes('<StudyFrame')||page.includes('<WorkspaceFrame'));
  assert.ok(page.includes('ec-campusly-page'));
 }
 assert.ok(classes.includes('classAction'));
 assert.ok(classes.includes('op" value="reschedule"'));
 assert.ok(classes.includes('op" value="assign"'));
 assert.ok(classes.includes('op" value="publish"'));
 assert.ok(calendar.includes("eq('published',true)"));
 assert.ok(progress.includes('studentHomeData()'));
 assert.ok(progress.includes('completedActivity'));
 assert.ok(announcements.includes('studentHomeData()'));
 assert.ok(announcements.includes('data?.announcementsUnavailable'));
});
