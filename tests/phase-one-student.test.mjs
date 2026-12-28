import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Student home is a new V2 composition rather than the retired Phase 1 layout',()=>{
 const home=read('src/components/study/student-home.tsx');
 const shell=read('src/components/study/studio.tsx');
 const css=read('src/app/educore-v2.css');
 assert.ok(home.includes('ec-v2-dashboard'));
 assert.ok(home.includes('ec-v2-hero'));
 assert.ok(home.includes('ec-v2-course-stack'));
 assert.ok(home.includes('ec-v2-calendar-grid'));
 assert.ok(home.includes('ec-v2-agenda-item'));
 assert.ok(!home.includes('ed-dashboard-reference-header'));
 assert.ok(!home.includes('p1-next-session'));
 assert.ok(shell.includes('ec-v2-shell'));
 assert.ok(shell.includes('ec-v2-sidebar'));
 assert.ok(shell.includes('ec-v2-mobile-nav'));
 assert.ok(!shell.includes('PersistentRail'));
 assert.ok(css.includes('--ev-ember'));
 assert.ok(css.includes('.ec-v2-hero'));
 assert.ok(css.includes('.ec-v2-dashboard-grid'));
 assert.ok(css.includes('prefers-reduced-motion'));
});

test('Student home continues to use real records and preserves batch and month context',()=>{
 const home=read('src/components/study/student-home.tsx');
 const data=read('src/lib/student-home-data.ts');
 for(const marker of ['studentHomeData()','query.batch','query.month','name="batch"','scopedLink(\'/learning\'','scopedLink(\'/classes\'','data?.announcements','data?.tasks']){
  assert.ok(home.includes(marker),'missing dashboard data contract: '+marker);
 }
 for(const relation of ["s.from('ec_enrollments')","s.from('ec_class_sessions')","s.from('ec_study_tasks')","s.from('ec_free_study_progress')","s.from('ec_announcements')",".eq('published',true)",".eq('user_id',user.id)"]){
  assert.ok(data.includes(relation),'missing authorized learner source: '+relation);
 }
});

test('Course discovery and admission are rebuilt while keeping published records and server actions',()=>{
 const listing=read('src/app/courses/page.tsx');
 const detail=read('src/app/courses/[id]/page.tsx');
 assert.ok(listing.includes('getListings(goal)'));
 assert.ok(listing.includes('ec-v2-catalog-grid'));
 assert.ok(listing.includes('filtered.length'));
 assert.ok(detail.includes("s.from('ec_catalog_listings')"));
 assert.ok(detail.includes(".eq('published',true)"));
 assert.ok(detail.includes('admissionAction'));
 assert.ok(detail.includes('ActionButton'));
 assert.ok(detail.includes('No payment or enrolment is created'));
 assert.ok(detail.includes('ec-v2-admission-aside'));
});

test('Batch discovery and enrolment keep institutional access and payment safeguards',()=>{
 const listing=read('src/app/batches/page.tsx');
 const detail=read('src/app/batches/[slug]/page.tsx');
 assert.ok(listing.includes("s.from('ec_batch_listings')"));
 assert.ok(listing.includes(".eq('published',true)"));
 assert.ok(listing.includes('ec-v2-batch-grid'));
 assert.ok(detail.includes("s.from('ec_enrollments')"));
 assert.ok(detail.includes(".eq('status','active')"));
 assert.ok(detail.includes('checkoutConfig()'));
 assert.ok(detail.includes('beginPayment'));
 assert.ok(detail.includes('provider-confirmed payment'));
 assert.ok(detail.includes('ec-v2-enrolment-aside'));
});

test('My courses, lesson reader and course workspace use the new visual system',()=>{
 const enrolled=read('src/app/my-batches/page.tsx');
 const account=read('src/components/study/account-learning.tsx');
 const learning=read('src/app/learning/page.tsx');
 const lesson=read('src/app/study/[lesson]/page.tsx');
 assert.ok(enrolled.includes('studentHomeData()'));
 assert.ok(enrolled.includes('EnrolledBatches'));
 assert.ok(enrolled.includes('ec-v2-my-courses'));
 assert.ok(account.includes('ec-v2-enrolment-grid'));
 assert.ok(learning.includes('academicContext(q)'));
 assert.ok(learning.includes("supabase.from('ec_learning_completion')"));
 assert.ok(learning.includes("className=\"ec-v2-course-workspace\""));
 assert.ok(learning.includes('learningAction'));
 assert.ok(lesson.includes("redirect('/learning?org="));
 assert.ok(lesson.includes('<Check'));
 assert.ok(lesson.includes('ec-v2-reader-paper'));
});
