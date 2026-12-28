import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
const read=path=>readFileSync(path,'utf8');
test('every trust policy has substantive sections and a public route',()=>{
 const source=read('src/lib/trust-content.ts');
 const slugs=['privacy','terms','refund-policy','cancellation-policy','cookie-policy','accessibility','academic-integrity','community-guidelines','child-safety','grievance'];
 assert.equal(slugs.length,10);
 const sections=[...source.matchAll(/^\s*\['([^']+)','([^']+)'\]/gm)];
 assert.ok(sections.length>=30,'trust policy content should have at least three sections per page');
 assert.ok(sections.every(([,title,body])=>title.length>0&&body.length>40),'each policy section must contain substantive copy');
 for(const slug of slugs){
  assert.ok(source.includes(slug+':{'),slug+' policy definition missing');
  assert.ok(existsSync('src/app/'+slug+'/page.tsx'),slug+' route missing');
 }
 const sitemap=read('src/app/sitemap.ts');
 assert.ok(sitemap.includes("from '@/lib/trust-content'"),'sitemap is derived from the verified public route registry');
 const registry=read('src/lib/trust-content.ts');
 assert.ok(registry.includes('...trustLinks'),'public trust pages are included in the sitemap source');

});
test('sitemap excludes private teacher, parent and administrative routes',()=>{
 const sitemap=read('src/app/sitemap.ts');
 assert.doesNotMatch(sitemap,/teacher|parent|admin|institution-workspaces|orders|profile|checkout/);
});
test('role-aware workspaces and access actions are wired to authorization',()=>{
 for(const path of ['src/app/teacher/page.tsx','src/app/teacher/attendance/actions.ts','src/app/admin/guardians/actions.ts','src/components/academic/parent-workspace.tsx','src/components/academic/attendance-page.tsx'])assert.match(read(path),/instituteAccess/);
 const migration=read('supabase/institute-operations.sql');
 assert.match(migration,/enable row level security/);
 assert.match(migration,/revoke all on public.ec_attendance from public,anon,authenticated/);
 assert.match(migration,/can_manage_learning_batch/);
 assert.match(migration,/revoked_at is null/);
 assert.ok(existsSync('supabase/tests/institute-operations-transaction.sql'));
});
