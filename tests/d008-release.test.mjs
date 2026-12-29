import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {studentShellRoutes} from '../src/features/student/shell/route-manifest.mjs';
import {requiresAuthentication} from '../src/lib/route-policy.mjs';
import {onboardingApplies,classState,validRegistrationEmail,onboardingHref} from '../src/features/student/release/contracts.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('D008 all 50 primary route families resolve to existing pages and protected scope',()=>{
 const inventory=JSON.parse(read('docs/student-experience/route-inventory.json'));
 assert.equal(inventory.primaryFamilies.length,50);assert.equal(studentShellRoutes.length,50);
 for(const path of inventory.primaryFamilies){assert.ok(studentShellRoutes.some(r=>r.path===path),path);const page='src/app'+path+(['/community','/doubts'].includes(path)?'/[[...thread]]':'')+'/page.tsx';assert.ok(existsSync(new URL('../'+page,import.meta.url)),page);assert.ok(!/DemoPage|academic-demo|StoreUI/.test(read(page)),page);if(path!=='/help'&&path!=='/courses')assert.equal(requiresAuthentication(path),true,path);}
});
test('D008 onboarding targets independent learners only and preserves secure continuation',()=>{
 assert.equal(onboardingApplies([],'/home'),true);assert.equal(onboardingApplies([{roles:['student']}],'/practice?q=foo'),true);
 for(const role of ['owner','admin','teacher','parent','finance','support','moderator'])assert.equal(onboardingApplies([{roles:[role]}],'/home'),false);
 assert.equal(onboardingApplies([],'/security'),false);assert.equal(onboardingApplies([],'/account/security'),false);assert.equal(onboardingApplies([],'/auth/reset'),false);
 assert.equal(classState(11,false),'ready');assert.equal(classState(null,false),'required');assert.equal(classState(11,true),'unavailable');assert.equal(classState(13,false),'required');
 assert.equal(onboardingHref('/practice?q=foo'),'/auth/complete-profile?next=%2Fpractice%3Fq%3Dfoo');
 const a=read('src/app/auth/continue/page.tsx'),b=read('src/app/auth/complete-profile/page.tsx'),save=read('src/app/my-batches/free-resources/actions.ts');
 for(const source of [a,b]){assert.match(source,/safeNextPath/);assert.match(source,/eq\('user_id',w.user.id\)/)}
 assert.match(save,/update\(\{class_level:level\}\)/);assert.match(save,/onboarding\?onboardingError/);
});
test('D008 signup uses one email identity with confirmation and retains linked phone sign-in',()=>{
 assert.equal(validRegistrationEmail('learner@example.com'),true);for(const v of ['invalid','a@b','foo bar@example.com',null])assert.equal(validRegistrationEmail(v),false);
 const source=read('src/app/auth/actions.ts');assert.match(source,/email,password,/);assert.match(source,/emailRedirectTo:origin/);assert.match(source,/data.user\?\.email_confirmed_at/);assert.match(source,/signInWithPassword\(\{phone:phone!/);assert.doesNotMatch(source,/phone_number:mobile/);assert.match(source,/captchaMissing/);
 for(const file of ['src/app/auth/page.tsx','src/components/public/landing-auth-gate.tsx']){const s=read(file);assert.match(s,/name="email"/);assert.match(s,/Email or mobile number/);assert.match(s,/Continue with Google/);}
});
test('D008 dashboard uses real class resources; no demo lessons in production entry',()=>{const s=read('src/components/study/student-home.tsx').split('export async function StudentHome')[1];assert.match(s,/loadFreeResources/);assert.match(s,/ClassDashboard/);assert.doesNotMatch(s,/StudentOverviewView|studyLessons/);const view=read('src/features/student/release/dashboard.tsx');assert.match(view,/resources.preferredClass/);assert.match(view,/accountSourceReady/);assert.doesNotMatch(view,/academic-demo|studyLessons/);const legacy=read('src/app/study/[lesson]/page.tsx');assert.match(legacy,/Lesson not currently published/);assert.doesNotMatch(legacy,/<Check /);});
