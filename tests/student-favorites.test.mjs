import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validFavorite,favoriteFilter,favoriteCategory} from '../src/features/student/favorites/contracts.mjs';
import {resolveStudentShellRoute} from '../src/features/student/shell/route-manifest.mjs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('favorites classify all supported items and reject malformed input',()=>{
 const id='12345678-1234-1234-1234-123456789abc';
 for(const kind of ['course','batch','enrolled','free-batch','note','resource','practice'])assert.equal(validFavorite(kind,id),true);
 assert.equal(validFavorite('admin',id),false);
 assert.equal(validFavorite('course','../../profile'),false);
 assert.equal(favoriteCategory('resource','notes'),'notes');
 assert.equal(favoriteCategory('free-batch'),'courses');
 assert.equal(favoriteCategory('practice'),'practice');
 assert.equal(favoriteFilter('bad'),'all');
 assert.equal(favoriteFilter('notes'),'notes');
});
test('favorites use account-scoped rows and preserve native bookmark sources',()=>{
 const sql=read('supabase/student-favorites.sql');
 assert.match(sql,/enable row level security/);
 assert.match(sql,/primary key \(user_id,kind,item_id\)/);
 assert.match(sql,/grant insert\(kind,item_id\)/);
 assert.match(sql,/user_id=\(select auth.uid\(\)\)/);
 const source=read('src/features/student/favorites/data.ts');
 assert.match(source,/ec_free_resource_bookmarks/);
 assert.match(source,/ec_practice_saved/);
 assert.match(source,/eq\('user_id',userId\)/);
 assert.match(read('src/features/student/favorites/actions.ts'),/auth.getUser/);
});
test('favorites link from dashboard, courses, resources and private notes',()=>{
 assert.match(read('src/features/student/release/dashboard.tsx'),/href="\/bookmarks">Favorites/);
 assert.match(read('src/app/courses/page.tsx'),/kind="course"/);
 assert.match(read('src/features/student/free-resources/view.tsx'),/kind="resource"/);
 assert.match(read('src/components/study/student-notebook.tsx'),/kind="note"/);
 assert.ok(read("src/components/study/student-notebook.tsx").includes("accountId?legacyKey+':'+accountId"));
 assert.equal(resolveStudentShellRoute('/favorites')?.id,'bookmarks');
});
