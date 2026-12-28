import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('personal notebook sync is authenticated, account-scoped and falls back safely',()=>{
 const page=read('src/app/my-notes/page.tsx');
 const loader=read('src/lib/personal-notes.ts');
 const actions=read('src/app/my-notes/actions.ts');
 const component=read('src/components/study/student-notebook.tsx');
 const sql=read('supabase/personal-notes.sql');
 assert.ok(page.includes('loadPersonalNotes()')&&page.includes('cloudAvailable={session.signedIn&&cloud.available}'));
 assert.ok(loader.startsWith("import 'server-only'")&&loader.includes("from('ec_personal_notes')")&&loader.includes(".eq('user_id',user.id)"));
 assert.ok(actions.includes('await supabase.auth.getUser()')&&actions.includes("from('ec_personal_notes').upsert"));
 assert.ok(actions.includes("from('ec_personal_notes').delete()")&&actions.includes(".eq('user_id',user.id)"));
 assert.ok(actions.includes('return {ok:!error};'),'deleting a not-yet-synced local note is idempotent');
 assert.ok(actions.includes('input.length>200')&&actions.includes('note.body.length<=30000'));
 assert.ok(sql.includes('enable row level security')&&sql.includes('revoke all on public.ec_personal_notes from public,anon,authenticated'));
 assert.ok(sql.includes('using(user_id=(select auth.uid()))')&&sql.includes('with check(user_id=(select auth.uid()))'));
 assert.ok(component.includes('writeLocal(key,notes)')&&component.includes('syncPersonalNotes(notes)'));
 assert.ok(component.includes('Sync unavailable — device copy retained')&&component.includes('initialNotes'));
 assert.ok(!actions.includes('SUPABASE_SERVICE_ROLE_KEY')&&!actions.includes('admin.auth'));
});

test('personal notebook preserves local mode when database migration is unavailable',()=>{
 const qa=read('src/app/qa/notebook/page.tsx');
 const component=read('src/components/study/student-notebook.tsx');
 assert.ok(qa.includes('StudentNotebook cloudAvailable={false} initialNotes={[]}'));
 assert.ok(component.includes('Saved on this device')&&component.includes('Account sync is not enabled for this installation yet'));
 assert.ok(component.includes('syncPersonalNotes')&&component.includes('deletePersonalNote'));
});
