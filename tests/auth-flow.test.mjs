import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {examStatus} from '../src/lib/study/assessment-state.mjs';
import {requiresAuthentication,legacyDestination} from '../src/lib/route-policy.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('landing navigation opens authentication only for protected destinations',()=>{
  const home=read('src/app/page.tsx');
  const gate=read('src/components/public/landing-auth-gate.tsx');
  const nav=read('src/components/public/landing-navigation.tsx');
  const css=read('src/app/landing-page.css');
  assert.ok(home.includes('<LandingAuthGate signedIn={session.signedIn} initialNext={next}'));
  assert.ok(home.includes('<LandingPhoneLogin signedIn={session.signedIn}/>'));
  assert.ok(gate.includes('requiresAuthentication(url.pathname)')&&gate.includes("event.preventDefault()"));
  assert.equal(requiresAuthentication('/batches'),false);assert.equal(requiresAuthentication('/courses'),false);assert.equal(requiresAuthentication('/notes'),true);
  assert.ok(gate.includes('role="dialog"')&&gate.includes('aria-modal="true"'));
  assert.ok(gate.includes('/auth/google?next='));
  assert.ok(nav.includes('All Courses')&&nav.includes('data-auth-modal'));
  assert.ok(gate.includes('registerAccount')&&gate.includes('Create your account')&&gate.includes('Confirm password'));
  assert.ok(gate.includes("url.pathname==='/login'"));
  assert.ok(css.includes('.ec-auth-backdrop')&&css.includes('backdrop-filter:blur(8px)'));
  assert.ok(!home.includes('session.preview'));
});

test('email registration and existing mobile or email password sign-in share one account workflow',()=>{
  const actions=read('src/app/auth/actions.ts'),auth=read('src/app/auth/page.tsx'),helper=read('src/lib/auth-redirect.ts');
  const callback=read('src/app/auth/callback/route.ts'),cont=read('src/app/auth/continue/page.tsx');
  assert.ok(actions.includes('signInWithPassword({phone:phone!,password,options}'));
  assert.ok(actions.includes('email,password,')&&actions.includes('password!==confirmation')&&actions.includes('emailRedirectTo:origin'));
  assert.ok(actions.includes('normalizeIndianMobile(identifier)')&&!actions.includes('phone_number:mobile'));
  assert.ok(!actions.includes('signInWithOtp')&&!actions.includes("verifyOtp({phone"));
  assert.ok(auth.includes('name="identifier"')&&auth.includes('Email or mobile number'));
  assert.ok(auth.includes('Confirm password')&&auth.includes('Continue with Google'));
  assert.ok(callback.includes('token_hash')&&callback.includes('verifyOtp({token_hash:tokenHash,type:emailType})'));
  assert.ok(!callback.includes('phone_confirmed_at')&&!cont.includes('phone_confirmed_at'));
  assert.ok(helper.includes('function normalizeIndianMobile')&&helper.includes("value.startsWith('//')"));
});
test('student routes require an authenticated session, not phone verification',()=>{
  const proxy=read('src/proxy.ts'),session=read('src/lib/ui-session.ts'),access=read('src/lib/access.ts');
  const complete=read('src/app/auth/complete-profile/page.tsx'),cont=read('src/app/auth/continue/page.tsx');
  assert.ok(proxy.includes('requiresAuthentication(pathname)')&&proxy.includes('supabase.auth.getUser()'));
  assert.ok(proxy.includes('supabase.auth.getUser()'));
  assert.ok(!proxy.includes('phone_confirmed_at')&&!session.includes('phoneVerified'));
  assert.ok(!session.includes('phone_confirmed_at')&&!access.includes('phone_confirmed_at'));
  assert.ok(complete.includes('await access()')&&complete.includes('classState(')&&cont.includes('redirect(next)')&&cont.includes('onboardingApplies'));
  assert.ok(!cont.includes('verifyMobile'));
});
test('development demo student entry and mock catalog fallbacks are removed',()=>{
  const auth=read('src/app/auth/page.tsx');
  const shell=read('src/components/study/studio.tsx');
  const student=read('src/components/study/student-home.tsx');
  const batches=read('src/app/batches/page.tsx');
  const courses=read('src/app/courses/page.tsx');
  const profile=read('src/app/profile/page.tsx');
  const tests=read('src/app/tests/page.tsx');
  const myBatches=read('src/app/my-batches/page.tsx');
  const profileEdit=read('src/app/profile/edit/page.tsx');
  const notifications=read('src/app/notifications/page.tsx');
  assert.ok(!auth.includes('startPreview')&&!auth.includes('Explore development demo'));
  assert.ok(!shell.includes('Demo student')&&!shell.includes('PreviewLabel')&&!shell.includes('endPreview'));
  assert.ok(!student.includes('demoBatches')&&!student.includes('demoEvents')&&!student.includes('Demo Student'));
  for(const page of [batches,courses,profile,tests,myBatches]){
    assert.ok(!page.includes('DemoCatalogue')&&!page.includes('DemoBatchDetail'));
    assert.ok(!page.includes('EDUCORE_LIVE_STUDENT_DATA'));
  }
  assert.ok(!myBatches.includes('MyBatches'));
  assert.ok(!profileEdit.includes('StudentSupport')&&!profileEdit.includes('DemoPage'));
  assert.ok(!notifications.includes('StudentSupport')&&!notifications.includes('DemoPage'));
  assert.ok(!read('src/lib/access.ts').includes('phone_confirmed_at'));
});

test('mobile/password auth supports configured Turnstile and has no SMS code workflow',()=>{
  const actions=read('src/app/auth/actions.ts'),widget=read('src/components/auth/turnstile-field.tsx');
  const modal=read('src/components/public/landing-auth-gate.tsx'),hero=read('src/components/public/landing-phone-login.tsx'),auth=read('src/app/auth/page.tsx');
  assert.ok(actions.includes('NEXT_PUBLIC_TURNSTILE_SITE_KEY')&&actions.includes('captchaMissing(captchaToken)'));
  assert.ok(actions.includes('captchaToken:captchaToken||undefined'));
  assert.ok(!actions.includes('signInWithOtp')&&!actions.includes('requestPhoneOtp'));
  assert.ok(widget.includes('challenges.cloudflare.com/turnstile')&&widget.includes('NEXT_PUBLIC_TURNSTILE_SITE_KEY'));
  assert.ok(modal.includes('TurnstileField')&&hero.includes('name="password"')&&auth.includes('TurnstileField'));
  assert.ok(!modal.includes('6-digit SMS code')&&!hero.includes('one-time-code'));
});
test('student pages share one canonical Dashboard sidebar with responsive motion',()=>{
  const shell=read('src/components/study/studio.tsx');
  const sidebar=read('src/features/student/shell/student-shell.tsx');
  const nav=read('src/features/student/shell/student-shell.tsx');
  const config=read('src/components/study/student-navigation.ts');
  const css=read('src/app/student-reference.css');
  const portalCss=read('src/app/campusly-student.css');
 for(const label of ["Dashboard","Learning overview","My courses","Explore courses","Study space","Video Guides","Classes & schedule","Digital library","My notes","Practice center","Question bank","Daily practice","Previous-year resources","Test series","Assignments","Test history","Flashcards","Mistake notebook","Saved questions","Formula sheets","NCERT resources","Revision","Ask & connect","My doubts","Community","Study assistant","Announcements","Events","Mentorship","Help centre","Academic records & support","More","Learning progress","Performance","Achievements","Certificates","Academic calendar","Notifications","Profile","Preferences","Account security","Downloads","Books","Store","Orders","Bookmarks"])assert.ok(config.includes("label:'"+label+"'"));
  assert.ok(shell.includes('<StudentShell active={active}'));
  assert.ok(sidebar.includes('studentShellGroups.map')&&sidebar.includes('visibleStudentRoutes(section.id)')&&read('src/features/student/shell/route-manifest.mjs').includes('studentShellRoutes.filter'));
  assert.ok(sidebar.includes('ec2-sidebar-bottom')&&sidebar.includes('href="/help"')&&sidebar.includes('action={signOut}'));
  assert.ok(!shell.includes('YOUR WORKSPACES')&&!shell.includes('workspaceEntries(organizations,aal)'));
  assert.ok(config.includes("study:'study'")&&config.includes("whiteboard:'study'")&&config.includes("bookmarks:'bookmarks'"));
  assert.ok(config.includes("'video-lectures':'videos'"));
  assert.ok(nav.includes('ec2-nav-children')&&!nav.includes('initial=')&&!nav.includes('animate='));
  assert.ok(nav.includes("aria-current={route?.id===item.id?'page':undefined}"));
  assert.ok(read('src/features/student/shell/shell.css').includes('[aria-current="page"]')&&read('src/features/student/shell/shell.css').includes('prefers-reduced-motion'));
  assert.ok(read('src/features/student/shell/shell.css').includes('[data-active="true"]')&&read('src/features/student/shell/shell.css').includes(':focus-visible'));
  assert.ok(portalCss.includes('.ec-campusly .sb')&&portalCss.includes('.ec-campusly .tb')&&portalCss.includes('.ec-campusly .ct'));
  assert.ok(portalCss.includes(':focus-visible'));
});

test('student resources, notifications and profile use only real user-scoped data',()=>{
  const resources=read('src/app/resources/page.tsx');
  const resourceLibrary=read('src/lib/bolt/resources.ts');
  const notifications=read('src/app/notifications/page.tsx');
  const profile=read('src/app/profile/page.tsx');
  assert.ok(resources.includes("resources(item.kind)"));
  assert.ok(resources.includes('No resources have been published'));
  assert.ok(resourceLibrary.includes("eq('published',true)"));
  assert.ok(notifications.includes('const {supabase:s,user,organizations,aal}=await access()')&&notifications.includes('studentOrganizations(organizations,aal)'));
  assert.ok(notifications.includes(".eq('user_id',user.id)"));
  assert.ok(notifications.includes(".in('org_id',orgIds)"));
  assert.ok(notifications.includes(".in('batch_id',activeBatchIds)")&&notifications.includes('enrolledRows('));
  assert.ok(profile.includes('user.phone||'));
  assert.ok(profile.includes('user.phone||')&&!profile.includes('phone_confirmed_at'));
});

test('only retired aliases redirect while distinct learning pages stay reachable',()=>{
  const proxy=read('src/proxy.ts');
  for(const [from,to] of [['/batch','/my-batches'],['/lectures','/video-lectures'],['/lecture','/video-lectures'],['/py','/pyqs']])assert.equal(legacyDestination(from),to);
  for(const route of ['/practice','/dpp','/question-bank','/formula-sheets','/flashcards','/library','/books','/revision']){assert.equal(legacyDestination(route),null);assert.equal(requiresAuthentication(route),true);}
  assert.ok(proxy.includes('return NextResponse.redirect(destination)'));
  assert.ok(!proxy.includes('phone_confirmed_at'));
});

test('finance navigation uses its dedicated role menu and MFA retains requested destinations',()=>{
  const commerce=read('src/app/commerce/page.tsx');
  const frame=read('src/components/academic/institute-frame.tsx');
  const security=read('src/app/security/page.tsx');
  const action=read('src/app/security/actions.ts');
  const enrollment=read('src/app/security/enroll-authenticator.tsx');
  assert.ok(commerce.includes('InstituteFrame role="finance"'));
  assert.ok(!commerce.includes('StudyFrame'));
  assert.ok(frame.includes("finance:[['Admissions & operations'"));
  assert.ok(security.includes('safeNextPath(p.next'));
  assert.ok(security.includes('<EnrollAuthenticator next={next}/>'));
  assert.ok(action.includes("safeNextPath(String(form.get('next')||'/workspaces')"));
  assert.ok(action.includes('redirect(next)'));
  assert.ok(enrollment.includes('router.replace(next)'));
});

test('account profile displays the mobile sign-in identifier and session controls',()=>{
  const actions=read('src/app/auth/actions.ts'),profile=read('src/app/profile/page.tsx');
  assert.ok(actions.includes("signOut({scope:'local'})")&&actions.includes("signOut({scope:'global'})"));
  assert.ok(profile.includes('user.phone||')&&!profile.includes('phone_confirmed_at'));
  assert.ok(!profile.includes('Mobile verification'));
  const securityPage=read('src/app/account/security/page.tsx'),securityView=read('src/components/study/student-security.tsx');
  assert.ok(profile.includes('Security & sessions')&&profile.includes('href="/account/security"'));
  assert.ok(securityPage.includes('<StudentSecurityView')&&securityView.includes('action={signOut}')&&securityView.includes('action={signOutEverywhere}'));
  assert.ok(securityView.includes('<Dialog')&&securityView.includes('Sign out of every session?'));
});
test('all roles share one login and protected routes check only authenticated sessions',()=>{
  const home=read('src/app/page.tsx'),gate=read('src/components/public/landing-auth-gate.tsx');
  const callback=read('src/app/auth/callback/route.ts'),cont=read('src/app/auth/continue/page.tsx');
  const proxy=read('src/proxy.ts'),access=read('src/lib/access.ts');
  assert.ok(!home.includes('verifyMobile')&&!home.includes('phoneVerified'));
  assert.ok(home.includes('signedIn={session.signedIn}'));
  assert.ok(callback.includes('/auth/continue?next=')&&!callback.includes('phone_confirmed_at'));
  assert.ok(cont.includes('redirect(next)')&&!cont.includes('verifyMobile'));
  assert.ok(!proxy.includes('phone_confirmed_at')&&!access.includes('phone_confirmed_at'));
  assert.ok(!gate.includes("mode==='verify'")&&!gate.includes('6-digit SMS code'));
  assert.ok(gate.includes('Access still depends on your assigned role'));
  assert.ok(gate.includes("url.pathname==='/login'"));
});
test('landing authentication failures remain in the landing modal',()=>{
  const home=read('src/app/page.tsx');
  const gate=read('src/components/public/landing-auth-gate.tsx');
  const actions=read('src/app/auth/actions.ts');
  assert.ok(home.includes('initialAuthError={q.authError}'));
  assert.ok(home.includes('initialAuthNotice={q.authNotice}'));
  assert.ok(gate.includes('authMessage(initialAuthError,initialAuthNotice)'));
  assert.ok(gate.includes('name="returnTo" value="landing"'));
  assert.ok(actions.includes("'/?authMode='+mode+'&authError='"));
  assert.ok(actions.includes("'/?authMode='+mode+'&authError='"));
  assert.ok(actions.includes("return fail('confirmation')"));
});

test('recorded lectures, mock tests and live classes contain no demo fallback',()=>{
  const proxy=read('src/proxy.ts');
  const videos=read('src/app/video-lectures/page.tsx');
  const lectures=read('src/app/lectures/page.tsx');
  const mock=read('src/app/mock-tests/page.tsx');
  const live=read('src/app/live/page.tsx');
  const livePreview=read('src/app/live/preview/page.tsx');
  const home=read('src/components/study/student-home.tsx');
  const studentShell=read('src/components/study/student-navigation.ts');
  const classes=read('src/app/classes/page.tsx');
  assert.ok(videos.includes('ResourcePage kind="video-lectures"'));
  assert.ok(!videos.includes('EDUCORE_LIVE_STUDENT_DATA'));
  assert.ok(lectures.includes("redirect('/video-lectures')"));
  assert.ok(!proxy.includes("if(['/mock-tests','/practice','/dpp']"));
  assert.ok(mock.includes("supabase.from('ec_exams')"));
  assert.ok(mock.includes("supabase.from('ec_exam_attempts')"));
  assert.ok(!mock.includes('DemoPage')&&!mock.includes('ExamCatalogue')&&!mock.includes('lessons.map'));
  assert.ok(live.includes("s.from('ec_class_sessions')"));
  assert.ok(live.includes("eq('published',true)"));
  assert.ok(!live.includes('Newton’s laws — sample classroom'));
  assert.ok(livePreview.includes("redirect('/live')"));
  assert.ok(studentShell.includes("lectures:'videos'")&&studentShell.includes("'video-lectures':'videos'"),'recorded lessons remain available through the Video Guides destination');
  assert.ok(studentShell.includes("'mock-tests':'tests'")&&studentShell.includes("live:'classes'"),'tests and live classes map to their dedicated destinations');
  assert.ok(home.includes('data-reference-region="schedule-calendar"'));
  assert.ok(!home.includes('RecentLecture'));
  assert.ok(!classes.includes('EDUCORE_LIVE_STUDENT_DATA'));
});

test('bookmarks and downloads keep their dedicated protected destinations',()=>{
  for(const route of ['/bookmarks','/downloads']){assert.equal(legacyDestination(route),null);assert.equal(requiresAuthentication(route),true);}
  assert.equal(legacyDestination('/live/preview'),'/live');
});

test('landing popup protects workspace and institutional URLs',()=>{
  const gate=read('src/components/public/landing-auth-gate.tsx');
  const roots=['classes','assessments','calendar','teacher','parent','admin','commerce','finance','security'];
  assert.ok(gate.includes('requiresAuthentication(url.pathname)'));for(const root of roots)assert.equal(requiresAuthentication('/'+root),true);
});

test('published practice tests cannot be started before their scheduled opening time',()=>{
  const mock=read('src/app/mock-tests/page.tsx');
  assert.equal(examStatus({opens_at:'2027-01-01T09:00:00Z',closes_at:'2027-01-01T10:00:00Z'},null,Date.parse('2027-01-01T08:59:59Z')),'Upcoming');
  assert.ok(mock.includes('examStatus(exam,attempt,now)')&&mock.includes("upcoming=status==='Upcoming'"));
  assert.ok(mock.includes('upcoming?<p>'));
  assert.ok(mock.includes('Opens {when(exam.opens_at)}'));
});
