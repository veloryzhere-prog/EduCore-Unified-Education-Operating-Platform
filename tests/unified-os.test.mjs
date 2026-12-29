import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {primaryOS,workspaceEntries,academicOrganization,academicBatchScope,selectAcademicBatch,academicHome,scopedLink} from '../src/lib/os-registry.mjs';
const orgs=[{id:'a',roles:['student','teacher']},{id:'b',roles:['parent']},{id:'c',roles:['owner']},{id:'d',roles:['finance']}];
const rows=[{id:'assigned',title:'Assigned',status:'active'},{id:'enrolled',title:'Enrolled',status:'active'},{id:'other',title:'Other',status:'active'},{id:'inactive',title:'Inactive',status:'archived'}];
test('internal OS registry keeps four primary OSes and only assigned organization roles',()=>{
 assert.deepEqual([...primaryOS],['student','teacher','parent','admin']);
 assert.deepEqual(workspaceEntries(orgs,'aal1').map(e=>[e.org,e.role,e.verificationRequired]),[['a','student',true],['a','teacher',true],['b','parent',false],['c','admin',true]]);
 assert.equal(workspaceEntries(orgs,'aal2').some(x=>x.verificationRequired),false);
 assert.deepEqual(workspaceEntries([],'aal1'),[]);
});
test('explicit foreign org, parent-only and finance-only cannot resolve academic scope',()=>{
 assert.equal(academicOrganization(orgs,'outside'),undefined);
 assert.equal(academicOrganization(orgs,'b'),undefined);
 assert.equal(academicOrganization(orgs,'d'),undefined);
 assert.equal(academicOrganization(orgs,'c').id,'c');
});
test('batch scope intersects authorized assignment or active enrollment; dual role per batch',()=>{
 const actual=academicBatchScope({roles:['student','teacher'],assigned:['assigned'],enrolled:['enrolled','inactive'],batches:rows});
 assert.deepEqual(actual.map(x=>[x.id,x.canManage,x.canStudy]),[['assigned',true,false],['enrolled',false,true]]);
 assert.equal(selectAcademicBatch(actual,'other'),undefined);
 assert.equal(selectAcademicBatch(actual,undefined).id,'assigned');
 assert.equal(academicHome(['teacher','student'],true,'a'),'/teacher?org=a');
 assert.equal(academicHome(['teacher','student'],false,'a'),'/home');
 assert.equal(academicHome(['teacher'],false,'a'),'/teacher?org=a');
});
test('revoked assignment or enrollment disappears; non-academic roles cannot use supplied ids',()=>{
 for(const roles of [['student'],['teacher'],['parent'],['finance']])assert.deepEqual(academicBatchScope({roles,assigned:[],enrolled:[],batches:rows}),[]);
 assert.deepEqual(academicBatchScope({roles:['parent'],assigned:['assigned'],enrolled:['enrolled'],batches:rows}),[]);
 assert.equal(academicBatchScope({roles:['admin'],assigned:[],enrolled:[],batches:rows}).length,rows.length);
});
test('scope URL preserves organization, batch and hash without query injection',()=>{
 assert.equal(scopedLink('/admin#courses','a','b'),'/admin?org=a&batch=b#courses');
 assert.equal(scopedLink('/learning','a&batch=evil','b'),'/learning?org=a%26batch%3Devil&batch=b');
});
test('academic pages share server authorization; legacy aliases and auth continuation preserve safe routing',()=>{
 for(const route of ['learning','classes','assessments','discussions','calendar','whiteboard']){
  const p=readFileSync('src/app/'+route+'/page.tsx','utf8');assert.match(p,/await academicContext\(q\)/);assert.match(p,/WorkspaceFrame/);
 }
 const home=readFileSync('src/app/home/page.tsx','utf8');
 const study=readFileSync('src/app/study/page.tsx','utf8');
 assert.match(home,/StudentHome/);
 assert.match(study,/StudentPlanner/);
 assert.doesNotMatch(home,/redirect\(/);
 assert.doesNotMatch(study,/redirect\(/);
 const legacyStudent=readFileSync('src/app/student/page.tsx','utf8');
 assert.match(legacyStudent,/redirect\('\/home/,'legacy student route preserves its home destination');
 const workspaces=readFileSync('src/app/workspaces/page.tsx','utf8');
 assert.match(workspaces,/await access\(\)/);
 assert.match(workspaces,/entry\.verificationRequired\?'\/security\?next='/);
 assert.match(workspaces,/org\.roles\.includes\('finance'\)/);
 assert.match(workspaces,/href="\/home"/);
 assert.match(workspaces,/workspaceEntries\(organizations,aal\)/,'workspaces is a real role-aware selector');
 assert.match(workspaces,/redirect\('\/home\?'/,'legacy planner query is preserved');
 assert.doesNotMatch(workspaces,/if\(!organizations\.length\).*redirect/,'workspace selector does not discard assigned-role users');
 const institution=readFileSync('src/app/institution-workspaces/page.tsx','utf8');
 assert.match(institution,/redirect\('\/workspaces'/,'legacy institution workspace path forwards to selector');
 const continuation=readFileSync('src/app/auth/continue/page.tsx','utf8');
 assert.match(continuation,/safeNextPath\(q\.next\)/,'continuation sanitizes the requested internal destination');
 assert.match(continuation,/await supabase\.auth\.getUser\(\)/,'continuation validates the Supabase session on the server');
 assert.match(continuation,/if\(error\|\|!user\)redirect\('\/auth\?next=/,'signed-out visitors return to authentication');
 assert.doesNotMatch(continuation,/phone_confirmed_at|verifyMobile/,'authenticated sessions are not held behind a phone-code gate');
 assert.match(continuation,/redirect\(next\)/,'verified users return to their requested destination');
 assert.match(readFileSync('src/lib/student-home-data.ts','utf8'),/if\(!session.signedIn\)return null/);
 const studio=readFileSync('src/components/study/studio.tsx','utf8');
 assert.match(studio,/workspace\?\.organizations\.some\(org=>org\.roles\.some\(role=>\['owner','admin','teacher','parent','finance'\]\.includes\(role\)\)\)/);
 assert.match(studio,/showWorkspaces={showWorkspaces}/);
 assert.match(readFileSync('src/features/student/shell/student-shell.tsx','utf8'),/showWorkspaces&&<Link href="\/workspaces"/);
});
