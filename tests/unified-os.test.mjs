import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {primaryOS,workspaceEntries,academicOrganization,academicBatchScope,selectAcademicBatch,academicHome,scopedLink} from '../src/lib/os-registry.mjs';
const orgs=[{id:'a',roles:['student','teacher']},{id:'b',roles:['parent']},{id:'c',roles:['owner']},{id:'d',roles:['finance']}];
const rows=[{id:'assigned',title:'Assigned',status:'active'},{id:'enrolled',title:'Enrolled',status:'active'},{id:'other',title:'Other',status:'active'},{id:'inactive',title:'Inactive',status:'archived'}];
test('launcher keeps four primary OSes and only assigned organization roles',()=>{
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
 assert.equal(academicHome(['teacher','student'],false,'a'),'/student?org=a');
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
test('six academic pages use common server resolver and student route is explicit',()=>{
 for(const route of ['learning','classes','assessments','discussions','calendar','whiteboard']){
  const p=readFileSync('src/app/'+route+'/page.tsx','utf8');assert.match(p,/await academicContext\(q\)/);assert.match(p,/WorkspaceFrame/);
 }
 assert.ok(existsSync('src/app/student/page.tsx'));
 assert.match(readFileSync('src/app/student/page.tsx','utf8'),/await access\(\)/);
 assert.match(readFileSync('src/app/auth/continue/page.tsx','utf8'),/redirect\('\/workspaces'\)/);
 assert.match(readFileSync('src/app/home/page.tsx','utf8'),/session.signedIn&&q.demo!=='1'/);
});
