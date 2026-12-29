import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {studentOrganizations,enrolledRows,accountSourceReady} from '../src/lib/study/account-state.mjs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('student notice scope excludes staff-only or privileged memberships without MFA',()=>{
 const memberships=[{id:'student',roles:['student']},{id:'dual',roles:['student','teacher']},{id:'staff',roles:['teacher']},{id:'parent',roles:['parent']},{id:'member',roles:[]}];
 assert.deepEqual(studentOrganizations(memberships,'aal1').map(x=>x.id),['student']);
 assert.deepEqual(studentOrganizations(memberships,'aal2').map(x=>x.id),['student','dual']);
});
test('notifications enforce the exact organization and batch pair',()=>{
 const rows=[{id:1,org_id:'a',batch_id:'x'},{id:2,org_id:'a',batch_id:'y'},{id:3,org_id:'b',batch_id:'x'},{id:4,org_id:'b',batch_id:'y'}];
 assert.deepEqual(enrolledRows(rows,[{org_id:'a',batch_id:'x'},{org_id:'b',batch_id:'y'}]).map(x=>x.id),[1,4]);
 assert.deepEqual(enrolledRows(rows,[]),[]);
 const page=read('src/app/notifications/page.tsx');assert.ok(page.includes('studentOrganizations(organizations,aal)')&&page.includes('enrolledRows('));
 assert.ok(page.includes("eq('status','active')")&&page.includes("eq('published',true)"));
 assert.ok(page.includes("classesReady?classRows.length:'—'")&&page.includes("pref.error?'—'"));
 assert.ok(page.includes('indiaDate(c.starts_at).slice(-2)'));
});
test('account data distinguishes unavailable source from an empty but successful source',()=>{
 const data={sources:{courses:false,classes:false,progress:true,tasks:false},unavailable:true};
 assert.equal(accountSourceReady(data,'courses'),false);
 assert.equal(accountSourceReady(data,'progress'),true);
 assert.equal(accountSourceReady({unavailable:false},'tasks'),true);
 assert.equal(accountSourceReady(null,'tasks'),false);
 const more=read('src/components/study/student-more-hub.tsx');assert.ok(more.includes("accountSourceReady(data,'courses')")&&more.includes("accountSourceReady(data,'progress')")&&more.includes("accountSourceReady(data,'tasks')"));
 const dataSource=read('src/lib/student-home-data.ts');assert.ok(dataSource.includes('view.announcementsUnavailable=true;return view'));
});
test('notifications shortcut never presents seeded demo unread counts on the learner shell',()=>{
 const source=read('src/components/study/student-support-ui.tsx');
 const shortcut=source.slice(source.indexOf('export function NotificationShortcut'),source.indexOf('export function StudentSupport'));
 assert.ok(shortcut.includes('href="/notifications"'));assert.ok(!shortcut.includes('getSupport()')&&!shortcut.includes('announcements.filter'));
});
test('security reads account identifiers and verified factors using authenticated access, with explicit sign-out confirmation',()=>{
 const page=read('src/app/account/security/page.tsx'),view=read('src/components/study/student-security.tsx'),actions=read('src/app/auth/actions.ts');
 assert.ok(page.includes('access()')&&page.includes('supabase.auth.mfa.listFactors()'));
 assert.ok(page.includes('user.email_confirmed_at')&&page.includes('phone:user.phone')&&!page.includes('user.phone_confirmed_at'));
 assert.ok(!page.includes('DemoPage'));
 assert.ok(view.includes('DialogTitle>Sign out of every session?')&&view.includes('action={signOutEverywhere}')&&view.includes('action={signOut}'));
 assert.ok(view.includes('preview?')&&view.includes('Session actions are disabled in preview.'));
 assert.ok(actions.includes("scope:'local'")&&actions.includes("scope:'global'"));
 assert.ok(actions.includes("form?.get('returnTo')==='/account/security'"));
});
test('settings use the correct security link and actual browser motion preference',()=>{
 const settings=read('src/app/settings/page.tsx'),display=read('src/components/study/student-display-preferences.tsx');
 assert.ok(settings.includes('href="/account/security"')&&settings.includes('<StudentDisplayPreferences/>'));
 assert.ok(!settings.includes('action={signOutEverywhere}'));
 assert.ok(display.includes('savePreferences({...getSupport().preferences,reducedMotion:value})'));
 assert.ok(display.includes('Could not save the display preference'));
});
test('help centre can operate publicly and route authenticated learners to scoped institution support',()=>{
 const page=read('src/app/help/page.tsx'),help=read('src/components/study/student-help.tsx');
 assert.ok(page.includes('if(!session.signedIn)')&&page.includes('studentHomeData()')&&page.includes('recordLinks={recordLinks}'));
 assert.ok(help.includes('Search help articles')&&help.includes('visible.length')&&help.includes('Clear filters'));
 assert.ok(help.includes('Live contact submission is not configured in this preview.'));
 assert.ok(help.includes('key={item.href}')&&help.includes('href={item.href}'));
});
test('all new QA screens enforce the production preview flag',()=>{
 for(const route of ['help','account-security','more']){
  assert.ok(read('src/app/qa/'+route+'/page.tsx').includes("process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1'"));
 }
});
test('browser subscription does not claim success for a failed registration or unsubscribe',()=>{
 const source=read('src/app/notifications/push-control.tsx');
 assert.ok(source.includes('if(created)await sub.unsubscribe().catch(()=>false)'));
 assert.ok(source.includes('if(!removed&&await reg.pushManager.getSubscription())'));
 assert.ok(source.includes('locked.current'));
});
