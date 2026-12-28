import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canonicalPath,requiresAuthentication,legacyDestination,isPublicCatalogue,crawlerDisallow} from '../src/lib/route-policy.mjs';
import {defaultSignInDestination,workspaceEntries} from '../src/lib/os-registry.mjs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('public catalogue discovery is narrowly scoped',()=>{
 for(const path of ['/courses','/batches','/batches/jee-main','/courses/12345678-1111-2222-3333-123456789abc','/courses/']){assert.equal(isPublicCatalogue(path),true,path);assert.equal(requiresAuthentication(path),false,path);}
 for(const path of ['/courses/private/settings','/batches/private/settings','/courses/admin'])assert.equal(requiresAuthentication(path),true,path);
});
test('student navigation destinations remain distinct, guarded unless public',()=>{
 const nav=read('src/components/study/student-navigation.ts');
 const paths=[...nav.matchAll(/href:'([^']+)'/g)].map(m=>m[1]);
 assert.ok(paths.length>=40);
 for(const path of paths){
  assert.equal(legacyDestination(path),null,path);
  assert.equal(requiresAuthentication(path),!['/courses','/help'].includes(path),path);
 }
});
test('compatibility redirects preserve only retired route aliases',()=>{
 for(const [from,to] of [['/batch','/my-batches'],['/batch/old','/my-batches'],['/lectures','/video-lectures'],['/lecture/old','/video-lectures'],['/py','/pyqs'],['/live/preview','/live']]){assert.equal(legacyDestination(from),to);assert.equal(legacyDestination(to),null);}
 for(const path of ['/practice','/dpp','/dpp/123','/question-bank','/formula-sheets','/flashcards','/ncert','/revision','/saved-questions','/mistakes','/bookmarks','/downloads']){assert.equal(legacyDestination(path),null);assert.equal(requiresAuthentication(path),true);}
});
test('institution and private learner destinations stay authenticated',()=>{
 for(const path of ['/admin','/teacher/attendance','/parent/progress','/account/security','/my-notes','/test-history','/ask','/more','/progress','/workspaces','/institution-workspaces','/checkout','/store','/admissions'])assert.equal(requiresAuthentication(path),true,path);
 assert.equal(canonicalPath('/workspaces/'),'/workspaces');
 assert.equal(requiresAuthentication('/help'),false);
});
test('server and landing interception share the route policy; crawler exclusions cover protected learning',()=>{
 assert.match(read('src/proxy.ts'),/requiresAuthentication\(pathname\)/);
 assert.match(read('src/components/public/landing-auth-gate.tsx'),/requiresAuthentication\(url.pathname\)/);
 for(const path of ['/home','/my-notes','/ask','/admin','/workspaces','/qa','/api'])assert.ok(crawlerDisallow.includes(path));
 assert.ok(!crawlerDisallow.includes('/courses')&&!crawlerDisallow.includes('/batches'));
 assert.match(read('src/lib/trust-content.ts'),/filter\(route=>!requiresAuthentication\(route.href\)\)/);
});
test('sign-in respects deep links and never grants roles',()=>{
 const none=[],student=[{id:'one',roles:['student']}],teacher=[{id:'one',roles:['teacher']}],parent=[{id:'one',roles:['parent']}];
 assert.equal(defaultSignInDestination('/home',none),'/home');
 assert.equal(defaultSignInDestination('/home',student),'/home');
 assert.equal(defaultSignInDestination('/home',teacher),'/workspaces');
 assert.equal(defaultSignInDestination('/home',parent),'/workspaces');
 assert.equal(defaultSignInDestination('/classes?org=one',teacher),'/classes?org=one');
 assert.equal(workspaceEntries(none,'aal1').length,0);
 assert.deepEqual(workspaceEntries(student,'aal1').map(x=>x.role),['student']);
 assert.equal(workspaceEntries(teacher,'aal1')[0].verificationRequired,true);
 assert.equal(workspaceEntries(teacher,'aal2')[0].verificationRequired,false);
});
test('public catalog actions continue to enforce signed-in access',()=>{
 assert.match(read('src/app/admissions/actions.ts'),/if\(!user\)redirect\('\/auth'\)/);
 for(const p of ['src/app/courses/[id]/page.tsx','src/app/batches/[slug]/page.tsx'])assert.match(read(p),/\.eq\('published',true\)/);
 assert.match(read('src/components/public/landing-navigation.tsx'),/href="\/store" className="ec-pw-store"/);
 assert.match(read('src/components/study/student-navigation.ts'),/notes:'library','my-notes':'notes'/);
});
