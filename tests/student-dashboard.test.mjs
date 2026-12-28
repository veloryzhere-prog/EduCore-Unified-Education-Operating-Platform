import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Student home recreates the approved Filko dashboard layout using existing EduCore components',()=>{
 const home=read('src/components/study/student-home.tsx');
 const shell=read('src/components/study/studio.tsx');
 const sidebar=read('src/components/study/student-sidebar.tsx');
 const nav=read('src/components/study/student-sidebar-nav.tsx');
 const config=read('src/components/study/student-navigation.ts');
 const css=read('src/app/student-reference.css');
 for(const label of ['Scheduled','YOUR LEARNING PATH','View Progress','ec-filko-feature-card','layout="timeline"'])assert.ok(home.includes(label));
 for(const label of ['Dashboard','Learning overview','My courses','Explore courses','Study space','Classes & schedule','Digital library','My notes','Practice center','Question bank','Test series','Assignments','Test history','Flashcards','Revision','Daily practice','Previous-year resources','Mistake notebook','Saved questions','Formula sheets','NCERT resources','Daily practice','Previous-year resources','Mistake notebook','Saved questions','Formula sheets','NCERT resources','Ask & connect','My doubts','Community','Study assistant','Announcements','Events','Mentorship','Help centre','Academic records & support','More','Learning progress','Performance','Achievements','Certificates','Academic calendar','Notifications','Profile','Preferences','Account security','Downloads','Books','Store','Orders','Bookmarks'])assert.ok(config.includes("label:'"+label+"'"));
 assert.ok(shell.includes('dashboardVariant'));
 assert.ok(shell.includes('data-home-dashboard={dashboardVariant||undefined}'));
 assert.ok(shell.includes('<StudentSidebar active={active}/>'));
 assert.ok(sidebar.includes('ec-filko-sidebar-promo'));
 assert.ok(nav.includes('ec-student-nav-link-content')&&!nav.includes('initial=')&&!nav.includes('animate='));
 assert.ok(css.includes('height:calc(100svh - 56px - env(safe-area-inset-bottom))'));
 assert.ok(css.includes('overscroll-behavior-y:contain'));
 assert.ok(shell.includes('NotificationShortcut'));
 assert.ok(home.includes('<StudyCard'));
 assert.ok(home.includes('<Surface'));
 assert.ok(home.includes('<Button'));
 assert.ok(home.includes('activityMetrics'));
 assert.ok(home.includes("scopedLink('/classes'"));
 assert.ok(css.includes('.ec-campusly[data-student-shell="filko"]'));
 assert.ok(home.includes('function FeaturedLessonArt'));
 assert.ok(home.includes('<FeaturedLessonArt variant={index}/>'));
 assert.ok(!css.includes('cdn.dribbble.com/userupload/47266256'));
 assert.ok(!home.includes('StudentIllustration'));
 assert.ok(!home.includes('function CompletionChart'));
});

test('Overview progress and scheduled sessions use authenticated EduCore records',()=>{
 const data=read('src/lib/student-home-data.ts');
 const home=read('src/components/study/student-home.tsx');
 for(const relation of ["s.from('ec_enrollments')","s.from('ec_class_sessions')","s.from('ec_study_tasks')","s.from('ec_free_study_progress')"]){
  assert.ok(data.includes(relation),'missing signed-in data source '+relation);
 }
 assert.ok(data.includes("select('lesson,completed_at')"));
 assert.ok(data.includes("eq('published',true)"));
 assert.ok(data.includes("eq('user_id',user.id)"));
 for(const field of ['data?.batches','data?.classes','data?.completed','data?.completedActivity']){
  assert.ok(home.includes(field),'missing authenticated learner data field '+field);
 }
 assert.ok(home.includes('classes.map(item=>indiaDate(item.starts_at))'));
 assert.ok(home.includes('classes.filter(item=>indiaDate(item.starts_at)===key)'));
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
