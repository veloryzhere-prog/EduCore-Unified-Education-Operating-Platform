import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('landing navigation opens authentication before every student destination',()=>{
  const home=read('src/app/page.tsx');
  const gate=read('src/components/public/landing-auth-gate.tsx');
  const nav=read('src/components/public/landing-navigation.tsx');
  const css=read('src/app/landing-page.css');
  assert.ok(home.includes('<LandingAuthGate signedIn={session.signedIn} phoneVerified={session.phoneVerified} forceMobileVerification={forceMobileVerification}'));
  assert.ok(home.includes('<LandingPhoneLogin/>'));
  assert.ok(gate.includes("'batches'")&&gate.includes("'courses'")&&gate.includes("event.preventDefault()"));
  assert.ok(gate.includes('role="dialog"')&&gate.includes('aria-modal="true"'));
  assert.ok(gate.includes('/auth/google?next='));
  assert.ok(nav.includes('All Courses')&&nav.includes('data-auth-modal'));
  assert.ok(gate.includes('registerAccount')&&gate.includes('Create your account')&&gate.includes('Confirm password'));
  assert.ok(gate.includes("url.pathname==='/login'"));
  assert.ok(css.includes('.ec-auth-backdrop')&&css.includes('backdrop-filter:blur(8px)'));
  assert.ok(!home.includes('session.preview'));
});

test('registration, email login and phone OTP all use a safe next path',()=>{
  const actions=read('src/app/auth/actions.ts');
  const auth=read('src/app/auth/page.tsx');
  const helper=read('src/lib/auth-redirect.ts');
  const callback=read('src/app/auth/callback/route.ts');
  const cont=read('src/app/auth/continue/page.tsx');
  assert.ok(actions.includes('passwordSignIn')&&actions.includes('safeNextPath'));
  assert.ok(actions.includes('password!==confirmation'));
  assert.ok(actions.includes("normalizeIndianMobile(String(form.get('phone')||''))"));
  assert.ok(actions.includes("verifyOtp({phone,token,type:'sms'})"));
  assert.ok(actions.includes("verifyOtp({phone,token,type:'phone_change'})"));
  assert.ok(actions.includes('updateUser({phone})'),
    'phone change uses the documented Supabase updateUser signature');
  assert.ok(actions.includes('await verifyTurnstileToken(captchaToken)'),
    'phone verification validates Turnstile server-side before changing the phone');
  assert.ok(actions.includes('TURNSTILE_SECRET_KEY'));
  assert.ok(actions.includes('https://challenges.cloudflare.com/turnstile/v0/siteverify'));
  assert.ok(auth.includes('Mobile number (required)'));
  assert.ok(auth.includes('Confirm password'));
  assert.ok(auth.includes('Continue with Google'));
  assert.ok(callback.includes("'/?verifyMobile=1'"));
  assert.ok(callback.includes('token_hash')&&callback.includes('verifyOtp({token_hash:tokenHash,type:emailType})'));
  assert.ok(cont.includes('user.phone_confirmed_at'));
  assert.ok(helper.includes('function normalizeIndianMobile'));
  assert.ok(helper.includes("value.startsWith('//')"));
  assert.ok(helper.includes("url.pathname==='/auth/continue'"));
});

test('student routes require a Supabase session and a verified mobile number',()=>{
  const proxy=read('src/proxy.ts');
  const session=read('src/lib/ui-session.ts');
  const complete=read('src/app/auth/complete-profile/page.tsx');
  assert.ok(proxy.includes("'/batches'")&&proxy.includes("'/courses'"));
  assert.ok(proxy.includes('supabase.auth.getUser()'));
  assert.ok(proxy.includes('if(!user.phone_confirmed_at)'));
  assert.ok(session.includes('phoneVerified:!!user?.phone_confirmed_at'));
  assert.ok(complete.includes("redirect('/?verifyMobile=1'"));
  assert.ok(complete.includes('normalizeIndianMobile'));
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
  assert.ok(read('src/lib/access.ts').includes('if(!user.phone_confirmed_at)'));
});

test('Supabase auth entry points carry a Turnstile token when CAPTCHA is configured',()=>{
  const actions=read('src/app/auth/actions.ts');
  const widget=read('src/components/auth/turnstile-field.tsx');
  const modal=read('src/components/public/landing-auth-gate.tsx');
  const hero=read('src/components/public/landing-phone-login.tsx');
  const auth=read('src/app/auth/page.tsx');
  const onboarding=read('src/app/auth/complete-profile/page.tsx');
  assert.ok(actions.includes('NEXT_PUBLIC_TURNSTILE_SITE_KEY'));
  assert.ok(actions.includes('captchaMissing(captchaToken)'));
  assert.ok(actions.includes('captchaToken:captchaToken||undefined'));
  assert.ok(actions.includes('shouldCreateUser:false'));
  assert.ok(widget.includes('challenges.cloudflare.com/turnstile'));
  assert.ok(widget.includes('NEXT_PUBLIC_TURNSTILE_SITE_KEY'));
  assert.ok(modal.includes('TurnstileField'));
  assert.ok(hero.includes('TurnstileField'));
  assert.ok(auth.includes('TurnstileField'));
  assert.ok(onboarding.includes("redirect('/?verifyMobile=1'"));
});

test('student navigation is grouped, mobile-friendly and role-aware',()=>{
  const shell=read('src/components/study/studio.tsx');
  const css=read('src/app/student-os.css');
  assert.ok(['START','LEARN','PRACTICE','ASK & CONNECT','MORE'].every(label=>shell.includes("label:'"+label+"'")));
  assert.ok(shell.includes('workspaceEntries(organizations,aal)'));
  assert.ok(shell.includes("org.roles.includes('finance')"));
  assert.ok(shell.includes('YOUR WORKSPACES'));
  assert.ok(shell.includes('studio-mobile-bottom')&&shell.includes('studio-mobile-more-panel'));
  assert.ok(shell.includes('aria-label="Primary student navigation"')&&shell.includes('aria-label={ariaLabel}'));
  assert.ok(shell.includes('action={signOut}'));
  assert.ok(css.includes('.studio-mobile-bottom')&&css.includes('.studio-mobile-more-panel'));
  assert.ok(css.includes('@media(max-width:760px)'));
});

test('student resources, notifications and profile use only real user-scoped data',()=>{
  const resources=read('src/app/resources/page.tsx');
  const resourceLibrary=read('src/lib/bolt/resources.ts');
  const notifications=read('src/app/notifications/page.tsx');
  const profile=read('src/app/profile/page.tsx');
  assert.ok(resources.includes("resources(item.kind)"));
  assert.ok(resources.includes('No resources have been published'));
  assert.ok(resourceLibrary.includes("eq('published',true)"));
  assert.ok(notifications.includes('const {supabase:s,user,organizations}=await access()'));
  assert.ok(notifications.includes(".eq('user_id',user.id)"));
  assert.ok(notifications.includes(".in('org_id',orgIds)"));
  assert.ok(notifications.includes(".in('batch_id',batchIds)"));
  assert.ok(profile.includes('user.phone||'));
  assert.ok(profile.includes('user.phone_confirmed_at'));
});

test('legacy sample catalogue routes redirect to canonical, protected catalogues',()=>{
  const proxy=read('src/proxy.ts');
  const aliases=[
    "path==='/batch'||path.startsWith('/batch/')",
    "path==='/lectures'||path==='/lecture'||path.startsWith('/lecture/')",
    "path==='/py'",
    "'/practice','/dpp'",
    "'/library','/books','/question-bank'"
  ];
  for(const alias of aliases)assert.ok(proxy.includes(alias));
  assert.ok(proxy.includes('return NextResponse.redirect(destination)'));
  assert.ok(proxy.includes("if(!user.phone_confirmed_at)return locationFor(request,'/?verifyMobile=1'"));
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

test('account profile exposes verified mobile status and local/global session controls',()=>{
  const actions=read('src/app/auth/actions.ts');
  const profile=read('src/app/profile/page.tsx');
  assert.ok(actions.includes("signOut({scope:'local'})"));
  assert.ok(actions.includes("signOut({scope:'global'})"));
  assert.ok(profile.includes('user.phone_confirmed_at'));
  assert.ok(profile.includes('Security & sessions'));
  assert.ok(profile.includes('signOutEverywhere'));
});

test('Google, email confirmation and protected deep links force the landing phone-verification modal',()=>{
  const home=read('src/app/page.tsx');
  const gate=read('src/components/public/landing-auth-gate.tsx');
  const callback=read('src/app/auth/callback/route.ts');
  const cont=read('src/app/auth/continue/page.tsx');
  const proxy=read('src/proxy.ts');
  const actions=read('src/app/auth/actions.ts');
  const complete=read('src/app/auth/complete-profile/page.tsx');
  assert.ok(home.includes("q.verifyMobile==='1'&&session.signedIn&&!session.phoneVerified"));
  assert.ok(home.includes("verificationSent={q.sent==='1'}"));
  assert.ok(callback.includes("'/?verifyMobile=1'"));
  assert.ok(callback.includes('user.phone_confirmed_at'));
  assert.ok(cont.includes("redirect('/?verifyMobile=1&next='"));
  assert.ok(proxy.includes("locationFor(request,'/?verifyMobile=1',refreshed)"));
  assert.ok(complete.includes("redirect('/?verifyMobile=1'"));
  assert.ok(gate.includes("mode==='verify'"));
  assert.ok(gate.includes('name="returnTo" value="landing"'));
  assert.ok(gate.includes('if(!forceMobileVerification)setOpen(false)'));
  assert.ok(gate.includes("if(forceMobileVerification){event.preventDefault();return;}"));
  assert.ok(actions.includes("returnTo')==='landing'"));
  assert.ok(actions.includes("data.session)redirect('/?verifyMobile=1"));
});

test('landing authentication failures remain in the landing modal',()=>{
  const home=read('src/app/page.tsx');
  const gate=read('src/components/public/landing-auth-gate.tsx');
  const actions=read('src/app/auth/actions.ts');
  assert.ok(home.includes('initialAuthError={q.authError}'));
  assert.ok(home.includes('initialAuthNotice={q.authNotice}'));
  assert.ok(gate.includes('authMessage(initialAuthError,initialAuthNotice)'));
  assert.ok(gate.includes('name="returnTo" value="landing"'));
  assert.ok(actions.includes("'/?authMode=email&authError='"));
  assert.ok(actions.includes("'/?authMode=register&authError='"));
  assert.ok(actions.includes("authNotice=confirm"));
});

test('recorded lectures, mock tests and live classes contain no demo fallback',()=>{
  const proxy=read('src/proxy.ts');
  const videos=read('src/app/video-lectures/page.tsx');
  const lectures=read('src/app/lectures/page.tsx');
  const mock=read('src/app/mock-tests/page.tsx');
  const live=read('src/app/live/page.tsx');
  const livePreview=read('src/app/live/preview/page.tsx');
  const home=read('src/components/study/student-home.tsx');
  const classes=read('src/app/classes/page.tsx');
  assert.ok(videos.includes('ResourcePage kind="video-lectures"'));
  assert.ok(!videos.includes('EDUCORE_LIVE_STUDENT_DATA'));
  assert.ok(lectures.includes("redirect('/video-lectures')"));
  assert.ok(!proxy.includes("if(['/mock-tests','/practice','/dpp']"));
  assert.ok(mock.includes("s.from('ec_exams')"));
  assert.ok(mock.includes("s.from('ec_exam_attempts')"));
  assert.ok(!mock.includes('DemoPage')&&!mock.includes('ExamCatalogue')&&!mock.includes('lessons.map'));
  assert.ok(live.includes("s.from('ec_class_sessions')"));
  assert.ok(live.includes("eq('published',true)"));
  assert.ok(!live.includes('Newton’s laws — sample classroom'));
  assert.ok(livePreview.includes("redirect('/live')"));
  assert.ok(home.includes("resources('video-lectures')"));
  assert.ok(!home.includes('RecentLecture'));
  assert.ok(!classes.includes('EDUCORE_LIVE_STUDENT_DATA'));
});

test('legacy bookmarks and demo downloads no longer expose static sample lectures',()=>{
  const proxy=read('src/proxy.ts');
  assert.ok(proxy.includes("'/bookmarks','/downloads'"));
  assert.ok(proxy.includes("path==='/live/preview'||path.startsWith('/live/preview/')"));
  assert.ok(proxy.includes("return '/resources'"));
});

test('landing popup protects workspace and institutional URLs',()=>{
  const gate=read('src/components/public/landing-auth-gate.tsx');
  const roots=['classes','assessments','calendar','teacher','parent','admin','commerce','finance','security'];
  for(const root of roots)assert.ok(gate.includes("'"+root+"'"));
});

test('published practice tests cannot be started before their scheduled opening time',()=>{
  const mock=read('src/app/mock-tests/page.tsx');
  assert.ok(mock.includes("Date.parse(exam.opens_at)>now"));
  assert.ok(mock.includes("upcoming?'Upcoming':'Available'"));
  assert.ok(mock.includes('upcoming?<p className='));
  assert.ok(mock.includes('Opens {when(exam.opens_at)}'));
});
