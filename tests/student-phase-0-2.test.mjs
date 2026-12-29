import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Phase 0: the Dashboard link list is canonical across all student routes',()=>{
 const shell=read('src/components/study/studio.tsx');
 const sidebar=read('src/features/student/shell/student-shell.tsx');
 const config=read('src/components/study/student-navigation.ts');
 const css=read('src/app/campusly-student.css');
 const layout=read('src/app/layout.tsx');
 assert.ok(layout.includes("import './campusly-student.css';"));
 assert.ok(css.includes('--accent:#8b672f')&&css.includes('--f-head:')&&css.includes('--f-body:'));
 assert.ok(css.includes('Aptos')&&css.includes('@media(max-width:860px)')&&css.includes('@media(max-width:640px)'));
 assert.ok(css.includes('prefers-reduced-motion'));
 assert.ok(read('src/features/student/shell/route-manifest.mjs').includes('"path": "/courses"'));
 assert.ok(config.includes("'my-notes':'notes'")&&config.includes("notes:'library'"));
 assert.ok(config.includes("achievements:'achievements'")&&config.includes("assistant:'assistant'"));
 for(const label of ["Dashboard","Learning overview","My courses","Explore courses","Study space","Video Guides","Classes & schedule","Digital library","My notes","Practice center","Question bank","Daily practice","Previous-year resources","Test series","Assignments","Test history","Flashcards","Mistake notebook","Saved questions","Formula sheets","NCERT resources","Revision","Ask & connect","My doubts","Community","Study assistant","Announcements","Events","Mentorship","Help centre","Academic records & support","More","Learning progress","Performance","Achievements","Certificates","Academic calendar","Notifications","Profile","Preferences","Account security","Downloads","Books","Store","Orders","Bookmarks"])assert.ok(config.includes("label:'"+label+"'"));
 assert.ok(shell.includes('<StudentShell active={active}'));
});

test('D02: route content loading avoids fabricated chrome and preserves non-blocking feedback',()=>{
 const loading=read('src/app/loading.tsx');
 const fallback=read('src/components/study/route-loading.tsx');
 const route=read('src/components/study/route-feedback.tsx');
 const css=read('src/app/loading.css');
 assert.ok(loading.includes('StudentRouteLoading'));
 assert.ok(fallback.includes('studentLoadingRoute'));
 assert.ok(fallback.includes('StudentContentSkeleton'));
 assert.ok(!fallback.includes('data-student-shell="filko"')&&read('src/features/student/shell/student-skeleton.tsx').includes('data-skeleton-template={template}'));
 assert.ok(fallback.includes('studentLoadingRoute(usePathname()')&&fallback.includes('StudentContentSkeleton template={route.template}'));
 assert.ok(['catalogue','reader','assessment','calendar'].every(t=>read('src/features/student/shell/route-manifest.mjs').includes('"template": "'+t+'"')));
 assert.ok(read('src/features/student/shell/shell.css').includes('.ec2-skeleton-grid')&&read('src/features/student/shell/shell.css').includes('.ec2-skeleton-calendar'));
 assert.ok(route.includes('<div className="ec-route-progress"'));
 assert.ok(route.includes('window.scrollTo(0,0)'));
 assert.ok(route.includes('scrollIntoView'));
 assert.ok(!route.includes('ec-route-loading'));
 assert.ok(css.includes('.ec-route-progress{'));
 assert.ok(css.includes('pointer-events:none'));
 assert.ok(!css.includes('backdrop-filter:blur(3px)'));
});

test('Phase 1: Overview, Planner, My Courses and course discovery are distinct pages',()=>{
 const home=read('src/app/home/page.tsx');
 const study=read('src/app/study/page.tsx');
 const planner=read('src/components/study/student-planner.tsx');
 const calendarWidget=read('src/components/academic/calendar.tsx');
 const action=read('src/app/study/actions.ts');
 const enrolled=read('src/components/study/account-learning.tsx');
 const catalogue=read('src/app/courses/page.tsx');
 const detail=read('src/app/courses/[id]/page.tsx');
 assert.ok(home.includes('StudentHome'));
 assert.ok(study.includes('StudentPlanner'));
 assert.ok(!study.includes('StudentHome'));
 assert.ok(planner.includes('studentHomeData()'));
 assert.ok(read('src/lib/student-home-data.ts').includes("s.from('ec_study_tasks')"));
 assert.ok(planner.includes('op" value="add"'));
 assert.ok(planner.includes('op" value="toggle"'));
 assert.ok(planner.includes('op" value="delete"'));
 assert.ok(planner.includes('ec-planner-month-grid'));
 assert.ok(planner.includes('Previous planner month'));
 assert.ok(planner.includes('Next planner month'));
 assert.ok(planner.includes('query.month'));
 assert.ok(calendarWidget.includes('initialDate={initialDate}'));
 assert.ok(action.includes('insert({user_id:user.id,title,due_on:due||null})'));
 assert.ok(action.includes("f.get('returnTo')==='/study'"));
 assert.ok(action.includes("requestedReturn"));
 assert.ok(action.includes("returnTo.includes('?')"));
 assert.ok(planner.includes("fallbackDate"));
 assert.ok(enrolled.includes('const batches=data.batches')&&enrolled.includes('batches.map'));
 assert.ok(enrolled.includes("scopedLink('/learning'"));
 assert.ok(catalogue.includes('getListings'));
 assert.ok(catalogue.includes('<StudyFrame'));
 assert.ok(detail.includes("eq('published',true)"));
});

test('Phase 1: class schedule and academic calendar use real enrolled records and IST',()=>{
 const classes=read('src/app/classes/page.tsx');
 const schedule=read('src/components/study/student-class-schedule.tsx');
 const page=read('src/app/calendar/page.tsx');
 const calendar=read('src/components/study/student-academic-calendar.tsx');
 const widget=read('src/components/academic/calendar.tsx');
 assert.ok(classes.includes('studentHomeData()'));
 assert.ok(classes.includes('StudentClassSchedule'));
 assert.ok(schedule.includes('data.classes'));
 assert.ok(schedule.includes("timeZone:'Asia/Kolkata'"));
 assert.ok(schedule.includes('ec-aakash-week'));
 assert.ok(schedule.includes('ec-aakash-next'));
 assert.ok(schedule.includes('selectedDate'));
 assert.ok(schedule.includes('classQuery(item.key)'));
 assert.ok(classes.includes('dateKey={q.date||undefined}'));
 assert.ok(page.includes('StudentAcademicCalendar'));
 assert.ok(!page.includes("EDUCORE_LIVE_STUDENT_DATA!=='1'"));
 assert.ok(calendar.includes("s.from('ec_exams')"));
 assert.ok(calendar.includes("s.from('ec_assignments')"));
 assert.ok(calendar.includes("s.from('ec_class_sessions')"));
 assert.ok(widget.includes('dayGridMonth'));
 assert.ok(widget.includes('timeGridWeek'));
 assert.ok(widget.includes('timeGridDay'));
 assert.ok(widget.includes('listWeek'));
 assert.ok(widget.includes('dateClick'));
 assert.ok(page.includes('month?:string'));
 assert.ok(page.includes('initialDate={/^'));
 assert.ok(page.includes("q.month+'-01'"));
 assert.ok(widget.includes("timeZone=\"Asia/Kolkata\""));
});

test('Phase 1: personal notes and published notes are separate, with scope disclosed',()=>{
 const config=read('src/components/study/student-navigation.ts');
 const notebook=read('src/components/study/student-notebook.tsx');
 const route=read('src/app/my-notes/page.tsx');
 assert.ok(config.includes("'my-notes':'notes'")&&config.includes("notes:'library'"));
 assert.ok(notebook.includes('educore:private-notebook:v1')&&notebook.includes('writeLocal'));
 assert.ok(notebook.includes('Saved on this device')&&notebook.includes('Published notes'));
 assert.ok(route.includes('StudentNotebook'));
});

test('Phase 1: editable profile saves authenticated metadata and user-scoped learning goal',()=>{
 const profile=read('src/app/profile/page.tsx');
 const editor=read('src/app/profile/edit/page.tsx');
 const action=read('src/app/profile/edit/actions.ts');
 assert.ok(profile.includes("redirect('/auth')"));
 assert.ok(editor.includes("redirect('/profile?edit=1"));
 assert.ok(profile.includes('updateStudentProfile'));
 assert.ok(action.includes("supabase.auth.updateUser({data:{full_name:name")&&action.includes("avatar_url:avatarUrl"));
 assert.ok(action.includes(".eq('user_id',user.id)"));
 assert.ok(action.includes("validGoal(goal)"));
});

test('Phase 2: published examinations have details, instructions, attempts and result review',()=>{
 const listing=read('src/app/tests/page.tsx');
 const detail=read('src/app/tests/[testId]/page.tsx');
 const instructions=read('src/app/tests/[testId]/instructions/page.tsx');
 const attempt=read('src/app/tests/[testId]/attempt/page.tsx');
 const actions=read('src/app/tests/actions.ts');
 const result=read('src/app/tests/[testId]/result/page.tsx');
 const history=read('src/app/test-history/page.tsx');
 assert.ok(listing.includes("supabase.from('ec_exams')"));
 assert.ok(listing.includes('Details'));
 assert.ok(listing.includes("href={'/tests/'+exam.id}"));
 assert.ok(detail.includes("eq('published',true)"));
 assert.ok(instructions.includes('duration_minutes'));
 assert.ok(attempt.includes('ec_exam_attempts'));
 assert.ok(actions.includes("rpc('ec_start_exam'"));
 assert.ok(actions.includes("rpc('ec_answer_exam'"));
 assert.ok(actions.includes("rpc('ec_submit_exam'"));
 assert.ok(result.includes("rpc('ec_exam_result'"));
 assert.ok(history.includes("from('ec_exam_attempts')")&&history.includes(".eq('user_id',user.id)"));
 const historyView=read('src/components/study/student-test-history.tsx');
 assert.ok(historyView.includes('Review result')&&historyView.includes('No exam attempts yet'));
});

test('Phase 2: assessment history, badges and exam review avoid fake synced claims',()=>{
 const badges=read('src/components/study/student-badges.tsx');
 const assistant=read('src/app/ai/page.tsx');
 const badgePage=read('src/app/achievements/page.tsx');
 const tests=read('src/app/tests/page.tsx');
 assert.ok(badgePage.includes('AccountPage')&&badgePage.includes('mode="achievements"'));
 assert.ok(badges.includes('history()'));
 assert.ok(badges.includes('practiceHistory()'));
 assert.ok(badges.includes('savedQuestions()'));
 assert.ok(badges.includes('do not yet sync across devices'));
 assert.ok(tests.includes("eq('user_id',user.id)"));
 const assistantView=read('src/features/student/connect/assistant.tsx');assert.ok(assistant.includes('loadFreeResources')&&assistantView.includes('Search published resources'));
 assert.ok(assistant.includes("process.env.EDUCORE_AI_ENABLED==='enabled'")&&assistantView.includes('AI tutor unavailable'));
 assert.ok(assistant.includes('StudyFrame'));
 const cbt=read('src/components/academic/cbt.tsx');
 assert.ok(cbt.includes('saveResponse'));
 assert.ok(cbt.includes('submitTest'));
 assert.ok(read('src/app/campusly-student.css').includes('.ed-cbt-page .ed-cbt-nav'));
});

