import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('P3 Ask and Connect has a dedicated authenticated route and CI-only preview',()=>{
 const page=read('src/app/ask/page.tsx');
 const hub=read('src/features/student/connect/view.tsx');
 const qa=read('src/app/qa/ask/page.tsx');
 assert.ok(page.includes('StudyFrame')&&page.includes('active="ask"')&&page.includes('studentHomeData()'));
 assert.ok(hub.includes('data-student-hub="ask"'));
 for(const href of ['/doubts','/community','/ai','/announcements','/notifications','/events','/mentorship','/help'])assert.ok(hub.includes(href),'missing Ask & Connect destination '+href);
 assert.ok(hub.includes('data?.announcements')&&hub.includes('announcementsUnavailable'));
 assert.ok(hub.includes('Course enrollment required')&&hub.includes('not sample records')&&hub.includes("accountSourceReady(data,'courses')"));
 const community=read('src/app/community/[[...thread]]/page.tsx');
 const communityHub=read('src/features/student/connect/view.tsx');
 assert.ok(community.includes('await access()')&&community.includes('StudentCommunityHub'));
 assert.ok(communityHub.includes('Course records unavailable')&&communityHub.includes('No active course boards'));
 assert.ok(communityHub.includes('boardHref(batch,mine)')&&read('src/features/student/connect/contracts.mjs').includes('org:batch.org_id,batch:batch.id'));
 assert.ok(qa.includes("process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1'")&&qa.includes('StudyFrame preview'));
});

test('P3 institution updates stay scoped to active authorized memberships',()=>{
 const data=read('src/lib/student-home-data.ts');
 const announcements=read('src/app/announcements/page.tsx');
 const notify=read('src/app/notifications/page.tsx');
 assert.ok(data.includes("from('ec_memberships')")&&data.includes(".eq('active',true)"));
 assert.ok(data.includes("roles.includes('student')"));
 assert.ok(data.includes('.in(\'org_id\',permittedOrgIds)')&&data.includes(".eq('published',true)"));
 assert.ok(announcements.includes('studentOrganizations(organizations,aal)')&&announcements.includes(".in('org_id',permitted)")&&announcements.includes(".eq('published',true)"));
 assert.ok(notify.includes("from('ec_announcements')")&&notify.includes(".eq('published',true)"));
 assert.ok(notify.includes("from('ec_enrollments')")&&notify.includes(".eq('user_id',user.id)"));
});

test('P3 labels local community and source-search tools honestly and retains scoped staff support',()=>{
 const engagement=read('src/components/study/engagement.tsx');
 const support=read('src/app/account/records/page.tsx');
 const actions=read('src/app/account/records/actions.ts');
 const ai=read('src/app/ai/page.tsx');
 assert.ok(engagement.includes('Posts are not sent to teachers or other students'));
 assert.ok(engagement.includes('Sample discussion'));
 const aiView=read('src/features/student/connect/assistant.tsx');assert.ok(ai.includes('loadFreeResources')&&aiView.includes('AI tutor unavailable')&&aiView.includes('Class resource search is independent'));
 assert.ok(ai.includes("process.env.EDUCORE_AI_ENABLED==='enabled'")&&aiView.includes('configured?<StudentAiTutor/>'));
 assert.ok(support.includes("hidden('ticket')")&&actions.includes("rpc('ec_open_ticket'"));
 assert.ok(actions.includes("rpc('ec_open_ticket'")&&actions.includes("rpc('ec_resolve_ticket'"));
 assert.ok(actions.includes("aal==='aal2'")&&actions.includes("op==='resolve'&&support"));
});

test('P4 More is a dedicated destination hub with account-derived metrics and CI-only preview',()=>{
 const page=read('src/app/more/page.tsx');
 const hub=read('src/features/student/account/views.tsx');
 const qa=read('src/app/qa/more/page.tsx');
 assert.ok(page.includes('AccountPage')&&page.includes('mode="more"')&&read('src/features/student/account/pages.tsx').includes('await access()'));
 assert.ok(hub.includes('data-student-hub="more"')&&hub.includes('data.batches.length'));
 assert.ok(hub.includes('stats.tasks-stats.doneTasks')&&read('src/features/student/account/data.ts').includes(".eq('user_id',user.id)"));
 for(const href of ['/progress','/performance','/achievements','/certificates','/calendar','/library','/my-notes','/saved-questions','/downloads','/profile','/settings','/account/security','/orders','/courses','/test-history'])assert.ok(hub.includes(href),'missing More destination '+href);
 assert.ok(hub.includes('data?.roleLinks')&&hub.includes('Switch to an assigned workspace'));
 assert.ok(qa.includes("process.env.NODE_ENV==='production'&&process.env.EDUCORE_PLAYWRIGHT_PREVIEW!=='1'")&&qa.includes('StudyFrame preview'));
});

test('P4 distinguishes account records from browser-local progress, notes and preview certificates',()=>{
 const performance=read('src/components/study/performance.tsx');
 const badges=read('src/components/study/student-badges.tsx');
 const notebook=read('src/components/study/student-notebook.tsx');
 const certificates=read('src/components/study/student-support-ui.tsx');
 const profile=read('src/app/profile/page.tsx');
 assert.ok(performance.includes('Your original sample assessment and practice activity on this device')&&performance.includes('account test history'));
 assert.ok(badges.includes('stored locally on this device')&&badges.includes('not official certificates'));
 assert.ok(notebook.includes('saved in this browser on this device'));
 assert.ok(certificates.includes('not official qualifications'));
 assert.ok(profile.includes("from('ec_learner_preferences')")&&profile.includes("s.auth.getUser()"));
});

test('P3 and P4 route destinations are organised into the five student workspaces',()=>{
 const nav=read('src/components/study/student-navigation.ts');
 const sidebar=read('src/features/student/shell/student-shell.tsx');
 const shell=read('src/components/study/studio.tsx');
 for(const group of ['Learn','Practice','Ask & Connect','More'])assert.ok(nav.includes("label:'"+group+"'"));
 for(const item of ["items.ask","items.doubts","items.community","items.assistant","items.announcements","items.events","items.mentorship","items.help","items.records","items.more","items.progress","items.performance","items.achievements","items.certificates","items.profile","items.preferences","items.security"])assert.ok(nav.includes(item));
 assert.ok(nav.includes("replace(/^\\\\/+|\\\\/+$/g,'')")===false);
 assert.ok(nav.includes("replace(/^\\/+|\\/+$/g,'')"));
 assert.ok(sidebar.includes('studentShellGroups.map')&&sidebar.includes("aria-current={route?.id===item.id?'page':undefined}"));
 assert.ok(read('src/features/student/shell/route-manifest.mjs').includes("id:'ask',label:'Ask',path:'/ask'")&&read('src/features/student/shell/route-manifest.mjs').includes("id:'more',label:'More',path:'/more'")&&sidebar.includes("route?.group===item.id?'page':undefined"));
});


test('P3 My Doubts uses institution-scoped discussion data for signed-in students',()=>{
 const route=read('src/app/doubts/[[...thread]]/page.tsx');
 const hub=read('src/features/student/connect/view.tsx');
 const discussions=read('src/app/discussions/page.tsx');
 const action=read('src/app/discussions/actions.ts');
 assert.ok(route.includes('await access()')&&route.includes('StudentDoubtsHub'));
 assert.ok(hub.includes('boardHref(batch,mine)')&&read('src/features/student/connect/contracts.mjs').includes("if(mine)q.set('mine','1')"));
 assert.ok(discussions.includes("mine=q.mine==='1'")&&discussions.includes('thread.author_id===user.id'));
 assert.ok(discussions.includes('My doubts')&&discussions.includes('Questions you started in this course'));
 assert.ok(action.includes("from('ec_discussions').insert")&&action.includes("from('ec_discussion_replies').insert"));
 assert.ok(action.includes('ec_discussions')&&action.includes("op==='lock'"));
 assert.ok(hub.includes('No active course')&&hub.includes('Avoid sharing contact details'));
});


test('P3 My Doubts actions preserve author-only filtering through create and reply redirects',()=>{
 const page=read('src/app/discussions/page.tsx');
 const actions=read('src/app/discussions/actions.ts');
 const hub=read('src/features/student/connect/view.tsx');
 assert.ok(page.includes("mine=q.mine==='1'")&&page.includes('thread.author_id===user.id'));
 assert.ok(page.includes("mine:mine?'1':undefined")&&page.includes('Questions you started in this course'));
 assert.ok(actions.includes("val(f,'mine')==='1'?'&mine=1':''"));
 assert.ok(actions.includes("+batch+mine+'&notice='"));
 assert.ok(page.includes('name="mine" value="1"'));
 assert.ok(page.includes('name="mine" value="1"'));
 assert.ok(hub.includes('boardHref(batch,mine,true)')&&read('src/features/student/connect/contracts.mjs').includes("if(compose)q.set('compose','1')"));
});

test('P4 personal notebook uses RLS-scoped account sync with a local fallback',()=>{
 const component=read('src/components/study/student-notebook.tsx');
 const loader=read('src/lib/personal-notes.ts');
 const actions=read('src/app/my-notes/actions.ts');
 const migration=read('supabase/personal-notes.sql');
 assert.ok(component.includes('writeLocal(key,notes)')&&component.includes('syncPersonalNotes(notes)'));
 assert.ok(loader.includes("from('ec_personal_notes')")&&loader.includes(".eq('user_id',user.id)"));
 assert.ok(actions.includes('await supabase.auth.getUser()')&&actions.includes(".eq('user_id',user.id)"));
 assert.ok(migration.includes('enable row level security')&&migration.includes('auth.uid()'));
});

test('P3 Study Assistant remains a lesson search unless the server-only AI provider is enabled',()=>{
 const page=read('src/app/ai/page.tsx');
 const tutor=read('src/components/study/student-ai-tutor.tsx');
 const action=read('src/app/ai/actions.ts');
 assert.ok(page.includes("process.env.EDUCORE_AI_ENABLED==='enabled'")&&read('src/features/student/connect/assistant.tsx').includes('configured?<StudentAiTutor/>'));
 assert.ok(tutor.includes('data-ai-tutor="true"')&&tutor.includes('role="alert"'));
 assert.ok(action.includes('GEMINI_API_KEY')&&action.includes('ec_claim_ai_study_request'));
 assert.ok(action.includes('The Study Assistant could not reach the AI provider'));
});

