import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Student home is rebuilt with the approved Filko dashboard hierarchy',()=>{
 const home=read('src/components/study/student-home.tsx');
 const shell=read('src/components/study/studio.tsx');
 const sidebar=read('src/features/student/shell/student-shell.tsx');
 const nav=read('src/features/student/shell/student-shell.tsx');
 const css=read('src/app/campusly-student.css');
 for(const marker of ['ec-filko-dashboard','ec-filko-hero','ec-filko-feature-card','ec-filko-module','ec-filko-scheduled','data-reference-region="welcome"','data-reference-region="lessons-progress"','data-reference-region="schedule-calendar"']){
  assert.ok(home.includes(marker),'missing Filko dashboard section '+marker);
 }
 assert.ok(home.includes('StudentOverviewView'));
 assert.ok(home.includes('studentHomeData()'));
 assert.ok(shell.includes('ec-campusly'));
 assert.ok(shell.includes('<StudentShell active={active}'));
 assert.ok(sidebar.includes('studentShellGroups.map')&&sidebar.includes('visibleStudentRoutes(section.id)')&&read('src/features/student/shell/route-manifest.mjs').includes('studentShellRoutes.filter'));
 assert.ok(sidebar.includes('ec2-sidebar-bottom')&&sidebar.includes('href="/help"'));
 assert.ok(nav.includes('ec2-nav-children')&&nav.includes("aria-current={route?.id===item.id?'page':undefined}"));
  assert.ok(!nav.includes('initial=')&&!nav.includes('animate='));
 assert.ok(read('src/features/student/shell/student-shell.tsx').includes('ec2-mobile-dock'));
 assert.ok(css.includes('--accent:#8b672f'));
 assert.ok(css.includes('.ec-campusly .sb'));
 assert.ok(css.includes('.ec-campusly .ct'));
 const referenceCss=read('src/app/student-reference.css');
 assert.ok(referenceCss.includes('.ec-campusly[data-student-shell="filko"]'));
 assert.ok(referenceCss.includes('.ec-filko-feature-art'));
 assert.ok(referenceCss.includes('.ec-filko-module'));
 assert.ok(referenceCss.includes('prefers-reduced-motion'));
});

test('Student home continues to use authenticated records and preserves batch context',()=>{
 const home=read('src/components/study/student-home.tsx');
 const route=read('src/app/home/page.tsx');
 const data=read('src/lib/student-home-data.ts');
 for(const marker of ['studentHomeData()','data-reference-region="schedule-calendar"',"scopedLink('/classes'",'href="/progress"']){
  assert.ok(home.includes(marker),'missing dashboard record or context '+marker);
 }
 assert.ok(route.includes('query={await searchParams}'),'home route forwards the requested batch and organization context');
 assert.ok(home.includes('selectedCourse(batches,query)'),'dashboard resolves only a permitted course from the request context');
 for(const relation of ["s.from('ec_enrollments')","s.from('ec_class_sessions')","s.from('ec_study_tasks')","s.from('ec_free_study_progress')","s.from('ec_announcements')",".eq('published',true)",".eq('user_id',user.id)"]){
  assert.ok(data.includes(relation),'missing authorized learner relation '+relation);
 }
});

test('Course discovery and admission retain published records and server actions',()=>{
 const listing=read('src/app/courses/page.tsx');
 const detail=read('src/app/courses/[id]/page.tsx');
 assert.ok(listing.includes('getListings(goal)'));
 assert.ok(detail.includes("s.from('ec_catalog_listings')"));
 assert.ok(detail.includes("eq('published',true)"));
 assert.ok(detail.includes('admissionAction'));
 assert.ok(detail.includes('ActionButton'));
 assert.ok(detail.includes('No payment or enrolment is created'));
});

test('Batch discovery and enrolment retain institutional access and payment safeguards',()=>{
 const listing=read('src/app/batches/page.tsx');
 const detail=read('src/app/batches/[slug]/page.tsx');
 assert.ok(listing.includes("s.from('ec_batch_listings')"));
 assert.ok(detail.includes("s.from('ec_enrollments')"));
 assert.ok(detail.includes("eq('status','active')"));
 assert.ok(detail.includes('checkoutConfig()'));
 assert.ok(detail.includes('beginPayment'));
});

test('My courses and lesson routes preserve account-scoped learning operations',()=>{
 const enrolled=read('src/app/my-batches/page.tsx');
 const account=read('src/components/study/account-learning.tsx');
 const lesson=read('src/app/study/[lesson]/page.tsx');
 assert.ok(enrolled.includes('studentHomeData()'));
 assert.ok(enrolled.includes('data.batches.map')&&enrolled.includes("scopedLink('/learning',batch.org_id,batch.id)")&&enrolled.includes('FreeResourceEntry'));
 assert.ok(account.includes('data.batches'));
 assert.ok(lesson.includes("redirect('/learning?org="));
 assert.ok(lesson.includes('Lesson not currently published')&&!lesson.includes('<Check '));
 assert.ok(lesson.includes('/my-batches/free-resources')&&lesson.includes('Existing progress records are preserved'));
});
