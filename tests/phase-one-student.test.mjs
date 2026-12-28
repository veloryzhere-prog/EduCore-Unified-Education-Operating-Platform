import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Phase 1 restores the interface without a global hide rule or gradient patchwork',()=>{
 const shared=read('src/app/platform-design-system.css');
 const phase=read('src/app/phase-one.css');
 const layout=read('src/app/layout.tsx');
 assert.ok(!shared.includes('body > *'));
 assert.ok(!shared.includes('display: none !important'));
 assert.ok(layout.includes("import './phase-one.css';"));
 assert.ok(phase.includes('.phase-one-shell .studio-dashboard-frame'));
 assert.ok(phase.includes('.p1-dashboard-grid'));
 assert.ok(phase.includes('.p1-course-grid'));
 assert.ok(phase.includes('.p1-batch-grid'));
 assert.ok(phase.includes('.p1-lesson-workspace'));
 assert.ok(phase.includes('.p1-detail-grid'));
 assert.doesNotMatch(phase,/linear-gradient\s*\(/i);
 assert.ok(phase.includes('prefers-reduced-motion'));
});

test('Student home uses real learner records and preserves contextual batch switching',()=>{
 const home=read('src/components/study/student-home.tsx');
 const data=read('src/lib/student-home-data.ts');
 const shell=read('src/components/study/studio.tsx');
 for(const marker of ['ed-dashboard-reference-header','ed-dashboard-reference-activity-grid','ed-dashboard-reference-course','ed-dashboard-reference-calendar-grid','ed-dashboard-reference-resource','name="batch"','query.batch','query.month']){
  assert.ok(home.includes(marker),'missing student home contract: '+marker);
 }
 for(const relation of ["s.from('ec_enrollments')","s.from('ec_class_sessions')","s.from('ec_study_tasks')","s.from('ec_free_study_progress')","s.from('ec_announcements')",".eq('published',true)",".eq('user_id',user.id)"]){
  assert.ok(data.includes(relation),'missing authorised learner data source: '+relation);
 }
 assert.ok(shell.includes('<PersistentRail>'));
 assert.ok(shell.includes('<NavGroups active={active}'));
 assert.ok(shell.includes('studio-dashboard-mobile-nav'));
});

test('Course discovery and admission are backed by published records and server actions',()=>{
 const listing=read('src/app/courses/page.tsx');
 const detail=read('src/app/courses/[id]/page.tsx');
 assert.ok(listing.includes('getListings(goal)'));
 assert.ok(listing.includes('filtered.length'));
 assert.ok(listing.includes("href={'/courses/'+item.id}"));
 assert.ok(detail.includes("s.from('ec_catalog_listings')"));
 assert.ok(detail.includes(".eq('published',true)"));
 assert.ok(detail.includes('admissionAction'));
 assert.ok(detail.includes('ActionButton'));
 assert.ok(detail.includes('No payment or enrolment is created'));
});

test('Batch discovery and enrolment preserve publication, access and payment gates',()=>{
 const listing=read('src/app/batches/page.tsx');
 const detail=read('src/app/batches/[slug]/page.tsx');
 assert.ok(listing.includes("s.from('ec_batch_listings')"));
 assert.ok(listing.includes(".eq('published',true)"));
 assert.ok(listing.includes("price_paise"));
 assert.ok(detail.includes("s.from('ec_enrollments')"));
 assert.ok(detail.includes(".eq('status','active')"));
 assert.ok(detail.includes('checkoutConfig()'));
 assert.ok(detail.includes('beginPayment'));
 assert.ok(detail.includes('provider-confirmed payment'));
});

test('Enrolled courses and learning lessons retain scoped student operations',()=>{
 const enrolled=read('src/app/my-batches/page.tsx');
 const learning=read('src/app/learning/page.tsx');
 const lesson=read('src/app/study/[lesson]/page.tsx');
 assert.ok(enrolled.includes('studentHomeData()'));
 assert.ok(enrolled.includes('EnrolledBatches'));
 assert.ok(learning.includes('academicContext(q)'));
 assert.ok(learning.includes("supabase.from('ec_learning_completion')"));
 assert.ok(learning.includes(".eq('user_id',user.id)"));
 assert.ok(learning.includes('learningAction'));
 assert.ok(lesson.includes('redirect(\'/learning?org='));
 assert.ok(lesson.includes('<Check'));
 assert.ok(lesson.includes('uiSession()'));
});
