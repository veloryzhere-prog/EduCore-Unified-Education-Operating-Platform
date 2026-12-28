import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('student overview uses Campusly structure, not the retired oversized hero composition',()=>{
 const home=read('src/components/study/student-home.tsx');
 const shell=read('src/components/study/studio.tsx');
 for(const marker of ['ec-cp-dashboard','className="ph"','className="g g4"','ec-cp-agenda','ec-cp-mini-cal','ec-cp-course-table','ec-cp-task-list','ec-cp-announcements','ec-cp-action-grid']){
  assert.ok(home.includes(marker),'missing Campusly dashboard structure: '+marker);
 }
 assert.ok(home.includes('Upcoming classes'));
 assert.ok(home.includes('Your courses'));
 assert.ok(home.includes('Study tasks'));
 assert.ok(home.includes('Announcements'));
 assert.ok(home.includes('studentHomeData()'));
 assert.ok(home.includes('query.batch'));
 assert.ok(home.includes('query.month'));
 assert.ok(home.includes('scopedLink(\'/learning\''));
 assert.ok(home.includes('scopedLink(\'/classes\''));
 assert.ok(shell.includes('ec-campusly'));
 assert.ok(!home.includes('ec-v2-hero'));
 assert.ok(!home.includes('ec-v2-dashboard-grid'));
 assert.ok(!home.includes('Good morning, Ana'));
});

test('student overview shows only authenticated enrolment, schedule, tasks and announcement records',()=>{
 const data=read('src/lib/student-home-data.ts');
 const home=read('src/components/study/student-home.tsx');
 for(const relation of ["s.from('ec_enrollments')","s.from('ec_class_sessions')","s.from('ec_announcements')","s.from('ec_study_tasks')","s.from('ec_free_study_progress')"]){
  assert.ok(data.includes(relation),'missing signed-in data source '+relation);
 }
 assert.ok(data.includes(".eq('published',true)"));
 assert.ok(data.includes(".eq('user_id',user.id)"));
 for(const field of ['data?.batches','data?.classes','data?.tasks','data?.announcements','data?.completed']){
  assert.ok(home.includes(field),'missing live student data field '+field);
 }
 assert.ok(home.includes('timeZone:\'Asia/Kolkata\''));
 assert.ok(!home.includes('96.5%'));
 assert.ok(!home.includes('70.4%'));
 assert.ok(!home.includes('studyHours'));
 assert.ok(!home.includes('126'));
});

test('class schedule, progress and announcements use the same Campusly portal shell',()=>{
 const classes=read('src/app/classes/page.tsx');
 const progress=read('src/app/progress/page.tsx');
 const announcements=read('src/app/announcements/page.tsx');
 const calendar=read('src/app/calendar/page.tsx');
 for(const page of [classes,progress,announcements,calendar]){
  assert.ok(page.includes('<StudyFrame')||page.includes('<WorkspaceFrame'),'page uses shared role-aware workspace shell');
  assert.ok(page.includes('ec-campusly-page'),'page uses Campusly page canvas');
 }
 assert.ok(classes.includes('classAction'));
 assert.ok(classes.includes('op" value="reschedule"'));
 assert.ok(classes.includes('op" value="assign"'));
 assert.ok(classes.includes('op" value="publish"'));
 assert.ok(calendar.includes("eq('published',true)"));
 assert.ok(calendar.includes("eq('org_id',org.id)"));
 assert.ok(progress.includes('studentHomeData()'));
 assert.ok(progress.includes('data?.completed'));
 assert.ok(announcements.includes('studentHomeData()'));
 assert.ok(announcements.includes('data?.announcementsUnavailable'));
});
