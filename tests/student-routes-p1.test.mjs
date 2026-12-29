import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('P1 My Courses is an enrolment workspace built only from account-scoped records',()=>{
 const route=read('src/app/my-batches/page.tsx');
 const component=read('src/components/study/account-learning.tsx');
 const css=read('src/app/student-page-refinements.css');
 assert.ok(route.includes('studentHomeData()')&&route.includes('data?.batches.length'));
 assert.ok(route.includes('data.batches.map')&&route.includes('data.sources?.courses')&&route.includes('FreeResourceEntry'));
 assert.ok(route.includes("scopedLink('/learning',batch.org_id,batch.id)")&&route.includes("scopedLink('/classes',batch.org_id,batch.id)")&&route.includes("scopedLink('/calendar',batch.org_id,batch.id)"));
 assert.ok(component.includes('ec-filko-course-grid')&&component.includes('data.classes.filter'));
 assert.ok(component.includes('export function EnrolledCoursesEmpty')&&component.includes('Course records are unavailable'));
 assert.ok(component.includes("scopedLink('/learning'")&&component.includes("scopedLink('/classes'")&&component.includes("scopedLink('/calendar'"));
 assert.ok(component.includes('No upcoming class scheduled'));
 assert.ok(!component.includes('ec-cp-course-table')&&!component.includes('completion percentage')&&!component.includes('fake'));
 assert.ok(css.includes('.ec-filko-course-grid{display:grid;grid-template-columns:repeat(2'));
 assert.ok(css.includes('@media(max-width:850px)')&&css.includes('prefers-reduced-motion'));
});

test('P1 Digital Library supports real search/filter behaviour and labels preview content honestly',()=>{
 const page=read('src/app/library/page.tsx');
 const view=read('src/components/study/student-library-page.tsx');
 const css=read('src/app/student-page-refinements.css');
 assert.ok(page.includes('AccountResources')); const live=read('src/features/student/account/resources.tsx'); assert.ok(live.includes('loadFreeResources')&&live.includes('name="q"')&&live.includes('name="subject"')); assert.ok(read('src/features/student/free-resources/data.ts').includes("eq('published',true)"));
 assert.ok(view.includes('books.filter')&&view.includes('lessons.filter'));
 assert.ok(view.includes('name="q"')&&view.includes('subject='));
 assert.ok(view.includes('Sample collection'));
 assert.ok(view.includes('not publisher-issued eBooks, licensed past papers or institution-uploaded material'));
 assert.ok(view.includes('EDUCORE SAMPLE MODULE'));
 assert.ok(view.includes('coverImages[book.subject]'));
 assert.ok(view.includes('export async function StudentLibraryView')&&view.includes('baseHref=preview?'));
 const qa=read('src/app/qa/student-library/page.tsx');
 assert.ok(qa.includes("process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1'")&&qa.includes('searchParams={searchParams}'));
 assert.ok(css.includes('.ec-pw-library-source-note'));
});
