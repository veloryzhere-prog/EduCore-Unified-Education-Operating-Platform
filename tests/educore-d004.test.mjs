import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {classLevels,parseClass,parseSection,resourceSections,safeResourceUrl,isResourceId} from '../src/features/student/free-resources/contracts.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('D004 class and section validation rejects malformed input and preserves all 12 classes',()=>{
 assert.deepEqual(classLevels,Array.from({length:12},(_,i)=>i+1));
 for(const c of classLevels)assert.equal(parseClass(String(c)),c);
 for(const v of [0,13,'01','1e1','11.0','11 ','','-1',null,[],true,{}])assert.equal(parseClass(v),null);
 assert.equal(resourceSections.length,8);for(const section of resourceSections)assert.equal(parseSection(section.id),section.id);
 assert.equal(parseSection('other'),null);assert.equal(isResourceId('bad'),false);
 assert.equal(safeResourceUrl('javascript:alert(1)'),null);assert.equal(safeResourceUrl('http://example.com/a'),null);assert.equal(safeResourceUrl('https://user:pass@example.com/a'),null);assert.equal(safeResourceUrl('https://example.com/a'),'https://example.com/a');
});
test('D004 free admission SQL has price guard, RLS, immutable enrollment and no institutional grants',()=>{
 const sql=read('supabase/student-free-resources.sql');
 assert.match(sql,/price_paise = 0/);
 assert.match(sql,/primary key \(batch_id,user_id\)/);
 assert.match(sql,/grant insert\(batch_id\) on public.ec_free_resource_enrollments to authenticated/);
 assert.match(sql,/user_id uuid not null default auth.uid\(\)/);
 assert.match(sql,/b.published and b.active and b.price_paise=0/);
 assert.match(sql,/e.user_id=\(select auth.uid\(\)\)/);
 for(const t of ['batches','enrollments','items','bookmarks'])assert.match(sql,new RegExp('alter table public.ec_free_resource_'+t+' enable row level security'));
 assert.doesNotMatch(sql,/insert into public.ec_(memberships|roles|enrollments|payment_orders)/i);
 assert.doesNotMatch(sql,/insert into public.ec_free_resource_items/i);
 assert.match(sql,/generate_series\(1,12\)/);
});
test('D004 verified source class enrollment and published resource filtering cannot use client-supplied user identity',()=>{
 const actions=read('src/app/my-batches/free-resources/actions.ts'),data=read('src/features/student/free-resources/data.ts');
 assert.match(actions,/await access\(\)/);assert.match(actions,/eq\('price_paise',0\)/);
 assert.match(actions,/insert\(\{batch_id:batch.id\}\)/);
 assert.match(actions,/eq\('user_id',user.id\)/);
 assert.match(actions,/code!=='23505'/);
 assert.doesNotMatch(actions,/beginPayment|checkoutConfig|createProviderOrder/);
 assert.match(data,/!view.enrolledIds.includes\(batch.id\)/);
 assert.match(data,/eq\('batch_id',batch.id\).eq\('kind',section\).eq\('published',true\)/);
 assert.match(actions,/update\(\{class_level:level\}\)/);
 assert.match(read('src/app/profile/page.tsx'),/action=\{updateStudentProfile\}/);
 assert.match(read('src/app/profile/edit/actions.ts'),/update\(\{goal,class_level:level\}\)/);
});
test('D004 empty and unavailable states are distinct; preview is guarded and production routes use real access',()=>{
 const view=read('src/features/student/free-resources/view.tsx'),qa=read('src/app/qa/free-resources/page.tsx'),page=read('src/app/my-batches/free-resources/page.tsx');
 assert.match(view,/No resources published yet/);assert.match(view,/Unable to load resources/);
 assert.match(view,/Enroll for free/);assert.match(view,/safeResourceUrl/);
 assert.match(qa,/EDUCORE_PLAYWRIGHT_PREVIEW!=='1'\)notFound/);
 assert.match(page,/access\(\)/);assert.match(page,/loadFreeResources/);
 assert.match(read('src/app/my-batches/page.tsx'),/FreeResourceEntry/);
 assert.match(read('src/app/learn/page.tsx'),/FreeResourceEntry/);
});
