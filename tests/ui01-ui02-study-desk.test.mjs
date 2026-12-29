import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const css=read('src/features/student/study-desk/styles.css');
test('Study Desk scoped stylesheet is installed after legacy CSS and covers reduced motion and narrow screens',()=>{
 const layout=read('src/app/layout.tsx');
 assert.ok(layout.indexOf("student/study-desk/styles.css")>layout.indexOf("student/release/styles.css"));
 for(const token of ['--desk-ink','--desk-yellow','--desk-lavender','--desk-shadow'])assert.ok(css.includes(token));
 assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/max-width:350px/);
 assert.doesNotMatch(css,/\.ec-public-(?:hero|main|pathways|footer)/);
});
test('Recreated dashboard and learning hub use actual records instead of the archived sample lesson array',()=>{
 const home=read('src/features/student/release/dashboard.tsx'),learn=read('src/components/study/student-learn-hub.tsx');
 assert.match(home,/resources.preferredClass/);assert.match(home,/resources.enrolledIds/);assert.match(home,/accountSourceReady/);
 assert.match(home,/data-dashboard-layout="compact"/);assert.match(learn,/ec-play-tool-grid/);
 assert.doesNotMatch(learn,/study\/lessons|nextLesson|studyLessons/);
 assert.match(read('src/app/learn/page.tsx'),/freeResource=\{<FreeResourceEntry\/>\}/);
});
test('Catalogues and class resources keep secure enrollment and published content contracts',()=>{
 const catalogue=read('src/app/courses/page.tsx'),batch=read('src/app/my-batches/page.tsx'),library=read('src/features/student/account/resources.tsx');
 assert.match(catalogue,/getListings\(goal\)/);assert.match(catalogue,/if\(!session.signedIn\)return <PublicCatalogueFrame>/);
 assert.match(batch,/scopedLink\('\/learning',batch.org_id,batch.id\)/);
 assert.match(library,/await access\(\)/);assert.match(library,/loadFreeResources\(w.supabase,w.user.id/);
 assert.match(library,/if\(mode==='library'\)return <StudyFrame/);
});
test('Notebook mobile editor preserves save and deletion and avoids nested main',()=>{
 const note=read('src/components/study/student-notebook.tsx');
 for(const key of ['setMobileEditor(true)','setMobileEditor(false)','syncPersonalNotes(notes)','deletePersonalNote(current.id)','writeLocal(key,notes)'])assert.ok(note.includes(key),key);
 assert.doesNotMatch(note,/<main\b/);
});
